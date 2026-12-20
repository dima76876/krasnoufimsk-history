/* Общий бандл сайта: bootstrap/PWA, интерфейс, модальные окна и тема карт (v233). */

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

    // Shared CSS остаётся async ради первого рендера. Critical reset и positioning
    // skip-link уже inlining в HTML, поэтому поздняя активация не меняет геометрию.
    // Noscript-вариант в HTML покрывает отключённый JavaScript.
    try {
        var asyncCss = document.querySelectorAll('link[data-async-css]');
        for (var i = 0; i < asyncCss.length; i++) {
            asyncCss[i].rel = 'stylesheet';
        }
    } catch (e) {}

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

    // Регистрация PWA Service Worker. Обновлённый worker сразу получает контроль
    // через skipWaiting()/clients.claim(), но открытую страницу не перезагружаем:
    // актуальный HTML будет получен по Network-First при следующей навигации.
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', function () {
            navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then(function (reg) {
                var checkForUpdate = function () {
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
   1) обычно — по событию load (страница и картинки первого экрана готовы);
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

    // Ручной вызов — для автотестов и нестандартных сценариев
    window.kufHidePreloader = hidePreloader;

    if (document.readyState === 'complete') hidePreloader();
    else window.addEventListener('load', hidePreloader);

    document.addEventListener('DOMContentLoaded', function () {
        window.setTimeout(hidePreloader, 1500);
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
        const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        if (isMobile && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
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
    const now = new Date();
    const pad = value => String(value).padStart(2, '0');
    const todayStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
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
    if (data && data.timeStr) return isEn ? `Updated today at ${data.timeStr}` : `Обновлено сегодня в ${data.timeStr}`;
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

    // Не перерисовываем окно, если данные и язык не изменились: раньше каждое
    // открытие прогноза заново писало ~30 узлов DOM и заново вставляло карточки
    // дней (это давало заметную задержку открытия и сбивало прокрутку ленты дней).
    const renderKey = [
        lang,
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
        (data.daysList || []).map(d => (d.high + '/' + d.low + '/' + (d.symCode || d.code || ''))).join(',')
    ].join('|');
    if (renderKey === weatherRenderKey && document.getElementById('weather-modal-main-icon')) {
        return;
    }
    weatherRenderKey = renderKey;

    const isEn = lang === 'en';
    const tempStr = (data.current.temp > 0 ? '+' : '') + data.current.temp + '°C';

    const iconEl = document.getElementById('weather-icon');
    const tempEl = document.getElementById('weather-temp');
    if (iconEl) iconEl.textContent = data.current.wmo.icon;
    if (tempEl) tempEl.textContent = tempStr;
    // E2: температура входит в видимый текст кнопки — обновляем доступное имя вместе с ней
    if (typeof window.syncAccessibleNames === 'function') window.syncAccessibleNames();

    const mobIconEl = document.getElementById('mobile-weather-icon');
    const mobTempEl = document.getElementById('mobile-weather-temp');
    if (mobIconEl) mobIconEl.textContent = data.current.wmo.icon;
    if (mobTempEl) mobTempEl.textContent = tempStr;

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

    renderForecastDays(data.daysList, lang);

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
    const lang = (typeof currentLang !== 'undefined' && currentLang === 'en') ? 'en' : 'ru';

    if (icon) icon.classList.add('spinning');
    if (btn) {
        btn.disabled = true;
        btn.style.pointerEvents = 'none';
    }
    if (text) text.textContent = lang === 'en' ? 'Updating...' : 'Обновление...';
    if (badge) {
        badge.className = 'weather-status-badge badge-loading';
        badge.textContent = lang === 'en' ? '● Loading...' : '● Загрузка...';
    }

    const minDelay = new Promise(resolve => setTimeout(resolve, 700));

    try {
        await Promise.all([fetchKrasnoufimskWeather(), minDelay]);
        if (cachedWeatherState && !cachedWeatherState.isOffline) {
            showWeatherToast(lang === 'en' ? '✅ Weather forecast updated!' : '✅ Прогноз погоды успешно обновлён!');
        } else if (cachedWeatherState && cachedWeatherState.isCached) {
            showWeatherToast(lang === 'en'
                ? '⚠️ Offline: showing the last saved forecast'
                : '⚠️ Нет связи с сервером. Показан последний сохранённый прогноз');
        } else {
            showWeatherToast(lang === 'en'
                ? '⚠️ Offline: baseline seasonal forecast shown'
                : '⚠️ Нет связи с сервером. Показан базовый сезонный прогноз');
        }
    } catch (err) {
        console.error('Weather refresh error:', err);
        showWeatherToast(lang === 'en' ? '⚠️ Failed to update weather' : '⚠️ Не удалось обновить погоду');
    } finally {
        if (icon) icon.classList.remove('spinning');
        if (btn) {
            btn.disabled = false;
            btn.style.pointerEvents = 'auto';
        }
        if (text) text.textContent = lang === 'en' ? 'Refresh' : 'Обновить';
        if (badge && badge.classList.contains('badge-loading')) {
            badge.classList.remove('badge-loading');
        }
        updateWeatherDisplay(lang);
    }
}

async function fetchKrasnoufimskWeather() {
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
        const pressure = Math.round((d.air_pressure_at_sea_level || 1013.25) * 0.750062);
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
            const dStr = item.time.slice(0, 10);
            if (!dayGroups[dStr]) dayGroups[dStr] = [];
            dayGroups[dStr].push(item);
        });

        const distinctDates = Object.keys(dayGroups).slice(0, 7);
        const daysList = distinctDates.map(dStr => {
            const points = dayGroups[dStr];
            const temps = points.map(p => p.data.instant.details.air_temperature);
            const high = Math.round(Math.max(...temps));
            const low = Math.round(Math.min(...temps));
            const chosen = points.find(p => p.time.includes('T12:00:00Z') || p.time.includes('T11:00:00Z') || p.time.includes('T13:00:00Z')) || points[0];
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
                    61: 'lightrain', 63: 'rain', 65: 'heavyrain', 71: 'lightsnow',
                    73: 'snow', 75: 'heavysnow', 80: 'lightrainshowers', 81: 'rainshowers',
                    82: 'heavyrainshowers', 95: 'rainandthunder'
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
     v.open(); v.close(); v.setScale(1.5); v.getScale();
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
        // На больших масштабах шаг можно увеличить: 25 % до 400 %, дальше 50 %.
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
        var restoreZoom = 0;      // камера карты на странице — вернём её при закрытии
        var restoreCenter = null;
        var prevZoomSnap = 1;
        var prevMaxZoom = null;
        var prevScrollWheelEnabled = false;
        var syncing = false;      // защита от рекурсии в обработчиках zoom/zoomend
        var cancelHome = null;    // отмена незавершённого animated reset
        var drag = null;
        var touchPointers = [];
        var pinch = null;

        function maxScale() {
            if (mode !== 'map' || !map) return max;
            var absoluteMaxZoom = map.getMaxZoom();
            if (typeof absoluteMaxZoom !== 'number' || !isFinite(absoluteMaxZoom)) return max;
            // Действуют оба предела: настроенный процент от домашнего обзора
            // и абсолютный maxZoom Leaflet. Так 4000 % остаются жёстким потолком,
            // а карта не выходит за собственные границы даже на узком экране.
            var absoluteScale = Math.pow(2, absoluteMaxZoom - baseZoom);
            return Math.max(min, Math.min(max, absoluteScale));
        }

        function alignMapMaxZoom() {
            if (mode !== 'map' || !map || !(max > 0) || !isFinite(max)) return;
            // Leaflet zoom логарифмический, а max — линейный масштаб. При home
            // zoom 15 и maxZoom 20 было бы доступно лишь 2^5 = 3200 %. Во время
            // полноэкранного просмотра разрешаем ровно нужный absolute zoom,
            // чтобы 4000 % были достижимы; относительный clamp остаётся главным.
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
            syncing = true;
            map.setZoom(z, { animate: false });
            syncing = false;
            scale = Math.pow(2, z - baseZoom);  // фактический масштаб после ограничений
        }

        /* «Домашний» вид карты: 100 % = общий охват всех объектов.
           Что именно охватить, решает страница (opts.fitHome) — она знает про
           метки; без неё возвращаемся к камере, снятой при открытии окна. */
        function applyHome(animate) {
            if (mode !== 'map' || !map) return;
            // Предыдущий reset не должен завершиться уже после нового действия
            // пользователя и перезаписать его масштаб/базовый zoom.
            if (cancelHome) cancelHome();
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
                baseZoom = m.getZoom();
                baseCenter = m.getCenter();
                syncing = true;
                alignMapMaxZoom();
                syncing = false;
                scale = 1;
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
                syncing = true;
                try { map.setZoom(baseZoom + Math.log2(clamped), { animate: false }); } catch (e) {}
                syncing = false;
                s = clamped;
            }
            scale = s;
            setLevel();
        }

        function refreshMapSize(target) {
            var m = target || map;
            if (!m) return;
            var bump = function () { try { m.invalidateSize({ pan: false }); } catch (e) {} };
            bump();
            if (typeof requestAnimationFrame === 'function') requestAnimationFrame(bump);
            setTimeout(bump, 120);
            setTimeout(bump, 320);
        }

        function activateMap() {
            map = typeof opts.getMap === 'function' ? opts.getMap() : null;
            if (!map || !stage) return;
            prevMaxZoom = map.getMaxZoom();
            var el = map.getContainer();
            // Запоминаем вид встроенной карты, чтобы вернуть его после закрытия.
            restoreZoom = map.getZoom();
            restoreCenter = map.getCenter();
            baseZoom = restoreZoom;
            baseCenter = restoreCenter;
            prevZoomSnap = map.options.zoomSnap;
            try { prevScrollWheelEnabled = !!(map.scrollWheelZoom && map.scrollWheelZoom.enabled()); } catch (e) { prevScrollWheelEnabled = false; }
            mapSlot = document.createComment('kuf-viewer-map-slot');
            if (el.parentNode) el.parentNode.insertBefore(mapSlot, el);
            stage.appendChild(el);
            el.classList.add('kuf-viewer-map');
            // Дробный зум нужен, чтобы шаг 25 % попадал точно.
            try { map.options.zoomSnap = 0; } catch (e) {}
            try { map.scrollWheelZoom.disable(); } catch (e) {}
            try { map.doubleClickZoom.disable(); } catch (e) {}
            refreshMapSize();
            // Открываем окно сразу на общем охвате всех объектов.
            applyHome(false);
            // zoom нужен во время pinch: одного zoomend недостаточно, Leaflet
            // иначе визуально уходит за предел и откатывается лишь после жеста.
            try { map.on('zoom zoomend', syncScaleFromMap); } catch (e) {}
        }

        function deactivateMap() {
            if (!map) return;
            if (cancelHome) cancelHome();
            var m = map;
            var el = m.getContainer();
            try { m.off('zoom zoomend', syncScaleFromMap); } catch (e) {}
            el.classList.remove('kuf-viewer-map');
            // Временное расширение нужно только внутри viewer; встроенная карта
            // после закрытия получает свой прежний абсолютный предел обратно.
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

            // Порядок важен: сперва возвращаем контейнер в его рамку на странице
            // и только потом просим Leaflet пересчитать размеры. Раньше было
            // наоборот — карта запоминала размеры полноэкранного окна, и после
            // закрытия уезжала в правый нижний угол.
            if (mapSlot && mapSlot.parentNode) mapSlot.parentNode.replaceChild(el, mapSlot);
            mapSlot = null;
            map = null;
            refreshMapSize(m);

            // И мягко возвращаем общий охват всех объектов (город + пригород).
            var home = function () {
                if (typeof opts.fitHome === 'function') {
                    try { opts.fitHome(m, true); } catch (e) {}
                } else if (restoreCenter) {
                    try { m.setView(restoreCenter, restoreZoom, { animate: true }); } catch (e) {}
                }
                refreshMapSize(m);
            };
            if (typeof requestAnimationFrame === 'function') requestAnimationFrame(home);
            setTimeout(home, 260);
        }

        /* ---------- масштаб ---------- */
        function setScale(next) {
            scale = clamp(typeof next === 'number' ? next : 1, min, maxScale());
            if (mode === 'map') applyMap(); else applyImage();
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

        function zoomBy(delta) { return setScale(scale + delta); }
        function stepZoom(direction) {
            // setScale применяет общий потолок maxScale(), поэтому ни кнопки,
            // ни колесо, ни клавиатура не могут перешагнуть через 4000 %.
            return setScale(scale + direction * currentStep());
        }

        /* ---------- открытие/закрытие ---------- */
        function open(focusBack) {
            if (opened) return;
            clearGestureState();
            opened = true;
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
                // Пока пользователь ещё ничего не нажал, добиваем вписывание после
                // того, как окно получило окончательные размеры.
                if (mode === 'map' && scale === 1) applyHome(false);
                setScale(1);
                // Именно кнопка «✕»: у затемнённого фона тоже есть data-viewer-close,
                // но div без tabindex фокус не принимает.
                var closeBtn = modal.querySelector('.kuf-viewer-close') || modal.querySelector('[data-viewer-close]');
                if (closeBtn && closeBtn.focus) { try { closeBtn.focus({ preventScroll: true }); } catch (e) { closeBtn.focus(); } }
                if (typeof opts.onOpen === 'function') opts.onOpen();
            };
            first();
            if (typeof requestAnimationFrame === 'function') requestAnimationFrame(first);
            setTimeout(first, 60);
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
        function onWheel(e) {
            if (!opened) return;
            e.preventDefault();
            stepZoom(e.deltaY < 0 ? 1 : -1);
        }

        function onKeydown(e) {
            if (!opened) return;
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

        // Кнопки и фон внутри окна.
        modal.addEventListener('click', function (e) {
            var t = e.target;
            if (!t || !t.closest) return;
            if (t.closest('[data-viewer-close]')) { close(); return; }
            if (t.closest('[data-viewer-in]')) { stepZoom(1); return; }
            if (t.closest('[data-viewer-out]')) { stepZoom(-1); return; }
            if (t.closest('[data-viewer-reset]')) { reset(); return; }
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

        return {
            modal: modal,
            mode: mode,
            open: open,
            close: close,
            reset: reset,
            setScale: setScale,
            getScale: function () { return scale; },
            isOpen: function () { return opened; },
            syncCursor: syncCursor
        };
    }

    window.KufViewer = {
        create: create,
        min: DEFAULTS.min,
        max: DEFAULTS.max,
        step: DEFAULTS.step
    };
})();


/* ==========================================================================
   ОБЩИЕ МОДАЛЬНЫЕ ОКНА ПОЛИТИКИ И ИСТОЧНИКОВ
   Разметка и интерактивная логика едины для главной страницы и планировщика.
   ========================================================================== */
(function () {
    'use strict';

    const LEGAL_I18N = {"ru":{"privacyModalTitle":"Политика конфиденциальности","privacyModalSub":"Красноуфимск: Сквозь эпохи • 2026","privacyP1":"<strong>1. О проекте.</strong> «Красноуфимск: Сквозь эпохи» — некоммерческий образовательный сайт, созданный в ходе индивидуального проекта. По вопросам работы сайта и обработки данных: <span class=\"js-contact-email\"></span>.","privacyP2":"<strong>2. Данные в браузере.</strong> Сайт не устанавливает собственные файлы cookie для отслеживания, не использует счётчики веб-аналитики и рекламные трекеры. Локальное хранилище (localStorage) сохраняет настройки языка, темы и сезона, данные паспорта исследователя и достижения, отметки чек-листа и черновик параметров планировщика (<code>kuf_<wbr>planner_<wbr>state_<wbr>v1</code>), выбор о закрытии уведомления и временный кэш (погода, результаты поиска городов и проверенных маршрутов OSRM). Для офлайн-доступа браузер может сохранять файлы сайта и карты. Удалить данные можно кнопкой «Очистить данные в браузере» ниже или в настройках браузера; настройки и достижения при этом будут сброшены.","privacyP3":"<strong>3. Имя для диплома и локальные инструменты.</strong> Имя обрабатывается в браузере для отображения и создания диплома; формирование одностраничной памятки и плана поездки (для печати и PDF с QR-кодом), подбор ближайших аэропортов и ж/д вокзалов по встроенным справочникам, сезонный пересчёт цен по дате и расчёты сметы (кроме поиска города и проверки автодороги через OSRM) выполняются локально на устройстве без отправки на сервер. Имя в паспорте исследователя может сохраняться в локальном хранилище; на общем устройстве не вводите лишних сведений.","privacyP4":"<strong>4. Внешние сервисы.</strong> Сайт размещён на GitHub Pages; GitHub сообщает, что записывает IP-адреса посетителей в целях безопасности. Встроенная карта работает по локальному файлу без запросов к внешним серверам при просмотре на сайте. Для погоды используются Open-Meteo или Met.no с координатами Красноуфимска. При поиске населённого пункта введённый запрос отправляется в Open-Meteo; не вводите туда конфиденциальные сведения. При выборе найденного пункта в планировщике его координаты могут передаваться на публичный сервер OSRM (router.project-osrm.org) для проверки наличия автомобильной дороги и расчёта расстояния. Если локальная библиотека PDF недоступна, она может загружаться через Cloudflare CDN. Сторонние сервисы могут получать IP-адрес и другие технические сведения по своим правилам. При переходе на внешние сайты — включая добровольную анкету обратной связи в Google Формах (указывать имя не требуется), Яндекс Карты, Яндекс Расписания, 2ГИС и ссылки из раздела «Источники» — действуют правила соответствующих сервисов.","privacyP5":"<strong>5. Уведомление.</strong> Кнопка «Понятно» только закрывает уведомление и сохраняет этот выбор в браузере. Она не отключает обращения к внешним сервисам.","privacyP6":"<strong>6. Обращения.</strong> Если вы напишете на указанную почту, адрес и содержание письма будут использованы для рассмотрения обращения и ответа. Данные также обрабатываются почтовым сервисом по его правилам. Пожалуйста, не присылайте паспортные данные, платёжные реквизиты и другие сведения, не необходимые для ответа.","privacyP7":"<strong>7. Изменения.</strong> Политика может обновляться при изменении функций или сервисов. Актуальная версия доступна на сайте.","privacyClearDataBtn":"🗑️ Очистить данные в браузере","backToPlannerBtn":"← В планировщик","privacyDoneBtn":"Понятно","sourcesModalTitle":"Источники","sourcesModalSub":"Красноуфимск: Сквозь эпохи • 2026","sourcesModalIntro":"Для проекта использованы открытые источники, в том числе перечисленные ниже. Даты, адреса и юридический статус объектов следует уточнять по актуальным официальным сведениям.","sourceOfficial":"Официальная историческая справка городского округа Красноуфимск","sourceMuseumHelicoprion":"Красноуфимский краеведческий музей: геликоприон","sourceMuseumViaducts":"виадуки","sourceCossackHut":"Первая казачья изба","sourceAzinHQ":"штаб 28-й дивизии В. М. Азина","sourceCathedral":"Екатеринбургская епархия: Свято-Троицкий собор","sourceWikivoyage":"Wikivoyage: Красноуфимск","sourceHeritageList":"открытый список культурного наследия","sourceCityHeraldry":"Heraldicum: герб города Красноуфимска (№ 1027)","sourceDistrictHeraldry":"Геральдика.ру: герб Красноуфимского района (№ 1029)","sourceWeatherSchool":"Краеведческий музей: метеорологическая станция при реальном училище (1877)","sourceWeatherStation":"станция Красноуфимск 28434 с 1 июня 1924 года","sourceKrasnyYar":"KSK66: ход благоустройства «Красного Яра» на 16 октября 2026 года","sourceMemory":"KSK66: военно-мемориальное наследие Красноуфимска","sourceSalavat":"Емельян.ру: памятный знак Салавату Юлаеву","sourceUraloved":"Ураловед: история и достопримечательности Красноуфимска","sourceSchoolHistory":"Библиотека: история начального образования","sourceCollegeHistory":"Музей аграрного колледжа: история училища","sourceSchoolBuilding":"Краеведческий музей: здание промышленного училища","sourceZemstvoMuseum":"здание земской больницы М. И. Мизерова","sourceMuseumMore":"Краеведческий музей (объекты и история):","sourceRedChurch":"Александро-Невская (Красная) церковь","sourceShevelin":"доходный дом К. А. Шевелина","sourceZemstvoBoard":"здание бывшей земской управы","sourceStasova":"дом Е. Д. Стасовой","sourceMuseumHistory":"история музея","sourceCathedralHistory":"Наш Урал: история Свято-Троицкого собора","sourceRailwayStation":"Фотолинии: станция Красноуфимск","sourceLocomotive30":"КСК66: 30 лет памятнику паровозу Л-1699","sourceChapel":"Администрация: часовня Иосифа Песнописца","sourceBreeding":"Краеведческий музей: история селекционной станции","sourceEmbankment2020":"Областная газета: скульптуры на набережной в июне 2020 года","sourceFireHistory":"КСК66: история пожарного депо","sourceParkHistory":"Государственный архив: парк «Целитель»","sourceHospitalMuseum":"Наш Урал: музей земской больницы","sourceShark2020":"2ГИС: скульптура «Акула Геликоприон»","sourceSharkTrial":"КСК66: пробная установка скульптуры в 2019 году","sourceViaductMore":"BSK-портал: виадуки Красноуфимска","sourceWikiCity":"Википедия: Красноуфимск","sourceWikiRock":"Соколовский (Соколиный) камень","sourceWikiM12":"автодорога М-12","sourceRosaviatsiya":"Росавиация (ФАВТ)","sourceRailAirNote":"справочные координаты вокзалов и аэропортов — открытые данные OpenStreetMap (без API РЖД)","sourceMapCredits":"локальный PMTiles-пакет Protomaps на данных OpenStreetMap","sourceTech":"Библиотеки карты и PDF, шрифты и погодные сервисы:","sourceAi":"Фотографические изображения, используемые в оформлении, сгенерированы с помощью ИИ и не являются документальными фотографиями.","sourcesDoneBtn":"Понятно"},"en":{"privacyModalTitle":"Privacy Policy","privacyModalSub":"Krasnoufimsk: Through the Ages • 2026","privacyP1":"<strong>1. About the project.</strong> “Krasnoufimsk: Through the Ages” is a non-commercial educational website created as part of an individual project. Questions about the website and data processing: <span class=\"js-contact-email\"></span>.","privacyP2":"<strong>2. Data stored in your browser.</strong> This website does not set its own tracking cookies and does not use web analytics counters or advertising trackers. Browser storage (localStorage) saves language, theme and season preferences, explorer passport data and achievements, checklist items, planner draft (<code>kuf_<wbr>planner_<wbr>state_<wbr>v1</code>), notice dismissal, and temporary cache (weather, city search and OSRM road check results). Your browser may cache site and map files for offline use. You can clear stored data via the “Clear browser data” button below or in browser settings; preferences and achievements will be reset.","privacyP3":"<strong>3. Diploma name and local tools.</strong> Your name is processed in your browser to display and generate a diploma; single-page guides and trip plans (for printing and PDF with QR code), nearest airport and railway station lookups using built-in reference tables, date-based seasonal fare adjustments and budget estimates (except city search and OSRM road connectivity checks) run locally on your device without being sent to a project server. The explorer passport name may be saved locally; avoid entering unnecessary details on a shared device.","privacyP4":"<strong>4. External services.</strong> The site is hosted on GitHub Pages; GitHub states that it logs visitor IP addresses for security. The built-in map loads from a local file without sending map requests to external servers while browsing the site. Weather uses Open-Meteo or Met.no with Krasnoufimsk coordinates. City searches are sent to Open-Meteo; do not enter confidential information. When selecting a searched town in the trip planner, its coordinates may be sent to the public OSRM server (router.project-osrm.org) to check road connectivity and route distance. If the local PDF library is unavailable, it may load from Cloudflare CDN. External services may receive your IP address and other technical details under their own terms. When following external links — including the optional Google Forms feedback survey (no name required), Yandex Maps, Yandex Schedules, 2GIS and links in the “Sources” section — the respective services’ policies apply.","privacyP5":"<strong>5. Notice.</strong> The “Got it” button only dismisses the notice and saves that choice in your browser. It does not disable requests to external services.","privacyP6":"<strong>6. Contact.</strong> If you email the address above, your email address and message will be used to review and answer your inquiry. The email provider also processes them under its own rules. Please do not send passport details, payment information or other information not needed for a response.","privacyP7":"<strong>7. Changes.</strong> This policy may be updated when features or services change. The current version is available on the website.","privacyClearDataBtn":"🗑️ Clear browser data","backToPlannerBtn":"← Back to Planner","privacyDoneBtn":"Got it","sourcesModalTitle":"Sources","sourcesModalSub":"Krasnoufimsk: Through the Ages • 2026","sourcesModalIntro":"The project uses open sources, including those listed below. Dates, addresses and legal heritage statuses should be confirmed against current official records.","sourceOfficial":"Official historical note of the Krasnoufimsk urban district","sourceMuseumHelicoprion":"Krasnoufimsk Local History Museum: Helicoprion","sourceMuseumViaducts":"viaducts","sourceCossackHut":"First Cossack Hut","sourceAzinHQ":"Azin’s 28th Division Headquarters","sourceCathedral":"Yekaterinburg Diocese: Holy Trinity Cathedral","sourceWikivoyage":"Wikivoyage: Krasnoufimsk","sourceHeritageList":"open cultural heritage list","sourceCityHeraldry":"Heraldicum: Krasnoufimsk City Coat of Arms (No. 1027)","sourceDistrictHeraldry":"Geraldika.ru: Krasnoufimsk District Coat of Arms (No. 1029)","sourceWeatherSchool":"Local History Museum: meteorological station at the Real School (1877)","sourceWeatherStation":"Krasnoufimsk station 28434, operating since 1 June 1924","sourceKrasnyYar":"KSK66: Krasny Yar improvement progress as of 16 October 2026","sourceMemory":"KSK66: Krasnoufimsk war memorial heritage","sourceSalavat":"Emelyan.ru: Salavat Yulayev memorial","sourceUraloved":"Uraloved: Krasnoufimsk history and sights","sourceSchoolHistory":"Library: history of elementary education","sourceCollegeHistory":"Agrarian College Museum: school history","sourceSchoolBuilding":"Local History Museum: industrial school building","sourceZemstvoMuseum":"M. I. Mizerov Zemstvo Hospital Building","sourceMuseumMore":"Local History Museum (landmarks and history):","sourceRedChurch":"Alexander Nevsky (Red) Church","sourceShevelin":"K. A. Shevelin Revenue House","sourceZemstvoBoard":"Former Zemstvo Board Building","sourceStasova":"E. D. Stasova House","sourceMuseumHistory":"museum history","sourceCathedralHistory":"Nash Ural: history of the Holy Trinity Cathedral","sourceRailwayStation":"Photolines: Krasnoufimsk station","sourceLocomotive30":"KSK66: 30th anniversary of the L-1699 steam locomotive monument","sourceChapel":"Municipality: Chapel of St Joseph the Hymnographer","sourceBreeding":"Local History Museum: breeding station history","sourceEmbankment2020":"Oblastnaya Gazeta: embankment sculptures in June 2020","sourceFireHistory":"KSK66: history of the fire station","sourceParkHistory":"State Archive: Tselitel Park","sourceHospitalMuseum":"Nash Ural: Zemstvo Hospital Museum","sourceShark2020":"2GIS: Helicoprion Shark sculpture","sourceSharkTrial":"KSK66: trial installation in 2019","sourceViaductMore":"BSK Portal: Krasnoufimsk viaducts","sourceWikiCity":"Wikipedia: Krasnoufimsk","sourceWikiRock":"Sokolovsky Rock","sourceWikiM12":"M-12 highway","sourceRosaviatsiya":"Rosaviatsiya (Federal Air Transport Agency)","sourceRailAirNote":"rail station & airport coordinates — open OpenStreetMap reference data (no RZD API)","sourceMapCredits":"local Protomaps PMTiles package built from OpenStreetMap data","sourceTech":"Map and PDF libraries, fonts and weather services:","sourceAi":"The photo-style images used in the design were generated with AI and are not documentary photographs.","sourcesDoneBtn":"Got it"}};
    const LEGAL_MODAL_HTML = "    <!-- ==========================================================================\n       МОДАЛЬНОЕ ОКНО «ПОЛИТИКА КОНФИДЕНЦИАЛЬНОСТИ И 152-ФЗ / GDPR»\n       ========================================================================== -->\n    <div class=\"passport-modal-backdrop\" id=\"privacy-modal\" aria-hidden=\"true\">\n        <div class=\"passport-modal-window\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"privacy-modal-title\" style=\"max-width: 620px;\">\n            <div class=\"passport-modal-header\">\n                <div class=\"passport-title-wrap\">\n                    <span class=\"passport-emblem\">🔒</span>\n                    <div>\n                        <h3 id=\"privacy-modal-title\" data-legal-i18n=\"privacyModalTitle\">Политика конфиденциальности</h3>\n                        <span class=\"passport-subtitle\" data-legal-i18n=\"privacyModalSub\">Красноуфимск: Сквозь эпохи • 2026</span>\n                    </div>\n                </div>\n                <button type=\"button\" class=\"passport-close-btn\" aria-label=\"Закрыть\">✕</button>\n            </div>\n            <div class=\"passport-modal-body\" style=\"font-size:0.88rem; line-height:1.6; color:var(--text-main);\">\n                <p data-legal-i18n=\"privacyP1\"><strong>1. О проекте.</strong> «Красноуфимск: Сквозь эпохи» — некоммерческий образовательный сайт, созданный в ходе индивидуального проекта. По вопросам работы сайта и обработки данных: <span class=\"js-contact-email\">krasnoufimsk.history.contact [at] mail.ru</span>.</p>\n                <p data-legal-i18n=\"privacyP2\"><strong>2. Данные в браузере.</strong> Сайт не устанавливает собственные файлы cookie для отслеживания, не использует счётчики веб-аналитики и рекламные трекеры. Локальное хранилище (localStorage) сохраняет настройки языка, темы и сезона, данные паспорта исследователя и достижения, отметки чек-листа и черновик параметров планировщика (<code>kuf_planner_state_v1</code>), выбор о закрытии уведомления и временный кэш (погода, результаты поиска городов и проверенных маршрутов OSRM). Для офлайн-доступа браузер может сохранять файлы сайта и карты. Удалить данные можно кнопкой «Очистить данные в браузере» ниже или в настройках браузера; настройки и достижения при этом будут сброшены.</p>\n                <p data-legal-i18n=\"privacyP3\"><strong>3. Имя для диплома и локальные инструменты.</strong> Имя обрабатывается в браузере для отображения и создания диплома; формирование одностраничной памятки и плана поездки (для печати и PDF с QR-кодом), подбор ближайших аэропортов и ж/д вокзалов по встроенным справочникам, сезонный пересчёт цен по дате и расчёты сметы (кроме поиска города и проверки автодороги через OSRM) выполняются локально на устройстве без отправки на сервер. Имя в паспорте исследователя может сохраняться в локальном хранилище; на общем устройстве не вводите лишних сведений.</p>\n                <p data-legal-i18n=\"privacyP4\"><strong>4. Внешние сервисы.</strong> Сайт размещён на GitHub Pages; GitHub сообщает, что записывает IP-адреса посетителей в целях безопасности. Встроенная карта работает по локальному файлу без запросов к внешним серверам при просмотре на сайте. Для погоды используются Open-Meteo или Met.no с координатами Красноуфимска. При поиске населённого пункта введённый запрос отправляется в Open-Meteo; не вводите туда конфиденциальные сведения. При выборе найденного пункта в планировщике его координаты могут передаваться на публичный сервер OSRM (router.project-osrm.org) для проверки наличия автомобильной дороги и расчёта расстояния. Если локальная библиотека PDF недоступна, она может загружаться через Cloudflare CDN. Сторонние сервисы могут получать IP-адрес и другие технические сведения по своим правилам. При переходе на внешние сайты — включая добровольную анкету обратной связи в Google Формах (указывать имя не требуется), Яндекс Карты, Яндекс Расписания, 2ГИС и ссылки из раздела «Источники» — действуют правила соответствующих сервисов.</p>\n                <p data-legal-i18n=\"privacyP5\"><strong>5. Уведомление.</strong> Кнопка «Понятно» только закрывает уведомление и сохраняет этот выбор в браузере. Она не отключает обращения к внешним сервисам.</p>\n                <p data-legal-i18n=\"privacyP6\"><strong>6. Обращения.</strong> Если вы напишете на указанную почту, адрес и содержание письма будут использованы для рассмотрения обращения и ответа. Данные также обрабатываются почтовым сервисом по его правилам. Пожалуйста, не присылайте паспортные данные, платёжные реквизиты и другие сведения, не необходимые для ответа.</p>\n                <p data-legal-i18n=\"privacyP7\"><strong>7. Изменения.</strong> Политика может обновляться при изменении функций или сервисов. Актуальная версия доступна на сайте.</p>\n            </div>\n            <div class=\"passport-modal-footer\">\n                <button type=\"button\" class=\"passport-reset-btn\" id=\"btn-clear-site-data\" data-legal-i18n=\"privacyClearDataBtn\">🗑️ Очистить данные в браузере</button>\n                <div style=\"display:flex; gap:8px; flex-wrap:wrap; margin-left:auto;\">\n                    <a href=\"planner.html\" class=\"passport-done-btn legal-return-planner\" style=\"display:none; text-decoration:none;\" data-legal-i18n=\"backToPlannerBtn\">← В планировщик</a>\n                    <button type=\"button\" class=\"passport-done-btn\" data-legal-i18n=\"privacyDoneBtn\">Понятно</button>\n                </div>\n            </div>\n        </div>\n    </div>\n\n\n    <!-- ==========================================================================\n       МОДАЛЬНОЕ ОКНО «ИСТОЧНИКИ И КРЕДИТЫ»\n       ========================================================================== -->\n    <div class=\"passport-modal-backdrop\" id=\"sources-modal\" aria-hidden=\"true\">\n        <div class=\"passport-modal-window\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"sources-modal-title\" style=\"max-width: 680px;\">\n            <div class=\"passport-modal-header\">\n                <div class=\"passport-title-wrap\">\n                    <span class=\"passport-emblem\">📚</span>\n                    <div>\n                        <h3 id=\"sources-modal-title\" data-legal-i18n=\"sourcesModalTitle\">Источники</h3>\n                        <span class=\"passport-subtitle\" data-legal-i18n=\"sourcesModalSub\">Красноуфимск: Сквозь эпохи • 2026</span>\n                    </div>\n                </div>\n                <button type=\"button\" class=\"passport-close-btn\" aria-label=\"Закрыть\">✕</button>\n            </div>\n            <div class=\"passport-modal-body\" style=\"font-size:0.88rem; line-height:1.6; color:var(--text-main);\">\n                <p data-legal-i18n=\"sourcesModalIntro\">Для проекта использованы открытые источники, в том числе перечисленные ниже. Даты, адреса и юридический статус объектов следует уточнять по актуальным официальным сведениям.</p>\n                <ul class=\"sources-modal-list\">\n                    <li><a href=\"https://go-kruf.midural.ru/article/show/id/81\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceOfficial\">Официальная историческая справка городского округа Красноуфимск</a></li>\n                    <li><a href=\"https://kruf-museum.ru/gelikoprion/\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceMuseumHelicoprion\">Красноуфимский краеведческий музей: геликоприон</a> • <a href=\"https://kruf-museum.ru/krasnoufimskie-viaduki/\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceMuseumViaducts\">виадуки</a> • <a href=\"https://kruf-museum.ru/pervaya-kazachya-izba-xviii-vek/\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceCossackHut\">Первая казачья изба</a> • <a href=\"https://kruf-museum.ru/zdanie-v-kotorom-v-1919-g-razmeshhalsya-shtab-28-divizii-pod-komandovaniem-v-m-azina/\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceAzinHQ\">штаб 28-й дивизии В. М. Азина</a></li>\n                    <li><a href=\"https://ekaterinburg-eparhia.ru/building/chrames/96/\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceCathedral\">Екатеринбургская епархия: Свято-Троицкий собор</a></li>\n                    <li><a href=\"https://ru.wikivoyage.org/wiki/%D0%9A%D1%80%D0%B0%D1%81%D0%BD%D0%BE%D1%83%D1%84%D0%B8%D0%BC%D1%81%D0%BA\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceWikivoyage\">Wikivoyage: Красноуфимск</a> • <a href=\"https://ru.wikivoyage.org/wiki/%D0%9A%D1%83%D0%BB%D1%8C%D1%82%D1%83%D1%80%D0%BD%D0%BE%D0%B5_%D0%BD%D0%B0%D1%81%D0%BB%D0%B5%D0%B4%D0%B8%D0%B5_%D0%A0%D0%BE%D1%81%D1%81%D0%B8%D0%B8/%D0%A1%D0%B2%D0%B5%D1%80%D0%B4%D0%BB%D0%BE%D0%B2%D1%81%D0%BA%D0%B0%D1%8F_%D0%BE%D0%B1%D0%BB%D0%B0%D1%81%D1%82%D1%8C/%D0%9A%D1%80%D0%B0%D1%81%D0%BD%D0%BE%D1%83%D1%84%D0%B8%D0%BC%D1%81%D0%BA%D0%B8%D0%B9_%D1%80%D0%B0%D0%B9%D0%BE%D0%BD\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceHeritageList\">открытый список культурного наследия</a> • <a href=\"https://www.heraldicum.ru/russia/subjects/towns/krasnufa.htm\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceCityHeraldry\">Heraldicum: герб города Красноуфимска (№ 1027)</a> • <a href=\"https://geraldika.ru/s/3128\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceDistrictHeraldry\">Геральдика.ру: герб Красноуфимского района (№ 1029)</a></li>\n                    <li><a href=\"https://ksk66.ru/2025/06/26/%D0%BA-150-%D0%BB%D0%B5%D1%82%D0%B8%D1%8E-%D1%81%D0%BE-%D0%B4%D0%BD%D1%8F-%D0%BE%D1%81%D0%BD%D0%BE%D0%B2%D0%B0%D0%BD%D0%B8%D1%8F-%D0%BA%D1%80%D0%B0%D1%81%D0%BD%D0%BE%D1%83%D1%84%D0%B8%D0%BC%D1%81-3/\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceWeatherSchool\">Краеведческий музей: метеорологическая станция при реальном училище (1877)</a> • <a href=\"https://www.pogodaiklimat.ru/station/28434.htm\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceWeatherStation\">станция Красноуфимск 28434 с 1 июня 1924 года</a></li>\n                    <li><a href=\"https://ksk66.ru/2026/10/16/%D0%BD%D0%B0-%D0%BD%D0%B0%D0%B1%D0%B5%D1%80%D0%B5%D0%B6%D0%BD%D0%BE%D0%B9-%D1%80%D0%B5%D0%BA%D0%B8-%D1%83%D1%84%D1%8B-%D0%B2-%D0%BA%D1%80%D0%B0%D1%81%D0%BD%D0%BE%D1%83%D1%84%D0%B8%D0%BC%D1%81%D0%BA/\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceKrasnyYar\">KSK66: ход благоустройства «Красного Яра» на 16 октября 2026 года</a></li>\n                    <li><a href=\"https://ksk66.ru/2024/05/08/%D0%B2%D0%BE%D0%B5%D0%BD%D0%BD%D0%BE-%D0%BC%D0%B5%D0%BC%D0%BE%D1%80%D0%B8%D0%B0%D0%BB%D1%8C%D0%BD%D0%BE%D0%B5-%D0%BD%D0%B0%D1%81%D0%BB%D0%B5%D0%B4%D0%B8%D0%B5-%D0%BA%D1%80%D0%B0%D1%81%D0%BD%D0%BE/\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceMemory\">KSK66: военно-мемориальное наследие Красноуфимска</a></li>\n                    <li><a href=\"https://emelyan.ru/pamjat/pamjatniki-salavatu-julaevu\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceSalavat\">Емельян.ру: памятный знак Салавату Юлаеву</a></li>\n                    <li><a href=\"https://uraloved.ru/krasnoufimsk\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceUraloved\">Ураловед: история и достопримечательности Красноуфимска</a></li>\n                    <li><a href=\"https://bibl-krasnoufimsk.ru/index.php/kraevedy/materialy-m-sokolovoj/istoriya-obrazovaniya/265-istoki-nachalnogo-obrazovaniya-krasnoufimskogo-uezda-xix-vek.html\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceSchoolHistory\">Библиотека: история начального образования</a></li>\n                    <li><a href=\"https://agrokolledg.uralschool.ru/?section_id=4669\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceCollegeHistory\">Музей аграрного колледжа: история училища</a></li>\n                    <li><a href=\"https://kruf-museum.ru/zdanie-byvshego-krasnoufimskogo-promyshlennogo-uchilishha/\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceSchoolBuilding\">Краеведческий музей: здание промышленного училища</a> • <a href=\"https://kruf-museum.ru/zdanie-byvshej-zemskoj-uezdnoj-bolnicy-gde-v-1886-1909-gg-rabotal-vrach-m-i-mizerov/\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceZemstvoMuseum\">здание земской больницы М. И. Мизерова</a></li>\n                    <li><span data-legal-i18n=\"sourceMuseumMore\">Краеведческий музей (объекты и история):</span> <a href=\"https://kruf-museum.ru/aleksandro-nevskaya-krasnaya-cerkov/\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceRedChurch\">Александро-Невская (Красная) церковь</a> • <a href=\"https://kruf-museum.ru/doxodnyj-dom-k-a-shevelina/\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceShevelin\">доходный дом К. А. Шевелина</a> • <a href=\"https://kruf-museum.ru/zdanie-byvshej-zemskoj-upravy/\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceZemstvoBoard\">здание бывшей земской управы</a> • <a href=\"https://kruf-museum.ru/dom-v-kotorom-v-1941-1945-gody-zhila-n-d-stasova-vidnyj-deyatel-bolshevistskoj-partii-s-1898-goda-soratnica-v-i-lenina/\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceStasova\">дом Е. Д. Стасовой</a> • <a href=\"https://kruf-museum.ru/kratkaya-istoriya-krasnoufimskogo-kraevedcheskogo-muzeya/\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceMuseumHistory\">история музея</a></li>\n                    <li><a href=\"https://nashural.ru/dostoprimechatelnosti-urala/sverdlovskaya-oblast/troitskij-sobor-v-krasnoufimske/\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceCathedralHistory\">Наш Урал: история Свято-Троицкого собора</a></li>\n                    <li><a href=\"https://railwayz.info/photolines/station/10963\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceRailwayStation\">Фотолинии: станция Красноуфимск</a> • <a href=\"https://ksk66.ru/2025/05/05/%d0%bf%d0%b0%d0%bc%d1%8f%d1%82%d0%bd%d0%b8%d0%ba%d1%83-%d0%bf%d0%b0%d1%80%d0%be%d0%b2%d0%be%d0%b7%d1%83-%d0%b2-%d0%ba%d1%80%d0%b0%d1%81%d0%bd%d0%be%d1%83%d1%84%d0%b8%d0%bc%d1%81%d0%ba%d0%b5-30-%d0%bb/\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceLocomotive30\">КСК66: 30 лет памятнику паровозу Л-1699</a></li>\n                    <li><a href=\"https://go-kruf.midural.ru/special/article/show/id/10236\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceChapel\">Администрация: часовня Иосифа Песнописца</a></li>\n                    <li><a href=\"https://ksk66.ru/2023/06/20/%D0%B8%D0%B7-%D0%B8%D1%81%D1%82%D0%BE%D1%80%D0%B8%D0%B8-%D0%BA%D1%80%D0%B0%D1%81%D0%BD%D0%BE%D1%83%D1%84%D0%B8%D0%BC%D1%81%D0%BA%D0%BE%D0%B9-%D1%81%D0%B5%D0%BB%D0%B5%D0%BA%D1%86%D0%B8%D0%BE%D0%BD/\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceBreeding\">Краеведческий музей: история селекционной станции</a></li>\n                    <li><a href=\"https://old.oblgazeta.ru/society/communal-services/110934/\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceEmbankment2020\">Областная газета: скульптуры на набережной в июне 2020 года</a></li>\n                    <li><a href=\"https://ksk66.ru/2022/11/10/интернет-конкурс-дом-с-историей-общ/\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceFireHistory\">КСК66: история пожарного депо</a></li>\n                    <li><a href=\"https://ksk66.ru/2026/04/01/оазис-здоровья-и-истории-прогулка-по-п/\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceParkHistory\">Государственный архив: парк «Целитель»</a></li>\n                    <li><a href=\"https://nashural.ru/dostoprimechatelnosti-urala/sverdlovskaya-oblast/krasnoufimskaya-zemskaya-bolnitsa/\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceHospitalMuseum\">Наш Урал: музей земской больницы</a></li>\n                    <li><a href=\"https://2gis.ru/krasnoufimsk/geo/70030076416340639\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceShark2020\">2ГИС: скульптура «Акула Геликоприон»</a></li>\n                    <li><a href=\"https://web.archive.org/web/20250710004746/https://ksk66.ru/2019/08/23/%D1%83%D0%BD%D0%B8%D0%BA%D0%B0%D0%BB%D1%8C%D0%BD%D1%8B%D0%B5-%D0%B0%D1%80%D1%82-%D0%BE%D0%B1%D1%8A%D0%B5%D0%BA%D1%82%D1%8B-%D0%BF%D0%BE%D1%8F%D0%B2%D1%8F%D1%82%D1%81%D1%8F-%D0%B2-%D0%BA%D1%80%D0%B0/\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceSharkTrial\">КСК66: пробная установка скульптуры в 2019 году</a></li>\n                    <li><a href=\"https://bskportal.ru/travel/longrid/viaduki-v-krasnoufimske-sverdlovskaja-oblast\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceViaductMore\">BSK-портал: виадуки Красноуфимска</a></li>\n                    <li><a href=\"https://ru.wikipedia.org/wiki/%D0%9A%D1%80%D0%B0%D1%81%D0%BD%D0%BE%D1%83%D1%84%D0%B8%D0%BC%D1%81%D0%BA\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceWikiCity\">Википедия: Красноуфимск</a> • <a href=\"https://ru.wikipedia.org/wiki/%D0%A1%D0%BE%D0%BA%D0%BE%D0%BB%D0%BE%D0%B2%D1%81%D0%BA%D0%B8%D0%B9_%D0%BA%D0%B0%D0%BC%D0%B5%D0%BD%D1%8C\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceWikiRock\">Соколовский (Соколиный) камень</a> • <a href=\"https://ru.wikipedia.org/wiki/%D0%9C12_(%D0%B0%D0%B2%D1%82%D0%BE%D0%B4%D0%BE%D1%80%D0%BE%D0%B3%D0%B0)\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceWikiM12\">автодорога М-12</a> • <a href=\"https://favt.gov.ru/\" target=\"_blank\" rel=\"noopener noreferrer\" data-legal-i18n=\"sourceRosaviatsiya\">Росавиация (ФАВТ)</a> • <span data-legal-i18n=\"sourceRailAirNote\">справочные координаты вокзалов и аэропортов — открытые данные OpenStreetMap (без API РЖД)</span></li>\n                    <li><a href=\"https://www.openstreetmap.org/copyright\" target=\"_blank\" rel=\"noopener noreferrer\">© OpenStreetMap contributors</a> • <a href=\"https://leafletjs.com/\" target=\"_blank\" rel=\"noopener noreferrer\">Leaflet</a> (<a href=\"https://github.com/Leaflet/Leaflet\" target=\"_blank\" rel=\"noopener noreferrer\" aria-label=\"Leaflet — GitHub\">GitHub</a>) • <span data-legal-i18n=\"sourceMapCredits\">локальный PMTiles-пакет Protomaps на данных OpenStreetMap</span></li>\n                    <li><span data-legal-i18n=\"sourceTech\">Библиотеки карты и PDF, шрифты и погодные сервисы:</span> <a href=\"https://protomaps.com/\" target=\"_blank\" rel=\"noopener noreferrer\">Protomaps</a> (<a href=\"https://github.com/protomaps/protomaps-leaflet\" target=\"_blank\" rel=\"noopener noreferrer\" aria-label=\"Protomaps Leaflet — GitHub\">GitHub</a>) • <a href=\"https://pdfmake.github.io/docs/\" target=\"_blank\" rel=\"noopener noreferrer\">pdfmake</a> • <a href=\"https://rsms.me/inter/\" target=\"_blank\" rel=\"noopener noreferrer\">Inter</a> • <a href=\"https://github.com/clauseggers/Playfair-Display\" target=\"_blank\" rel=\"noopener noreferrer\">Playfair Display</a> • <a href=\"https://open-meteo.com/\" target=\"_blank\" rel=\"noopener noreferrer\">Open-Meteo</a> • <a href=\"https://www.met.no/\" target=\"_blank\" rel=\"noopener noreferrer\">Met.no</a></li>\n                </ul>\n                <p data-legal-i18n=\"sourceAi\">Фотографические изображения, используемые в оформлении, сгенерированы с помощью ИИ и не являются документальными фотографиями.</p>\n            </div>\n            <div class=\"passport-modal-footer\">\n                <a href=\"planner.html\" class=\"passport-done-btn legal-return-planner\" style=\"display:none; text-decoration:none;\" data-legal-i18n=\"backToPlannerBtn\">← В планировщик</a>\n                <button type=\"button\" class=\"passport-done-btn sources-done-btn\" data-legal-i18n=\"sourcesDoneBtn\" style=\"margin-left:auto;\">Понятно</button>\n            </div>\n        </div>\n    </div>\n\n";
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

    window.openPrivacyModal = openPrivacy;
    window.closePrivacyModal = closePrivacy;
    window.openSourcesModal = openSources;
    window.closeSourcesModal = closeSources;
    window.KufLegalDialogs = {
        openPrivacy: openPrivacy,
        openSources: openSources,
        closePrivacy: closePrivacy,
        closeSources: closeSources,
        setLanguage: setLegalLanguage,
        isOpen: function () { return !!activeId; },
        hydrateContactEmails: hydrateContactEmails
    };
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

    function createBaseLayer(protomaps, options) {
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
            maxDataZoom: options.maxDataZoom || 15
        };

        if (typeof protomaps.paintRules === 'function' && typeof protomaps.labelRules === 'function') {
            return protomaps.leafletLayer({
                ...baseOptions,
                paintRules: protomaps.paintRules(flavor),
                // Номера домов есть в локальном наборе OSM на z15; показываем их
                // только при сильном увеличении, чтобы не перегружать карту.
                labelRules: [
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

    window.KufSightsMapTheme = {
        createBaseLayer: createBaseLayer,
        light: SIGHTS_MAP_FLAVOR_LIGHT,
        dark: SIGHTS_MAP_FLAVOR_DARK
    };
})();

/* Accessible, deterministic clusters for overlapping attraction markers.
   The original Leaflet markers stay registered, so their existing popup and
   analytics events continue to work. Clustered icons are removed from the
   pointer/keyboard/axe trees; a 44px cluster button opens a native-button list
   in which every object can be selected explicitly. */
(function () {
    'use strict';

    function finitePoint(point) {
        return point && Number.isFinite(point.x) && Number.isFinite(point.y);
    }

    function distanceSquared(a, b) {
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        return dx * dx + dy * dy;
    }

    function focusElement(element) {
        if (!element || !element.isConnected || element.disabled || element.getAttribute('aria-hidden') === 'true') return false;
        const style = window.getComputedStyle(element);
        if (style.display === 'none' || style.visibility === 'hidden') return false;
        try { element.focus({ preventScroll: true }); }
        catch (e) { try { element.focus(); } catch (e2) {} }
        return document.activeElement === element;
    }

    function MarkerClusters(options) {
        this.map = options.map;
        this.L = options.L;
        this.getMarkers = options.getMarkers;
        this.getId = options.getId;
        this.getTitle = options.getTitle;
        this.labels = options.labels || function () { return {}; };
        this.onSelect = options.onSelect || function () {};
        this.radius = Math.max(52, Number(options.radius) || 56);
        this.layer = this.L.layerGroup().addTo(this.map);
        this.groups = [];
        this.scheduled = false;
        this.selecting = false;
        this.suppressFocus = false;
        this.openClusterMarker = null;
        this.handleMapChange = this.schedule.bind(this);
        this.map.on('zoomend resize', this.handleMapChange);
    }

    MarkerClusters.prototype.markerElement = function (marker) {
        try { return marker && marker.getElement ? marker.getElement() : null; }
        catch (e) { return null; }
    };

    MarkerClusters.prototype.showMarker = function (marker) {
        const element = this.markerElement(marker);
        if (!element) return;
        element.style.removeProperty('display');
        element.style.removeProperty('pointer-events');
        element.removeAttribute('aria-hidden');
        element.setAttribute('tabindex', '0');
        element.setAttribute('role', 'button');
    };

    MarkerClusters.prototype.hideMarker = function (marker) {
        const element = this.markerElement(marker);
        if (!element) return;
        let popup = null;
        let popupElement = null;
        try {
            popup = marker.getPopup && marker.getPopup();
            popupElement = popup && popup.getElement ? popup.getElement() : null;
        } catch (e) {}
        if (popup && typeof popup.isOpen === 'function' && popup.isOpen()) {
            const hadFocus = document.activeElement === element || !!(popupElement && popupElement.contains(document.activeElement));
            if (hadFocus) this.trackPopupFocus(marker, true);
            this.map.closePopup(popup);
        }
        element.style.setProperty('display', 'none', 'important');
        element.style.setProperty('pointer-events', 'none', 'important');
        element.setAttribute('aria-hidden', 'true');
        element.setAttribute('tabindex', '-1');
    };

    MarkerClusters.prototype.scheduleFocusReturn = function (marker) {
        const self = this;
        window.requestAnimationFrame(function () {
            // Never pull focus back after the user has opened another popup or
            // moved to an unrelated control. Leaflet may fire popupclose after
            // the focused node was removed, leaving focus on body/the map.
            const openPopup = self.map._popup;
            if (openPopup && typeof openPopup.isOpen === 'function' && openPopup.isOpen()) return;
            const active = document.activeElement;
            let popupElement = null;
            try {
                const popup = marker.getPopup && marker.getPopup();
                popupElement = popup && popup.getElement ? popup.getElement() : null;
            } catch (e) {}
            const transientFocus = !active || active === document.body || active === document.documentElement ||
                active === self.map.getContainer() || !!(popupElement && popupElement.contains(active));
            if (!transientFocus) return;
            const id = String(self.getId(marker));
            const clusterElement = Array.from(self.map.getContainer().querySelectorAll('.kuf-map-cluster-wrap[data-kuf-cluster-ids]')).find(function (element) {
                return (element.dataset.kufClusterIds || '').split(',').includes(id);
            });
            if (!focusElement(clusterElement) && !focusElement(self.markerElement(marker))) {
                focusElement(self.map.getContainer());
            }
        });
    };

    MarkerClusters.prototype.trackPopupFocus = function (marker, forceReturn) {
        if (marker._kufClusterFocusHandler) return;
        const self = this;
        const handler = function () {
            marker.off('popupclose', handler);
            marker._kufClusterFocusHandler = null;
            let popupElement = null;
            try {
                const popup = marker.getPopup && marker.getPopup();
                popupElement = popup && popup.getElement ? popup.getElement() : null;
            } catch (e) {}
            if (forceReturn || !!(popupElement && popupElement.contains(document.activeElement))) {
                self.scheduleFocusReturn(marker);
            }
        };
        marker._kufClusterFocusHandler = handler;
        marker.on('popupclose', handler);
    };

    MarkerClusters.prototype.anchor = function (group) {
        const x = group.reduce((sum, item) => sum + item.point.x, 0) / group.length;
        const y = group.reduce((sum, item) => sum + item.point.y, 0) / group.length;
        return this.L.point(x, y);
    };

    MarkerClusters.prototype.buildGroups = function (items) {
        const remaining = items.slice();
        const groups = [];
        const radiusSquared = this.radius * this.radius;
        while (remaining.length) {
            const group = [remaining.shift()];
            let changed = true;
            while (changed) {
                changed = false;
                for (let i = remaining.length - 1; i >= 0; i--) {
                    const candidate = remaining[i];
                    if (group.some(member => distanceSquared(member.point, candidate.point) <= radiusSquared)) {
                        group.push(candidate);
                        remaining.splice(i, 1);
                        changed = true;
                    }
                }
            }
            groups.push(group);
        }

        // A centroid can be closer to a neighbouring group than its members were.
        // Merge until every *displayed* anchor has enough separation as well.
        let merged = true;
        while (merged) {
            merged = false;
            for (let i = 0; i < groups.length && !merged; i++) {
                for (let j = i + 1; j < groups.length; j++) {
                    if (distanceSquared(this.anchor(groups[i]), this.anchor(groups[j])) < radiusSquared) {
                        groups[i] = groups[i].concat(groups[j]);
                        groups.splice(j, 1);
                        merged = true;
                        break;
                    }
                }
            }
        }
        return groups;
    };

    MarkerClusters.prototype.clusterText = function (count) {
        const labels = this.labels() || {};
        return {
            label: labels.clusterLabel ? labels.clusterLabel(count) : `${count} places — choose an object`,
            title: labels.title ? labels.title(count) : `${count} places in this area`,
            description: labels.description ? labels.description(count) : 'Choose an object from the list.',
            listLabel: labels.listLabel ? labels.listLabel(count) : 'Objects in this cluster'
        };
    };

    MarkerClusters.prototype.buildPopup = function (group, clusterMarker) {
        const self = this;
        const count = group.length;
        const text = this.clusterText(count);
        const card = document.createElement('div');
        card.className = 'map-popup-card kuf-map-cluster-card';
        // A member activates a different popup. Do not let that same click
        // bubble to the map and immediately close the newly opened object.
        this.L.DomEvent.disableClickPropagation(card);
        this.L.DomEvent.disableScrollPropagation(card);

        const title = document.createElement('div');
        title.className = 'map-popup-title kuf-map-cluster-title';
        title.textContent = text.title;
        card.appendChild(title);

        const description = document.createElement('div');
        description.className = 'map-popup-desc kuf-map-cluster-description';
        description.textContent = text.description;
        card.appendChild(description);

        const list = document.createElement('div');
        list.className = 'kuf-map-cluster-list';
        list.setAttribute('role', 'group');
        list.setAttribute('aria-label', text.listLabel);
        group.forEach(function (item) {
            const marker = item.marker;
            const id = String(self.getId(marker));
            const titleText = self.getTitle(marker);
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'kuf-map-cluster-member';
            button.dataset.kufClusterMember = id;
            button.textContent = titleText;
            button.title = titleText;
            button.addEventListener('click', function (event) {
                event.preventDefault();
                event.stopPropagation();
                self.select(marker, clusterMarker);
            });
            list.appendChild(button);
        });
        card.appendChild(list);
        return card;
    };

    MarkerClusters.prototype.select = function (marker, clusterMarker) {
        const self = this;
        this.selecting = true;
        this.onSelect(marker);
        this.trackPopupFocus(marker, true);
        marker.once('popupopen', function () {
            let popup = null;
            let popupElement = null;
            try {
                popup = marker.getPopup();
                popupElement = popup && popup.getElement ? popup.getElement() : null;
            } catch (e) {}
            if (!popupElement) return;
            popupElement.tabIndex = -1;
            popupElement.dataset.kufClusterFocus = 'true';
            popupElement.setAttribute('role', 'group');
            const titleElement = popupElement.querySelector('.map-popup-title');
            if (titleElement) popupElement.setAttribute('aria-label', titleElement.textContent.trim());
            popupElement.addEventListener('keydown', function (event) {
                if (event.key !== 'Escape') return;
                event.preventDefault();
                event.stopPropagation();
                marker.closePopup();
            });
            window.requestAnimationFrame(function () {
                if (self.map._popup !== popup || typeof popup.isOpen !== 'function' || !popup.isOpen()) return;
                // Focus the labelled container, not an action button: the Enter
                // that chose a cluster member must not activate a newly focused
                // "details" action. The next intentional Tab enters the content.
                focusElement(popupElement);
            });
        });
        try { marker.openPopup(); } catch (e) { this.selecting = false; }
        window.requestAnimationFrame(function () { self.selecting = false; });
    };

    MarkerClusters.prototype.refresh = function () {
        this.scheduled = false;
        const size = this.map.getSize();
        if (!size || !size.x || !size.y) return;
        this.reset();

        const self = this;
        const markers = this.getMarkers().filter(function (marker) {
            return marker && typeof marker.getLatLng === 'function';
        });
        const items = [];
        markers.forEach(function (marker) {
            self.showMarker(marker);
            const element = self.markerElement(marker);
            if (element) element.dataset.kufSightId = String(self.getId(marker));
            let point;
            try { point = self.map.latLngToContainerPoint(marker.getLatLng()); } catch (e) { return; }
            if (finitePoint(point)) items.push({ marker: marker, point: point });
        });
        const groups = this.buildGroups(items);
        this.groups = groups;

        groups.forEach(function (group) {
            if (group.length === 1) {
                self.showMarker(group[0].marker);
                return;
            }
            group.forEach(item => self.hideMarker(item.marker));
            const anchorPoint = self.anchor(group);
            const latLng = self.map.containerPointToLatLng(anchorPoint);
            const count = group.length;
            const text = self.clusterText(count);
            const icon = self.L.divIcon({
                className: 'kuf-map-cluster-wrap',
                html: '<div class="kuf-map-cluster" aria-hidden="true">' +
                    '<span class="kuf-map-cluster-count">' + count + '</span>' +
                    '<span class="kuf-map-cluster-chevron">⌄</span></div>',
                iconSize: [44, 44],
                iconAnchor: [22, 22],
                popupAnchor: [0, -22]
            });
            const clusterMarker = self.L.marker(latLng, {
                icon: icon,
                keyboard: true,
                title: text.label,
                alt: text.label,
                riseOnHover: true,
                riseOffset: 1400,
                zIndexOffset: 1000
            });
            clusterMarker._kufClusterIds = group.map(item => String(self.getId(item.marker)));
            clusterMarker.bindPopup(self.buildPopup(group, clusterMarker), {
                maxWidth: 350,
                minWidth: 0,
                autoPanPadding: [12, 12],
                className: 'kuf-map-cluster-popup'
            });
            clusterMarker.on('popupopen', function () {
                clusterMarker.setZIndexOffset(1400);
                self.openClusterMarker = clusterMarker;
                const popup = clusterMarker.getPopup();
                const element = popup && popup.getElement();
                if (element) {
                    element.tabIndex = -1;
                    element.dataset.kufClusterFocus = 'true';
                    element.setAttribute('role', 'group');
                    element.setAttribute('aria-label', text.title);
                    element.addEventListener('keydown', function (event) {
                        if (event.key !== 'Escape') return;
                        event.preventDefault();
                        event.stopPropagation();
                        clusterMarker.closePopup();
                    });
                }
                window.requestAnimationFrame(function () {
                    if (self.map._popup !== popup || typeof popup.isOpen !== 'function' || !popup.isOpen()) return;
                    focusElement(element);
                });
            });
            clusterMarker.on('popupclose', function () {
                const popup = clusterMarker.getPopup();
                const element = popup && popup.getElement();
                const hadFocus = !!(element && element.contains(document.activeElement));
                clusterMarker.setZIndexOffset(0);
                if (self.openClusterMarker === clusterMarker) self.openClusterMarker = null;
                if (hadFocus && !self.selecting && !self.suppressFocus) {
                    window.requestAnimationFrame(function () {
                        const openPopup = self.map._popup;
                        if (openPopup && typeof openPopup.isOpen === 'function' && openPopup.isOpen()) return;
                        if (!focusElement(self.markerElement(clusterMarker))) focusElement(self.map.getContainer());
                    });
                }
            });
            self.layer.addLayer(clusterMarker);
            const element = self.markerElement(clusterMarker);
            if (element) {
                element.dataset.kufClusterIds = clusterMarker._kufClusterIds.join(',');
                element.setAttribute('aria-label', text.label);
            }
        });
    };

    MarkerClusters.prototype.schedule = function () {
        if (this.scheduled) return;
        this.scheduled = true;
        window.requestAnimationFrame(this.refresh.bind(this));
    };

    MarkerClusters.prototype.reset = function () {
        const openCluster = this.openClusterMarker;
        this.suppressFocus = true;
        try {
            // Removing a Leaflet marker does not reliably remove its already
            // opened popup during a zoom/filter render. Close only a popup owned
            // by this helper before rebuilding the cluster layer.
            const openPopup = openCluster && openCluster.getPopup();
            if (openPopup && typeof openPopup.isOpen === 'function' && openPopup.isOpen() && this.map._popup === openPopup) {
                this.map.closePopup(openPopup);
            }
            this.layer.clearLayers();
        } finally {
            this.openClusterMarker = null;
            this.suppressFocus = false;
        }
        this.groups = [];
        this.getMarkers().forEach(this.showMarker.bind(this));
    };

    MarkerClusters.prototype.destroy = function () {
        this.map.off('zoomend resize', this.handleMapChange);
        this.reset();
        this.map.removeLayer(this.layer);
    };

    MarkerClusters.prototype.getState = function () {
        const self = this;
        return {
            radius: this.radius,
            clusterCount: this.groups.filter(group => group.length > 1).length,
            visibleMarkerCount: this.groups.filter(group => group.length === 1).length,
            hiddenMarkerCount: this.groups.reduce((sum, group) => sum + (group.length > 1 ? group.length : 0), 0),
            groups: this.groups.map(function (group) {
                const anchor = self.anchor(group);
                return {
                    ids: group.map(item => String(self.getId(item.marker))),
                    count: group.length,
                    clustered: group.length > 1,
                    anchor: { x: anchor.x, y: anchor.y }
                };
            })
        };
    };

    window.KufMarkerClusters = {
        create: function (options) {
            if (!options || !options.map || !options.L || typeof options.getMarkers !== 'function' ||
                typeof options.getId !== 'function' || typeof options.getTitle !== 'function') {
                throw new Error('KufMarkerClusters requires map, L, getMarkers, getId and getTitle');
            }
            return new MarkerClusters(options);
        }
    };
})();
