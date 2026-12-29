/* Общий бандл сайта: bootstrap/PWA, интерфейс, модальные окна и тема карт (v237). */

(function () {
    'use strict';

    // Focus только после того, как backdrop действительно стал видимым. Фиксированная
    // задержка 50 мс могла попасть в visibility:hidden во время CSS transition,
    // и браузер тогда оставлял focus на trigger вне диалогового окна.
    window.kufFocusWhenVisible = function (backdrop, target) {
        if (!backdrop || !target) return;
        var attempts = 0;
        function focusWhenVisible() {
            if (!document.contains(backdrop) || !backdrop.classList.contains('active')) return;
            var style = window.getComputedStyle(backdrop);
            if (style.display === 'none' || style.visibility !== 'visible') {
                // Ограничение защищает от бесконечного rAF при повреждённом CSS.
                if (attempts >= 240) return;
                attempts += 1;
                window.requestAnimationFrame(focusWhenVisible);
                return;
            }
            try { target.focus({ preventScroll: true }); }
            catch (e) { try { target.focus(); } catch (e2) {} }
        }
        window.requestAnimationFrame(focusWhenVisible);
    };

    /* Фактическая видимая область важнее layout viewport на Android: нижняя
       панель Chrome и экранная клавиатура уменьшают visualViewport, а fixed-окно
       не должно оставаться под ними. CSS получает px-переменные и dvh-fallback. */
    (function () {
        var root = document.documentElement;
        var scheduled = false;
        var lastSignature = '';
        function update() {
            scheduled = false;
            var viewport = window.visualViewport;
            var height = viewport && isFinite(viewport.height) ? viewport.height : window.innerHeight;
            var top = viewport && isFinite(viewport.offsetTop) ? viewport.offsetTop : 0;
            height = Math.max(1, Math.round(height * 100) / 100);
            top = Math.round(top * 100) / 100;
            var signature = height + '|' + top;
            if (signature === lastSignature) return;
            lastSignature = signature;
            root.style.setProperty('--kuf-viewport-height', height + 'px');
            root.style.setProperty('--kuf-viewport-top', top + 'px');
        }
        function schedule() {
            if (scheduled) return;
            scheduled = true;
            if (typeof window.requestAnimationFrame === 'function') window.requestAnimationFrame(update);
            else setTimeout(update, 0);
        }
        // Переменные нужны только полноэкранным окнам, до них действует 100dvh.
        // Чтение размеров сразу при запуске заставляло браузер пересчитать раскладку
        // всей страницы ещё до первого кадра, поэтому первый замер делаем после load.
        if (document.readyState === 'complete') schedule();
        else window.addEventListener('load', schedule, { once: true });
        window.addEventListener('resize', schedule, { passive: true });
        window.addEventListener('orientationchange', schedule, { passive: true });
        if (window.visualViewport && typeof window.visualViewport.addEventListener === 'function') {
            window.visualViewport.addEventListener('resize', schedule, { passive: true });
            window.visualViewport.addEventListener('scroll', schedule, { passive: true });
        }
    })();

    // Shared CSS остаётся async ради первого рендера. Critical reset и positioning
    // skip-link уже inlining в HTML, поэтому поздняя активация не меняет геометрию.
    // Noscript-вариант в HTML покрывает отключённый JavaScript.
    try {
        var asyncCss = document.querySelectorAll('link[data-async-css]');
        var cssPending = 0;
        var cssDone = function () {
            if (--cssPending > 0) return;
            var cls = document.documentElement.className;
            document.documentElement.className = cls.replace(/\s*\bkuf-pre-css\b/g, '').trim();
        };
        for (var i = 0; i < asyncCss.length; i++) {
            (function (link) {
                cssPending++;
                if (link.sheet) { cssDone(); return; }
                link.addEventListener('load', cssDone);
                link.addEventListener('error', cssDone);
                var cssPoll = setInterval(function () {
                    if (link.sheet) { clearInterval(cssPoll); cssDone(); }
                }, 50);
                setTimeout(function () { clearInterval(cssPoll); }, 5000);
            })(asyncCss[i]);
            asyncCss[i].rel = 'stylesheet';
        }
    } catch (e) {
        document.documentElement.className = document.documentElement.className.replace(/\s*\bkuf-pre-css\b/g, '').trim();
    }

    var currentScript = document.currentScript;
    var page = currentScript && currentScript.getAttribute('data-page');
    if (!page && /(?:^|\/)planner(?:\.html)?\/?$/i.test(window.location.pathname || '')) {
        page = 'planner';
    }

    // В установленном приложении блок установки не нужен (в том числе iOS).
    if (window.navigator.standalone === true) {
        document.documentElement.classList.add('pwa-standalone');
    }

    // Фиксация посещения планировщика для достижений паспорта путешественника
    if (page === 'planner') {
        try {
            localStorage.setItem('kuf_planner_opened', 'true');
        } catch (e) {}
    }

    // Регистрация PWA Service Worker. Проверка обновлений работает и на локальном
    // HTTP, а автоматическая перезагрузка открытой HTML-страницы — только на HTTPS.
    // Первый install не перезагружает страницу: для этого нужен прежний controller.
    if ('serviceWorker' in navigator) {
        var updateReloadEnabled = window.location.protocol === 'https:';
        var hadController = updateReloadEnabled && !!navigator.serviceWorker.controller;
        var updateReloadDone = false;
        var updateReloadPending = false;
        var updateReloadTimer = null;

        function isTypingNow() {
            var active = document.activeElement;
            if (!active) return false;
            if (active.isContentEditable) return true;
            return /^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName);
        }

        function isVisibleForUpdate(element) {
            // Проверяем и предков: у закрытых backdrop visibility:hidden находится
            // на оболочке, а не обязательно на вложенном [role="dialog"].
            for (var node = element; node && node.nodeType === 1; node = node.parentElement) {
                if (node.hidden || node.getAttribute('aria-hidden') === 'true') return false;
                var style = window.getComputedStyle(node);
                if (style.display === 'none' || style.visibility !== 'visible') return false;
            }
            return element.getClientRects().length > 0;
        }

        function isModalOpen() {
            if (document.body.classList.contains('kuf-viewer-open') ||
                document.documentElement.classList.contains('legal-dialog-open')) return true;
            var dialogs = document.querySelectorAll('dialog[open], [role="dialog"][aria-modal="true"], [aria-modal="true"]');
            for (var i = 0; i < dialogs.length; i++) {
                try {
                    if (isVisibleForUpdate(dialogs[i])) return true;
                } catch (e) {}
            }
            return false;
        }

        // Начатая викторина и показанный после неё диплом живут только в памяти
        // страницы: перезагрузка стёрла бы ответы и результат. quizData заполняется
        // при выборе уровня и очищается кнопкой «Пройти заново».
        function isQuizInProgress() {
            try {
                return typeof quizData !== 'undefined' && Array.isArray(quizData) && quizData.length > 0;
            } catch (e) {
                return false;
            }
        }

        function stopUpdateReloadTimer() {
            if (updateReloadTimer === null) return;
            window.clearInterval(updateReloadTimer);
            updateReloadTimer = null;
        }

        function reloadForUpdate() {
            if (updateReloadDone || !hadController || !updateReloadEnabled) return;
            // Повторяем проверку в момент фактического reload, а не только в
            // controllerchange: за время ожидания пользователь мог открыть окно.
            if (isTypingNow() || isModalOpen() || isQuizInProgress()) {
                updateReloadPending = true;
                return;
            }
            updateReloadDone = true;
            updateReloadPending = false;
            stopUpdateReloadTimer();
            window.location.reload();
        }

        function watchPendingUpdate() {
            if (!updateReloadPending || updateReloadDone || updateReloadTimer !== null) return;
            // Обновляем только в фоне (вкладка скрыта): без «мига» перед глазами.
            // Блокировки ввода/викторины/модалок сохраняются в reloadForUpdate.
            updateReloadTimer = window.setInterval(function () {
                if (!updateReloadPending || updateReloadDone) {
                    stopUpdateReloadTimer();
                    return;
                }
                if (document.visibilityState !== 'hidden') return;
                reloadForUpdate();
            }, 4000);
        }

        if (updateReloadEnabled) {
            navigator.serviceWorker.addEventListener('controllerchange', function () {
                if (!hadController) return; // первая установка — не перезагружаем
                // Не перезагружаем мгновенно: страница обновится в фоне при
                // сворачивании или переключении вкладки — без видимого «мига».
                updateReloadPending = true;
            });
            document.addEventListener('focusout', function () {
                if (!updateReloadPending) return;
                window.setTimeout(function () {
                    reloadForUpdate();
                    watchPendingUpdate();
                }, 600);
            }, true);
            document.addEventListener('visibilitychange', function () {
                if (document.visibilityState !== 'hidden' || !updateReloadPending) return;
                reloadForUpdate();
                watchPendingUpdate();
            });
        }

        window.addEventListener('load', function () {
            navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then(function (reg) {
                var checkForUpdate = function () {
                    if (updateReloadDone) return;
                    reg.update().catch(function () {});
                };
                checkForUpdate();
                // Проверяем обновления при возврате в приложение и раз в минуту.
                document.addEventListener('visibilitychange', function () {
                    if (document.visibilityState === 'visible') checkForUpdate();
                });
                window.addEventListener('focus', checkForUpdate);
                window.setInterval(checkForUpdate, 60000);
            }).catch(function () {});
        });
    }

    // Preload шрифтов нужен только по HTTP/HTTPS: при file:// Chromium отклоняет CORS-preload,
    // хотя сам @font-face из локального CSS загружается нормально.
    if (window.location.protocol !== 'file:') {
        var fonts = page === 'planner'
            ? ['assets/fonts/inter-cyrillic-wght-normal.woff2', 'assets/fonts/playfair-display-cyrillic-wght-normal.woff2', 'assets/fonts/inter-ruble-wght-normal.woff2']
            : ['assets/fonts/playfair-display-cyrillic-wght-normal.woff2'];
        fonts.forEach(function (href) {
            var kufFontPreload = document.createElement('link');
            kufFontPreload.rel = 'preload';
            kufFontPreload.href = href;
            kufFontPreload.as = 'font';
            kufFontPreload.type = 'font/woff2';
            kufFontPreload.crossOrigin = 'anonymous';
            document.head.appendChild(kufFontPreload);
        });
    }

    // Cross-document View Transitions требуют same-origin. Соседние страницы при file://
    // Chromium считает opaque origin и может прерывать переход с pageerror, поэтому
    // только для открытия распакованного архива отключаем эту анимацию навигации.
    if (window.location.protocol === 'file:') {
        var disableFileTransitions = function () {
            if (document.getElementById('kuf-file-view-transition-fix')) return;
            var kufFileStyle = document.createElement('style');
            kufFileStyle.id = 'kuf-file-view-transition-fix';
            kufFileStyle.textContent = '@view-transition { navigation: none; }';
            document.head.appendChild(kufFileStyle);
        };
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', disableFileTransitions, { once: true });
        } else {
            disableFileTransitions();
        }
    }
})();

/* ==========================================================================
   СЕЗОН ДЛЯ ОСНОВНОГО ИНТЕРФЕЙСА

   Встроенный синхронный bootstrap задаёт data-boot-season на <html> до первого
   кадра, чтобы заставка сразу использовала сохранённую палитру. Этот отложенный
   файл переносит выбранный сезон на <body> и убирает временный атрибут: далее
   переключатели работают только с классом body.season-*.
   ========================================================================== */
(function () {
    'use strict';
    var SEASONS = ['winter', 'spring', 'summer', 'autumn'];
    var root = document.documentElement;

    function naturalSeason() {
        var month = new Date().getMonth();
        if (month === 11 || month === 0 || month === 1) return 'winter';
        if (month >= 2 && month <= 4) return 'spring';
        if (month >= 5 && month <= 7) return 'summer';
        return 'autumn';
    }

    function savedSeason() {
        try {
            var saved = localStorage.getItem('krasnoufimsk_season') || localStorage.getItem('kuf_season_theme');
            if (saved && SEASONS.indexOf(saved) !== -1) return saved;
        } catch (e) {}
        return null;
    }

    function applyBody(season) {
        var body = document.body;
        if (!body) return false;
        for (var i = 0; i < SEASONS.length; i++) body.classList.remove('season-' + SEASONS[i]);
        body.classList.add('season-' + season);
        return true;
    }

    try {
        var bootSeason = root.getAttribute('data-boot-season');
        var season = SEASONS.indexOf(bootSeason) !== -1 ? bootSeason : (savedSeason() || naturalSeason());
        var finish = function () {
            if (!applyBody(season)) return false;
            root.removeAttribute('data-boot-season');
            return true;
        };
        if (finish()) return;
        // Страховка для динамической загрузки скрипта до создания <body>.
        root.setAttribute('data-boot-season', season);
        if (window.MutationObserver) {
            var observer = new MutationObserver(function () {
                if (finish()) observer.disconnect();
            });
            observer.observe(root, { childList: true });
        }
        document.addEventListener('DOMContentLoaded', finish, { once: true });
    } catch (e) {}
})();

/* ==========================================================================
   РАННЯЯ ТЕМА И ЯЗЫК ДЛЯ ЗАСТАВКИ

   Встроенный синхронный bootstrap уже записал выбранные значения в атрибуты <html>.
   Здесь класс темы переносится на <body> до основных отложенных модулей.
   У планировщика собственный класс dark-mode; у главной страницы — dark-theme.
   ========================================================================== */
(function () {
    'use strict';
    var root = document.documentElement;
    var theme = root.getAttribute('data-boot-theme');
    if (theme !== 'dark' && theme !== 'light') {
        try { theme = localStorage.getItem('kuf_theme') || localStorage.getItem('krasnoufimsk_theme'); } catch (e) {}
        theme = theme === 'dark' ? 'dark' : 'light';
        root.setAttribute('data-boot-theme', theme);
    }
    var bootScript = document.currentScript;
    var page = bootScript && bootScript.getAttribute('data-page');
    if (!page && /(?:^|\/)planner(?:\.html)?\/?$/i.test(window.location.pathname || '')) page = 'planner';
    var darkClass = page === 'planner' ? 'dark-mode' : 'dark-theme';

    if (theme !== 'dark') return;

    function applyDark() {
        if (!document.body) return false;
        document.body.classList.add(darkClass);
        return true;
    }

    if (applyDark()) return;
    if (window.MutationObserver) {
        var observer = new MutationObserver(function () {
            if (applyDark()) observer.disconnect();
        });
        observer.observe(root, { childList: true });
    }
    document.addEventListener('DOMContentLoaded', applyDark, { once: true });
})();

/* ==========================================================================
   ЗАСТАВКА (ПРЕЛОАДЕР) v216

   Заставка свёрстана прямо в HTML и оформлена инлайн-стилями в <head>, поэтому
   видна с первой миллисекунды. Здесь — только момент, когда её убрать:
   1) обычно — когда страница построена и загружены основные шрифты первого
      экрана (кириллица, в английской версии латиница); load — запасной сигнал;
   2) не позже 1,5 с после DOMContentLoaded — чтобы не держать заставку из-за
      медленной картинки в глубине страницы;
   3) не раньше 350 мс — иначе на быстром соединении она мигала бы;
   4) страховка: setTimeout на 4,2 с плюс CSS-анимация на самом оверлее —
      заставка исчезнет даже если этот скрипт не выполнится вовсе.
   ========================================================================== */
(function () {
    'use strict';

    var started = Date.now();
    var MIN_VISIBLE_MS = 350;
    var FAILSAFE_MS = 4200;   // меньше, чем CSS-страховка (6 с) — JS успевает первым
    var REMOVE_AFTER_MS = 700;
    var done = false;

    function hidePreloader() {
        if (done) return;
        done = true;
        var wait = MIN_VISIBLE_MS - (Date.now() - started);
        if (wait < 0) wait = 0;
        window.setTimeout(function () {
            var el = document.getElementById('kuf-preloader');
            if (!el) return;
            el.classList.add('is-hidden');
            el.setAttribute('aria-hidden', 'true');
            window.setTimeout(function () {
                if (el.parentNode) el.parentNode.removeChild(el);
            }, REMOVE_AFTER_MS);
        }, wait);
    }

    if (document.readyState === 'complete') hidePreloader();
    else window.addEventListener('load', hidePreloader);

    document.addEventListener('DOMContentLoaded', function () {
        window.setTimeout(hidePreloader, 1500);
        // Два кадра: первый рисует страницу под заставкой, во втором её можно убирать.
        var show = function () {
            window.requestAnimationFrame(function () { window.requestAnimationFrame(hidePreloader); });
        };
        if (!document.fonts || !document.fonts.load) return;
        var sample = document.documentElement.getAttribute('data-pl-lang') === 'en' ? 'A' : 'Я';
        Promise.all(['16px "Inter"', '700 32px "Playfair Display"'].map(function (font) {
            return document.fonts.load(font, sample);
        })).then(show, function () {});
    });

    window.setTimeout(hidePreloader, FAILSAFE_MS);
})();

/* ==========================================================================
   ОБЩИЕ СКРИПТЫ: ХРАНИЛИЩЕ, ТЕМА, СЕЗОНЫ, ПОГОДА И ЗАГРУЗКА PDFMAKE (shared.js)
   ========================================================================== */

window.addEventListener('error', function (e) {
    console.warn('[Global Handler] Non-fatal runtime notice:', e.message || e);
});
window.addEventListener('unhandledrejection', function (e) {
    console.warn('[Global Handler] Unhandled promise rejection notice:', e.reason);
});

// Защита от XSS-инъекций при выводе пользовательских и внешних данных
function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str).replace(/[&<>"']/g, s => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[s]));
}

// Безопасная работа с localStorage (защита от SecurityError / приватного режима)
function safeStorageGet(key, fallback = null) {
    try {
        const value = window.localStorage.getItem(key);
        return value === null ? fallback : value;
    } catch (e) {
        return fallback;
    }
}

function safeStorageSet(key, value) {
    try {
        window.localStorage.setItem(key, value);
        return true;
    } catch (e) {
        return false;
    }
}

function safeStorageRemove(key) {
    try {
        window.localStorage.removeItem(key);
        return true;
    } catch (e) {
        return false;
    }
}

function clearSiteLocalData() {
    let removed = 0;
    try {
        const keys = [];
        for (let i = 0; i < window.localStorage.length; i++) {
            const k = window.localStorage.key(i);
            if (k && /^(kuf_|krasnoufimsk_)/.test(k)) keys.push(k);
        }
        keys.forEach(k => {
            window.localStorage.removeItem(k);
            removed++;
        });
    } catch (e) {}
    return removed;
}

function getScrollBehavior() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
}

function getNaturalSeason() {
    const m = new Date().getMonth(); // 0 = Jan ... 11 = Dec
    if (m === 11 || m === 0 || m === 1) return 'winter';
    if (m >= 2 && m <= 4) return 'spring';
    if (m >= 5 && m <= 7) return 'summer';
    return 'autumn';
}

/* ==========================================================================
   ОБЩИЙ МОДУЛЬ ТЁМНОЙ / СВЕТЛОЙ ТЕМЫ
   ========================================================================== */
function applySharedThemeChoice(isDark, options = {}) {
    const darkClass = options.darkClass || 'dark-theme';
    document.documentElement.setAttribute('data-boot-theme', isDark ? 'dark' : 'light');
    const iconEl = options.iconElId ? document.getElementById(options.iconElId) : null;
    document.body.classList.toggle(darkClass, !!isDark);
    if (iconEl) iconEl.textContent = isDark ? '☀️' : '🌙';
}

const kufInstantSwitchTokens = Object.create(null);
window.kufBeginInstantVisualSwitch = function (className) {
    if (className !== 'theme-transitioning' && className !== 'season-switching') return;
    const rootEl = document.documentElement;
    const token = (kufInstantSwitchTokens[className] || 0) + 1;
    kufInstantSwitchTokens[className] = token;
    rootEl.classList.add(className);

    let fallbackTimer = null;
    const release = function () {
        if (kufInstantSwitchTokens[className] !== token) return;
        rootEl.classList.remove(className);
        if (fallbackTimer !== null) window.clearTimeout(fallbackTimer);
    };
    if (window.requestAnimationFrame) {
        window.requestAnimationFrame(function () { window.requestAnimationFrame(release); });
    } else {
        window.setTimeout(release, 0);
    }
    // If rendering is paused in a background tab, never leave the override stuck.
    fallbackTimer = window.setTimeout(release, 500);
};

function initSharedTheme(options = {}) {
    const darkClass = options.darkClass || 'dark-theme';
    let defaultTheme = options.defaultTheme || 'light';
    if (options.respectMobilePrefersDark) {
        // Системная тема уважается на всех устройствах: иначе boot рисует
        // тёмную, а shared.js возвращает светлую — виден обратный «миг».
        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            defaultTheme = 'dark';
        }
    }
    const saved = safeStorageGet('kuf_theme') || safeStorageGet('krasnoufimsk_theme', defaultTheme);
    const isDark = saved === 'dark';
    applySharedThemeChoice(isDark, { darkClass, iconElId: options.iconElId });

    const btn = options.btnElId ? document.getElementById(options.btnElId) : null;
    if (btn && !btn.dataset.sharedThemeBound) {
        btn.dataset.sharedThemeBound = '1';
        btn.addEventListener('click', function () {
            // Переключение темы применяется одним кадром: переходы на большой
            // странице пересчитывали цвета и размытие на сотнях карточек.
            window.kufBeginInstantVisualSwitch('theme-transitioning');
            const nowDark = document.body.classList.toggle(darkClass);
            const val = nowDark ? 'dark' : 'light';
            document.documentElement.setAttribute('data-boot-theme', val);
            safeStorageSet('kuf_theme', val);
            safeStorageSet('krasnoufimsk_theme', val);
            const iconEl = options.iconElId ? document.getElementById(options.iconElId) : null;
            if (iconEl) iconEl.textContent = nowDark ? '☀️' : '🌙';
            if (typeof window.kufPauseHeroParticles === 'function') window.kufPauseHeroParticles(450);
            try {
                window.dispatchEvent(new CustomEvent('kuf:theme-change', { detail: { dark: !!nowDark } }));
            } catch (e) { /* древние браузеры — не критично */ }
            if (typeof options.onToggle === 'function') options.onToggle(nowDark);
        });
    }
    return isDark;
}

/* ==========================================================================
   ОБЩИЙ МОДУЛЬ ПОГОДЫ КРАСНОУФИМСКА (Met.no + Open-Meteo + локальный кэш)
   ========================================================================== */
const MET_CODES = {
    'clearsky_day': { ru: 'Ясно', en: 'Clear sky', icon: '☀️' },
    'clearsky_night': { ru: 'Ясно', en: 'Clear sky', icon: '🌙' },
    'clearsky': { ru: 'Ясно', en: 'Clear sky', icon: '☀️' },
    'fair_day': { ru: 'Малооблачно', en: 'Mainly clear', icon: '🌤️' },
    'fair_night': { ru: 'Малооблачно', en: 'Mainly clear', icon: '🌤️' },
    'fair': { ru: 'Малооблачно', en: 'Mainly clear', icon: '🌤️' },
    'partlycloudy_day': { ru: 'Переменная облачность', en: 'Partly cloudy', icon: '⛅' },
    'partlycloudy_night': { ru: 'Переменная облачность', en: 'Partly cloudy', icon: '⛅' },
    'partlycloudy': { ru: 'Переменная облачность', en: 'Partly cloudy', icon: '⛅' },
    'cloudy': { ru: 'Пасмурно', en: 'Overcast', icon: '☁️' },
    'rain': { ru: 'Дождь', en: 'Rain', icon: '🌧️' },
    'lightrain': { ru: 'Небольшой дождь', en: 'Slight rain', icon: '🌦️' },
    'heavyrain': { ru: 'Сильный дождь', en: 'Heavy rain', icon: '🌧️' },
    'lightrainshowers': { ru: 'Кратковременный дождь', en: 'Light rain showers', icon: '🌦️' },
    'rainshowers': { ru: 'Дождь', en: 'Rain showers', icon: '🌧️' },
    'heavyrainshowers': { ru: 'Ливень', en: 'Heavy showers', icon: '🌧️' },
    'rainandthunder': { ru: 'Гроза с дождем', en: 'Rain and thunder', icon: '⛈️' },
    'snow': { ru: 'Снег', en: 'Snow', icon: '🌨️' },
    'lightsnow': { ru: 'Небольшой снег', en: 'Light snow', icon: '❄️' },
    'heavysnow': { ru: 'Сильный снегопад', en: 'Heavy snow', icon: '❄️' },
    'snowshowers': { ru: 'Снегопад', en: 'Snow showers', icon: '🌨️' },
    'lightsnowshowers': { ru: 'Временами снег', en: 'Light snow showers', icon: '🌨️' },
    'sleet': { ru: 'Мокрый снег', en: 'Sleet', icon: '🌨️' },
    'lightsleet': { ru: 'Небольшой мокрый снег', en: 'Light sleet', icon: '🌨️' },
    'freezingdrizzle': { ru: 'Ледяная морось', en: 'Freezing drizzle', icon: '🌧️' },
    'freezingrain': { ru: 'Ледяной дождь', en: 'Freezing rain', icon: '🌧️' },
    'snowgrains': { ru: 'Снежная крупа', en: 'Snow grains', icon: '🌨️' },
    'hailandthunder': { ru: 'Гроза с градом', en: 'Thunderstorm with hail', icon: '⛈️' },
    'fog': { ru: 'Туман', en: 'Fog', icon: '🌫️' }
};

function getMetInfo(rawCode) {
    if (!rawCode) return { ru: 'Переменная облачность', en: 'Partly cloudy', icon: '⛅' };
    if (MET_CODES[rawCode]) return MET_CODES[rawCode];
    const base = rawCode.replace(/_(day|night|polartwilight)$/, '');
    if (MET_CODES[base]) return MET_CODES[base];
    if (rawCode.includes('thunder')) return { ru: 'Гроза', en: 'Thunderstorm', icon: '⛈️' };
    if (rawCode.includes('snow')) return { ru: 'Снег', en: 'Snow', icon: '🌨️' };
    if (rawCode.includes('sleet')) return { ru: 'Мокрый снег', en: 'Sleet', icon: '🌨️' };
    if (rawCode.includes('rain')) return { ru: 'Дождь', en: 'Rain', icon: '🌧️' };
    if (rawCode.includes('clear')) return { ru: 'Ясно', en: 'Clear sky', icon: '☀️' };
    if (rawCode.includes('cloud')) return { ru: 'Облачно', en: 'Cloudy', icon: '☁️' };
    if (rawCode.includes('fog')) return { ru: 'Туман', en: 'Fog', icon: '🌫️' };
    return { ru: 'Переменная облачность', en: 'Partly cloudy', icon: '⛅' };
}

let cachedWeatherState = null;
const WEATHER_CACHE_KEY = 'kuf_weather_cache_v3';
const WEATHER_LEGACY_CACHE_KEY = 'kuf_weather_cache_v2';

function getFallbackDaysList(season) {
    const baseTemps = {
        winter: { high: -7, low: -14, sym: 'lightsnow' },
        spring: { high: 9, low: 1, sym: 'partlycloudy' },
        summer: { high: 23, low: 13, sym: 'clearsky' },
        autumn: { high: 7, low: 1, sym: 'lightrain' }
    }[season] || { high: 8, low: 2, sym: 'partlycloudy' };

    const list = [];
    const now = new Date();
    for (let i = 0; i < 7; i++) {
        const d = new Date(now);
        d.setDate(now.getDate() + i);
        const delta = ((i % 3) - 1) * 2;
        list.push({
            dateStr: d.toISOString().slice(0, 10),
            dateObj: d,
            high: baseTemps.high + delta,
            low: baseTemps.low + delta,
            wmo: getMetInfo(baseTemps.sym),
            symCode: baseTemps.sym
        });
    }
    return list;
}

function serializeWeatherDays(daysList) {
    return (Array.isArray(daysList) ? daysList : []).slice(0, 7).map(dl => ({
        dateStr: dl.dateStr,
        high: dl.high,
        low: dl.low,
        symCode: dl.symCode || 'partlycloudy_day'
    }));
}

function saveWeatherCache(state) {
    if (!state || !state.current) return;
    const payload = {
        version: 3,
        current: {
            temp: state.current.temp,
            feels: state.current.feels,
            windMs: state.current.windMs,
            hum: state.current.hum,
            precip: state.current.precip,
            pressure: state.current.pressure,
            code: state.current.code || 'partlycloudy_day'
        },
        daysList: serializeWeatherDays(state.daysList),
        timeStr: state.timeStr || new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
        timestamp: Number.isFinite(state.timestamp) ? state.timestamp : Date.now(),
        provider: state.provider || 'met.no'
    };
    const raw = JSON.stringify(payload);
    safeStorageSet(WEATHER_CACHE_KEY, raw);
    safeStorageSet(WEATHER_LEGACY_CACHE_KEY, raw);
}

function restoreWeatherCache() {
    const todayStr = krasnoufimskToday();
    for (const key of [WEATHER_CACHE_KEY, WEATHER_LEGACY_CACHE_KEY]) {
        try {
            const raw = safeStorageGet(key);
            if (!raw) continue;
            const parsed = JSON.parse(raw);
            const timestamp = Number(parsed && parsed.timestamp);
            if (!parsed || !parsed.current || !Array.isArray(parsed.daysList)) continue;
            if (!Number.isFinite(timestamp) || timestamp > Date.now() + 5 * 60 * 1000 || timestamp < Date.now() - 7 * 24 * 60 * 60 * 1000) continue;
            if (!Number.isFinite(Number(parsed.current.temp))) continue;
            const daysList = parsed.daysList
                .filter(dl => dl && typeof dl.dateStr === 'string' && dl.dateStr >= todayStr && Number.isFinite(Number(dl.high)) && Number.isFinite(Number(dl.low)))
                .slice(0, 7)
                .map(dl => ({
                    dateStr: dl.dateStr,
                    dateObj: new Date(dl.dateStr + 'T12:00:00'),
                    high: Number(dl.high),
                    low: Number(dl.low),
                    wmo: getMetInfo(dl.symCode || 'partlycloudy_day'),
                    symCode: dl.symCode || 'partlycloudy_day'
                }));
            if (!daysList.length) continue;
            const code = parsed.current.code || 'partlycloudy_day';
            return {
                current: {
                    temp: parsed.current.temp,
                    feels: parsed.current.feels,
                    windMs: parsed.current.windMs,
                    hum: parsed.current.hum,
                    precip: parsed.current.precip,
                    pressure: parsed.current.pressure,
                    wmo: getMetInfo(code),
                    code
                },
                daysList,
                timeStr: parsed.timeStr || '',
                timestamp,
                provider: parsed.provider || 'saved data',
                isOffline: true,
                isCached: true
            };
        } catch (err) {}
    }
    return null;
}

function getWeatherProviderName(data, isEn) {
    if (data && data.provider && data.provider !== 'baseline' && data.provider !== 'saved data') return data.provider;
    if (data && data.isCached) return isEn ? 'saved data' : 'сохранённые данные';
    if (data && data.isOffline) return isEn ? 'seasonal baseline' : 'сезонный базовый расчёт';
    return 'met.no';
}

function getWeatherProviderLabel(data, isEn) {
    const providerName = getWeatherProviderName(data, isEn);
    return data && data.isCached
        ? `${providerName} • ${isEn ? 'saved forecast' : 'сохранённый прогноз'}`
        : providerName;
}

function getWeatherBadgeLabel(data, isEn) {
    if (data && data.isCached) return isEn ? '● Saved' : '● Сохранено';
    if (data && data.isOffline) return isEn ? '● Baseline' : '● Базовый';
    return `● ${getWeatherProviderName(data, isEn)}`;
}

function formatWeatherUpdatedLabel(data, isEn) {
    if (data && data.isCached && Number.isFinite(data.timestamp)) {
        try {
            const formatted = new Intl.DateTimeFormat(isEn ? 'en-GB' : 'ru-RU', {
                day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
            }).format(new Date(data.timestamp));
            return isEn ? `Saved forecast • updated ${formatted}` : `Сохранённый прогноз • обновлено ${formatted}`;
        } catch (err) {}
    }
    if (data && data.isOffline) return isEn ? 'No connection • seasonal baseline' : 'Нет соединения • сезонный базовый расчёт';
    if (data && data.timeStr) {
        const stamp = new Date(data.timestamp);
        if (Number.isFinite(data.timestamp) && stamp.toDateString() !== new Date().toDateString()) {
            const day = stamp.toLocaleDateString(isEn ? 'en-GB' : 'ru-RU', { day: 'numeric', month: 'short' });
            return isEn ? `Updated ${day} at ${data.timeStr}` : `Обновлено ${day} в ${data.timeStr}`;
        }
        return isEn ? `Updated today at ${data.timeStr}` : `Обновлено сегодня в ${data.timeStr}`;
    }
    return isEn ? 'Waiting for data...' : 'Ожидание данных...';
}

function renderForecastDays(daysList, lang) {
    const activeLang = lang || (typeof currentLang !== 'undefined' ? currentLang : 'ru');
    const container = document.getElementById('weather-forecast-days');
    if (!container || !daysList || !daysList.length) return;

    const weekDaysRu = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
    const weekDaysEn = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const monthsRu = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
    const monthsEn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    let html = '';
    daysList.forEach((day, idx) => {
        const d = day.dateObj instanceof Date ? day.dateObj : new Date(day.dateStr + 'T12:00:00');
        const weekdayStr = idx === 0
            ? (activeLang === 'en' ? 'Today' : 'Сегодня')
            : (activeLang === 'en' ? weekDaysEn[d.getDay()] : weekDaysRu[d.getDay()]);
        const dateStr = d.getDate() + ' ' + (activeLang === 'en' ? monthsEn[d.getMonth()] : monthsRu[d.getMonth()]);
        const isTodayClass = idx === 0 ? ' is-today' : '';
        const highTempStr = (day.high > 0 ? '+' : '') + day.high + '°';
        const lowTempStr = (day.low > 0 ? '+' : '') + day.low + '°';
        const descTitle = escapeHtml(day.wmo[activeLang] || day.wmo.ru);

        html += `
            <div class="weather-day-card${isTodayClass}" title="${descTitle}">
                <span class="weather-day-weekday">${escapeHtml(weekdayStr)}</span>
                <span class="weather-day-date">${escapeHtml(dateStr)}</span>
                <span class="weather-day-icon">${day.wmo.icon}</span>
                <span class="weather-day-temp-high">${escapeHtml(highTempStr)}</span>
                <span class="weather-day-temp-low">${escapeHtml(lowTempStr)}</span>
            </div>
        `;
    });
    container.innerHTML = html;
}

let weatherRenderKey = null;

function updateWeatherDisplay(lang = (typeof currentLang !== 'undefined' ? currentLang : 'ru')) {
    if (!cachedWeatherState) {
        const season = getNaturalSeason();
        const fallbackDays = getFallbackDaysList(season);
        const baseCur = fallbackDays[0];
        cachedWeatherState = {
            current: {
                temp: baseCur.high,
                feels: baseCur.high - 2,
                windMs: '—',
                hum: '—',
                precip: '—',
                pressure: '—',
                wmo: baseCur.wmo,
                code: baseCur.symCode
            },
            daysList: fallbackDays,
            timeStr: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
            isOffline: true
        };
    }

    const data = cachedWeatherState;

    // Прошедшие дни убираем: первая карточка подписана «Сегодня».
    const today = krasnoufimskToday();
    let days = data.daysList || [];
    if (data.provider && data.provider !== 'baseline') {
        const actual = days.filter(d => d.dateStr >= today);
        if (actual.length) days = actual;
    }

    // Не перерисовываем окно, если данные и язык не изменились: раньше каждое
    // открытие прогноза заново писало ~30 узлов DOM и заново вставляло карточки
    // дней (это давало заметную задержку открытия и сбивало прокрутку ленты дней).
    const renderKey = [
        lang,
        today,
        data.timeStr || '',
        data.isOffline ? 1 : 0,
        data.isCached ? 1 : 0,
        data.current && data.current.temp,
        data.current && data.current.feels,
        data.current && data.current.wmo && data.current.wmo.code,
        data.current && data.current.windMs,
        data.current && data.current.hum,
        data.current && data.current.precip,
        data.current && data.current.pressure,
        days.map(d => (d.high + '/' + d.low + '/' + (d.symCode || d.code || ''))).join(',')
    ].join('|');
    if (renderKey === weatherRenderKey && document.getElementById('weather-modal-main-icon')) {
        return;
    }
    weatherRenderKey = renderKey;

    const isEn = lang === 'en';
    const tempStr = (data.current.temp > 0 ? '+' : '') + data.current.temp + '°C';

    // Без сети и сохранённого прогноза есть только средняя температура сезона.
    // На кнопке нет места для оговорки, поэтому там прочерк, а число с пометкой
    // «Базовый» остаётся внутри окна погоды.
    const isBaseline = !!(data.isOffline && !data.isCached);
    const pillTemp = isBaseline ? '—' : tempStr;
    const pillIcon = isBaseline ? '🌡️' : data.current.wmo.icon;

    const iconEl = document.getElementById('weather-icon');
    const tempEl = document.getElementById('weather-temp');
    if (iconEl) iconEl.textContent = pillIcon;
    if (tempEl) tempEl.textContent = pillTemp;
    // E2: температура входит в видимый текст кнопки — обновляем доступное имя вместе с ней
    if (typeof window.syncAccessibleNames === 'function') window.syncAccessibleNames();

    const mobIconEl = document.getElementById('mobile-weather-icon');
    const mobTempEl = document.getElementById('mobile-weather-temp');
    if (mobIconEl) mobIconEl.textContent = pillIcon;
    if (mobTempEl) mobTempEl.textContent = pillTemp;

    const mainIconEl = document.getElementById('weather-modal-main-icon');
    if (mainIconEl) mainIconEl.textContent = data.current.wmo.icon;

    const heroTempEl = document.getElementById('weather-hero-temp');
    const heroSummaryEl = document.getElementById('weather-hero-summary');
    const feelsEl = document.getElementById('weather-feels');
    const seasonPillEl = document.getElementById('weather-season-pill');

    if (heroTempEl) heroTempEl.textContent = tempStr;
    if (heroSummaryEl) {
        const summaryText = data.current.wmo[lang] || data.current.wmo.ru;
        heroSummaryEl.textContent = `${data.current.wmo.icon} ${summaryText}`;
    }
    if (feelsEl) feelsEl.textContent = (data.current.feels > 0 ? '+' : '') + data.current.feels + '°C';

    const season = getNaturalSeason();
    const seasonLabels = {
        winter: { ru: '❄️ Уральская зима', en: '❄️ Ural Winter' },
        spring: { ru: '🌱 Весеннее пробуждение', en: '🌱 Spring Awakening' },
        summer: { ru: '☀️ Тёплое уральское лето', en: '☀️ Ural Summer' },
        autumn: { ru: '🍂 Золотая уральская осень', en: '🍂 Golden Ural Autumn' }
    };
    if (seasonPillEl) {
        seasonPillEl.textContent = (seasonLabels[season] && seasonLabels[season][lang]) || seasonLabels[season].ru;
    }

    const windEl = document.getElementById('weather-wind');
    const humEl = document.getElementById('weather-humidity');
    const precipEl = document.getElementById('weather-precip');
    const pressureEl = document.getElementById('weather-pressure');

    const emptyMetric = (data.isOffline && !data.isCached);
    if (windEl) windEl.textContent = (emptyMetric || data.current.windMs === '—') ? '—' : (String(data.current.windMs).replace('.', isEn ? '.' : ',') + (isEn ? ' m/s' : ' м/с'));
    if (humEl) humEl.textContent = (emptyMetric || data.current.hum === '—') ? '—' : (data.current.hum + '%');
    if (precipEl) precipEl.textContent = (emptyMetric || data.current.precip === '—') ? '—' : (String(data.current.precip).replace('.', isEn ? '.' : ',') + (isEn ? ' mm' : ' мм'));
    if (pressureEl) pressureEl.textContent = (emptyMetric || data.current.pressure === '—') ? '—' : (data.current.pressure + (isEn ? ' mmHg' : ' мм'));

    renderForecastDays(days, lang);

    const providerTag = document.querySelector('.forecast-service-tag');
    if (providerTag) providerTag.textContent = getWeatherProviderLabel(data, isEn);
    const providerBadge = document.getElementById('weather-card-badge');
    if (providerBadge) {
        providerBadge.className = 'weather-status-badge' + (data.isOffline ? ' badge-offline' : '');
        providerBadge.textContent = getWeatherBadgeLabel(data, isEn);
    }

    const timeEl = document.getElementById('weather-time');
    if (timeEl) timeEl.textContent = formatWeatherUpdatedLabel(data, isEn);
}

/* ==========================================================================
   БЛОКИРОВКА ПРОКРУТКИ СТРАНИЦЫ ПОД МОДАЛЬНЫМ ОКНОМ (iOS-БЕЗОПАСНАЯ)
   Раньше здесь хватало `body { overflow:hidden; touch-action:none }`, но от этого
   на телефоне страница дёргалась: смена touch-action и пересчёт раскладки на всю
   длину документа, а внутренние списки окна (прогноз) переставали прокручиваться
   пальцем. Теперь страница фиксируется со сдвигом на текущую позицию прокрутки,
   а после закрытия позиция восстанавливается — визуально ничего не прыгает.
   ========================================================================== */
let pageScrollLock = null;

function anyModalActive() {
    return !!document.querySelector('.passport-modal-backdrop.active, .weather-modal-backdrop.active, #mobile-nav-panel.open, #privacy-modal.active, #sources-modal.active');
}

function lockPageScroll() {
    if (pageScrollLock) return;
    const body = document.body;
    const y = window.scrollY || document.documentElement.scrollTop || 0;
    pageScrollLock = {
        y: y,
        position: body.style.position,
        top: body.style.top,
        width: body.style.width,
        overflow: body.style.overflow
    };
    body.style.position = 'fixed';
    body.style.top = `-${y}px`;
    body.style.width = '100%';
    body.style.overflow = 'hidden';
    body.classList.add('modal-open');
}
window.lockPageScroll = lockPageScroll;

function unlockPageScroll(force = false) {
    const body = document.body;
    if (!pageScrollLock) {
        if (force) body.classList.remove('modal-open');
        return;
    }
    if (!force && anyModalActive()) return;
    const saved = pageScrollLock;
    pageScrollLock = null;
    Object.assign(body.style, {
        position: saved.position,
        top: saved.top,
        width: saved.width,
        overflow: saved.overflow
    });
    body.classList.remove('modal-open');
    try {
        window.scrollTo({ top: saved.y, left: 0, behavior: 'instant' });
    } catch (e) {
        window.scrollTo(0, saved.y);
    }
}
window.unlockPageScroll = unlockPageScroll;

let lastWeatherDialogTrigger = null;
function openWeatherModal() {
    const lang = typeof currentLang !== 'undefined' ? currentLang : 'ru';
    updateWeatherDisplay(lang);

    const modal = document.getElementById('weather-modal-backdrop');
    if (!modal) return;
    refreshStaleWeather();
    lastWeatherDialogTrigger = document.activeElement;
    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    lockPageScroll();
    const dialog = modal.querySelector('[role="dialog"]') || modal;
    if (!dialog.hasAttribute('tabindex')) dialog.setAttribute('tabindex', '-1');
    const firstFocusable = dialog.querySelector('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])');
    // preventScroll: иначе браузер на телефоне подкручивает страницу к элементу фокуса.
    // Helper ждёт фактической visibility, а не предполагает её через фиксированные 50 мс.
    window.kufFocusWhenVisible(modal, firstFocusable || dialog);
}
window.openWeatherModal = openWeatherModal;

function closeWeatherModal() {
    const modal = document.getElementById('weather-modal-backdrop');
    if (modal) {
        modal.classList.remove('active');
        modal.setAttribute('aria-hidden', 'true');
    }
    unlockPageScroll();
    if (lastWeatherDialogTrigger && document.contains(lastWeatherDialogTrigger)) {
        try { lastWeatherDialogTrigger.focus({ preventScroll: true }); } catch (e) { lastWeatherDialogTrigger.focus(); }
    }
    lastWeatherDialogTrigger = null;
}
window.closeWeatherModal = closeWeatherModal;

function handleWeatherBackdropClick(e) {
    if (e.target && e.target.id === 'weather-modal-backdrop') {
        closeWeatherModal();
    }
}
window.handleWeatherBackdropClick = handleWeatherBackdropClick;

document.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab') return;
    const modal = document.querySelector('.weather-modal-backdrop.active');
    if (!modal) return;
    const items = Array.from(modal.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'))
        .filter(el => el.offsetParent !== null || el === document.activeElement);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
    }
});

let weatherToastTimer = null;
function showWeatherToast(message) {
    if (typeof window.showToast === 'function') {
        window.showToast(message);
        return;
    }
    let toast = document.getElementById('weather-refresh-toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'weather-refresh-toast';
        toast.className = 'weather-refresh-toast';
        toast.setAttribute('role', 'status');
        toast.setAttribute('aria-live', 'polite');
        document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(weatherToastTimer);
    weatherToastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
}

async function refreshWeatherWithAnimation() {
    const icon = document.getElementById('weather-refresh-icon');
    const text = document.getElementById('weather-refresh-text');
    const badge = document.getElementById('weather-card-badge');
    const btn = document.getElementById('btn-refresh-weather');
    // Язык могли сменить, пока шёл запрос, поэтому каждый раз берём текущий.
    const pick = (ru, en) => ((typeof currentLang !== 'undefined' && currentLang === 'en') ? en : ru);

    if (icon) icon.classList.add('spinning');
    if (btn) {
        btn.disabled = true;
        btn.style.pointerEvents = 'none';
    }
    if (text) text.textContent = pick('Обновление...', 'Updating...');
    if (badge) {
        badge.className = 'weather-status-badge badge-loading';
        badge.textContent = pick('● Загрузка...', '● Loading...');
    }

    const minDelay = new Promise(resolve => setTimeout(resolve, 700));

    try {
        await Promise.all([fetchKrasnoufimskWeather(), minDelay]);
        if (cachedWeatherState && !cachedWeatherState.isOffline) {
            showWeatherToast(pick('✅ Прогноз погоды успешно обновлён!', '✅ Weather forecast updated!'));
        } else if (cachedWeatherState && cachedWeatherState.isCached) {
            showWeatherToast(pick('⚠️ Нет связи с сервером. Показан последний сохранённый прогноз',
                '⚠️ Offline: showing the last saved forecast'));
        } else {
            showWeatherToast(pick('⚠️ Нет связи с сервером. Показан базовый сезонный прогноз',
                '⚠️ Offline: baseline seasonal forecast shown'));
        }
    } catch (err) {
        console.error('Weather refresh error:', err);
        showWeatherToast(pick('⚠️ Не удалось обновить погоду', '⚠️ Failed to update weather'));
    } finally {
        if (icon) icon.classList.remove('spinning');
        if (btn) {
            btn.disabled = false;
            btn.style.pointerEvents = 'auto';
        }
        if (text) text.textContent = pick('Обновить', 'Refresh');
        // Данные могли не измениться. Сбрасываем ключ, иначе окно не перерисуется
        // и значок останется в состоянии «Загрузка…».
        weatherRenderKey = null;
        updateWeatherDisplay(pick('ru', 'en'));
    }
}

// Met.no отдаёт давление на уровне моря, Open-Meteo — у поверхности. Чтобы оба
// источника показывали одно и то же, приводим значение Met.no к высоте города.
function seaLevelToStationPressure(seaLevelHpa, altitudeM, tempC) {
    return seaLevelHpa * Math.exp(-altitudeM / (29.27 * (tempC + 273.15)));
}

const KRASNOUFIMSK_UTC_OFFSET_MS = 5 * 60 * 60 * 1000;

// Дата и час по времени Красноуфимска (UTC+5) независимо от часового пояса посетителя.
function toKrasnoufimskTime(isoTime) {
    const local = new Date(new Date(isoTime).getTime() + KRASNOUFIMSK_UTC_OFFSET_MS);
    return { date: local.toISOString().slice(0, 10), hour: local.getUTCHours() };
}

function krasnoufimskToday() {
    return toKrasnoufimskTime(Date.now()).date;
}

// Одновременные вызовы (загрузка страницы, открытие окна, «Обновить») ждут один запрос.
let weatherRequest = null;
function fetchKrasnoufimskWeather() {
    if (!weatherRequest) {
        weatherRequest = requestKrasnoufimskWeather().finally(() => { weatherRequest = null; });
    }
    return weatherRequest;
}

// Вкладка может быть открыта часами. Прогноз старше 30 минут запрашиваем заново,
// когда человек возвращается на вкладку, открывает окно погоды или появляется связь.
const WEATHER_MAX_AGE_MS = 30 * 60 * 1000;
function refreshStaleWeather() {
    if (!cachedWeatherState || document.hidden || navigator.onLine === false) return;
    const age = Date.now() - cachedWeatherState.timestamp;
    if (!cachedWeatherState.isOffline && age >= 0 && age < WEATHER_MAX_AGE_MS) return;
    fetchKrasnoufimskWeather();
}
document.addEventListener('visibilitychange', refreshStaleWeather);
window.addEventListener('online', refreshStaleWeather);
setInterval(refreshStaleWeather, WEATHER_MAX_AGE_MS / 2);

async function requestKrasnoufimskWeather() {
    const lat = 56.6167;
    const lon = 57.7667;
    const baseUrl = `https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${lat}&lon=${lon}`;

    try {
        const metCtrl = new AbortController();
        const metTimer = setTimeout(() => metCtrl.abort(), 7000);
        let response;
        try {
            response = await fetch(baseUrl, { signal: metCtrl.signal, credentials: 'omit', referrerPolicy: 'no-referrer' });
        } finally {
            clearTimeout(metTimer);
        }
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        const ts = data.properties && data.properties.timeseries;
        if (!ts || !ts.length) throw new Error('Empty weather API response');

        const cur = ts[0];
        const d = cur.data.instant.details;
        const temp = Math.round(d.air_temperature);
        const windMs = d.wind_speed.toFixed(1);
        const hum = Math.round(d.relative_humidity);
        const coords = data.geometry && data.geometry.coordinates;
        const altitude = coords && Number.isFinite(coords[2]) ? coords[2] : 215;
        const pressure = Math.round(seaLevelToStationPressure(d.air_pressure_at_sea_level || 1013.25, altitude, d.air_temperature) * 0.750062);
        const feels = Math.round(d.air_temperature - (d.wind_speed > 3 ? d.wind_speed * 0.5 : 0));

        let precip = '0.0';
        let curCode = 'partlycloudy_day';
        if (cur.data.next_1_hours) {
            precip = (cur.data.next_1_hours.details.precipitation_amount || 0).toFixed(1);
            curCode = cur.data.next_1_hours.summary.symbol_code || 'partlycloudy_day';
        } else if (cur.data.next_6_hours) {
            precip = (cur.data.next_6_hours.details.precipitation_amount || 0).toFixed(1);
            curCode = cur.data.next_6_hours.summary.symbol_code || 'partlycloudy_day';
        }

        const dayGroups = {};
        ts.forEach(item => {
            const dStr = toKrasnoufimskTime(item.time).date;
            if (!dayGroups[dStr]) dayGroups[dStr] = [];
            dayGroups[dStr].push(item);
        });

        const distinctDates = Object.keys(dayGroups).slice(0, 7);
        const daysList = distinctDates.map(dStr => {
            const points = dayGroups[dStr];
            const temps = points.map(p => p.data.instant.details.air_temperature);
            const high = Math.round(Math.max(...temps));
            const low = Math.round(Math.min(...temps));
            // Значок дня берём по точке, ближайшей к местному полудню.
            const noonGap = p => Math.abs(toKrasnoufimskTime(p.time).hour - 12);
            const chosen = points.reduce((best, p) => (noonGap(p) < noonGap(best) ? p : best), points[0]);
            const code = (chosen.data.next_1_hours && chosen.data.next_1_hours.summary.symbol_code) ||
                (chosen.data.next_6_hours && chosen.data.next_6_hours.summary.symbol_code) ||
                (chosen.data.next_12_hours && chosen.data.next_12_hours.summary.symbol_code) ||
                'partlycloudy_day';
            return {
                dateStr: dStr,
                dateObj: new Date(dStr + 'T12:00:00'),
                high,
                low,
                wmo: getMetInfo(code),
                symCode: code
            };
        });

        cachedWeatherState = {
            current: { temp, feels, windMs, hum, precip, pressure, wmo: getMetInfo(curCode), code: curCode },
            daysList,
            timeStr: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
            timestamp: Date.now(),
            provider: 'met.no',
            isOffline: false,
            isCached: false
        };
        saveWeatherCache(cachedWeatherState);
        updateWeatherDisplay(typeof currentLang !== 'undefined' ? currentLang : 'ru');
    } catch (e) {
        try {
            const openMeteoUrl = 'https://api.open-meteo.com/v1/forecast?latitude=56.6160&longitude=57.7660&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,surface_pressure,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=Asia%2FYekaterinburg';
            const omCtrl = new AbortController();
            const omTimer = setTimeout(() => omCtrl.abort(), 7000);
            let omRes;
            try {
                omRes = await fetch(openMeteoUrl, { signal: omCtrl.signal, credentials: 'omit', referrerPolicy: 'no-referrer' });
            } finally {
                clearTimeout(omTimer);
            }
            if (omRes.ok) {
                const omData = await omRes.json();
                const cur = omData.current;
                const wmoMap = {
                    0: 'clearsky_day', 1: 'fair_day', 2: 'partlycloudy_day', 3: 'cloudy',
                    45: 'fog', 48: 'fog', 51: 'lightrain', 53: 'rain', 55: 'heavyrain',
                    56: 'freezingdrizzle', 57: 'freezingdrizzle',
                    61: 'lightrain', 63: 'rain', 65: 'heavyrain',
                    66: 'freezingrain', 67: 'freezingrain', 71: 'lightsnow',
                    73: 'snow', 75: 'heavysnow', 77: 'snowgrains',
                    80: 'lightrainshowers', 81: 'rainshowers', 82: 'heavyrainshowers',
                    85: 'lightsnowshowers', 86: 'snowshowers',
                    95: 'rainandthunder', 96: 'hailandthunder', 99: 'hailandthunder'
                };
                const metCode = wmoMap[cur.weather_code] || 'partlycloudy_day';
                const daysList = (omData.daily && omData.daily.time)
                    ? omData.daily.time.slice(0, 7).map((dStr, idx) => {
                        const code = wmoMap[omData.daily.weather_code[idx]] || 'partlycloudy_day';
                        return {
                            dateStr: dStr,
                            dateObj: new Date(dStr + 'T12:00:00'),
                            high: Math.round(omData.daily.temperature_2m_max[idx]),
                            low: Math.round(omData.daily.temperature_2m_min[idx]),
                            wmo: getMetInfo(code),
                            symCode: code
                        };
                    })
                    : getFallbackDaysList(getNaturalSeason());

                cachedWeatherState = {
                    current: {
                        temp: Math.round(cur.temperature_2m),
                        feels: Math.round(cur.apparent_temperature),
                        windMs: (cur.wind_speed_10m / 3.6).toFixed(1),
                        hum: cur.relative_humidity_2m,
                        precip: (cur.precipitation || 0).toFixed(1),
                        pressure: Math.round(cur.surface_pressure * 0.750062),
                        wmo: getMetInfo(metCode),
                        code: metCode
                    },
                    daysList,
                    timeStr: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
                    timestamp: Date.now(),
                    provider: 'Open-Meteo',
                    isOffline: false,
                    isCached: false
                };
                saveWeatherCache(cachedWeatherState);
                updateWeatherDisplay(typeof currentLang !== 'undefined' ? currentLang : 'ru');
                return;
            }
        } catch (omErr) {
            console.warn('Open-Meteo fallback notice:', omErr);
        }

        const restoredWeather = restoreWeatherCache();
        if (restoredWeather) {
            cachedWeatherState = restoredWeather;
            updateWeatherDisplay(typeof currentLang !== 'undefined' ? currentLang : 'ru');
            return;
        }

        const season = getNaturalSeason();
        const seasonalData = {
            winter: { temp: -10, sym: 'snow', wind: '4.2', hum: '82', precip: '1.2', pressure: 755 },
            spring: { temp: 8, sym: 'partlycloudy', wind: '3.4', hum: '65', precip: '0.0', pressure: 750 },
            summer: { temp: 22, sym: 'clearsky', wind: '2.5', hum: '55', precip: '0.0', pressure: 748 },
            autumn: { temp: 6, sym: 'rain', wind: '4.0', hum: '78', precip: '2.1', pressure: 746 }
        }[season] || { temp: 8, sym: 'partlycloudy', wind: '3.0', hum: '65', precip: '0.0', pressure: 750 };

        cachedWeatherState = {
            current: {
                temp: seasonalData.temp,
                feels: seasonalData.temp,
                windMs: seasonalData.wind,
                hum: seasonalData.hum,
                precip: seasonalData.precip,
                pressure: seasonalData.pressure,
                wmo: getMetInfo(seasonalData.sym),
                code: seasonalData.sym
            },
            daysList: getFallbackDaysList(season),
            timeStr: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
            provider: 'baseline',
            isOffline: true
        };
        updateWeatherDisplay(typeof currentLang !== 'undefined' ? currentLang : 'ru');
    }
}

/* ==========================================================================
   ОБЩАЯ ЗАГРУЗКА PDFMAKE (СНАЧАЛА ЛОКАЛЬНО ДЛЯ ОФЛАЙНА, ЗАТЕМ CDN С SRI)
   ========================================================================== */
function loadScriptWithIntegrity(src, integrity) {
    return new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = src;
        if (integrity) {
            script.integrity = integrity;
            script.crossOrigin = 'anonymous';
            script.referrerPolicy = 'no-referrer';
        }
        script.onload = () => resolve();
        script.onerror = () => reject(new Error('Failed to load ' + src));
        document.head.appendChild(script);
    });
}

/* E2 · WCAG 2.5.3 «Label in Name»: доступное имя должно содержать видимый текст.
   Собираем aria-label из фактически отрисованного текста кнопки + пояснения,
   чтобы голосовое управление («нажми 1736», «нажми Погода») работало.
   v218: innerText заменён на textContent и чтение/запись разведены по двум
   фазам. innerText заставляет браузер пересчитать раскладку (forced reflow)
   при каждом обращении внутри цикла — Lighthouse показывал 113 мс на главной
   и 14 мс на планировщике именно здесь (shared.js:877). textContent раскладку
   не трогает, поэтому весь проход теперь стоит доли миллисекунды. Компромисс:
   textContent видит и скрытый текст, тогда как innerText — только видимый;
   для кнопок шапки, которые здесь обрабатываются, это не меняет результат. */
function syncAccessibleNames() {
    const en = (typeof currentLang !== 'undefined' && currentLang === 'en');
    const targets = [
        ['#weather-pill', 'открыть прогноз погоды на 7 дней', 'open the 7-day weather forecast'],
        ['#achieve-btn', 'паспорт исследователя и достижения', 'explorer passport and achievements'],
        ['#lang-switch-btn', 'переключить язык', 'switch language'],
        ['#btn-lang-toggle', 'переключить язык', 'switch language'],
        ['#btn-season-toggle', 'выбрать сезонное оформление', 'choose a seasonal theme'],
        ['.btn-home-pill', 'вернуться на главный портал города', 'return to the main city guide'],
        ['.sights-map-btn-reset', 'показать все объекты карты', 'show all map objects'],
        ['#sights-custom-trigger', 'открыть список достопримечательностей', 'open the attractions list'],
        ['a.logo-group', 'перейти на главную страницу', 'go to the main page']
    ];
    // Фаза 1 — только чтение: собираем пары (элемент, видимый текст).
    const pending = [];
    targets.forEach(function (item) {
        const base = en ? item[2] : item[1];
        document.querySelectorAll(item[0]).forEach(function (el) {
            const visible = (el.textContent || '').replace(/\s+/g, ' ').trim();
            if (visible) pending.push([el, visible + ' — ' + base]);
        });
    });
    // Фаза 2 — только запись: выставляем aria-label одним пакетом.
    pending.forEach(function (pair) {
        pair[0].setAttribute('aria-label', pair[1]);
    });
}
window.syncAccessibleNames = syncAccessibleNames;

async function ensurePdfMakeLoaded() {
    if (typeof pdfMake !== 'undefined') return;
    try {
        await loadScriptWithIntegrity('vendor/pdfmake.min.js');
        await loadScriptWithIntegrity('vendor/vfs_fonts.js');
    } catch (localErr) {
        await loadScriptWithIntegrity(
            'https://cdnjs.cloudflare.com/ajax/libs/pdfmake/0.2.7/pdfmake.min.js',
            'sha512-a9NgEEK7tsCvABL7KqtUTQjl69z7091EVPpw5KxPlZ93T141ffe1woLtbXTX+r2/8TtTvRX/v4zTL2UlMUPgwg=='
        );
        await loadScriptWithIntegrity(
            'https://cdnjs.cloudflare.com/ajax/libs/pdfmake/0.2.7/vfs_fonts.js',
            'sha512-pAoMgvsSBQTe8P3og+SAnjILwnti03Kz92V3Mxm0WOtHuA482QeldNM5wEdnKwjOnQ/X11IM6Dn3nbmvOz365g=='
        );
    }
}

/* ==========================================================================
   ОБЩИЙ ПОЛНОЭКРАННЫЙ ПРОСМОТР — KufViewer (диплом A4 и карта)

   Одна оболочка и одна логика на два окна:
     • кнопки «−» / «+» с шагом 25 % и подпись текущего масштаба;
     • сброс на 100 % («по размеру экрана») отдельной кнопкой;
     • зум колесом мыши внутри окна (страница под окном не прокручивается);
     • перетаскивание мышью (drag-to-pan, курсоры grab / grabbing) и пальцем;
     • закрытие по крестику, Esc и клику по затемнённому фону.

   Два режима работы:
     mode: 'image' — обычная картинка (лист диплома): масштаб меняет ширину
                     изображения, края достаются прокруткой окна просмотра;
     mode: 'map'   — живая карта Leaflet: контейнер карты на время просмотра
                     переезжает в окно, масштаб задаётся карте (дробный зум),
                     панорамирование делает сама карта — остаётся «родное»
                     перетаскивание мышью и пальцем, маркеры и всплывашки.

   Использование:
     var v = KufViewer.create({ modal: 'cert-zoom-modal', stage: 'cert-zoom-viewport',
                                img: 'cert-zoom-img', mode: 'image' });
     v.open(); v.close();
   ========================================================================== */
(function () {
    'use strict';

    var DEFAULTS = { min: 0.5, max: 3, step: 0.25 };

    function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }
    function resolve(el) { return typeof el === 'string' ? document.getElementById(el) : (el || null); }

    function create(opts) {
        opts = opts || {};
        var modal = resolve(opts.modal);
        if (!modal) return null;

        var mode = opts.mode === 'map' ? 'map' : 'image';
        var stage = resolve(opts.stage) || modal.querySelector('[data-viewer-stage]');
        var img = mode === 'image' ? (resolve(opts.img) || (stage && stage.querySelector('img'))) : null;
        if (mode === 'image' && stage) stage.classList.add('kuf-viewer-stage--image');
        var levelEl = resolve(opts.level) || modal.querySelector('[data-viewer-level]');
        var min = opts.min || DEFAULTS.min;
        var max = opts.max || DEFAULTS.max;
        var step = opts.step || DEFAULTS.step;
        // На больших масштабах шаг можно увеличить: 25 % до 400 %, дальше крупнее.
        var stepLarge = opts.stepLarge || 0;
        var stepLargeFrom = opts.stepLargeFrom || 4;

        function currentStep() {
            return (stepLarge && scale >= stepLargeFrom) ? stepLarge : step;
        }

        var scale = 1;
        var opened = false;
        var returnFocus = null;
        var map = null;
        var mapSlot = null;
        var baseZoom = 0;
        var baseCenter = null;
        var mapSession = null;    // центр/zoom/popup пользователя между открытиями; ↻ сбрасывает явно
        var initialHomeSettle = false; // повторная подгонка размеров только при первом открытии
        var intentVersion = 0;    // новые действия пользователя не перезаписываются отложенными open passes
        var openIntentVersion = 0;
        var prevZoomSnap = 1;
        var prevMaxZoom = null;
        var prevScrollWheelEnabled = false;
        var syncing = false;      // защита от рекурсии в обработчиках zoom/zoomend
        var cancelHome = null;    // отмена незавершённого animated reset
        var mapSizeGeneration = 0;
        var mapSizeRaf = null;
        var mapSizeTimers = [];
        var drag = null;
        var touchPointers = [];
        var pinch = null;

        function maxScale() {
            if (mode !== 'map' || !map) return max;
            var absoluteMaxZoom = map.getMaxZoom();
            if (typeof absoluteMaxZoom !== 'number' || !isFinite(absoluteMaxZoom)) return max;
            // Действуют оба предела: настроенный процент от домашнего обзора
            // и абсолютный maxZoom Leaflet. Так 9000 % остаются жёстким потолком,
            // а карта не выходит за собственные границы даже на узком экране.
            var absoluteScale = Math.pow(2, absoluteMaxZoom - baseZoom);
            return Math.max(min, Math.min(max, absoluteScale));
        }

        function alignMapMaxZoom() {
            if (mode !== 'map' || !map || !(max > 0) || !isFinite(max)) return;
            // Leaflet zoom логарифмический, а max — линейный масштаб. При home
            // zoom 15 и maxZoom 20 было бы доступно лишь 2^5 = 3200 %. Во время
            // полноэкранного просмотра разрешаем ровно нужный absolute zoom,
            // чтобы 9000 % были достижимы; относительный clamp остаётся главным.
            var requiredMaxZoom = baseZoom + Math.log2(max);
            var currentMaxZoom = map.getMaxZoom();
            if (!isFinite(requiredMaxZoom) || typeof currentMaxZoom !== 'number') return;
            if (currentMaxZoom < requiredMaxZoom) {
                try { map.setMaxZoom(requiredMaxZoom); } catch (e) {}
            }
        }

        function setLevel() {
            if (levelEl) levelEl.textContent = Math.round(scale * 100) + ' %';
        }

        /* ---------- режим «картинка» ---------- */
        function applyImage() {
            if (!img || !stage) return;
            var nw = img.naturalWidth || 2480;
            var nh = img.naturalHeight || Math.round(nw * 1754 / 2480);
            // 100 % — «лист целиком в окне»: вписываем и по ширине, и по высоте.
            var availW = Math.max(160, stage.clientWidth - 20);
            var availH = Math.max(120, stage.clientHeight - 20);
            var fit = Math.min(Math.min(availW, nw), availH * (nw / nh));
            img.style.width = Math.round(fit * scale) + 'px';
            img.style.maxWidth = 'none';
            img.style.height = 'auto';
            syncCursor();
        }

        function syncCursor() {
            if (mode !== 'image' || !stage) return;
            var pannable = stage.scrollWidth > stage.clientWidth + 1 ||
                           stage.scrollHeight > stage.clientHeight + 1;
            stage.classList.toggle('is-pannable', pannable);
        }

        /* ---------- режим «карта» ---------- */
        function applyMap() {
            if (!map) return;
            // Карте не нужен целочисленный зум: дробный уровень даёт ровно +25 %
            // линейного масштаба, а тайлы остаются «своими» — без мыла от CSS-scale.
            var z = clamp(baseZoom + Math.log2(scale), map.getMinZoom(), map.getMaxZoom());
            glideTo(z);
            scale = Math.pow(2, z - baseZoom);  // фактический масштаб после ограничений
        }

        /* Плавный переход к новому масштабу. setZoom({ animate: false }) на каждый
           щелчок колеса выбрасывал все плитки: карта становилась серой, а быстрая
           прокрутка ставила в очередь сотни перерисовок и могла подвесить страницу.
           Теперь шаги складываются в одну цель, камера идёт к ней по одному сдвигу
           на кадр (так же Leaflet двигает карту при щипке), а прежние плитки
           остаются на экране, пока не нарисованы новые. */
        var glide = null;   // { map, center, target, frame, last }

        function moveMapTo(m, center, zoom, finish) {
            var previousSyncing = syncing;
            var allowed = typeof m._limitCenter === 'function'
                ? m._limitCenter(center, zoom, m.options.maxBounds) : center;
            syncing = true;
            try {
                if (!finish) {
                    m._move(allowed, zoom, { pinch: true, round: false });
                } else {
                    var changed = m.getZoom() !== zoom;
                    m._move(allowed, zoom);
                    // Обычное событие zoom снова разрешает слою убирать старые плитки.
                    if (!changed) m.fire('zoom');
                    m._moveEnd(true);
                }
            } finally { syncing = previousSyncing; }
        }

        function glideFrame(now) {
            var g = glide;
            if (!g) return;
            var dt = Math.min(200, Math.max(1, now - (g.last || now - 16)));
            g.last = now;
            var zoom = g.map.getZoom();
            var rest = g.target - zoom;
            if (g.instant || Math.abs(rest) < 0.004) { finishGlide(); return; }
            moveMapTo(g.map, g.center, zoom + rest * (1 - Math.exp(-dt / 70)), false);
            if (glide === g) g.frame = requestAnimationFrame(glideFrame);
        }

        function glideTo(zoom) {
            var m = map;
            if (glide && glide.map !== m) finishGlide();
            if (!glide) {
                if (Math.abs(m.getZoom() - zoom) < 0.0001) return;
                if (typeof m._move !== 'function' || typeof m._moveStart !== 'function' ||
                    typeof m._moveEnd !== 'function' || typeof requestAnimationFrame !== 'function') {
                    syncing = true;
                    try { m.setZoom(zoom, { animate: false }); } finally { syncing = false; }
                    return;
                }
                if (typeof m._stop === 'function') m._stop();
                if (m._animatingZoom && typeof m._onZoomTransitionEnd === 'function') m._onZoomTransitionEnd();
                var reduced = false;
                try { reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
                glide = { map: m, center: m.getCenter(), target: zoom, frame: null, last: 0, instant: reduced };
                var previousSyncing = syncing;
                syncing = true;
                try { m._moveStart(true, false); } finally { syncing = previousSyncing; }
                glide.frame = requestAnimationFrame(glideFrame);
            }
            glide.target = zoom;
        }

        // Сразу завершает переход: перед перетаскиванием, сбросом и закрытием окна.
        function finishGlide() {
            var g = glide;
            if (!g) return;
            glide = null;
            if (g.frame !== null) cancelAnimationFrame(g.frame);
            moveMapTo(g.map, g.center, g.target, true);
        }

        /* «Домашний» вид карты: 100 % = общий охват всех объектов.
           Что именно охватить, решает страница (opts.fitHome) — она знает про
           метки; без неё возвращаемся к камере, снятой при открытии окна. */
        function applyHome(animate) {
            if (mode !== 'map' || !map) return;
            // Предыдущий reset не должен завершиться уже после нового действия
            // пользователя и перезаписать его масштаб/базовый zoom.
            if (cancelHome) cancelHome();
            finishGlide();
            var m = map;
            var done = false;
            var timer = null;
            var finish = function () {
                if (done || map !== m) return;
                done = true;
                if (timer) clearTimeout(timer);
                timer = null;
                try { m.off('moveend', finish); } catch (e) {}
                if (cancelHome === cancel) cancelHome = null;
                // Leaflet may leave a fractional map-pane transform after an
                // animated fractional zoom. In that state getCenter() derives
                // a slightly different center from the rounded pixel origin.
                // Reapply the same home fit once, synchronously, before saving
                // the base/session; the visible animation itself is unchanged.
                if (animate) {
                    syncing = true;
                    try {
                        if (typeof opts.fitHome === 'function') opts.fitHome(m, false);
                        else if (baseCenter) m.setView(baseCenter, baseZoom, { animate: false, reset: true });
                    } catch (e) {}
                }
                baseZoom = m.getZoom();
                baseCenter = m.getCenter();
                syncing = true;
                alignMapMaxZoom();
                syncing = false;
                scale = 1;
                // Явный ↻ (и initial home-fit) становится новой сохранённой
                // базой. Иначе следующее открытие вернуло бы старый popup/zoom.
                if (mapSession) mapSession = captureMapSession(m);
                setLevel();
            };
            var cancel = function () {
                if (done) return;
                done = true;
                if (timer) clearTimeout(timer);
                timer = null;
                try { m.off('moveend', finish); } catch (e) {}
                if (cancelHome === cancel) cancelHome = null;
                syncing = false;
            };
            cancelHome = cancel;
            syncing = !!animate;   // во время анимации проценты не пересчитываем
            // Регистрируем moveend ДО fitHome: при отключённой анимации Leaflet
            // может завершить переход синхронно, и поздний once остался бы висеть
            // до следующего действия пользователя. Таймер — только страховка;
            // finish/cancel взаимно исключают повторное выполнение.
            if (animate) {
                try { m.once('moveend', finish); } catch (e) {}
                timer = setTimeout(finish, 900);
            }
            if (typeof opts.fitHome === 'function') {
                try { opts.fitHome(m, !!animate); } catch (e) { cancel(); }
            } else if (baseCenter) {
                m.setView(baseCenter, baseZoom, { animate: !!animate });
            }
            if (!animate) finish();
        }

        /* Пользователь может приблизить карту пальцем (pinch) или клавиатурой —
           тогда подпись процентов должна честно следовать за картой, а выход за
           настроенные для этого окна границы масштаба — откатываться назад. */
        function syncScaleFromMap() {
            if (!map || !opened || syncing) return;
            var s = Math.pow(2, map.getZoom() - baseZoom);
            var clamped = clamp(s, min, maxScale());
            if (Math.abs(clamped - s) > 0.005) {
                // Без setZoom: он сбрасывал бы все плитки на каждом кадре щипка.
                try { moveMapTo(map, map.getCenter(), baseZoom + Math.log2(clamped), false); } catch (e) {}
                s = clamped;
            }
            scale = s;
            setLevel();
        }

        function guardScheduledHomeAnimation(m) {
            // fitBounds({animate:true}) в Leaflet 1.9.4 сначала ставит rAF, и
            // только в нём вызывает _animateZoom. Если intent пришёл в этом окне,
            // public stop() уже завершил наш reset, но не может отменить тот rAF.
            // Перехватываем именно следующий старый callback: к моменту его запуска
            // обработчик нового intent уже отработал, поэтому сохраняем текущие
            // center/zoom/popup вместо старого home target. Cleanup rAF поставлен
            // после callback Leaflet и снимает wrapper даже если transition не начался.
            if (!m || typeof m._animateZoom !== 'function' || typeof m._onZoomTransitionEnd !== 'function') return;
            if (m._animateZoom._kufScheduledHomeGuard) return;
            var original = m._animateZoom;
            var wrapper = function (center, zoom, animate, noUpdate) {
                if (m._animateZoom === wrapper) m._animateZoom = original;
                var currentCenter = m.getCenter();
                var currentZoom = m.getZoom();
                var currentScale = scale;
                var previousSyncing = syncing;
                syncing = true;
                try {
                    // Балансируем zoomstart старого callback и сразу завершаем
                    // no-op transition на уже выбранном пользователем view.
                    original.call(m, currentCenter, currentZoom, animate, noUpdate);
                    if (m._animatingZoom) m._onZoomTransitionEnd();
                } catch (e) {}
                syncing = previousSyncing;
                scale = currentScale;
                setLevel();
            };
            wrapper._kufScheduledHomeGuard = true;
            m._animateZoom = wrapper;
            var cleanup = function () {
                if (m._animateZoom === wrapper) m._animateZoom = original;
            };
            if (typeof requestAnimationFrame === 'function') requestAnimationFrame(cleanup);
            else setTimeout(cleanup, 0);
        }

        function markUserIntent() {
            intentVersion += 1;
            // Первый home-fit заканчивается только пока пользователь ещё не
            // сделал более новое действие внутри уже открытого viewer.
            if (mode === 'map') {
                initialHomeSettle = false;
                if (cancelHome && map) {
                    var m = map;
                    var scheduled = !m._animatingZoom;
                    // В pinned Leaflet 1.9.4 zoom transition завершается через
                    // приватный callback, а public stop() не снимает
                    // _animatingZoom. Завершаем старый reset ДО обработчика
                    // нового действия: его finish больше не может перезаписать
                    // последующие zoom/popup, а отложенный timeout станет no-op.
                    if (m._animatingZoom && typeof m._onZoomTransitionEnd === 'function') {
                        m._onZoomTransitionEnd();
                    }
                    // Для pan-only reset используем public stop(); если callback
                    // всё ещё pending, отдельно снимаем наш moveend/timer guard.
                    if (cancelHome) {
                        if (typeof m.stop === 'function') m.stop();
                        if (cancelHome) cancelHome();
                    }
                    syncScaleFromMap();
                    if (scheduled) guardScheduledHomeAnimation(m);
                }
            }
        }

        function hiddenMapRestoreDeferred(m) {
            if (typeof opts.isMapHidden !== 'function') return false;
            try { return !!opts.isMapHidden(m); } catch (e) { return false; }
        }

        function cancelScheduledMapSize() {
            mapSizeGeneration += 1;
            if (mapSizeRaf !== null && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(mapSizeRaf);
            mapSizeRaf = null;
            mapSizeTimers.forEach(function (timer) { clearTimeout(timer); });
            mapSizeTimers = [];
        }

        function refreshMapSize(target, skipImmediateCameraReset) {
            // A new layout intent supersedes every older delayed pass. This is
            // essential on index, whose embedded map is visible after close and
            // therefore cannot rely on hiddenMapRestoreDeferred alone.
            cancelScheduledMapSize();
            var generation = mapSizeGeneration;
            var m = target || map;
            if (!m) return;
            var bump = function (skipCameraReset) {
                if (generation !== mapSizeGeneration) return;
                // A hidden Planner host does not need layout, camera or tile work.
                // This also covers size bumps scheduled before a close/reopen.
                if (hiddenMapRestoreDeferred(m)) return;
                var center = null;
                var zoom = null;
                var oldSize = null;
                try {
                    center = m.getCenter();
                    zoom = m.getZoom();
                    oldSize = m.getSize();
                    var container = m.getContainer();
                    var width = container ? container.clientWidth || 0 : oldSize.x;
                    var height = container ? container.clientHeight || 0 : oldSize.y;
                    // invalidateSize clears Leaflet's cached center even when
                    // nothing changed. The following reset then invalidates and
                    // recreates every Protomaps tile. Avoid that tile thrashing
                    // when the actual container geometry is unchanged.
                    if (oldSize && oldSize.x === width && oldSize.y === height) return;
                    m.invalidateSize({ pan: false });
                    var newSize = m.getSize();
                    // invalidateSize clears _lastCenter. With pan:false and a
                    // changed container size, getCenter() can otherwise derive
                    // a center shifted by half of the size delta (notably on
                    // phone orientation change). Restore the exact camera for
                    // both same-size and changed-size invalidations.
                    if (center && oldSize && newSize && !skipCameraReset) {
                        m.setView(center, zoom, { animate: false, reset: true });
                    }
                } catch (e) {}
            };
            bump(!!skipImmediateCameraReset);
            if (generation !== mapSizeGeneration) return;
            if (typeof requestAnimationFrame === 'function') {
                mapSizeRaf = requestAnimationFrame(function () {
                    if (generation === mapSizeGeneration) mapSizeRaf = null;
                    bump(false);
                });
            }
            mapSizeTimers.push(setTimeout(function () { bump(false); }, 120));
            mapSizeTimers.push(setTimeout(function () { bump(false); }, 320));
        }

        function openPopupLayer(m) {
            var found = null;
            if (!m || typeof m.eachLayer !== 'function') return null;
            m.eachLayer(function (layer) {
                if (found || !layer || typeof layer.isPopupOpen !== 'function') return;
                try { if (layer.isPopupOpen()) found = layer; } catch (e) {}
            });
            return found;
        }

        function restorePopupLayer(m, layer) {
            if (!m || !layer || typeof m.hasLayer !== 'function' || !m.hasLayer(layer)) return;
            var popup = null;
            var previousAutoPan = null;
            var changedAutoPan = false;
            try {
                if (typeof layer.isPopupOpen === 'function' && layer.isPopupOpen()) return;
                popup = typeof layer.getPopup === 'function' ? layer.getPopup() : null;
                // Восстановление карточки не должно само сдвигать сохранённую камеру.
                if (popup && popup.options) {
                    previousAutoPan = popup.options.autoPan;
                    popup.options.autoPan = false;
                    changedAutoPan = true;
                }
                if (typeof layer.openPopup === 'function') layer.openPopup();
            } catch (e) {}
            finally {
                if (changedAutoPan && popup && popup.options) popup.options.autoPan = previousAutoPan;
            }
        }

        function captureMapSession(m) {
            if (!m) return null;
            var center = m.getCenter();
            var derivedScale = Math.pow(2, m.getZoom() - baseZoom);
            if (!isFinite(derivedScale)) derivedScale = scale;
            return {
                center: { lat: center.lat, lng: center.lng },
                zoom: m.getZoom(),
                baseZoom: baseZoom,
                baseCenter: baseCenter ? { lat: baseCenter.lat, lng: baseCenter.lng } : { lat: center.lat, lng: center.lng },
                scale: clamp(derivedScale, min, maxScale()),
                selectedLayer: openPopupLayer(m),
                embedded: null
            };
        }

        function embeddedViewChanged(m, session) {
            if (!session || !session.embedded) return true;
            var center = m.getCenter();
            var saved = session.embedded.center;
            return Math.abs(center.lat - saved.lat) > 0.000001 ||
                Math.abs(center.lng - saved.lng) > 0.000001 ||
                Math.abs(m.getZoom() - session.embedded.zoom) > 0.000001 ||
                openPopupLayer(m) !== session.embedded.selectedLayer;
        }

        function restoreMapView(m, session) {
            if (!m || !session) return;
            baseZoom = session.baseZoom;
            baseCenter = session.baseCenter || session.center;
            syncing = true;
            alignMapMaxZoom();
            try { m.setView(session.center, session.zoom, { animate: false }); } catch (e) {}
            syncing = false;
            var derivedScale = Math.pow(2, m.getZoom() - baseZoom);
            scale = clamp(isFinite(derivedScale) ? derivedScale : session.scale, min, maxScale());
            setLevel();
            restorePopupLayer(m, session.selectedLayer);
        }

        function activateMap() {
            map = typeof opts.getMap === 'function' ? opts.getMap() : null;
            if (!map || !stage) return;
            var hadSession = !!mapSession;
            initialHomeSettle = !hadSession;
            prevMaxZoom = map.getMaxZoom();
            var el = map.getContainer();
            var currentCenter = map.getCenter();
            var currentZoom = map.getZoom();
            var currentSelected = openPopupLayer(map);

            // Если после закрытия пользователь уже изменил встроенную карту или
            // выбрал другой объект, этот новый intent важнее старой сессии.
            if (mapSession && embeddedViewChanged(map, mapSession)) {
                mapSession.center = { lat: currentCenter.lat, lng: currentCenter.lng };
                mapSession.zoom = currentZoom;
                mapSession.selectedLayer = currentSelected;
                var currentScale = Math.pow(2, currentZoom - mapSession.baseZoom);
                mapSession.scale = clamp(isFinite(currentScale) ? currentScale : 1, min, max);
            }
            if (hadSession) {
                baseZoom = mapSession.baseZoom;
                baseCenter = mapSession.baseCenter || mapSession.center;
                scale = mapSession.scale;
            } else {
                // До первого home-fit нужна временная база; applyHome ниже заменит
                // её фактическим общим охватом в уже видимом полноэкранном окне.
                baseZoom = currentZoom;
                baseCenter = { lat: currentCenter.lat, lng: currentCenter.lng };
                scale = 1;
            }
            prevZoomSnap = map.options.zoomSnap;
            try { prevScrollWheelEnabled = !!(map.scrollWheelZoom && map.scrollWheelZoom.enabled()); } catch (e) { prevScrollWheelEnabled = false; }
            mapSlot = document.createComment('kuf-viewer-map-slot');
            if (el.parentNode) el.parentNode.insertBefore(mapSlot, el);
            stage.appendChild(el);
            el.classList.add('kuf-viewer-map');
            try { map.options.zoomSnap = 0; } catch (e) {}
            try { map.scrollWheelZoom.disable(); } catch (e) {}
            try { map.doubleClickZoom.disable(); } catch (e) {}
            refreshMapSize(null, hadSession);
            if (hadSession) {
                restoreMapView(map, mapSession);
            } else {
                // Сохраняем прежний контракт первого открытия: общий вид и 100 %.
                // Автоматический home больше не вызывается при close/reopen.
                applyHome(false);
                mapSession = captureMapSession(map);
            }
            // zoom нужен во время pinch: одного zoomend недостаточно, Leaflet
            // иначе визуально уходит за предел и откатывается лишь после жеста.
            try { map.on('zoom zoomend', syncScaleFromMap); } catch (e) {}
        }

        function deactivateMap() {
            if (!map) return;
            // Also cancels pending work when a hidden Planner close defers all
            // new restoration and therefore does not call refreshMapSize below.
            cancelScheduledMapSize();
            if (cancelHome) cancelHome();
            finishGlide();
            var m = map;
            var session = captureMapSession(m);
            mapSession = session;
            var el = m.getContainer();
            try { m.off('zoom zoomend', syncScaleFromMap); } catch (e) {}
            el.classList.remove('kuf-viewer-map');
            if (prevMaxZoom !== null && m.getMaxZoom() !== prevMaxZoom) {
                try { m.setMaxZoom(prevMaxZoom); } catch (e) {}
            }
            prevMaxZoom = null;
            try { m.options.zoomSnap = prevZoomSnap; } catch (e) {}
            try {
                if (prevScrollWheelEnabled) m.scrollWheelZoom.enable();
                else m.scrollWheelZoom.disable();
            } catch (e) {}
            try { m.doubleClickZoom.enable(); } catch (e) {}

            // Сначала возвращаем живой контейнер на страницу. Никакого fitHome:
            // закрытие — это не команда сброса, поэтому центр/zoom/popup сохраняются.
            if (mapSlot && mapSlot.parentNode) mapSlot.parentNode.replaceChild(el, mapSlot);
            mapSlot = null;
            // Planner keeps its embedded host hidden until the next activation.
            // Defer hidden resize/camera/popup restoration instead of invalidating
            // Protomaps at the saved high zoom during close. Pending size bumps
            // use the same callback and become no-ops while the host is hidden.
            var deferHiddenRestore = hiddenMapRestoreDeferred(m);
            if (!deferHiddenRestore) {
                refreshMapSize(m, true);
                var embeddedZoom = clamp(session.zoom, m.getMinZoom(), m.getMaxZoom());
                syncing = true;
                try { m.setView(session.center, embeddedZoom, { animate: false }); } catch (e) {}
                syncing = false;
                restorePopupLayer(m, session.selectedLayer);
            }
            var embeddedCenter = m.getCenter();
            session.embedded = {
                center: { lat: embeddedCenter.lat, lng: embeddedCenter.lng },
                zoom: m.getZoom(),
                selectedLayer: openPopupLayer(m)
            };
            map = null;
        }

        /* ---------- масштаб ---------- */
        function captureImageCenter() {
            if (mode !== 'image' || !stage || !img) return null;
            var sr = stage.getBoundingClientRect();
            var ir = img.getBoundingClientRect();
            if (!ir.width || !ir.height) return null;
            var x = ((sr.left + sr.width / 2) - ir.left) / ir.width;
            var y = ((sr.top + sr.height / 2) - ir.top) / ir.height;
            var offsetX = (ir.left + ir.width / 2) - (sr.left + sr.width / 2);
            var offsetY = (ir.top + ir.height / 2) - (sr.top + sr.height / 2);
            // Rounded image widths and integer scroll positions can otherwise
            // accumulate a visible drift over repeated button presses. Snap only
            // an already centered view; an intentional pan beyond 2 px is kept.
            if (Math.abs(offsetX) <= 2) x = 0.5;
            if (Math.abs(offsetY) <= 2) y = 0.5;
            return { x: clamp(x, 0, 1), y: clamp(y, 0, 1) };
        }

        function restoreImageCenter(anchor) {
            if (!anchor || !stage || !img) return;
            var sr = stage.getBoundingClientRect();
            var ir = img.getBoundingClientRect();
            var currentX = ir.left + anchor.x * ir.width;
            var currentY = ir.top + anchor.y * ir.height;
            // Reading geometry after applyImage forces layout, so these deltas
            // include flex margin:auto and the browser's new scroll extent.
            stage.scrollLeft += currentX - (sr.left + sr.width / 2);
            stage.scrollTop += currentY - (sr.top + sr.height / 2);
        }

        function setScale(next) {
            var imageCenter = mode === 'image' ? captureImageCenter() : null;
            scale = clamp(typeof next === 'number' ? next : 1, min, maxScale());
            if (mode === 'map') applyMap();
            else {
                applyImage();
                restoreImageCenter(imageCenter);
            }
            setLevel();
            if (mode === 'image') {
                // Ширина только что изменилась — браузер не всегда успевает
                // пересчитать scrollWidth, поэтому курсор досинхронизируем ещё раз.
                if (typeof requestAnimationFrame === 'function') requestAnimationFrame(syncCursor);
                clearTimeout(setScale._timer);
                setScale._timer = setTimeout(syncCursor, 80);
            }
            return scale;
        }

        function stepZoom(direction) {
            // setScale применяет общий потолок maxScale(), поэтому ни кнопки,
            // ни колесо, ни клавиатура не могут перешагнуть через 9000 %.
            return setScale(scale + direction * currentStep());
        }

        /* ---------- открытие/закрытие ---------- */
        function open(focusBack) {
            if (opened) return;
            clearGestureState();
            opened = true;
            openIntentVersion = intentVersion;
            // Куда вернуть фокус после закрытия: явно переданный элемент
            // (кнопка «Увеличить», лист диплома, карта) или то, что было в фокусе.
            returnFocus = focusBack || document.activeElement;
            if (mode === 'image' && img && typeof opts.beforeOpen === 'function') opts.beforeOpen(img);
            // Окно показываем ДО переноса карты: у скрытого контейнера нулевые
            // размеры, и fitBounds по объектам посчитался бы неверно.
            modal.hidden = false;
            document.body.classList.add('kuf-viewer-open');
            if (mode === 'map') activateMap();
            var first = function () {
                // A close may happen before the rAF/60ms passes. They must not
                // mutate a closed viewer or steal focus back into it.
                if (!opened) return;
                var untouched = intentVersion === openIntentVersion;
                if (mode === 'map') {
                    if (initialHomeSettle && untouched) {
                        // Только первое открытие без более нового user intent
                        // добивает home-fit после окончательной раскладки.
                        applyHome(false);
                    } else {
                        // Reopen и явное действие пользователя сохраняют текущие
                        // центр, zoom и popup; size bump восстановит их точно.
                        refreshMapSize();
                        setLevel();
                    }
                } else if (untouched) {
                    // Повторная подгонка image fit нужна только пока масштаб
                    // не был явно изменён после открытия.
                    setScale(1);
                }
                if (untouched) {
                    // Не забираем фокус у кнопки/маркера, с которым пользователь
                    // уже начал работать во время scheduled layout passes.
                    var closeBtn = modal.querySelector('.kuf-viewer-close') || modal.querySelector('[data-viewer-close]');
                    if (closeBtn && closeBtn.focus) { try { closeBtn.focus({ preventScroll: true }); } catch (e) { closeBtn.focus(); } }
                }
                if (typeof opts.onOpen === 'function') opts.onOpen();
            };
            first();
            if (typeof requestAnimationFrame === 'function') requestAnimationFrame(first);
            setTimeout(function () {
                first();
                // Close the initial-home window with the final scheduled layout
                // pass itself, not an independent camera-stabilization timer.
                if (mode === 'map') initialHomeSettle = false;
            }, 60);
        }

        function close() {
            if (!opened) return;
            opened = false;
            if (stage) {
                touchPointers.forEach(function (pointer) {
                    try { stage.releasePointerCapture(pointer.id); } catch (e) {}
                });
            }
            clearGestureState();
            modal.hidden = true;
            document.body.classList.remove('kuf-viewer-open');
            if (mode === 'map') deactivateMap();
            if (mode === 'image' && stage) {
                stage.classList.remove('is-dragging');
                stage.scrollTop = 0;
                stage.scrollLeft = 0;
            }
            var back = returnFocus;
            returnFocus = null;
            if (back && typeof back.focus === 'function') {
                try { back.focus({ preventScroll: true }); } catch (e) { try { back.focus(); } catch (e2) {} }
            }
            if (typeof opts.onClose === 'function') opts.onClose();
        }

        /* ---------- обработчики ---------- */
        // Колесо мыши внутри окна: страница под ним не прокручивается.
        var wheelRest = 0;
        var wheelTime = 0;
        function onWheel(e) {
            if (!opened) return;
            markUserIntent();
            e.preventDefault();
            // Тачпад присылает десятки мелких событий в секунду. Копим их до одного
            // шага, иначе лёгкое движение пальцев пролетает через весь диапазон.
            var delta = e.deltaMode === 1 ? e.deltaY * 34 : (e.deltaMode === 2 ? e.deltaY * 100 : e.deltaY);
            if (!delta) return;
            if (wheelRest * delta < 0 || e.timeStamp - wheelTime > 400) wheelRest = 0;
            wheelTime = e.timeStamp;
            wheelRest += delta;
            if (Math.abs(wheelRest) < (e.ctrlKey ? 8 : 40)) return;
            stepZoom(wheelRest < 0 ? 1 : -1);
            wheelRest = 0;
        }

        function onKeydown(e) {
            // Ctrl/Cmd вместе с «+» и «−» меняют масштаб страницы, их не перехватываем.
            if (!opened || e.ctrlKey || e.metaKey || e.altKey) return;
            // Паспорт открыт поверх просмотра: клавиши относятся к нему (дефис в имени).
            if (document.querySelector('.passport-modal-backdrop.active')) return;
            markUserIntent();
            if (e.key === 'Escape') { close(); return; }
            if (e.key === '+' || e.key === '=') { e.preventDefault(); stepZoom(1); return; }
            if (e.key === '-' || e.key === '_') { e.preventDefault(); stepZoom(-1); return; }
            if (mode === 'image' && stage && (e.key === 'ArrowLeft' || e.key === 'ArrowRight' ||
                                              e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
                var dx = e.key === 'ArrowLeft' ? -60 : (e.key === 'ArrowRight' ? 60 : 0);
                var dy = e.key === 'ArrowUp' ? -60 : (e.key === 'ArrowDown' ? 60 : 0);
                if (stage.scrollWidth > stage.clientWidth + 1 || stage.scrollHeight > stage.clientHeight + 1) {
                    e.preventDefault();
                    stage.scrollBy(dx, dy);
                }
            }
        }

        function onResize() {
            if (!opened) return;
            if (mode === 'map') refreshMapSize(); else setScale(scale);
        }

        // Drag-to-pan мышью/perом и собственные touch-жесты для картинки.
        // У image-stage touch-action: none: иначе браузер забирает диагональный
        // pan в одну ось и отменяет pointer-события до начала двухпальцевого zoom.
        // Карта (mode === 'map') этот код не использует — жесты остаются у Leaflet.
        function canPan() {
            return !!stage && (stage.scrollWidth > stage.clientWidth + 1 ||
                               stage.scrollHeight > stage.clientHeight + 1);
        }

        function findTouchPointer(id) {
            for (var i = 0; i < touchPointers.length; i++) {
                if (touchPointers[i].id === id) return i;
            }
            return -1;
        }

        function clearGestureState() {
            touchPointers = [];
            pinch = null;
            drag = null;
            if (stage) stage.classList.remove('is-dragging', 'is-pinching');
        }

        function touchMidpoint() {
            var a = touchPointers[0];
            var b = touchPointers[1];
            return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        }

        function beginPinch() {
            if (!opened || mode !== 'image' || !stage || !img || touchPointers.length !== 2) return;
            var a = touchPointers[0];
            var b = touchPointers[1];
            var dx = b.x - a.x;
            var dy = b.y - a.y;
            var distance = Math.sqrt(dx * dx + dy * dy);
            if (distance < 10) { pinch = null; return; }
            var center = touchMidpoint();
            var rect = img.getBoundingClientRect();
            pinch = {
                distance: distance,
                scale: scale,
                focalX: rect.width ? clamp((center.x - rect.left) / rect.width, 0, 1) : 0.5,
                focalY: rect.height ? clamp((center.y - rect.top) / rect.height, 0, 1) : 0.5
            };
            drag = null;
            stage.classList.remove('is-dragging');
            stage.classList.add('is-pinching');
        }

        function onPointerDown(e) {
            if (!opened || mode !== 'image' || !stage) return;
            if (e.pointerType === 'touch') {
                // Не перехватываем жесты у любых интерактивных элементов, которые
                // когда-либо появятся внутри stage; сейчас там только изображение.
                if (e.target.closest && e.target.closest('button, a, input, textarea, select, [data-viewer-close]')) return;
                if (findTouchPointer(e.pointerId) !== -1 || touchPointers.length >= 2) return;
                touchPointers.push({ id: e.pointerId, x: e.clientX, y: e.clientY });
                try { stage.setPointerCapture(e.pointerId); } catch (err) {}
                if (touchPointers.length === 1) {
                    pinch = null;
                    drag = {
                        pointerType: 'touch', pointerId: e.pointerId,
                        x: e.clientX, y: e.clientY,
                        left: stage.scrollLeft, top: stage.scrollTop
                    };
                    stage.classList.toggle('is-dragging', canPan());
                } else {
                    beginPinch();
                }
                e.preventDefault();
                return;
            }
            if ((e.pointerType !== 'mouse' && e.pointerType !== 'pen') || e.button !== 0 || !canPan()) return;
            drag = {
                pointerType: e.pointerType, pointerId: e.pointerId,
                x: e.clientX, y: e.clientY,
                left: stage.scrollLeft, top: stage.scrollTop
            };
            stage.classList.add('is-dragging');
            try { stage.setPointerCapture(e.pointerId); } catch (err) {}
            e.preventDefault();
        }

        function onPointerMove(e) {
            if (!opened || mode !== 'image' || !stage) return;
            if (e.pointerType !== 'touch' && !drag && !pinch) return;
            if (e.pointerType === 'touch') {
                var index = findTouchPointer(e.pointerId);
                if (index === -1) return;
                touchPointers[index].x = e.clientX;
                touchPointers[index].y = e.clientY;
                if (touchPointers.length === 2) {
                    if (!pinch) beginPinch();
                    if (!pinch) return;
                    var a = touchPointers[0];
                    var b = touchPointers[1];
                    var dx = b.x - a.x;
                    var dy = b.y - a.y;
                    var distance = Math.sqrt(dx * dx + dy * dy);
                    if (distance < 10) return;
                    setScale(pinch.scale * distance / pinch.distance);
                    // Держим точку изображения под серединой между пальцами.
                    // getBoundingClientRect после setScale учитывает и новый размер,
                    // и автоматическое центрирование margin: auto.
                    var center = touchMidpoint();
                    var rect = img.getBoundingClientRect();
                    var desiredLeft = center.x - pinch.focalX * rect.width;
                    var desiredTop = center.y - pinch.focalY * rect.height;
                    stage.scrollLeft += rect.left - desiredLeft;
                    stage.scrollTop += rect.top - desiredTop;
                    e.preventDefault();
                    return;
                }
                if (drag && drag.pointerType === 'touch' && drag.pointerId === e.pointerId) {
                    stage.scrollLeft = drag.left - (e.clientX - drag.x);
                    stage.scrollTop = drag.top - (e.clientY - drag.y);
                    e.preventDefault();
                }
                return;
            }
            if (!drag || drag.pointerType === 'touch' || drag.pointerId !== e.pointerId) return;
            stage.scrollLeft = drag.left - (e.clientX - drag.x);
            stage.scrollTop = drag.top - (e.clientY - drag.y);
        }

        function stopDrag(e) {
            if (e && drag && drag.pointerId !== undefined && drag.pointerId !== e.pointerId) return;
            if (!drag) return;
            drag = null;
            if (stage) stage.classList.remove('is-dragging');
        }

        function onPointerUp(e) {
            if (!e || e.pointerType !== 'touch') { stopDrag(e); return; }
            var index = findTouchPointer(e.pointerId);
            // Повторный lostpointercapture после pointerup не должен сбрасывать
            // заново начатый pan оставшегося пальца.
            if (index === -1) return;
            touchPointers.splice(index, 1);
            pinch = null;
            if (stage) stage.classList.remove('is-pinching');
            if (touchPointers.length === 1) {
                var remaining = touchPointers[0];
                drag = {
                    pointerType: 'touch', pointerId: remaining.id,
                    x: remaining.x, y: remaining.y,
                    left: stage.scrollLeft, top: stage.scrollTop
                };
                stage.classList.toggle('is-dragging', canPan());
            } else {
                drag = null;
                if (stage) stage.classList.remove('is-dragging');
            }
        }

        // Capture real intent before Leaflet/button handlers. click дополняет
        // pointerdown для keyboard/assistive-tech и программного HTMLElement.click().
        modal.addEventListener('pointerdown', markUserIntent, true);
        modal.addEventListener('pointerdown', function (e) {
            // Перетаскивание начинается с уже завершённого масштаба.
            if (glide && glide.map.getContainer().contains(e.target)) finishGlide();
        }, true);
        modal.addEventListener('click', markUserIntent, true);

        // Кнопки и фон внутри окна.
        modal.addEventListener('click', function (e) {
            var t = e.target;
            if (!t || !t.closest) return;
            if (t.closest('[data-viewer-close]')) { close(); return; }
            if (t.closest('[data-viewer-in]')) { stepZoom(1); return; }
            if (t.closest('[data-viewer-out]')) { stepZoom(-1); return; }
            if (t.closest('[data-viewer-reset]')) reset();
        });

        function reset() {
            if (mode === 'map') {
                // Плавный возврат к общему охвату всех объектов со сбросом смещения.
                applyHome(true);
                return;
            }
            setScale(1);
            if (stage) {
                if (typeof requestAnimationFrame === 'function') {
                    requestAnimationFrame(function () { stage.scrollLeft = 0; stage.scrollTop = 0; });
                }
                setTimeout(function () { stage.scrollLeft = 0; stage.scrollTop = 0; }, 80);
            }
        }

        if (stage) {
            stage.addEventListener('wheel', onWheel, { passive: false });
            stage.addEventListener('pointerdown', onPointerDown);
            stage.addEventListener('pointermove', onPointerMove);
            // Конец жеста — по отпусканию/отмене/снятию захвата указателя.
            // pointerleave здесь не годится: при setPointerCapture браузер может
            // прислать его сразу после нажатия, и перетаскивание обрывалось.
            stage.addEventListener('pointerup', onPointerUp);
            stage.addEventListener('pointercancel', onPointerUp);
            stage.addEventListener('lostpointercapture', onPointerUp);
            window.addEventListener('pointerup', onPointerUp);
        }
        modal.addEventListener('wheel', function (e) {
            // Колесо над панелью инструментов тоже меняет масштаб, но не скроллит страницу.
            if (e.target === modal) onWheel(e);
        }, { passive: false });
        document.addEventListener('keydown', onKeydown);
        window.addEventListener('resize', onResize);
        if (window.visualViewport && typeof window.visualViewport.addEventListener === 'function') {
            window.visualViewport.addEventListener('resize', onResize, { passive: true });
            window.visualViewport.addEventListener('scroll', onResize, { passive: true });
        }

        return {
            open: open,
            close: close,
            isOpen: function () { return opened; },
            hasSavedMapView: function () { return !!mapSession; }
        };
    }

    window.KufViewer = { create: create };
})();


/* ==========================================================================
   ОБЩИЕ МОДАЛЬНЫЕ ОКНА ПОЛИТИКИ И ИСТОЧНИКОВ
   Разметка и интерактивная логика едины для главной страницы и планировщика.
   ========================================================================== */
(function () {
    'use strict';

    const LEGAL_I18N = {"ru":{"privacyModalTitle":"Политика конфиденциальности","privacyModalSub":"Красноуфимск: Сквозь эпохи • 2026","privacyP1":"<strong>1. О проекте.</strong> «Красноуфимск: Сквозь эпохи» — некоммерческий образовательный сайт, созданный в ходе индивидуального проекта. По вопросам работы сайта и обработки данных: <span class=\"js-contact-email\"></span>.","privacyP2":"<strong>2. Данные в браузере.</strong> Сайт не устанавливает собственные файлы cookie для отслеживания, не использует счётчики веб-аналитики и рекламные трекеры. Локальное хранилище (localStorage) сохраняет настройки языка, темы и сезона, данные паспорта исследователя и достижения, отметки чек-листа и черновик параметров планировщика (<code>kuf_<wbr>planner_<wbr>state_<wbr>v1</code>), выбор о закрытии уведомления и временный кэш (погода, результаты поиска городов и проверенных маршрутов OSRM). Для офлайн-доступа браузер может сохранять файлы сайта и карты. Удалить данные можно кнопкой «Очистить данные в браузере» ниже или в настройках браузера; настройки и достижения при этом будут сброшены. Кнопка не удаляет сохранённые для офлайн-доступа файлы сайта и карты: их можно удалить в настройках браузера.","privacyP3":"<strong>3. Имя для диплома и локальные инструменты.</strong> Имя обрабатывается в браузере для отображения и создания диплома; формирование одностраничной памятки и плана поездки (для печати и PDF с QR-кодом), подбор ближайших аэропортов и ж/д вокзалов по встроенным справочникам, сезонный пересчёт цен по дате и расчёты сметы (кроме поиска города и проверки автодороги через OSRM) выполняются локально на устройстве без отправки на сервер. Имя в паспорте исследователя может сохраняться в локальном хранилище; на общем устройстве не вводите лишних сведений.","privacyP4":"<strong>4. Внешние сервисы.</strong> Сайт размещён на GitHub Pages; GitHub сообщает, что записывает IP-адреса посетителей в целях безопасности. Встроенная карта и фотографии объектов загружаются с самого сайта, без запросов к внешним серверам. Для погоды используются Open-Meteo или Met.no с координатами Красноуфимска. При поиске населённого пункта введённый запрос отправляется в Open-Meteo; не вводите туда конфиденциальные сведения. При выборе найденного пункта в планировщике его координаты могут передаваться на публичный сервер OSRM (router.project-osrm.org) для проверки наличия автомобильной дороги и расчёта расстояния. Если локальная библиотека PDF недоступна, она может загружаться через Cloudflare CDN. Сторонние сервисы могут получать IP-адрес и другие технические сведения по своим правилам. При переходе на внешние сайты — включая добровольную анкету обратной связи в Google Формах (указывать имя не требуется), Яндекс Карты, Яндекс Расписания, 2ГИС, страницы снимков на Wikimedia Commons и PastVu, ссылки из раздела «Источники» — действуют правила соответствующих сервисов.","privacyP5":"<strong>5. Уведомление.</strong> Кнопка «Понятно» только закрывает уведомление и сохраняет этот выбор в браузере. Она не отключает обращения к внешним сервисам.","privacyP6":"<strong>6. Обращения.</strong> Если вы напишете на указанную почту, адрес и содержание письма будут использованы для рассмотрения обращения и ответа. Данные также обрабатываются почтовым сервисом по его правилам. Пожалуйста, не присылайте паспортные данные, платёжные реквизиты и другие сведения, не необходимые для ответа.","privacyP7":"<strong>7. Изменения.</strong> Политика может обновляться при изменении функций или сервисов. Актуальная версия доступна на сайте.","privacyClearDataBtn":"🗑️ Очистить данные в браузере","backToPlannerBtn":"← В планировщик","privacyDoneBtn":"Понятно","sourcesModalTitle":"Источники","sourcesModalSub":"Красноуфимск: Сквозь эпохи • 2026","sourcesModalIntro":"Для проекта использованы открытые источники, в том числе перечисленные ниже. Даты, адреса и юридический статус объектов следует уточнять по актуальным официальным сведениям.","sourceOfficial":"Официальная историческая справка городского округа Красноуфимск","sourceMuseumHelicoprion":"Красноуфимский краеведческий музей: геликоприон","sourceMuseumViaducts":"виадуки","sourceCossackHut":"Первая казачья изба","sourceAzinHQ":"штаб 28-й дивизии В. М. Азина","sourceCathedral":"Екатеринбургская епархия: Свято-Троицкий собор","sourceWikivoyage":"Wikivoyage: Красноуфимск","sourceHeritageList":"открытый список культурного наследия","sourceCityHeraldry":"Heraldicum: герб города Красноуфимска (№ 1027)","sourceDistrictHeraldry":"Геральдика.ру: герб Красноуфимского района (№ 1029)","sourceWeatherSchool":"Краеведческий музей: метеорологическая станция при реальном училище (1877)","sourceWeatherStation":"станция Красноуфимск 28434 с 1 июня 1924 года","sourceKrasnyYar":"KSK66: ход благоустройства «Красного Яра» на 16 октября 2026 года","sourceMemory":"KSK66: военно-мемориальное наследие Красноуфимска","sourceSalavat":"Емельян.ру: памятный знак Салавату Юлаеву","sourceUraloved":"Ураловед: история и достопримечательности Красноуфимска","sourceSchoolHistory":"Библиотека: история начального образования","sourceCollegeHistory":"Музей аграрного колледжа: история училища","sourceSchoolBuilding":"Краеведческий музей: здание промышленного училища","sourceZemstvoMuseum":"здание земской больницы М. И. Мизерова","sourceMuseumMore":"Краеведческий музей (объекты и история):","sourceRedChurch":"Александро-Невская (Красная) церковь","sourceShevelin":"доходный дом К. А. Шевелина","sourceZemstvoBoard":"здание бывшей земской управы","sourceStasova":"дом Е. Д. Стасовой","sourceMuseumHistory":"история музея","sourceCathedralHistory":"Наш Урал: история Свято-Троицкого собора","sourceRailwayStation":"Фотолинии: станция Красноуфимск","sourceLocomotive30":"КСК66: 30 лет памятнику паровозу Л-1699","sourceChapel":"Администрация: часовня Иосифа Песнописца","sourceBreeding":"Краеведческий музей: история селекционной станции","sourceEmbankment2020":"Областная газета: скульптуры на набережной в июне 2020 года","sourceFireHistory":"КСК66: история пожарного депо","sourceParkHistory":"Государственный архив: парк «Целитель»","sourceHospitalMuseum":"Наш Урал: музей земской больницы","sourceShark2020":"2ГИС: скульптура «Акула Геликоприон»","sourceSharkTrial":"КСК66: пробная установка скульптуры в 2019 году","sourceViaductMore":"BSK-портал: виадуки Красноуфимска","sourceWikiCity":"Википедия: Красноуфимск","sourceWikiRock":"Соколиный камень","sourceWikiM12":"автодорога М-12","sourceRosaviatsiya":"Росавиация (ФАВТ)","sourceRailAirNote":"справочные координаты вокзалов и аэропортов — открытые данные OpenStreetMap (без API РЖД)","sourceMapCredits":"локальный PMTiles-пакет Protomaps на данных OpenStreetMap","sourceTech":"Библиотеки карты и PDF, шрифты и погодные сервисы:","sourcePhotos":"<strong>Фотографии в ленте времени и карточках объектов</strong> взяты с Wikimedia Commons и PastVu, часть снял автор проекта. Снимки уменьшены и частично обрезаны. Anna Kudryavtseva: <a href=\"https://commons.wikimedia.org/wiki/File:%D0%A5%D1%80%D0%B0%D0%BC_%D0%90%D0%BB%D0%B5%D0%BA%D1%81%D0%B0%D0%BD%D0%B4%D1%80%D0%B0_%D0%9D%D0%B5%D0%B2%D1%81%D0%BA%D0%BE%D0%B3%D0%BE_(1).jpg\" target=\"_blank\" rel=\"noopener noreferrer\">храм Александра Невского</a>, <a href=\"https://commons.wikimedia.org/wiki/File:%D0%97%D0%B4%D0%B0%D0%BD%D0%B8%D0%B5_%D0%9A%D1%80%D0%B0%D1%81%D0%BD%D0%BE%D1%83%D1%84%D0%B8%D0%BC%D1%81%D0%BA%D0%BE%D0%B9_%D1%83%D0%B5%D0%B7%D0%B4%D0%BD%D0%BE%D0%B9_%D0%B7%D0%B5%D0%BC%D1%81%D0%BA%D0%BE%D0%B9_%D0%A3%D0%BF%D1%80%D0%B0%D0%B2%D1%8B_(1).jpg\" target=\"_blank\" rel=\"noopener noreferrer\">земская управа</a>, <a href=\"https://commons.wikimedia.org/wiki/File:%D0%97%D0%B4%D0%B0%D0%BD%D0%B8%D0%B5_%D0%B1%D1%8B%D0%B2%D1%88%D0%B5%D0%B9_%D0%B7%D0%B5%D0%BC%D1%81%D0%BA%D0%BE%D0%B9_%D1%83%D0%B5%D0%B7%D0%B4%D0%BD%D0%BE%D0%B9_%D0%B1%D0%BE%D0%BB%D1%8C%D0%BD%D0%B8%D1%86%D1%8B_(2).jpg\" target=\"_blank\" rel=\"noopener noreferrer\">земская больница</a>, <a href=\"https://commons.wikimedia.org/wiki/File:%D0%97%D0%B4%D0%B0%D0%BD%D0%B8%D0%B5_%D0%B1%D1%8B%D0%B2%D1%88%D0%B5%D0%B9_%D0%B7%D0%B5%D0%BC%D1%81%D0%BA%D0%BE%D0%B9_%D1%83%D0%B5%D0%B7%D0%B4%D0%BD%D0%BE%D0%B9_%D0%B1%D0%BE%D0%BB%D1%8C%D0%BD%D0%B8%D1%86%D1%8B_(2).jpg\" target=\"_blank\" rel=\"noopener noreferrer\">корпус больницы в парке «Целитель»</a>, <a href=\"https://commons.wikimedia.org/wiki/File:%D0%A7%D0%B0%D1%81%D0%BE%D0%B2%D0%BD%D1%8F_%D1%81%D0%B2._%D0%98%D0%BE%D1%81%D0%B8%D1%84%D0%B0_%D0%9F%D0%B5%D1%81%D0%BD%D0%BE%D0%BF%D0%B8%D1%81%D1%86%D0%B0_(1).jpg\" target=\"_blank\" rel=\"noopener noreferrer\">часовня на Камешке</a>, <a href=\"https://commons.wikimedia.org/wiki/File:%D0%91%D1%80%D0%B0%D1%82%D1%81%D0%BA%D0%B0%D1%8F_%D0%BC%D0%BE%D0%B3%D0%B8%D0%BB%D0%B0_%D0%B1%D0%BE%D1%80%D1%86%D0%BE%D0%B2_%D0%B7%D0%B0_%D1%83%D1%81%D1%82%D0%B0%D0%BD%D0%BE%D0%B2%D0%BB%D0%B5%D0%BD%D0%B8%D0%B5_%D0%A1%D0%BE%D0%B2%D0%B5%D1%82%D1%81%D0%BA%D0%BE%D0%B9_%D0%B2%D0%BB%D0%B0%D1%81%D1%82%D0%B8_(1).jpg\" target=\"_blank\" rel=\"noopener noreferrer\">братская могила 1918 года</a> (<a href=\"https://creativecommons.org/licenses/by-sa/4.0/deed.ru\" target=\"_blank\" rel=\"noopener noreferrer\">CC BY-SA 4.0</a>). Vyacheslav Bukharov: <a href=\"https://commons.wikimedia.org/wiki/File:Krasnoufimsk_(Feb_%2722)_-_5.jpg\" target=\"_blank\" rel=\"noopener noreferrer\">городские часы</a>, <a href=\"https://commons.wikimedia.org/wiki/File:Ryabinovsky_Viaduct_-_17.jpg\" target=\"_blank\" rel=\"noopener noreferrer\">Рябиновский виадук</a> (<a href=\"https://creativecommons.org/licenses/by-sa/4.0/deed.ru\" target=\"_blank\" rel=\"noopener noreferrer\">CC BY-SA 4.0</a>). Geoalex: <a href=\"https://commons.wikimedia.org/wiki/File:%D0%9F%D0%B5%D1%80%D0%B2%D0%B0%D1%8F_%D0%BA%D0%B0%D0%B7%D0%B0%D1%87%D1%8C%D1%8F_%D0%B8%D0%B7%D0%B1%D0%B0,_%D1%83%D0%BB%D0%B8%D1%86%D0%B0_%D0%93%D0%BE%D1%80%D0%B1%D1%83%D0%BD%D0%BE%D0%B2%D0%BE%D0%B9,_35,_%D0%9A%D1%80%D0%B0%D1%81%D0%BD%D0%BE%D1%83%D1%84%D0%B8%D0%BC%D1%81%D0%BA,_%D0%A1%D0%B2%D0%B5%D1%80%D0%B4%D0%BB%D0%BE%D0%B2%D1%81%D0%BA%D0%B0%D1%8F_%D0%BE%D0%B1%D0%BB%D0%B0%D1%81%D1%82%D1%8C.jpg\" target=\"_blank\" rel=\"noopener noreferrer\">Первая казачья изба</a> (<a href=\"https://creativecommons.org/licenses/by-sa/4.0/deed.ru\" target=\"_blank\" rel=\"noopener noreferrer\">CC BY-SA 4.0</a>). Александр Галаган: <a href=\"https://commons.wikimedia.org/wiki/File:%D0%92%D0%B8%D0%B0%D0%B4%D1%83%D0%BA_%D0%B2_%D1%83%D1%80%D0%BE%D1%87%D0%B8%D1%89%D0%B5_%D0%A8%D0%B8%D1%80%D0%BE%D0%BA%D0%B8%D0%B9_%D0%9B%D0%BE%D0%B3_%D1%83_%D0%BE._%D0%BF._1418_%D0%BA%D0%B8%D0%BB%D0%BE%D0%BC%D0%B5%D1%82%D1%80_%D0%BD%D0%B0_%D0%9A%D0%B0%D0%B7%D0%B0%D0%BD%D0%B1%D1%83%D1%80%D0%B3%D1%81%D0%BA%D0%BE%D0%B9_%D0%B6%D0%B5%D0%BB%D0%B5%D0%B7%D0%BD%D0%BE%D0%B9_%D0%B4%D0%BE%D1%80%D0%BE%D0%B3%D0%B5.jpg\" target=\"_blank\" rel=\"noopener noreferrer\">виадук «Долгий мост»</a> (<a href=\"https://creativecommons.org/licenses/by-sa/4.0/deed.ru\" target=\"_blank\" rel=\"noopener noreferrer\">CC BY-SA 4.0</a>). Toshishiro: <a href=\"https://commons.wikimedia.org/wiki/File:%D0%97%D0%B4%D0%B0%D0%BD%D0%B8%D0%B5_%D0%B1%D1%8B%D0%B2%D1%88%D0%B5%D0%B3%D0%BE_%D0%9A%D1%80%D0%B0%D1%81%D0%BD%D0%BE%D1%83%D1%84%D0%B8%D0%BC%D1%81%D0%BA%D0%BE%D0%B3%D0%BE_%D0%BF%D1%80%D0%BE%D0%BC%D1%8B%D1%88%D0%BB%D0%B5%D0%BD%D0%BD%D0%BE%D0%B3%D0%BE_%D1%83%D1%87%D0%B8%D0%BB%D0%B8%D1%89%D0%B0.jpg\" target=\"_blank\" rel=\"noopener noreferrer\">промышленное училище</a>, <a href=\"https://commons.wikimedia.org/wiki/File:%D0%94%D0%BE%D0%BC_%D0%B2%D1%80%D0%B0%D1%87%D0%B0_%D0%AD.%D0%9C._%D0%A1%D0%B5%D0%BD%D0%BA%D0%B5%D0%B2%D0%B8%D1%87%D0%B0_(%D0%9A%D1%80%D0%B0%D1%81%D0%BD%D0%BE%D1%83%D1%84%D0%B8%D0%BC%D1%81%D0%BA).jpg\" target=\"_blank\" rel=\"noopener noreferrer\">дом врача Сенкевича</a>, <a href=\"https://commons.wikimedia.org/wiki/File:%D0%9A%D0%BE%D1%80%D0%BF%D1%83%D1%81_%D0%B2%D0%B8%D0%BD%D0%BE%D0%BA%D1%83%D1%80%D0%B5%D0%BD%D0%BD%D0%BE%D0%B3%D0%BE_%D0%B7%D0%B0%D0%B2%D0%BE%D0%B4%D0%B0_(%D0%9A%D1%80%D0%B0%D1%81%D0%BD%D0%BE%D1%83%D1%84%D0%B8%D0%BC%D1%81%D0%BA)_2.jpg\" target=\"_blank\" rel=\"noopener noreferrer\">винокуренный завод</a> (<a href=\"https://creativecommons.org/publicdomain/zero/1.0/deed.ru\" target=\"_blank\" rel=\"noopener noreferrer\">CC0</a>). Яна Старцева: <a href=\"https://commons.wikimedia.org/wiki/File:%D0%9A%D1%80%D0%B5%D0%BF%D0%BE%D1%81%D1%82%D0%BD%D0%B0%D1%8F_%D0%B1%D0%B0%D1%88%D0%BD%D1%8F_%D1%83%D0%BB%D0%B8%D1%86%D0%B0_%D0%9F%D1%80%D0%BE%D0%BB%D0%B5%D1%82%D0%B0%D1%80%D1%81%D0%BA%D0%B0%D1%8F,_%D0%9A%D1%80%D0%B0%D1%81%D0%BD%D0%BE%D1%83%D1%84%D0%B8%D0%BC%D1%81%D0%BA.jpg\" target=\"_blank\" rel=\"noopener noreferrer\">Камешек, часовня на Пролетарской улице</a> (<a href=\"https://creativecommons.org/licenses/by-sa/4.0/deed.ru\" target=\"_blank\" rel=\"noopener noreferrer\">CC BY-SA 4.0</a>). Ghedo: <a href=\"https://commons.wikimedia.org/wiki/File:Helicoprion_bessonovi_-_Perm_inf_Urali.jpg\" target=\"_blank\" rel=\"noopener noreferrer\">зубная спираль геликоприона</a> (<a href=\"https://creativecommons.org/licenses/by-sa/4.0/deed.ru\" target=\"_blank\" rel=\"noopener noreferrer\">CC BY-SA 4.0</a>). Наталья Захарова: <a href=\"https://commons.wikimedia.org/wiki/File:%D0%A0%D0%B5%D0%BA%D0%B0_%D0%A3%D1%84%D0%B0_%D1%83_%D0%9A%D1%80%D0%B0%D1%81%D0%BD%D0%BE%D1%83%D1%84%D0%B8%D0%BC%D1%81%D0%BA%D0%B0.jpg\" target=\"_blank\" rel=\"noopener noreferrer\">река Уфа у Красноуфимска</a> (<a href=\"https://creativecommons.org/licenses/by-sa/4.0/deed.ru\" target=\"_blank\" rel=\"noopener noreferrer\">CC BY-SA 4.0</a>). Tanya: <a href=\"https://commons.wikimedia.org/wiki/File:%D0%9F%D0%B0%D0%BC%D1%8F%D1%82%D0%BD%D0%B8%D0%BA_%D0%B0%D0%BA%D1%83%D0%BB%D0%B5-%D0%B3%D0%B5%D0%BB%D0%B8%D0%BA%D0%BE%D0%BF%D1%80%D0%B8%D0%BE%D0%BD%D1%83.png\" target=\"_blank\" rel=\"noopener noreferrer\">скульптура геликоприона</a> (<a href=\"https://creativecommons.org/licenses/by-sa/4.0/deed.ru\" target=\"_blank\" rel=\"noopener noreferrer\">CC BY-SA 4.0</a>). Институт экономики и управления в промышленности: <a href=\"https://commons.wikimedia.org/wiki/File:Krasnoufimsk_rail_station_(WR).tif\" target=\"_blank\" rel=\"noopener noreferrer\">вокзал в 2001 году</a> (<a href=\"https://creativecommons.org/licenses/by-sa/4.0/deed.ru\" target=\"_blank\" rel=\"noopener noreferrer\">CC BY-SA 4.0</a>). Старые фотографии и открытки с PastVu, общественное достояние: <a href=\"https://pastvu.com/p/1178420\" target=\"_blank\" rel=\"noopener noreferrer\">собор</a>, <a href=\"https://pastvu.com/p/1178508\" target=\"_blank\" rel=\"noopener noreferrer\">женская гимназия</a>, <a href=\"https://pastvu.com/p/1178545\" target=\"_blank\" rel=\"noopener noreferrer\">наводнение 1914 года</a>, <a href=\"https://pastvu.com/p/1178469\" target=\"_blank\" rel=\"noopener noreferrer\">гостиные ряды</a>, <a href=\"https://pastvu.com/p/384090\" target=\"_blank\" rel=\"noopener noreferrer\">земская управа</a>, <a href=\"https://pastvu.com/p/1178438\" target=\"_blank\" rel=\"noopener noreferrer\">храм Невского в лесах</a>, <a href=\"https://pastvu.com/p/1258748\" target=\"_blank\" rel=\"noopener noreferrer\">первый поезд</a>, <a href=\"https://pastvu.com/p/1178455\" target=\"_blank\" rel=\"noopener noreferrer\">вид с Дивьей горы, братья Поповы</a>. Общественное достояние: <a href=\"https://commons.wikimedia.org/wiki/File:Krasnoufimsk_COA_(Perm_Governorate)_(1783).png\" target=\"_blank\" rel=\"noopener noreferrer\">герб 1783 года</a>, <a href=\"https://commons.wikimedia.org/wiki/File:%D0%9A%D1%80%D0%B0%D1%81%D0%BD%D0%BE%D1%83%D1%84%D0%B8%D0%BC%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%B5%D0%B7%D0%B4_%E2%84%96_5_(1908_%D0%B3.).jpg\" target=\"_blank\" rel=\"noopener noreferrer\">земская марка 1908 года</a>. Собор летом и зимней ночью, вокзал, улицу у собора и «Девочку с самолётиком» снял автор проекта; на летнем снимке собора нейросетью убраны дорожные работы.","sourceHeroPhotos":"<strong>Фоновые фотографии на главной странице</strong> снял автор проекта, затем они улучшены с помощью нейросети. Небо, освещение и мелкие детали могут отличаться от настоящих, поэтому это оформление, а не документальные снимки.","sourcesDoneBtn":"Понятно"},"en":{"privacyModalTitle":"Privacy Policy","privacyModalSub":"Krasnoufimsk: Through the Ages • 2026","privacyP1":"<strong>1. About the project.</strong> “Krasnoufimsk: Through the Ages” is a non-commercial educational website created as part of an individual project. Questions about the website and data processing: <span class=\"js-contact-email\"></span>.","privacyP2":"<strong>2. Data stored in your browser.</strong> This website does not set its own tracking cookies and does not use web analytics counters or advertising trackers. Browser storage (localStorage) saves language, theme and season preferences, explorer passport data and achievements, checklist items, planner draft (<code>kuf_<wbr>planner_<wbr>state_<wbr>v1</code>), notice dismissal, and temporary cache (weather, city search and OSRM road check results). Your browser may cache site and map files for offline use. You can clear stored data via the “Clear browser data” button below or in browser settings; preferences and achievements will be reset. The button does not remove the site and map files saved for offline use: delete them in your browser settings.","privacyP3":"<strong>3. Diploma name and local tools.</strong> Your name is processed in your browser to display and generate a diploma; single-page guides and trip plans (for printing and PDF with QR code), nearest airport and railway station lookups using built-in reference tables, date-based seasonal fare adjustments and budget estimates (except city search and OSRM road connectivity checks) run locally on your device without being sent to a project server. The explorer passport name may be saved locally; avoid entering unnecessary details on a shared device.","privacyP4":"<strong>4. External services.</strong> The site is hosted on GitHub Pages; GitHub states that it logs visitor IP addresses for security. The built-in map and the attraction photos load from the site itself, without requests to external servers. Weather uses Open-Meteo or Met.no with Krasnoufimsk coordinates. City searches are sent to Open-Meteo; do not enter confidential information. When selecting a searched town in the trip planner, its coordinates may be sent to the public OSRM server (router.project-osrm.org) to check road connectivity and route distance. If the local PDF library is unavailable, it may load from Cloudflare CDN. External services may receive your IP address and other technical details under their own terms. When following external links — including the optional Google Forms feedback survey (no name required), Yandex Maps, Yandex Schedules, 2GIS, photo pages on Wikimedia Commons and PastVu, and links in the “Sources” section — the respective services’ policies apply.","privacyP5":"<strong>5. Notice.</strong> The “Got it” button only dismisses the notice and saves that choice in your browser. It does not disable requests to external services.","privacyP6":"<strong>6. Contact.</strong> If you email the address above, your email address and message will be used to review and answer your inquiry. The email provider also processes them under its own rules. Please do not send passport details, payment information or other information not needed for a response.","privacyP7":"<strong>7. Changes.</strong> This policy may be updated when features or services change. The current version is available on the website.","privacyClearDataBtn":"🗑️ Clear browser data","backToPlannerBtn":"← Back to Planner","privacyDoneBtn":"Got it","sourcesModalTitle":"Sources","sourcesModalSub":"Krasnoufimsk: Through the Ages • 2026","sourcesModalIntro":"The project uses open sources, including those listed below. Dates, addresses and legal heritage statuses should be confirmed against current official records.","sourceOfficial":"Official historical note of the Krasnoufimsk urban district","sourceMuseumHelicoprion":"Krasnoufimsk Local History Museum: Helicoprion","sourceMuseumViaducts":"viaducts","sourceCossackHut":"First Cossack Hut","sourceAzinHQ":"Azin’s 28th Division Headquarters","sourceCathedral":"Yekaterinburg Diocese: Holy Trinity Cathedral","sourceWikivoyage":"Wikivoyage: Krasnoufimsk","sourceHeritageList":"open cultural heritage list","sourceCityHeraldry":"Heraldicum: Krasnoufimsk City Coat of Arms (No. 1027)","sourceDistrictHeraldry":"Geraldika.ru: Krasnoufimsk District Coat of Arms (No. 1029)","sourceWeatherSchool":"Local History Museum: meteorological station at the Real School (1877)","sourceWeatherStation":"Krasnoufimsk station 28434, operating since 1 June 1924","sourceKrasnyYar":"KSK66: Krasny Yar improvement progress as of 16 October 2026","sourceMemory":"KSK66: Krasnoufimsk war memorial heritage","sourceSalavat":"Emelyan.ru: Salavat Yulayev memorial","sourceUraloved":"Uraloved: Krasnoufimsk history and sights","sourceSchoolHistory":"Library: history of elementary education","sourceCollegeHistory":"Agrarian College Museum: school history","sourceSchoolBuilding":"Local History Museum: industrial school building","sourceZemstvoMuseum":"M. I. Mizerov Zemstvo Hospital Building","sourceMuseumMore":"Local History Museum (landmarks and history):","sourceRedChurch":"Alexander Nevsky (Red) Church","sourceShevelin":"K. A. Shevelin Revenue House","sourceZemstvoBoard":"Former Zemstvo Board Building","sourceStasova":"E. D. Stasova House","sourceMuseumHistory":"museum history","sourceCathedralHistory":"Nash Ural: history of the Holy Trinity Cathedral","sourceRailwayStation":"Photolines: Krasnoufimsk station","sourceLocomotive30":"KSK66: 30th anniversary of the L-1699 steam locomotive monument","sourceChapel":"Municipality: Chapel of St Joseph the Hymnographer","sourceBreeding":"Local History Museum: breeding station history","sourceEmbankment2020":"Oblastnaya Gazeta: embankment sculptures in June 2020","sourceFireHistory":"KSK66: history of the fire station","sourceParkHistory":"State Archive: Tselitel Park","sourceHospitalMuseum":"Nash Ural: Zemstvo Hospital Museum","sourceShark2020":"2GIS: Helicoprion Shark sculpture","sourceSharkTrial":"KSK66: trial installation in 2019","sourceViaductMore":"BSK Portal: Krasnoufimsk viaducts","sourceWikiCity":"Wikipedia: Krasnoufimsk","sourceWikiRock":"Falcon Rock (Sokoliny Kamen)","sourceWikiM12":"M-12 highway","sourceRosaviatsiya":"Rosaviatsiya (Federal Air Transport Agency)","sourceRailAirNote":"rail station & airport coordinates — open OpenStreetMap reference data (no RZD API)","sourceMapCredits":"local Protomaps PMTiles package built from OpenStreetMap data","sourceTech":"Map and PDF libraries, fonts and weather services:","sourcePhotos":"<strong>Photos in the timeline and the attraction cards</strong> come from Wikimedia Commons and PastVu, and some were taken by the project author. The images have been scaled down and some are cropped. Anna Kudryavtseva: <a href=\"https://commons.wikimedia.org/wiki/File:%D0%A5%D1%80%D0%B0%D0%BC_%D0%90%D0%BB%D0%B5%D0%BA%D1%81%D0%B0%D0%BD%D0%B4%D1%80%D0%B0_%D0%9D%D0%B5%D0%B2%D1%81%D0%BA%D0%BE%D0%B3%D0%BE_(1).jpg\" target=\"_blank\" rel=\"noopener noreferrer\">Alexander Nevsky Church</a>, <a href=\"https://commons.wikimedia.org/wiki/File:%D0%97%D0%B4%D0%B0%D0%BD%D0%B8%D0%B5_%D0%9A%D1%80%D0%B0%D1%81%D0%BD%D0%BE%D1%83%D1%84%D0%B8%D0%BC%D1%81%D0%BA%D0%BE%D0%B9_%D1%83%D0%B5%D0%B7%D0%B4%D0%BD%D0%BE%D0%B9_%D0%B7%D0%B5%D0%BC%D1%81%D0%BA%D0%BE%D0%B9_%D0%A3%D0%BF%D1%80%D0%B0%D0%B2%D1%8B_(1).jpg\" target=\"_blank\" rel=\"noopener noreferrer\">zemstvo board</a>, <a href=\"https://commons.wikimedia.org/wiki/File:%D0%97%D0%B4%D0%B0%D0%BD%D0%B8%D0%B5_%D0%B1%D1%8B%D0%B2%D1%88%D0%B5%D0%B9_%D0%B7%D0%B5%D0%BC%D1%81%D0%BA%D0%BE%D0%B9_%D1%83%D0%B5%D0%B7%D0%B4%D0%BD%D0%BE%D0%B9_%D0%B1%D0%BE%D0%BB%D1%8C%D0%BD%D0%B8%D1%86%D1%8B_(2).jpg\" target=\"_blank\" rel=\"noopener noreferrer\">zemstvo hospital</a>, <a href=\"https://commons.wikimedia.org/wiki/File:%D0%97%D0%B4%D0%B0%D0%BD%D0%B8%D0%B5_%D0%B1%D1%8B%D0%B2%D1%88%D0%B5%D0%B9_%D0%B7%D0%B5%D0%BC%D1%81%D0%BA%D0%BE%D0%B9_%D1%83%D0%B5%D0%B7%D0%B4%D0%BD%D0%BE%D0%B9_%D0%B1%D0%BE%D0%BB%D1%8C%D0%BD%D0%B8%D1%86%D1%8B_(2).jpg\" target=\"_blank\" rel=\"noopener noreferrer\">hospital building in Tselitel Park</a>, <a href=\"https://commons.wikimedia.org/wiki/File:%D0%A7%D0%B0%D1%81%D0%BE%D0%B2%D0%BD%D1%8F_%D1%81%D0%B2._%D0%98%D0%BE%D1%81%D0%B8%D1%84%D0%B0_%D0%9F%D0%B5%D1%81%D0%BD%D0%BE%D0%BF%D0%B8%D1%81%D1%86%D0%B0_(1).jpg\" target=\"_blank\" rel=\"noopener noreferrer\">chapel at Kameshek</a>, <a href=\"https://commons.wikimedia.org/wiki/File:%D0%91%D1%80%D0%B0%D1%82%D1%81%D0%BA%D0%B0%D1%8F_%D0%BC%D0%BE%D0%B3%D0%B8%D0%BB%D0%B0_%D0%B1%D0%BE%D1%80%D1%86%D0%BE%D0%B2_%D0%B7%D0%B0_%D1%83%D1%81%D1%82%D0%B0%D0%BD%D0%BE%D0%B2%D0%BB%D0%B5%D0%BD%D0%B8%D0%B5_%D0%A1%D0%BE%D0%B2%D0%B5%D1%82%D1%81%D0%BA%D0%BE%D0%B9_%D0%B2%D0%BB%D0%B0%D1%81%D1%82%D0%B8_(1).jpg\" target=\"_blank\" rel=\"noopener noreferrer\">mass grave of 1918</a> (<a href=\"https://creativecommons.org/licenses/by-sa/4.0/deed.en\" target=\"_blank\" rel=\"noopener noreferrer\">CC BY-SA 4.0</a>). Vyacheslav Bukharov: <a href=\"https://commons.wikimedia.org/wiki/File:Krasnoufimsk_(Feb_%2722)_-_5.jpg\" target=\"_blank\" rel=\"noopener noreferrer\">city clock</a>, <a href=\"https://commons.wikimedia.org/wiki/File:Ryabinovsky_Viaduct_-_17.jpg\" target=\"_blank\" rel=\"noopener noreferrer\">Ryabinovsky Viaduct</a> (<a href=\"https://creativecommons.org/licenses/by-sa/4.0/deed.en\" target=\"_blank\" rel=\"noopener noreferrer\">CC BY-SA 4.0</a>). Geoalex: <a href=\"https://commons.wikimedia.org/wiki/File:%D0%9F%D0%B5%D1%80%D0%B2%D0%B0%D1%8F_%D0%BA%D0%B0%D0%B7%D0%B0%D1%87%D1%8C%D1%8F_%D0%B8%D0%B7%D0%B1%D0%B0,_%D1%83%D0%BB%D0%B8%D1%86%D0%B0_%D0%93%D0%BE%D1%80%D0%B1%D1%83%D0%BD%D0%BE%D0%B2%D0%BE%D0%B9,_35,_%D0%9A%D1%80%D0%B0%D1%81%D0%BD%D0%BE%D1%83%D1%84%D0%B8%D0%BC%D1%81%D0%BA,_%D0%A1%D0%B2%D0%B5%D1%80%D0%B4%D0%BB%D0%BE%D0%B2%D1%81%D0%BA%D0%B0%D1%8F_%D0%BE%D0%B1%D0%BB%D0%B0%D1%81%D1%82%D1%8C.jpg\" target=\"_blank\" rel=\"noopener noreferrer\">First Cossack Hut</a> (<a href=\"https://creativecommons.org/licenses/by-sa/4.0/deed.en\" target=\"_blank\" rel=\"noopener noreferrer\">CC BY-SA 4.0</a>). Alexander Galagan: <a href=\"https://commons.wikimedia.org/wiki/File:%D0%92%D0%B8%D0%B0%D0%B4%D1%83%D0%BA_%D0%B2_%D1%83%D1%80%D0%BE%D1%87%D0%B8%D1%89%D0%B5_%D0%A8%D0%B8%D1%80%D0%BE%D0%BA%D0%B8%D0%B9_%D0%9B%D0%BE%D0%B3_%D1%83_%D0%BE._%D0%BF._1418_%D0%BA%D0%B8%D0%BB%D0%BE%D0%BC%D0%B5%D1%82%D1%80_%D0%BD%D0%B0_%D0%9A%D0%B0%D0%B7%D0%B0%D0%BD%D0%B1%D1%83%D1%80%D0%B3%D1%81%D0%BA%D0%BE%D0%B9_%D0%B6%D0%B5%D0%BB%D0%B5%D0%B7%D0%BD%D0%BE%D0%B9_%D0%B4%D0%BE%D1%80%D0%BE%D0%B3%D0%B5.jpg\" target=\"_blank\" rel=\"noopener noreferrer\">Dolgy Most Viaduct</a> (<a href=\"https://creativecommons.org/licenses/by-sa/4.0/deed.en\" target=\"_blank\" rel=\"noopener noreferrer\">CC BY-SA 4.0</a>). Toshishiro: <a href=\"https://commons.wikimedia.org/wiki/File:%D0%97%D0%B4%D0%B0%D0%BD%D0%B8%D0%B5_%D0%B1%D1%8B%D0%B2%D1%88%D0%B5%D0%B3%D0%BE_%D0%9A%D1%80%D0%B0%D1%81%D0%BD%D0%BE%D1%83%D1%84%D0%B8%D0%BC%D1%81%D0%BA%D0%BE%D0%B3%D0%BE_%D0%BF%D1%80%D0%BE%D0%BC%D1%8B%D1%88%D0%BB%D0%B5%D0%BD%D0%BD%D0%BE%D0%B3%D0%BE_%D1%83%D1%87%D0%B8%D0%BB%D0%B8%D1%89%D0%B0.jpg\" target=\"_blank\" rel=\"noopener noreferrer\">industrial school</a>, <a href=\"https://commons.wikimedia.org/wiki/File:%D0%94%D0%BE%D0%BC_%D0%B2%D1%80%D0%B0%D1%87%D0%B0_%D0%AD.%D0%9C._%D0%A1%D0%B5%D0%BD%D0%BA%D0%B5%D0%B2%D0%B8%D1%87%D0%B0_(%D0%9A%D1%80%D0%B0%D1%81%D0%BD%D0%BE%D1%83%D1%84%D0%B8%D0%BC%D1%81%D0%BA).jpg\" target=\"_blank\" rel=\"noopener noreferrer\">Dr Senkevich House</a>, <a href=\"https://commons.wikimedia.org/wiki/File:%D0%9A%D0%BE%D1%80%D0%BF%D1%83%D1%81_%D0%B2%D0%B8%D0%BD%D0%BE%D0%BA%D1%83%D1%80%D0%B5%D0%BD%D0%BD%D0%BE%D0%B3%D0%BE_%D0%B7%D0%B0%D0%B2%D0%BE%D0%B4%D0%B0_(%D0%9A%D1%80%D0%B0%D1%81%D0%BD%D0%BE%D1%83%D1%84%D0%B8%D0%BC%D1%81%D0%BA)_2.jpg\" target=\"_blank\" rel=\"noopener noreferrer\">distillery building</a> (<a href=\"https://creativecommons.org/publicdomain/zero/1.0/deed.en\" target=\"_blank\" rel=\"noopener noreferrer\">CC0</a>). Yana Startseva: <a href=\"https://commons.wikimedia.org/wiki/File:%D0%9A%D1%80%D0%B5%D0%BF%D0%BE%D1%81%D1%82%D0%BD%D0%B0%D1%8F_%D0%B1%D0%B0%D1%88%D0%BD%D1%8F_%D1%83%D0%BB%D0%B8%D1%86%D0%B0_%D0%9F%D1%80%D0%BE%D0%BB%D0%B5%D1%82%D0%B0%D1%80%D1%81%D0%BA%D0%B0%D1%8F,_%D0%9A%D1%80%D0%B0%D1%81%D0%BD%D0%BE%D1%83%D1%84%D0%B8%D0%BC%D1%81%D0%BA.jpg\" target=\"_blank\" rel=\"noopener noreferrer\">Kameshek, chapel on Proletarskaya Street</a> (<a href=\"https://creativecommons.org/licenses/by-sa/4.0/deed.en\" target=\"_blank\" rel=\"noopener noreferrer\">CC BY-SA 4.0</a>). Ghedo: <a href=\"https://commons.wikimedia.org/wiki/File:Helicoprion_bessonovi_-_Perm_inf_Urali.jpg\" target=\"_blank\" rel=\"noopener noreferrer\">Helicoprion tooth whorl</a> (<a href=\"https://creativecommons.org/licenses/by-sa/4.0/deed.en\" target=\"_blank\" rel=\"noopener noreferrer\">CC BY-SA 4.0</a>). Natalya Zakharova: <a href=\"https://commons.wikimedia.org/wiki/File:%D0%A0%D0%B5%D0%BA%D0%B0_%D0%A3%D1%84%D0%B0_%D1%83_%D0%9A%D1%80%D0%B0%D1%81%D0%BD%D0%BE%D1%83%D1%84%D0%B8%D0%BC%D1%81%D0%BA%D0%B0.jpg\" target=\"_blank\" rel=\"noopener noreferrer\">Ufa River near Krasnoufimsk</a> (<a href=\"https://creativecommons.org/licenses/by-sa/4.0/deed.en\" target=\"_blank\" rel=\"noopener noreferrer\">CC BY-SA 4.0</a>). Tanya: <a href=\"https://commons.wikimedia.org/wiki/File:%D0%9F%D0%B0%D0%BC%D1%8F%D1%82%D0%BD%D0%B8%D0%BA_%D0%B0%D0%BA%D1%83%D0%BB%D0%B5-%D0%B3%D0%B5%D0%BB%D0%B8%D0%BA%D0%BE%D0%BF%D1%80%D0%B8%D0%BE%D0%BD%D1%83.png\" target=\"_blank\" rel=\"noopener noreferrer\">Helicoprion sculpture</a> (<a href=\"https://creativecommons.org/licenses/by-sa/4.0/deed.en\" target=\"_blank\" rel=\"noopener noreferrer\">CC BY-SA 4.0</a>). Institute of Economics and Management in Industry: <a href=\"https://commons.wikimedia.org/wiki/File:Krasnoufimsk_rail_station_(WR).tif\" target=\"_blank\" rel=\"noopener noreferrer\">railway station in 2001</a> (<a href=\"https://creativecommons.org/licenses/by-sa/4.0/deed.en\" target=\"_blank\" rel=\"noopener noreferrer\">CC BY-SA 4.0</a>). Old photographs and postcards from PastVu, public domain: <a href=\"https://pastvu.com/p/1178420\" target=\"_blank\" rel=\"noopener noreferrer\">cathedral</a>, <a href=\"https://pastvu.com/p/1178508\" target=\"_blank\" rel=\"noopener noreferrer\">girls’ gymnasium</a>, <a href=\"https://pastvu.com/p/1178545\" target=\"_blank\" rel=\"noopener noreferrer\">flood of 1914</a>, <a href=\"https://pastvu.com/p/1178469\" target=\"_blank\" rel=\"noopener noreferrer\">trading arcade</a>, <a href=\"https://pastvu.com/p/384090\" target=\"_blank\" rel=\"noopener noreferrer\">zemstvo building</a>, <a href=\"https://pastvu.com/p/1178438\" target=\"_blank\" rel=\"noopener noreferrer\">Nevsky Church in scaffolding</a>, <a href=\"https://pastvu.com/p/1258748\" target=\"_blank\" rel=\"noopener noreferrer\">first train</a>, <a href=\"https://pastvu.com/p/1178455\" target=\"_blank\" rel=\"noopener noreferrer\">view from Divya Mountain, Popov Brothers</a>. Public domain: <a href=\"https://commons.wikimedia.org/wiki/File:Krasnoufimsk_COA_(Perm_Governorate)_(1783).png\" target=\"_blank\" rel=\"noopener noreferrer\">coat of arms of 1783</a>, <a href=\"https://commons.wikimedia.org/wiki/File:%D0%9A%D1%80%D0%B0%D1%81%D0%BD%D0%BE%D1%83%D1%84%D0%B8%D0%BC%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%B5%D0%B7%D0%B4_%E2%84%96_5_(1908_%D0%B3.).jpg\" target=\"_blank\" rel=\"noopener noreferrer\">zemstvo stamp of 1908</a>. The cathedral in summer and on a winter night, the railway station, the street by the cathedral and “Girl with a Plane” were photographed by the project author; roadworks were removed from the summer cathedral photo with AI.","sourceHeroPhotos":"<strong>The background photos on the main page</strong> were taken by the author of the project and then enhanced with a neural network. The sky, lighting and small details may differ from reality, so treat them as decoration, not as documentary photographs.","sourcesDoneBtn":"Got it"}};
    const LEGAL_MODAL_HTML = "    <!-- ==========================================================================\n       МОДАЛЬНОЕ ОКНО «ПОЛИТИКА КОНФИДЕНЦИАЛЬНОСТИ И 152-ФЗ / GDPR»\n       ========================================================================== -->\n    <div class=\"passport-modal-backdrop\" id=\"privacy-modal\" aria-hidden=\"true\">\n        <div class=\"passport-modal-window\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"privacy-modal-title\" style=\"max-width: 620px;\">\n            <div class=\"passport-modal-header\">\n                <div class=\"passport-title-wrap\">\n                    <span class=\"passport-emblem\">🔒</span>\n                    <div>\n                        <h3 id=\"privacy-modal-title\" data-legal-i18n=\"privacyModalTitle\">Политика конфиденциальности</h3>\n                        <span class=\"passport-subtitle\" data-legal-i18n=\"privacyModalSub\">Красноуфимск: Сквозь эпохи • 2026</span>\n                    </div>\n                </div>\n                <button type=\"button\" class=\"passport-close-btn\" aria-label=\"Закрыть\">✕</button>\n            </div>\n            <div class=\"passport-modal-body\" style=\"font-size:0.88rem; line-height:1.6; color:var(--text-main);\">\n                <p data-legal-i18n=\"privacyP1\"><strong>1. О проекте.</strong> «Красноуфимск: Сквозь эпохи» — некоммерческий образовательный сайт, созданный в ходе индивидуального проекта. По вопросам работы сайта и обработки данных: <span class=\"js-contact-email\">krasnoufimsk.history.contact [at] mail.ru</span>.</p>\n                <p data-legal-i18n=\"privacyP2\"><strong>2. Данные в браузере.</strong> Сайт не устанавливает собственные файлы cookie для отслеживания, не использует счётчики веб-аналитики и рекламные трекеры. Локальное хранилище (localStorage) сохраняет настройки языка, темы и сезона, данные паспорта исследователя и достижения, отметки чек-листа и черновик параметров планировщика (<code>kuf_planner_state_v1</code>), выбор о закрытии уведомления и временный кэш (погода, результаты поиска городов и проверенных маршрутов OSRM). Для офлайн-доступа браузер может сохранять файлы сайта и карты. Удалить данные можно кнопкой «Очистить данные в браузере» ниже или в настройках браузера; настройки и достижения при этом будут сброшены. Кнопка не удаляет сохранённые для офлайн-доступа файлы сайта и карты: их можно удалить в настройках браузера.</p>\n                <p data-legal-i18n=\"privacyP3\"><strong>3. Имя для диплома и локальные инструменты.</strong> Имя обрабатывается в браузере для отображения и создания диплома; формирование одностраничной памятки и плана поездки (для печати и PDF с QR-кодом), подбор ближайших аэропортов и ж/д вокзалов по встроенным справочникам, сезонный пересчёт цен по дате и расчёты сметы (кроме поиска города и проверки автодороги через OSRM) выполняются локально на устройстве без отправки на сервер. Имя в паспорте исследователя может сохраняться в локальном хранилище; на общем устройстве не вводите лишних сведений.</p>\n                <p data-legal-i18n=\"privacyP4\"><strong>4. Внешние сервисы.</strong> Сайт размещён на GitHub Pages; GitHub сообщает, что записывает IP-адреса посетителей в целях безопасности. Встроенная карта и фотографии объектов загружаются с самого сайта, без запросов к внешним серверам. Для погоды используются Open-Meteo или Met.no с координатами Красноуфимска. При поиске населённого пункта введённый запрос отправляется в Open-Meteo; не вводите туда конфиденциальные сведения. При выборе найденного пункта в планировщике его координаты могут передаваться на публичный сервер OSRM (router.project-osrm.org) для проверки наличия автомобильной дороги и расчёта расстояния. Если локальная библиотека PDF недоступна, она может загружаться через Cloudflare CDN. Сторонние сервисы могут получать IP-адрес и другие технические сведения по своим правилам. При переходе на внешние сайты — включая добровольную анкету обратной связи в Google Формах (указывать имя не требуется), Яндекс Карты, Яндекс Расписания, 2ГИС, страницы снимков на Wikimedia Commons и PastVu, ссылки из раздела «Источники» — действуют правила соответствующих сервисов.</p>\n                <p data-legal-i18n=\"privacyP5\"><strong>5. Уведомление.</strong> Кнопка «Понятно» только закрывает уведомление и сохраняет этот выбор в браузере. Она не отключает обращения к внешним сервисам.</p>\n                <p data-legal-i18n=\"privacyP6\"><strong>6. Обращения.</strong> Если вы напишете на указанную почту, адрес и содержание письма будут использованы для рассмотрения обращения и ответа. Данные также обрабатываются почтовым сервисом по его правилам. Пожалуйста, не присылайте паспортные данные, платёжные реквизиты и другие сведения, не необходимые для ответа.</p>\n                <p data-legal-i18n=\"privacyP7\"><strong>7. Изменения.</strong> Политика может обновляться при изменении функций или сервисов. Актуальная версия доступна на сайте.</p>\n            </div>\n            <div class=\"passport-modal-footer\">\n                <button type=\"button\" class=\"passport-reset-btn\" id=\"btn-clear-site-data\" data-legal-i18n=\"privacyClearDataBtn\">🗑️ Очистить данные в браузере</button>\n                <div style=\"display:flex; gap:8px; flex-wrap:wrap; margin-left:auto;\">\n                    <a href=\"planner.html\" class=\"passport-done-btn legal-return-planner\" style=\"display:none; text-decoration:none;\" data-legal-i18n=\"backToPlannerBtn\">← В планировщик</a>\n                    <button type=\"button\" class=\"passport-done-btn\" data-legal-i18n=\"privacyDoneBtn\">Понятно</button>\n                </div>\n            </div>\n        </div>\n    </div>\n\n\n    <!-- ==========================================================================\n       МОДАЛЬНОЕ ОКНО «ИСТОЧНИКИ И КРЕДИТЫ»\n       ========================================================================== -->\n    <div class=\"passport-modal-backdrop\" id=\"sources-modal\" aria-hidden=\"true\">\n        <div class=\"passport-modal-window\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"sources-modal-title\" style=\"max-width: 680px;\">\n            <div class=\"passport-modal-header\">\n                <div class=\"passport-title-wrap\">\n                    <span class=\"passport-emblem\">📚</span>\n                    <div>\n                        <h3 id=\"sources-modal-title\" data-legal-i18n=\"sourcesModalTitle\">Источники</h3>\n                        <span class=\"passport-subtitle\" data-legal-i18n=\"sourcesModalSub\">Красноуфимск: Сквозь эпохи • 2026</span>\n                    </div>\n                </div>\n                <button type=\"button\" class=\"passport-close-btn\" aria-label=\"Закрыть\">✕</button>\n            </div>\n            <div class=\"passport-modal-body\" style=\"font-size:0.88rem; line-height:1.6; color:var(--text-main);\">\n                <p data-legal-i18n=\"sourcesModalIntro\">Для проекта использованы открытые источники, в том числе перечисленные ниже. Даты, адреса и юридический статус объектов следует уточнять по актуальным официальным сведениям.</p>\n                <ul class=\"sources-modal-list\">\n                    <li><a href=\"https://go-kruf.midural.ru/article/show/id/81\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceOfficial\">Официальная историческая справка городского округа Красноуфимск</a></li>\n                    <li><a href=\"https://kruf-museum.ru/gelikoprion/\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceMuseumHelicoprion\">Красноуфимский краеведческий музей: геликоприон</a> • <a href=\"https://kruf-museum.ru/krasnoufimskie-viaduki/\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceMuseumViaducts\">виадуки</a> • <a href=\"https://kruf-museum.ru/pervaya-kazachya-izba-xviii-vek/\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceCossackHut\">Первая казачья изба</a> • <a href=\"https://kruf-museum.ru/zdanie-v-kotorom-v-1919-g-razmeshhalsya-shtab-28-divizii-pod-komandovaniem-v-m-azina/\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceAzinHQ\">штаб 28-й дивизии В. М. Азина</a></li>\n                    <li><a href=\"https://ekaterinburg-eparhia.ru/building/chrames/96/\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceCathedral\">Екатеринбургская епархия: Свято-Троицкий собор</a></li>\n                    <li><a href=\"https://ru.wikivoyage.org/wiki/%D0%9A%D1%80%D0%B0%D1%81%D0%BD%D0%BE%D1%83%D1%84%D0%B8%D0%BC%D1%81%D0%BA\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceWikivoyage\">Wikivoyage: Красноуфимск</a> • <a href=\"https://ru.wikivoyage.org/wiki/%D0%9A%D1%83%D0%BB%D1%8C%D1%82%D1%83%D1%80%D0%BD%D0%BE%D0%B5_%D0%BD%D0%B0%D1%81%D0%BB%D0%B5%D0%B4%D0%B8%D0%B5_%D0%A0%D0%BE%D1%81%D1%81%D0%B8%D0%B8/%D0%A1%D0%B2%D0%B5%D1%80%D0%B4%D0%BB%D0%BE%D0%B2%D1%81%D0%BA%D0%B0%D1%8F_%D0%BE%D0%B1%D0%BB%D0%B0%D1%81%D1%82%D1%8C/%D0%9A%D1%80%D0%B0%D1%81%D0%BD%D0%BE%D1%83%D1%84%D0%B8%D0%BC%D1%81%D0%BA%D0%B8%D0%B9_%D1%80%D0%B0%D0%B9%D0%BE%D0%BD\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceHeritageList\">открытый список культурного наследия</a> • <a href=\"https://www.heraldicum.ru/russia/subjects/towns/krasnufa.htm\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceCityHeraldry\">Heraldicum: герб города Красноуфимска (№ 1027)</a> • <a href=\"https://geraldika.ru/s/3128\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceDistrictHeraldry\">Геральдика.ру: герб Красноуфимского района (№ 1029)</a></li>\n                    <li><a href=\"https://ksk66.ru/2025/06/26/%D0%BA-150-%D0%BB%D0%B5%D1%82%D0%B8%D1%8E-%D1%81%D0%BE-%D0%B4%D0%BD%D1%8F-%D0%BE%D1%81%D0%BD%D0%BE%D0%B2%D0%B0%D0%BD%D0%B8%D1%8F-%D0%BA%D1%80%D0%B0%D1%81%D0%BD%D0%BE%D1%83%D1%84%D0%B8%D0%BC%D1%81-3/\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceWeatherSchool\">Краеведческий музей: метеорологическая станция при реальном училище (1877)</a> • <a href=\"https://www.pogodaiklimat.ru/station/28434.htm\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceWeatherStation\">станция Красноуфимск 28434 с 1 июня 1924 года</a></li>\n                    <li><a href=\"https://ksk66.ru/2026/10/16/%D0%BD%D0%B0-%D0%BD%D0%B0%D0%B1%D0%B5%D1%80%D0%B5%D0%B6%D0%BD%D0%BE%D0%B9-%D1%80%D0%B5%D0%BA%D0%B8-%D1%83%D1%84%D1%8B-%D0%B2-%D0%BA%D1%80%D0%B0%D1%81%D0%BD%D0%BE%D1%83%D1%84%D0%B8%D0%BC%D1%81%D0%BA/\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceKrasnyYar\">KSK66: ход благоустройства «Красного Яра» на 16 октября 2026 года</a></li>\n                    <li><a href=\"https://ksk66.ru/2024/05/08/%D0%B2%D0%BE%D0%B5%D0%BD%D0%BD%D0%BE-%D0%BC%D0%B5%D0%BC%D0%BE%D1%80%D0%B8%D0%B0%D0%BB%D1%8C%D0%BD%D0%BE%D0%B5-%D0%BD%D0%B0%D1%81%D0%BB%D0%B5%D0%B4%D0%B8%D0%B5-%D0%BA%D1%80%D0%B0%D1%81%D0%BD%D0%BE/\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceMemory\">KSK66: военно-мемориальное наследие Красноуфимска</a></li>\n                    <li><a href=\"https://emelyan.ru/pamjat/pamjatniki-salavatu-julaevu\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceSalavat\">Емельян.ру: памятный знак Салавату Юлаеву</a></li>\n                    <li><a href=\"https://uraloved.ru/krasnoufimsk\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceUraloved\">Ураловед: история и достопримечательности Красноуфимска</a></li>\n                    <li><a href=\"https://bibl-krasnoufimsk.ru/index.php/kraevedy/materialy-m-sokolovoj/istoriya-obrazovaniya/265-istoki-nachalnogo-obrazovaniya-krasnoufimskogo-uezda-xix-vek.html\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceSchoolHistory\">Библиотека: история начального образования</a></li>\n                    <li><a href=\"https://agrokolledg.uralschool.ru/?section_id=4669\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceCollegeHistory\">Музей аграрного колледжа: история училища</a></li>\n                    <li><a href=\"https://kruf-museum.ru/zdanie-byvshego-krasnoufimskogo-promyshlennogo-uchilishha/\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceSchoolBuilding\">Краеведческий музей: здание промышленного училища</a> • <a href=\"https://kruf-museum.ru/zdanie-byvshej-zemskoj-uezdnoj-bolnicy-gde-v-1886-1909-gg-rabotal-vrach-m-i-mizerov/\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceZemstvoMuseum\">здание земской больницы М. И. Мизерова</a></li>\n                    <li><span data-legal-i18n=\"sourceMuseumMore\">Краеведческий музей (объекты и история):</span> <a href=\"https://kruf-museum.ru/aleksandro-nevskaya-krasnaya-cerkov/\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceRedChurch\">Александро-Невская (Красная) церковь</a> • <a href=\"https://kruf-museum.ru/doxodnyj-dom-k-a-shevelina/\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceShevelin\">доходный дом К. А. Шевелина</a> • <a href=\"https://kruf-museum.ru/zdanie-byvshej-zemskoj-upravy/\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceZemstvoBoard\">здание бывшей земской управы</a> • <a href=\"https://kruf-museum.ru/dom-v-kotorom-v-1941-1945-gody-zhila-n-d-stasova-vidnyj-deyatel-bolshevistskoj-partii-s-1898-goda-soratnica-v-i-lenina/\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceStasova\">дом Е. Д. Стасовой</a> • <a href=\"https://kruf-museum.ru/kratkaya-istoriya-krasnoufimskogo-kraevedcheskogo-muzeya/\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceMuseumHistory\">история музея</a></li>\n                    <li><a href=\"https://nashural.ru/dostoprimechatelnosti-urala/sverdlovskaya-oblast/troitskij-sobor-v-krasnoufimske/\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceCathedralHistory\">Наш Урал: история Свято-Троицкого собора</a></li>\n                    <li><a href=\"https://railwayz.info/photolines/station/10963\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceRailwayStation\">Фотолинии: станция Красноуфимск</a> • <a href=\"https://ksk66.ru/2025/05/05/%d0%bf%d0%b0%d0%bc%d1%8f%d1%82%d0%bd%d0%b8%d0%ba%d1%83-%d0%bf%d0%b0%d1%80%d0%be%d0%b2%d0%be%d0%b7%d1%83-%d0%b2-%d0%ba%d1%80%d0%b0%d1%81%d0%bd%d0%be%d1%83%d1%84%d0%b8%d0%bc%d1%81%d0%ba%d0%b5-30-%d0%bb/\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceLocomotive30\">КСК66: 30 лет памятнику паровозу Л-1699</a></li>\n                    <li><a href=\"https://go-kruf.midural.ru/special/article/show/id/10236\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceChapel\">Администрация: часовня Иосифа Песнописца</a></li>\n                    <li><a href=\"https://ksk66.ru/2023/06/20/%D0%B8%D0%B7-%D0%B8%D1%81%D1%82%D0%BE%D1%80%D0%B8%D0%B8-%D0%BA%D1%80%D0%B0%D1%81%D0%BD%D0%BE%D1%83%D1%84%D0%B8%D0%BC%D1%81%D0%BA%D0%BE%D0%B9-%D1%81%D0%B5%D0%BB%D0%B5%D0%BA%D1%86%D0%B8%D0%BE%D0%BD/\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceBreeding\">Краеведческий музей: история селекционной станции</a></li>\n                    <li><a href=\"https://old.oblgazeta.ru/society/communal-services/110934/\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceEmbankment2020\">Областная газета: скульптуры на набережной в июне 2020 года</a></li>\n                    <li><a href=\"https://ksk66.ru/2022/11/10/%D0%B8%D0%BD%D1%82%D0%B5%D1%80%D0%BD%D0%B5%D1%82-%D0%BA%D0%BE%D0%BD%D0%BA%D1%83%D1%80%D1%81-%D0%B4%D0%BE%D0%BC-%D1%81-%D0%B8%D1%81%D1%82%D0%BE%D1%80%D0%B8%D0%B5%D0%B9-%D0%BE%D0%B1%D1%89/\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceFireHistory\">КСК66: история пожарного депо</a></li>\n                    <li><a href=\"https://ksk66.ru/2026/04/01/%D0%BE%D0%B0%D0%B7%D0%B8%D1%81-%D0%B7%D0%B4%D0%BE%D1%80%D0%BE%D0%B2%D1%8C%D1%8F-%D0%B8-%D0%B8%D1%81%D1%82%D0%BE%D1%80%D0%B8%D0%B8-%D0%BF%D1%80%D0%BE%D0%B3%D1%83%D0%BB%D0%BA%D0%B0-%D0%BF%D0%BE-%D0%BF/\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceParkHistory\">Государственный архив: парк «Целитель»</a></li>\n                    <li><a href=\"https://nashural.ru/dostoprimechatelnosti-urala/sverdlovskaya-oblast/krasnoufimskaya-zemskaya-bolnitsa/\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceHospitalMuseum\">Наш Урал: музей земской больницы</a></li>\n                    <li><a href=\"https://2gis.ru/krasnoufimsk/geo/70030076416340639\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceShark2020\">2ГИС: скульптура «Акула Геликоприон»</a></li>\n                    <li><a href=\"https://web.archive.org/web/20250710004746/https://ksk66.ru/2019/08/23/%D1%83%D0%BD%D0%B8%D0%BA%D0%B0%D0%BB%D1%8C%D0%BD%D1%8B%D0%B5-%D0%B0%D1%80%D1%82-%D0%BE%D0%B1%D1%8A%D0%B5%D0%BA%D1%82%D1%8B-%D0%BF%D0%BE%D1%8F%D0%B2%D1%8F%D1%82%D1%81%D1%8F-%D0%B2-%D0%BA%D1%80%D0%B0/\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceSharkTrial\">КСК66: пробная установка скульптуры в 2019 году</a></li>\n                    <li><a href=\"https://bskportal.ru/travel/longrid/viaduki-v-krasnoufimske-sverdlovskaja-oblast\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceViaductMore\">BSK-портал: виадуки Красноуфимска</a></li>\n                    <li><a href=\"https://ru.wikipedia.org/wiki/%D0%9A%D1%80%D0%B0%D1%81%D0%BD%D0%BE%D1%83%D1%84%D0%B8%D0%BC%D1%81%D0%BA\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceWikiCity\">Википедия: Красноуфимск</a> • <a href=\"https://ru.wikipedia.org/wiki/%D0%A1%D0%BE%D0%BA%D0%BE%D0%BB%D0%BE%D0%B2%D1%81%D0%BA%D0%B8%D0%B9_%D0%BA%D0%B0%D0%BC%D0%B5%D0%BD%D1%8C\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceWikiRock\">Соколиный камень</a> • <a href=\"https://ru.wikipedia.org/wiki/%D0%9C12_(%D0%B0%D0%B2%D1%82%D0%BE%D0%B4%D0%BE%D1%80%D0%BE%D0%B3%D0%B0)\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceWikiM12\">автодорога М-12</a> • <a href=\"https://favt.gov.ru/\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceRosaviatsiya\">Росавиация (ФАВТ)</a> • <span data-legal-i18n=\"sourceRailAirNote\">справочные координаты вокзалов и аэропортов — открытые данные OpenStreetMap (без API РЖД)</span></li>\n                    <li><a href=\"https://www.openstreetmap.org/copyright\" target=\"_blank\" rel=\"noopener noreferrer\">© OpenStreetMap contributors</a> • <a href=\"https://leafletjs.com/\" target=\"_blank\" rel=\"noopener noreferrer\">Leaflet</a> (<a href=\"https://github.com/Leaflet/Leaflet\" target=\"_blank\" rel=\"noopener noreferrer\" aria-label=\"Leaflet — GitHub\">GitHub</a>) • <span data-legal-i18n=\"sourceMapCredits\">локальный PMTiles-пакет Protomaps на данных OpenStreetMap</span></li>\n                    <li><span data-legal-i18n=\"sourceTech\">Библиотеки карты и PDF, шрифты и погодные сервисы:</span> <a href=\"https://protomaps.com/\" target=\"_blank\" rel=\"noopener noreferrer\">Protomaps</a> (<a href=\"https://github.com/protomaps/protomaps-leaflet\" target=\"_blank\" rel=\"noopener noreferrer\" aria-label=\"Protomaps Leaflet — GitHub\">GitHub</a>) • <a href=\"https://pdfmake.github.io/docs/\" target=\"_blank\" rel=\"noopener noreferrer\">pdfmake</a> • <a href=\"https://rsms.me/inter/\" target=\"_blank\" rel=\"noopener noreferrer\">Inter</a> • <a href=\"https://github.com/clauseggers/Playfair-Display\" target=\"_blank\" rel=\"noopener noreferrer\">Playfair Display</a> • <a href=\"https://open-meteo.com/\" target=\"_blank\" rel=\"noopener noreferrer\">Open-Meteo</a> • <a href=\"https://www.met.no/\" target=\"_blank\" rel=\"noopener noreferrer\">Met.no</a></li>\n                    <li data-legal-i18n=\"sourcePhotos\"><strong>Фотографии в ленте времени и карточках объектов</strong> взяты с Wikimedia Commons и PastVu, часть снял автор проекта. Снимки уменьшены и частично обрезаны. Anna Kudryavtseva: <a href=\"https://commons.wikimedia.org/wiki/File:%D0%A5%D1%80%D0%B0%D0%BC_%D0%90%D0%BB%D0%B5%D0%BA%D1%81%D0%B0%D0%BD%D0%B4%D1%80%D0%B0_%D0%9D%D0%B5%D0%B2%D1%81%D0%BA%D0%BE%D0%B3%D0%BE_(1).jpg\" target=\"_blank\" rel=\"noopener noreferrer\">храм Александра Невского</a>, <a href=\"https://commons.wikimedia.org/wiki/File:%D0%97%D0%B4%D0%B0%D0%BD%D0%B8%D0%B5_%D0%9A%D1%80%D0%B0%D1%81%D0%BD%D0%BE%D1%83%D1%84%D0%B8%D0%BC%D1%81%D0%BA%D0%BE%D0%B9_%D1%83%D0%B5%D0%B7%D0%B4%D0%BD%D0%BE%D0%B9_%D0%B7%D0%B5%D0%BC%D1%81%D0%BA%D0%BE%D0%B9_%D0%A3%D0%BF%D1%80%D0%B0%D0%B2%D1%8B_(1).jpg\" target=\"_blank\" rel=\"noopener noreferrer\">земская управа</a>, <a href=\"https://commons.wikimedia.org/wiki/File:%D0%97%D0%B4%D0%B0%D0%BD%D0%B8%D0%B5_%D0%B1%D1%8B%D0%B2%D1%88%D0%B5%D0%B9_%D0%B7%D0%B5%D0%BC%D1%81%D0%BA%D0%BE%D0%B9_%D1%83%D0%B5%D0%B7%D0%B4%D0%BD%D0%BE%D0%B9_%D0%B1%D0%BE%D0%BB%D1%8C%D0%BD%D0%B8%D1%86%D1%8B_(2).jpg\" target=\"_blank\" rel=\"noopener noreferrer\">земская больница</a>, <a href=\"https://commons.wikimedia.org/wiki/File:%D0%97%D0%B4%D0%B0%D0%BD%D0%B8%D0%B5_%D0%B1%D1%8B%D0%B2%D1%88%D0%B5%D0%B9_%D0%B7%D0%B5%D0%BC%D1%81%D0%BA%D0%BE%D0%B9_%D1%83%D0%B5%D0%B7%D0%B4%D0%BD%D0%BE%D0%B9_%D0%B1%D0%BE%D0%BB%D1%8C%D0%BD%D0%B8%D1%86%D1%8B_(2).jpg\" target=\"_blank\" rel=\"noopener noreferrer\">корпус больницы в парке «Целитель»</a>, <a href=\"https://commons.wikimedia.org/wiki/File:%D0%A7%D0%B0%D1%81%D0%BE%D0%B2%D0%BD%D1%8F_%D1%81%D0%B2._%D0%98%D0%BE%D1%81%D0%B8%D1%84%D0%B0_%D0%9F%D0%B5%D1%81%D0%BD%D0%BE%D0%BF%D0%B8%D1%81%D1%86%D0%B0_(1).jpg\" target=\"_blank\" rel=\"noopener noreferrer\">часовня на Камешке</a>, <a href=\"https://commons.wikimedia.org/wiki/File:%D0%91%D1%80%D0%B0%D1%82%D1%81%D0%BA%D0%B0%D1%8F_%D0%BC%D0%BE%D0%B3%D0%B8%D0%BB%D0%B0_%D0%B1%D0%BE%D1%80%D1%86%D0%BE%D0%B2_%D0%B7%D0%B0_%D1%83%D1%81%D1%82%D0%B0%D0%BD%D0%BE%D0%B2%D0%BB%D0%B5%D0%BD%D0%B8%D0%B5_%D0%A1%D0%BE%D0%B2%D0%B5%D1%82%D1%81%D0%BA%D0%BE%D0%B9_%D0%B2%D0%BB%D0%B0%D1%81%D1%82%D0%B8_(1).jpg\" target=\"_blank\" rel=\"noopener noreferrer\">братская могила 1918 года</a> (<a href=\"https://creativecommons.org/licenses/by-sa/4.0/deed.ru\" target=\"_blank\" rel=\"noopener noreferrer\">CC BY-SA 4.0</a>). Vyacheslav Bukharov: <a href=\"https://commons.wikimedia.org/wiki/File:Krasnoufimsk_(Feb_%2722)_-_5.jpg\" target=\"_blank\" rel=\"noopener noreferrer\">городские часы</a>, <a href=\"https://commons.wikimedia.org/wiki/File:Ryabinovsky_Viaduct_-_17.jpg\" target=\"_blank\" rel=\"noopener noreferrer\">Рябиновский виадук</a> (<a href=\"https://creativecommons.org/licenses/by-sa/4.0/deed.ru\" target=\"_blank\" rel=\"noopener noreferrer\">CC BY-SA 4.0</a>). Geoalex: <a href=\"https://commons.wikimedia.org/wiki/File:%D0%9F%D0%B5%D1%80%D0%B2%D0%B0%D1%8F_%D0%BA%D0%B0%D0%B7%D0%B0%D1%87%D1%8C%D1%8F_%D0%B8%D0%B7%D0%B1%D0%B0,_%D1%83%D0%BB%D0%B8%D1%86%D0%B0_%D0%93%D0%BE%D1%80%D0%B1%D1%83%D0%BD%D0%BE%D0%B2%D0%BE%D0%B9,_35,_%D0%9A%D1%80%D0%B0%D1%81%D0%BD%D0%BE%D1%83%D1%84%D0%B8%D0%BC%D1%81%D0%BA,_%D0%A1%D0%B2%D0%B5%D1%80%D0%B4%D0%BB%D0%BE%D0%B2%D1%81%D0%BA%D0%B0%D1%8F_%D0%BE%D0%B1%D0%BB%D0%B0%D1%81%D1%82%D1%8C.jpg\" target=\"_blank\" rel=\"noopener noreferrer\">Первая казачья изба</a> (<a href=\"https://creativecommons.org/licenses/by-sa/4.0/deed.ru\" target=\"_blank\" rel=\"noopener noreferrer\">CC BY-SA 4.0</a>). Александр Галаган: <a href=\"https://commons.wikimedia.org/wiki/File:%D0%92%D0%B8%D0%B0%D0%B4%D1%83%D0%BA_%D0%B2_%D1%83%D1%80%D0%BE%D1%87%D0%B8%D1%89%D0%B5_%D0%A8%D0%B8%D1%80%D0%BE%D0%BA%D0%B8%D0%B9_%D0%9B%D0%BE%D0%B3_%D1%83_%D0%BE._%D0%BF._1418_%D0%BA%D0%B8%D0%BB%D0%BE%D0%BC%D0%B5%D1%82%D1%80_%D0%BD%D0%B0_%D0%9A%D0%B0%D0%B7%D0%B0%D0%BD%D0%B1%D1%83%D1%80%D0%B3%D1%81%D0%BA%D0%BE%D0%B9_%D0%B6%D0%B5%D0%BB%D0%B5%D0%B7%D0%BD%D0%BE%D0%B9_%D0%B4%D0%BE%D1%80%D0%BE%D0%B3%D0%B5.jpg\" target=\"_blank\" rel=\"noopener noreferrer\">виадук «Долгий мост»</a> (<a href=\"https://creativecommons.org/licenses/by-sa/4.0/deed.ru\" target=\"_blank\" rel=\"noopener noreferrer\">CC BY-SA 4.0</a>). Toshishiro: <a href=\"https://commons.wikimedia.org/wiki/File:%D0%97%D0%B4%D0%B0%D0%BD%D0%B8%D0%B5_%D0%B1%D1%8B%D0%B2%D1%88%D0%B5%D0%B3%D0%BE_%D0%9A%D1%80%D0%B0%D1%81%D0%BD%D0%BE%D1%83%D1%84%D0%B8%D0%BC%D1%81%D0%BA%D0%BE%D0%B3%D0%BE_%D0%BF%D1%80%D0%BE%D0%BC%D1%8B%D1%88%D0%BB%D0%B5%D0%BD%D0%BD%D0%BE%D0%B3%D0%BE_%D1%83%D1%87%D0%B8%D0%BB%D0%B8%D1%89%D0%B0.jpg\" target=\"_blank\" rel=\"noopener noreferrer\">промышленное училище</a>, <a href=\"https://commons.wikimedia.org/wiki/File:%D0%94%D0%BE%D0%BC_%D0%B2%D1%80%D0%B0%D1%87%D0%B0_%D0%AD.%D0%9C._%D0%A1%D0%B5%D0%BD%D0%BA%D0%B5%D0%B2%D0%B8%D1%87%D0%B0_(%D0%9A%D1%80%D0%B0%D1%81%D0%BD%D0%BE%D1%83%D1%84%D0%B8%D0%BC%D1%81%D0%BA).jpg\" target=\"_blank\" rel=\"noopener noreferrer\">дом врача Сенкевича</a>, <a href=\"https://commons.wikimedia.org/wiki/File:%D0%9A%D0%BE%D1%80%D0%BF%D1%83%D1%81_%D0%B2%D0%B8%D0%BD%D0%BE%D0%BA%D1%83%D1%80%D0%B5%D0%BD%D0%BD%D0%BE%D0%B3%D0%BE_%D0%B7%D0%B0%D0%B2%D0%BE%D0%B4%D0%B0_(%D0%9A%D1%80%D0%B0%D1%81%D0%BD%D0%BE%D1%83%D1%84%D0%B8%D0%BC%D1%81%D0%BA)_2.jpg\" target=\"_blank\" rel=\"noopener noreferrer\">винокуренный завод</a> (<a href=\"https://creativecommons.org/publicdomain/zero/1.0/deed.ru\" target=\"_blank\" rel=\"noopener noreferrer\">CC0</a>). Яна Старцева: <a href=\"https://commons.wikimedia.org/wiki/File:%D0%9A%D1%80%D0%B5%D0%BF%D0%BE%D1%81%D1%82%D0%BD%D0%B0%D1%8F_%D0%B1%D0%B0%D1%88%D0%BD%D1%8F_%D1%83%D0%BB%D0%B8%D1%86%D0%B0_%D0%9F%D1%80%D0%BE%D0%BB%D0%B5%D1%82%D0%B0%D1%80%D1%81%D0%BA%D0%B0%D1%8F,_%D0%9A%D1%80%D0%B0%D1%81%D0%BD%D0%BE%D1%83%D1%84%D0%B8%D0%BC%D1%81%D0%BA.jpg\" target=\"_blank\" rel=\"noopener noreferrer\">Камешек, часовня на Пролетарской улице</a> (<a href=\"https://creativecommons.org/licenses/by-sa/4.0/deed.ru\" target=\"_blank\" rel=\"noopener noreferrer\">CC BY-SA 4.0</a>). Ghedo: <a href=\"https://commons.wikimedia.org/wiki/File:Helicoprion_bessonovi_-_Perm_inf_Urali.jpg\" target=\"_blank\" rel=\"noopener noreferrer\">зубная спираль геликоприона</a> (<a href=\"https://creativecommons.org/licenses/by-sa/4.0/deed.ru\" target=\"_blank\" rel=\"noopener noreferrer\">CC BY-SA 4.0</a>). Наталья Захарова: <a href=\"https://commons.wikimedia.org/wiki/File:%D0%A0%D0%B5%D0%BA%D0%B0_%D0%A3%D1%84%D0%B0_%D1%83_%D0%9A%D1%80%D0%B0%D1%81%D0%BD%D0%BE%D1%83%D1%84%D0%B8%D0%BC%D1%81%D0%BA%D0%B0.jpg\" target=\"_blank\" rel=\"noopener noreferrer\">река Уфа у Красноуфимска</a> (<a href=\"https://creativecommons.org/licenses/by-sa/4.0/deed.ru\" target=\"_blank\" rel=\"noopener noreferrer\">CC BY-SA 4.0</a>). Tanya: <a href=\"https://commons.wikimedia.org/wiki/File:%D0%9F%D0%B0%D0%BC%D1%8F%D1%82%D0%BD%D0%B8%D0%BA_%D0%B0%D0%BA%D1%83%D0%BB%D0%B5-%D0%B3%D0%B5%D0%BB%D0%B8%D0%BA%D0%BE%D0%BF%D1%80%D0%B8%D0%BE%D0%BD%D1%83.png\" target=\"_blank\" rel=\"noopener noreferrer\">скульптура геликоприона</a> (<a href=\"https://creativecommons.org/licenses/by-sa/4.0/deed.ru\" target=\"_blank\" rel=\"noopener noreferrer\">CC BY-SA 4.0</a>). Институт экономики и управления в промышленности: <a href=\"https://commons.wikimedia.org/wiki/File:Krasnoufimsk_rail_station_(WR).tif\" target=\"_blank\" rel=\"noopener noreferrer\">вокзал в 2001 году</a> (<a href=\"https://creativecommons.org/licenses/by-sa/4.0/deed.ru\" target=\"_blank\" rel=\"noopener noreferrer\">CC BY-SA 4.0</a>). Старые фотографии и открытки с PastVu, общественное достояние: <a href=\"https://pastvu.com/p/1178420\" target=\"_blank\" rel=\"noopener noreferrer\">собор</a>, <a href=\"https://pastvu.com/p/1178508\" target=\"_blank\" rel=\"noopener noreferrer\">женская гимназия</a>, <a href=\"https://pastvu.com/p/1178545\" target=\"_blank\" rel=\"noopener noreferrer\">наводнение 1914 года</a>, <a href=\"https://pastvu.com/p/1178469\" target=\"_blank\" rel=\"noopener noreferrer\">гостиные ряды</a>, <a href=\"https://pastvu.com/p/384090\" target=\"_blank\" rel=\"noopener noreferrer\">земская управа</a>, <a href=\"https://pastvu.com/p/1178438\" target=\"_blank\" rel=\"noopener noreferrer\">храм Невского в лесах</a>, <a href=\"https://pastvu.com/p/1258748\" target=\"_blank\" rel=\"noopener noreferrer\">первый поезд</a>, <a href=\"https://pastvu.com/p/1178455\" target=\"_blank\" rel=\"noopener noreferrer\">вид с Дивьей горы, братья Поповы</a>. Общественное достояние: <a href=\"https://commons.wikimedia.org/wiki/File:Krasnoufimsk_COA_(Perm_Governorate)_(1783).png\" target=\"_blank\" rel=\"noopener noreferrer\">герб 1783 года</a>, <a href=\"https://commons.wikimedia.org/wiki/File:%D0%9A%D1%80%D0%B0%D1%81%D0%BD%D0%BE%D1%83%D1%84%D0%B8%D0%BC%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%B5%D0%B7%D0%B4_%E2%84%96_5_(1908_%D0%B3.).jpg\" target=\"_blank\" rel=\"noopener noreferrer\">земская марка 1908 года</a>. Собор летом и зимней ночью, вокзал, улицу у собора и «Девочку с самолётиком» снял автор проекта; на летнем снимке собора нейросетью убраны дорожные работы.</li>\n                </ul>\n                <p data-legal-i18n=\"sourceHeroPhotos\"><strong>Фоновые фотографии на главной странице</strong> снял автор проекта, затем они улучшены с помощью нейросети. Небо, освещение и мелкие детали могут отличаться от настоящих, поэтому это оформление, а не документальные снимки.</p>\n            </div>\n            <div class=\"passport-modal-footer\">\n                <a href=\"planner.html\" class=\"passport-done-btn legal-return-planner\" style=\"display:none; text-decoration:none;\" data-legal-i18n=\"backToPlannerBtn\">← В планировщик</a>\n                <button type=\"button\" class=\"passport-done-btn sources-done-btn\" data-legal-i18n=\"sourcesDoneBtn\" style=\"margin-left:auto;\">Понятно</button>\n            </div>\n        </div>\n    </div>\n\n";
    const FOCUSABLE = 'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    let root = null;
    let activeId = null;
    let returnFocus = null;
    let scrollLock = null;

    function currentLanguage() {
        return document.documentElement.lang === 'en' ? 'en' : 'ru';
    }

    function hydrateContactEmails(container) {
        const addr = ['krasnoufimsk', 'history', 'contact'].join('.') + String.fromCharCode(64) + ['mail', 'ru'].join('.');
        const scope = container || document;
        scope.querySelectorAll('.js-contact-email').forEach(function (slot) {
            const link = document.createElement('a');
            link.href = 'mailto:' + addr;
            link.textContent = addr;
            slot.replaceChildren(link);
        });
    }

    function updateReturnLinks() {
        const isPlannerPage = /(^|\/)planner\.html$/i.test(window.location.pathname);
        let fromPlanner = false;
        try {
            const params = new URLSearchParams(window.location.search);
            fromPlanner = !isPlannerPage && (params.get('from') === 'planner' ||
                (document.referrer && /planner\.html(?:[?#]|$)/i.test(document.referrer)));
        } catch (e) {}
        document.querySelectorAll('.legal-return-planner').forEach(function (link) {
            link.style.display = fromPlanner ? 'inline-flex' : 'none';
            if (fromPlanner) link.setAttribute('href', 'planner.html');
        });
    }

    function setLegalLanguage(lang) {
        const activeLang = lang === 'en' ? 'en' : 'ru';
        const dictionary = LEGAL_I18N[activeLang] || LEGAL_I18N.ru;
        document.querySelectorAll('[data-legal-i18n]').forEach(function (element) {
            const value = dictionary[element.getAttribute('data-legal-i18n')];
            if (typeof value === 'string') element.innerHTML = value;
        });
        document.querySelectorAll('.passport-close-btn').forEach(function (button) {
            const label = activeLang === 'en' ? 'Close' : 'Закрыть';
            button.setAttribute('aria-label', label);
            button.setAttribute('title', label);
        });
        document.querySelectorAll('.sources-done-btn').forEach(function (button) {
            button.setAttribute('aria-label', activeLang === 'en' ? 'Close Sources' : 'Закрыть источники');
        });
        document.querySelectorAll('#btn-clear-site-data').forEach(function (button) {
            button.setAttribute('aria-label', activeLang === 'en' ? 'Clear locally saved site data' : 'Очистить сохранённые данные сайта');
        });
        updateReturnLinks();
        hydrateContactEmails(document);
    }

    function ensureLegalModals() {
        const existing = document.getElementById('privacy-modal');
        if (existing) {
            root = existing.closest('#kuf-legal-modals-root') || document.body;
            setLegalLanguage(currentLanguage());
            return root;
        }
        const wrapper = document.createElement('div');
        wrapper.id = 'kuf-legal-modals-root';
        wrapper.innerHTML = LEGAL_MODAL_HTML;
        document.body.appendChild(wrapper);
        root = wrapper;
        setLegalLanguage(currentLanguage());
        return root;
    }

    function lockPageScroll() {
        if (scrollLock) return;
        const body = document.body;
        scrollLock = {
            y: window.scrollY || window.pageYOffset || 0,
            position: body.style.position,
            top: body.style.top,
            width: body.style.width,
            overflow: body.style.overflow
        };
        document.documentElement.classList.add('legal-dialog-open');
        body.style.position = 'fixed';
        body.style.top = '-' + scrollLock.y + 'px';
        body.style.width = '100%';
        body.style.overflow = 'hidden';
    }

    function unlockPageScroll() {
        if (!scrollLock || document.querySelector('#privacy-modal.active, #sources-modal.active')) return;
        const saved = scrollLock;
        scrollLock = null;
        document.documentElement.classList.remove('legal-dialog-open');
        Object.assign(document.body.style, {
            position: saved.position,
            top: saved.top,
            width: saved.width,
            overflow: saved.overflow
        });
        try { window.scrollTo({ top: saved.y, left: 0, behavior: 'instant' }); }
        catch (e) { window.scrollTo(0, saved.y); }
    }

    function openLegalDialog(id) {
        ensureLegalModals();
        const modal = document.getElementById(id);
        if (!modal || modal.classList.contains('active')) return;
        if (activeId && activeId !== id) closeLegalDialog(activeId, false);
        setLegalLanguage(currentLanguage());
        returnFocus = document.activeElement;
        activeId = id;
        lockPageScroll();
        modal.classList.add('active');
        modal.setAttribute('aria-hidden', 'false');
        const dialog = modal.querySelector('[role="dialog"]') || modal;
        if (!dialog.hasAttribute('tabindex')) dialog.setAttribute('tabindex', '-1');
        const first = dialog.querySelector(FOCUSABLE);
        const target = first || dialog;
        window.kufFocusWhenVisible(modal, target);
    }

    function closeLegalDialog(id, restoreFocus) {
        const modal = document.getElementById(id);
        if (!modal || !modal.classList.contains('active')) return;
        modal.classList.remove('active');
        modal.setAttribute('aria-hidden', 'true');
        if (activeId === id) activeId = null;
        unlockPageScroll();
        const back = returnFocus;
        returnFocus = null;
        if (restoreFocus !== false && back && document.contains(back) && typeof back.focus === 'function') {
            try { back.focus({ preventScroll: true }); } catch (e) { try { back.focus(); } catch (e2) {} }
        }
        try {
            const hash = window.location.hash;
            if (hash === '#privacy-modal' || hash === '#privacy' || hash === '#sources-modal' || hash === '#sources') {
                history.replaceState(null, '', window.location.pathname + window.location.search);
            }
        } catch (e) {}
    }

    function openPrivacy() { openLegalDialog('privacy-modal'); }
    function openSources() { openLegalDialog('sources-modal'); }
    function closePrivacy() { closeLegalDialog('privacy-modal'); }
    function closeSources() { closeLegalDialog('sources-modal'); }

    function clearSiteData() {
        if (typeof window.clearAllSiteData === 'function') {
            window.clearAllSiteData();
            return;
        }
        const en = currentLanguage() === 'en';
        const message = en
            ? 'Clear all locally saved site data? The planner will reload after the data is removed.'
            : 'Удалить все локально сохранённые данные сайта? После удаления планировщик перезагрузится.';
        if (!window.confirm(message)) return;
        const removed = typeof clearSiteLocalData === 'function' ? clearSiteLocalData() : 0;
        window.alert(en ? 'Local data cleared (' + removed + ').' : 'Локальные данные очищены (' + removed + ').');
        window.location.reload();
    }

    function openFromHash() {
        const hash = window.location.hash;
        if (hash === '#privacy' || hash === '#privacy-modal') openPrivacy();
        else if (hash === '#sources' || hash === '#sources-modal') openSources();
    }

    document.addEventListener('click', function (event) {
        const opener = event.target.closest && event.target.closest('[data-open-modal]');
        if (opener) {
            const kind = opener.getAttribute('data-open-modal');
            if (kind === 'privacy' || kind === 'sources') {
                event.preventDefault();
                if (kind === 'privacy') openPrivacy();
                else openSources();
                return;
            }
        }
        if (event.target.closest && event.target.closest('.cookie-btn-info, .planner-notice-info')) {
            event.preventDefault();
            openPrivacy();
            return;
        }
        if (event.target.closest && event.target.closest('#btn-clear-site-data')) {
            clearSiteData();
            return;
        }
        const modal = event.target.closest && event.target.closest('.passport-modal-backdrop.active');
        if (!modal) return;
        if (event.target === modal || event.target.closest('.passport-close-btn') ||
            event.target.closest('.sources-done-btn') ||
            event.target.closest('.passport-done-btn:not(.legal-return-planner)')) {
            if (modal.id === 'privacy-modal') closePrivacy();
            else if (modal.id === 'sources-modal') closeSources();
        }
    });

    document.addEventListener('keydown', function (event) {
        if (!activeId) return;
        if (event.key === 'Escape') {
            event.preventDefault();
            if (activeId === 'privacy-modal') closePrivacy();
            else closeSources();
            return;
        }
        if (event.key !== 'Tab') return;
        const modal = document.getElementById(activeId);
        const dialog = modal && (modal.querySelector('[role="dialog"]') || modal);
        if (!dialog) return;
        const items = Array.from(dialog.querySelectorAll(FOCUSABLE)).filter(function (item) {
            return item.offsetParent !== null || item === document.activeElement;
        });
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {
            event.preventDefault();
            first.focus();
        }
    });

    window.addEventListener('hashchange', openFromHash);
    window.addEventListener('kuf:language-change', function (event) {
        const lang = event && event.detail && event.detail.lang;
        setLegalLanguage(lang || currentLanguage());
    });
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', openFromHash, { once: true });
    else window.setTimeout(openFromHash, 0);

})();

/* Shared Protomaps palette and vector-layer factory for both attraction maps. */
(function () {
    'use strict';

        const SIGHTS_MAP_FLAVOR_LIGHT = {
            background: '#eae7db', earth: '#f4f1ea',
            park_a: '#cfdec0', park_b: '#b9d2a6', hospital: '#efe3e1', industrial: '#e7e3ea',
            school: '#efe9d4', wood_a: '#c6d8b6', wood_b: '#aec99c', pedestrian: '#efeade',
            scrub_a: '#cfdcbc', scrub_b: '#b7cfa4', glacier: '#ffffff', sand: '#eee4c8',
            beach: '#f0e8cc', aerodrome: '#e5e5e9', runway: '#d8d8de', water: '#aad3df',
            zoo: '#cfe0d2', military: '#e3ded2',
            tunnel_other_casing: '#ded9cb', tunnel_minor_casing: '#ded9cb', tunnel_link_casing: '#ded9cb',
            tunnel_major_casing: '#ded9cb', tunnel_highway_casing: '#ded9cb',
            tunnel_other: '#eae6da', tunnel_minor: '#eae6da', tunnel_link: '#eae6da',
            tunnel_major: '#eae6da', tunnel_highway: '#eae6da', pier: '#e4dfd2',
            buildings: '#ded4c7',
            minor_service_casing: '#d8d2c2', minor_casing: '#d8d2c2', link_casing: '#e8a95c',
            major_casing_late: '#e8a95c', highway_casing_late: '#dd7f76',
            other: '#f7f4ec', minor_service: '#f7f4ec', minor_a: '#f0ede6', minor_b: '#ffffff',
            link: '#fad9a0', major_casing_early: '#e8a95c', major: '#f9bd6d',
            highway_casing_early: '#dd7f76', highway: '#f0928a',
            railway: '#a09a8e', boundaries: '#b7a3b4',
            bridges_other_casing: '#d8d2c2', bridges_minor_casing: '#d8d2c2', bridges_link_casing: '#e8a95c',
            bridges_major_casing: '#e8a95c', bridges_highway_casing: '#dd7f76',
            bridges_other: '#f7f4ec', bridges_minor: '#ffffff', bridges_link: '#fad9a0',
            bridges_major: '#f9bd6d', bridges_highway: '#f0928a',
            roads_label_minor: '#7a7062', roads_label_minor_halo: '#ffffff',
            roads_label_major: '#6e6455', roads_label_major_halo: '#ffffff',
            ocean_label: '#4a86b8', subplace_label: '#7d7568', subplace_label_halo: '#f4f1ea',
            city_label: '#4c4438', city_label_halo: '#f4f1ea',
            state_label: '#a39a8c', state_label_halo: '#f4f1ea', country_label: '#989082',
            address_label: '#7a7062', address_label_halo: '#ffffff',
            pois: { blue: '#1A8CBD', green: '#20834D', lapis: '#315BCF', pink: '#EF56BA', red: '#F2567A', slategray: '#6A5B8F', tangerine: '#CB6704', turquoise: '#00C3D4' },
            landcover: { grassland: 'rgba(208, 222, 188, 1)', barren: 'rgba(239, 232, 206, 1)', urban_area: 'rgba(235, 230, 220, 1)', farmland: 'rgba(219, 230, 196, 1)', glacier: 'rgba(255, 255, 255, 1)', scrub: 'rgba(205, 220, 182, 1)', forest: 'rgba(183, 204, 164, 1)' }
        };
        const SIGHTS_MAP_FLAVOR_DARK = {
            background: '#222930', earth: '#2a3138',
            park_a: '#304636', park_b: '#395c42', hospital: '#38323a', industrial: '#31383f',
            school: '#38352a', wood_a: '#324c37', wood_b: '#3b5f42', pedestrian: '#384048',
            scrub_a: '#304935', scrub_b: '#35543c', glacier: '#5b676f', sand: '#494436',
            beach: '#4e4634', aerodrome: '#323a41', runway: '#49525a', water: '#2f6285',
            zoo: '#2c4a3c', military: '#393e45',
            tunnel_other_casing: '#1b2026', tunnel_minor_casing: '#1b2026', tunnel_link_casing: '#1b2026',
            tunnel_major_casing: '#1b2026', tunnel_highway_casing: '#1b2026',
            tunnel_other: '#333a41', tunnel_minor: '#333a41', tunnel_link: '#333a41',
            tunnel_major: '#333a41', tunnel_highway: '#333a41', pier: '#454f58',
            buildings: '#454f59',
            minor_service_casing: '#22282f', minor_casing: '#22282f', link_casing: '#6f5c40',
            major_casing_late: '#6f5c40', highway_casing_late: '#8a5545',
            other: '#59636d', minor_service: '#59636d', minor_a: '#626c76', minor_b: '#6c7680',
            link: '#96805c', major_casing_early: '#6f5c40', major: '#b39468',
            highway_casing_early: '#8a5545', highway: '#d68d74',
            railway: '#929ca6', boundaries: '#7c8798',
            bridges_other_casing: '#22282f', bridges_minor_casing: '#22282f', bridges_link_casing: '#6f5c40',
            bridges_major_casing: '#6f5c40', bridges_highway_casing: '#8a5545',
            bridges_other: '#59636d', bridges_minor: '#626c76', bridges_link: '#96805c',
            bridges_major: '#b39468', bridges_highway: '#d68d74',
            roads_label_minor: '#a9b2bb', roads_label_minor_halo: '#222930',
            roads_label_major: '#c6ced6', roads_label_major_halo: '#222930',
            ocean_label: '#8db9dc', subplace_label: '#b9c2cb', subplace_label_halo: '#222930',
            city_label: '#eef2f6', city_label_halo: '#222930',
            state_label: '#8d97a1', state_label_halo: '#222930', country_label: '#9aa4ae',
            address_label: '#a9b2bb', address_label_halo: '#222930',
            pois: { blue: '#4299BB', green: '#30C573', lapis: '#2B5CEA', pink: '#EF56BA', red: '#F2567A', slategray: '#93939F', tangerine: '#F19B6E', turquoise: '#00C3D4' },
            landcover: { grassland: 'rgba(64, 94, 68, 1)', barren: 'rgba(88, 82, 62, 1)', urban_area: 'rgba(52, 59, 65, 1)', farmland: 'rgba(60, 90, 66, 1)', glacier: 'rgba(96, 108, 116, 1)', scrub: 'rgba(62, 92, 70, 1)', forest: 'rgba(58, 88, 64, 1)' }
        };

    // Готовые плитки показываем сразу, без проявления по одной.
    function settleTiles(layer) {
        Object.keys(layer._tiles || {}).forEach(function (id) {
            var tile = layer._tiles[id];
            if (!tile || !tile.loaded) return;
            tile.loaded = 1;      // время загрузки в далёком прошлом: проявление закончено
            tile.active = true;
            tile.el.style.opacity = 1;
        });
    }

    /* Leaflet стирал карту при каждом пересчёте вида и рисовал её заново. На телефоне
       это длится до секунды, и карта мигала. Теперь прежняя картинка остаётся на
       экране, а на телефоне новый масштаб рисуется невидимо и сменяет её весь сразу. */
    function keepPictureWhileDrawing(layer, isOverview) {
        var touchScreen = !!window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
        // На большом экране запасные плитки обзорного слоя замедляли колесо мыши.
        if (isOverview && !touchScreen) return;
        var updateLevels = layer._updateLevels;
        var prune = layer._pruneTiles;
        var invalidate = layer._invalidateAll;
        if (typeof updateLevels !== 'function' || typeof prune !== 'function' || typeof invalidate !== 'function') return;
        var FADE = 160;
        var waiting = null;   // уровень, который ещё рисуется
        var fading = null;    // уровень, который проявляется поверх прежнего
        var timer = null;

        function hidden(level) { return level.el.style.opacity === '0'; }
        function showFully(level) { level.el.style.transition = ''; level.el.style.opacity = ''; }
        function stop() {
            clearTimeout(timer);
            timer = null;
            if (fading) showFully(fading);
            fading = null;
            if (waiting) layer._removeTilesAtZoom(waiting.zoom);
            waiting = null;
        }
        function reveal() {
            clearTimeout(timer);
            if (!waiting) return;
            fading = waiting;
            waiting = null;
            settleTiles(layer);
            fading.el.style.transition = 'opacity ' + FADE + 'ms linear';
            fading.el.style.opacity = '1';
            timer = setTimeout(function () {
                if (fading) showFully(fading);
                fading = null;
                if (layer._map) prune.call(layer);
            }, FADE + 40);
        }

        // Плитки привязаны к своему масштабу, поэтому при сбросе вида их достаточно передвинуть.
        // Оставляем только те, что видны после пересчёта: лишние холсты замедляют каждый кадр.
        layer._invalidateAll = function () {
            if (!this._map || !this._level) { invalidate.call(this); return; }
            var tiles = this._tiles;
            var size = this._map.getSize();
            var frame = this._map.getContainer().getBoundingClientRect();
            var spare = 128;
            Object.keys(tiles).forEach(function (id) {
                var box = tiles[id].el.getBoundingClientRect();
                if (box.right < frame.left - spare || box.left > frame.left + size.x + spare ||
                    box.bottom < frame.top - spare || box.top > frame.top + size.y + spare) layer._removeTile(id);
            });
        };
        // Колесо мыши проходит несколько масштабов подряд. На большом экране держать их
        // все накладно, поэтому дальше только для сенсорных экранов: там масштаб меняется
        // один раз, в конце жеста. Промежуточные масштабы щипка не рисуем.
        if (!touchScreen) return;
        layer.options.updateWhenZooming = false;

        layer._pruneTiles = function () {
            if (!waiting && !fading) prune.call(this);
        };
        layer._updateLevels = function () {
            var target = this._levels[this._tileZoom];
            if (waiting && waiting !== target || fading && fading !== target) stop();
            var level = updateLevels.call(this);
            if (!level || level === waiting || level === fading) return level;
            var tiles = this._tiles;
            // Плитки далёкого масштаба растянулись бы в огромные пятна.
            Object.keys(this._levels).forEach(function (z) {
                if (Math.abs(z - level.zoom) > 4) layer._removeTilesAtZoom(Number(z));
            });
            var picture = Object.keys(tiles).some(function (id) {
                return tiles[id].loaded && tiles[id].coords.z !== level.zoom;
            });
            if ((!target || hidden(level)) && picture) {
                level.el.style.transition = '';
                level.el.style.opacity = '0';
                waiting = level;
                // С плотностью 1 клетки рисуются быстро; ждать полной отрисовки
                // 1,5 с не нужно — показываем, что успело, раньше (800 мс).
                timer = setTimeout(reveal, 800);
            } else if (hidden(level)) showFully(level);
            return level;
        };
        // Небольшой запас: подписи соседних плиток успевают встать на место.
        layer.on('load', function () {
            if (!waiting) return;
            clearTimeout(timer);
            timer = setTimeout(reveal, 90);
        });
        if (!isOverview) {
            // При долгом отдалении прежние плитки сжались бы в чёткий квадрат посреди
            // размытого фона: рисуем промежуточный масштаб и меняем картинку целиком.
            var zoomingMap = null;
            var fillAround = function () {
                if (waiting || fading || !layer._map) return;
                var zoom = layer._map.getZoom();
                if (layer._tileZoom - zoom > 0.6) layer._setView(layer._map.getCenter(), zoom, true);
            };
            layer.on('add', function () { zoomingMap = layer._map; zoomingMap.on('zoom', fillAround); });
            layer.on('remove', function () { if (zoomingMap) zoomingMap.off('zoom', fillAround); zoomingMap = null; });
        }
        layer.on('remove', stop);
    }

    /* Смена темы или языка: прежняя карта остаётся, пока не нарисована новая. */
    function replaceBaseLayer(map, previous, next) {
        var stale = map.__kufStaleLayers || (map.__kufStaleLayers = []);
        if (previous && map.hasLayer(previous)) stale.push(previous);
        map.__kufBaseLayer = next;
        next.addTo(map);
        if (!stale.length) return;
        var box = next.getContainer();
        var timer = null;
        function finish() {
            clearTimeout(timer);
            next.off('load', finish);
            if (map.__kufBaseLayer !== next) return;
            settleTiles(next);
            box.style.visibility = '';
            stale.splice(0).forEach(function (old) { if (map.hasLayer(old)) map.removeLayer(old); });
        }
        box.style.visibility = 'hidden';
        next.on('load', finish);
        timer = setTimeout(finish, 2500);
    }

    /* Настройка слоя под слабые видеокарты. */
    function tuneBaseLayer(layer, isOverview) {
        if (!layer || typeof layer.createTile !== 'function' || typeof layer.renderTile !== 'function') return layer;

        // Каждая плитка — отдельный холст с сотнями мелких линий. На видеокарте
        // такая очередь подвешивает весь браузер, поэтому рисуем процессором:
        // первый getContext закрепляет режим холста за ним навсегда.
        var createTile = layer.createTile;
        layer.createTile = function (coords, done) {
            var tile = createTile.call(this, coords, done);
            try { tile.getContext('2d', { willReadFrequently: true }); } catch (e) {}
            return tile;
        };

        // Подписи соседних участков меняют уже готовые плитки. Слой просил
        // перерисовку на каждую подпись; собираем просьбы и рисуем плитку один раз.
        var stale = new Set();
        var staleTimer = null;
        function redrawStale() {
            staleTimer = null;
            var keys = stale;
            stale = new Set();
            if (!layer._map) return;
            Object.keys(layer._tiles).forEach(function (id) {
                var tile = layer._tiles[id];
                // Ещё не нарисованная плитка возьмёт свежие подписи сама.
                if (!tile || !tile.loaded || !tile.current) return;
                var coords = layer._wrapCoords(layer._keyToTileCoords(id));
                var key = layer._tileCoordsToKey(coords);
                if (keys.has(key)) layer.renderTile(coords, tile.el, key);
            });
        }
        layer.rerenderTile = function (key) {
            stale.add(key);
            if (staleTimer === null) staleTimer = setTimeout(redrawStale, 60);
        };

        keepPictureWhileDrawing(layer, isOverview);

        // Пока карта движется и рисуется, фоновая подсветка страницы замирает.
        var busyTimer = null;
        var owner = null;
        function busy() {
            clearTimeout(busyTimer);
            document.body.classList.add('kuf-map-busy');
            busyTimer = setTimeout(calm, 4000);
        }
        function calm() {
            clearTimeout(busyTimer);
            busyTimer = setTimeout(function () { document.body.classList.remove('kuf-map-busy'); }, 350);
        }
        layer.on('add', function () {
            owner = layer._map;
            owner.on('movestart zoomstart', busy);
            owner.on('moveend', calm);
        });
        layer.on('remove', function () {
            if (owner) { owner.off('movestart zoomstart', busy); owner.off('moveend', calm); }
            owner = null;
            calm();
        });
        layer.on('loading', busy);
        layer.on('load', calm);
        return layer;
    }

    /* Обзорный слой под основным: крупные плитки без подписей. При уменьшении карты
       по краям ещё нет плиток нужного масштаба, и там было пустое серое поле. */
    var OVERVIEW_ZOOM = 11;
    var OVERVIEW_MAX_ZOOM = 17;   // ближе обзорные плитки растянуты в пятна и не нужны

    function addOverview(layer, protomaps, options) {
        if (!layer || typeof layer.on !== 'function') return layer;
        var overview = null;
        var owner = null;
        function toggle() {
            var box = overview && overview.getContainer && overview.getContainer();
            if (box && owner) box.style.display = owner.getZoom() > OVERVIEW_MAX_ZOOM ? 'none' : '';
        }
        // Сначала основная карта, обзор догружаем после неё.
        layer.once('load', function () {
            var m = layer._map;
            if (!m || overview) return;
            try {
                overview = tuneBaseLayer(buildBaseLayer(protomaps, Object.assign({}, options, {
                    overview: true, attribution: ''
                })), true);
                if (!overview) return;
                owner = m;
                overview.addTo(m);
                m.on('zoom zoomend', toggle);
                toggle();
            } catch (e) { overview = null; }
        });
        layer.on('remove', function () {
            if (!overview) return;
            owner.off('zoom zoomend', toggle);
            owner.removeLayer(overview);
            overview = owner = null;
        });
        return layer;
    }

    function createBaseLayer(protomaps, options) {
        var layer = tuneBaseLayer(buildBaseLayer(protomaps, options));
        return addOverview(layer, protomaps, options);
    }

    function buildBaseLayer(protomaps, options) {
        if (!protomaps || typeof protomaps.leafletLayer !== 'function') return null;
        options = options || {};
        const isDark = options.dark === true;
        const lang = options.lang === 'en' ? 'en' : 'ru';
        const flavor = isDark ? SIGHTS_MAP_FLAVOR_DARK : SIGHTS_MAP_FLAVOR_LIGHT;
        const baseOptions = {
            url: options.url,
            lang: lang,
            attribution: options.attribution || '© OpenStreetMap contributors',
            bounds: options.bounds,
            maxDataZoom: options.maxDataZoom || 15,
            // На телефонах рисуем клетки в плотности 1: при 2 отрисовка вчетверо
            // тяжелее, и на слабых устройствах клетки появляются с задержкой —
            // это заметно при зуме. Карта чуть менее чёткая, зато без «пустых» секунд.
            devicePixelRatio: ('ontouchstart' in window) ? 1 : Math.min(2, window.devicePixelRatio || 1),
            // Тайлы догружаются прямо во время перетаскивания: без этого на
            // телефонах карта «мерцает» пустыми ячейками до отпускания пальца.
            // Запасной ряд тайлов по краям скрывает вспышки при быстром зуме.
            updateWhenIdle: false,
            keepBuffer: 4,
            // Во время щипка не перезагружать тайлы на каждом промежуточном
            // уровне: лишняя работа (на сенсорных действует свой механизм
            // отложенного показа ниже). Новые клетки рисуются сразу без анимации.
            updateWhenZooming: false,
            className: 'kuf-tile-fade'
        };
        if (options.overview) {
            baseOptions.devicePixelRatio = 1;
            baseOptions.minNativeZoom = baseOptions.maxNativeZoom = OVERVIEW_ZOOM;
            baseOptions.keepBuffer = 4;
            baseOptions.zIndex = 0;
        }

        if (typeof protomaps.paintRules === 'function' && typeof protomaps.labelRules === 'function') {
            return protomaps.leafletLayer({
                ...baseOptions,
                paintRules: protomaps.paintRules(flavor),
                // Номера домов есть в локальном наборе OSM на z15; показываем их
                // только при сильном увеличении, чтобы не перегружать карту.
                labelRules: options.overview ? [] : [
                    ...protomaps.labelRules(flavor, lang),
                    {
                        dataLayer: 'buildings',
                        minzoom: 17,
                        filter: (zoom, feature) => feature.props.kind === 'address' && !!feature.props.addr_housenumber,
                        symbolizer: new protomaps.CenteredTextSymbolizer({
                            labelProps: ['addr_housenumber'],
                            font: '600 12px sans-serif',
                            fill: flavor.address_label,
                            stroke: flavor.address_label_halo,
                            width: 1.5
                        })
                    }
                ],
                backgroundColor: flavor.background
            });
        }
        return protomaps.leafletLayer({ ...baseOptions, flavor: isDark ? 'dark' : 'light' });
    }

    /* Дальние объекты (сопки, виадуки) не помещаются в вид карты с уровнем 11.
       Нижнюю границу опускаем ровно настолько, чтобы общий вид вместил все метки. */
    function allowFit(map, bounds, options) {
        var a = options.paddingTopLeft || [0, 0];
        var b = options.paddingBottomRight || [0, 0];
        var previous = map.options.minZoom;
        map.options.minZoom = 8;
        var zoom = map.getBoundsZoom(bounds, false, window.L.point(a[0] + b[0], a[1] + b[1]));
        map.options.minZoom = previous;
        // Скрытая карта имеет нулевой размер: считать по ней нечего.
        if (!(zoom > 8)) return;
        // Выше текущего масштаба границу не ставим: Leaflet сам сдвинул бы карту.
        var next = Math.min(11, Math.floor(zoom * 100) / 100, map.getZoom());
        if (next === previous) return;
        map.options.minZoom = next;
        map.fire('zoomlevelschange');
    }

    /* Архив карты (12 МБ). Сохранённая копия открывается сразу. Если её ещё нет,
       берём по сети только нужные куски, а весь файл Service Worker сохраняет в фоне.
       Раньше карта ждала загрузки всего файла. */
    var archives = {};

    function checkArchive(blob) {
        if (!blob || blob.size < 127) return Promise.reject(new Error('Map archive is incomplete'));
        return blob.slice(0, 8).arrayBuffer().then(function (buffer) {
            var head = new Uint8Array(buffer);
            if (String.fromCharCode.apply(null, Array.from(head.slice(0, 7))) !== 'PMTiles' || head[7] !== 3) {
                throw new Error('Invalid map archive');
            }
            return blob;
        });
    }

    function ArchiveSource(url) {
        this.url = url;
        this.blob = null;
        this.whole = null;
        this.checkedAt = 0;
    }
    ArchiveSource.prototype.getKey = function () { return this.url; };
    ArchiveSource.prototype.findSaved = function () {
        var self = this;
        if (self.blob) return Promise.resolve(self.blob);
        // Копия могла появиться уже после открытия страницы: проверяем не чаще раза в 5 секунд.
        if (!window.caches || self.checkedAt && Date.now() - self.checkedAt < 5000) return Promise.resolve(null);
        self.checkedAt = Date.now();
        return window.caches.match(self.url, { ignoreSearch: true, ignoreVary: true }).then(function (saved) {
            return saved && saved.status === 200 ? saved.blob().then(checkArchive) : null;
        }).then(function (blob) {
            if (blob) self.blob = blob;
            return self.blob;
        }).catch(function () { return null; });
    };
    ArchiveSource.prototype.loadWhole = function () {
        var self = this;
        if (!self.whole) {
            self.whole = fetch(self.url, { priority: 'low' }).then(function (response) {
                if (response.status !== 200) throw new Error('Map archive failed to load');
                return response.blob();
            }).then(checkArchive).then(function (blob) { return (self.blob = blob); })
                .catch(function (error) { self.whole = null; throw error; });
        }
        return self.whole;
    };
    ArchiveSource.prototype.loadPart = function (offset, length, signal) {
        var self = this;
        return fetch(self.url, {
            headers: { Range: 'bytes=' + offset + '-' + (offset + length - 1) },
            cache: 'no-store',   // часть браузеров путает куски одного файла в своём кэше
            signal: signal
        }).then(function (response) {
            if (response.status === 206) {
                return response.arrayBuffer().then(function (data) {
                    if (data.byteLength !== length) throw new Error('Map archive part is incomplete');
                    return data;
                });
            }
            if (response.status !== 200) throw new Error('Map archive failed to load');
            // Сервер не умеет отдавать куски и прислал файл целиком.
            return response.blob().then(checkArchive).then(function (blob) {
                self.blob = blob;
                return blob.slice(offset, offset + length).arrayBuffer();
            });
        });
    };
    ArchiveSource.prototype.getBytes = function (offset, length, signal) {
        var self = this;
        function cut(blob) { return blob.slice(offset, offset + length).arrayBuffer(); }
        return self.findSaved().then(function (blob) {
            if (blob) return cut(blob);
            var again = function (error) {
                if (signal && signal.aborted) throw error;
                return self.loadPart(offset, length, signal);
            };
            return self.loadPart(offset, length, signal).catch(again).catch(function (error) {
                if (signal && signal.aborted) throw error;
                return self.loadWhole().then(cut);
            });
        }).then(function (data) { return { data: data }; });
    };

    // Карта открыта: Service Worker в фоне сохраняет весь файл, чтобы она работала без сети.
    function saveMapForOffline() {
        if (!('serviceWorker' in navigator) || window.location.protocol === 'file:') return;
        setTimeout(function () {
            navigator.serviceWorker.ready.then(function (reg) {
                if (reg.active) reg.active.postMessage({ type: 'PREFETCH_OFFLINE_MAP' });
            }).catch(function () {});
        }, 8000);
    }

    function openArchive(url) {
        if (!archives[url]) {
            var archive = new window.pmtiles.PMTiles(new ArchiveSource(url));
            archives[url] = archive.getHeader().then(function () {
                saveMapForOffline();
                return archive;
            }, function (error) {
                delete archives[url];
                throw error;
            });
        }
        return archives[url];
    }

    // Готовит карту заранее, пока человек смотрит начало страницы.
    function whenPageIsCalm(work) {
        var connection = navigator.connection;
        if (window.location.protocol === 'file:' || connection && connection.saveData) return;
        function start() {
            if (window.requestIdleCallback) window.requestIdleCallback(work, { timeout: 2500 });
            else setTimeout(work, 600);
        }
        if (document.readyState === 'complete') start();
        else window.addEventListener('load', start, { once: true });
    }

    window.KufSightsMapTheme = {
        allowFit: allowFit,
        openArchive: openArchive,
        replaceBaseLayer: replaceBaseLayer,
        whenPageIsCalm: whenPageIsCalm,
        createBaseLayer: createBaseLayer,
        light: SIGHTS_MAP_FLAVOR_LIGHT,
        dark: SIGHTS_MAP_FLAVOR_DARK
    };
})();
