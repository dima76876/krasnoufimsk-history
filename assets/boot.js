(function () {
    'use strict';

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

    // Регистрация PWA Service Worker
    if ('serviceWorker' in navigator) {
        // ── Автоматическое обновление при выходе новой версии ──────────────────────
        // Если страницей уже управляет Service Worker, значит это не первая установка:
        // новая версия скачивается в фоне и после активации перезагружает страницу ОДИН раз,
        // чтобы она сразу взяла свежие CSS/JS (иначе они подхватывались бы только при ручном F5).
        // Всё состояние (планировщик: город, даты, число дней и человек, транспорт, чек-лист)
        // лежит в localStorage и восстанавливается после перезагрузки.
        var hadController = !!navigator.serviceWorker.controller;
        var updateReloadDone = false;
        var updateReloadPending = false;

        function isTypingNow() {
            var a = document.activeElement;
            if (!a) return false;
            if (a.isContentEditable) return true;
            return /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName);
        }

        function reloadForUpdate() {
            if (updateReloadDone) return;
            if (isTypingNow()) {           // не выдёргиваем человека из заполнения формы
                updateReloadPending = true;
                return;
            }
            updateReloadDone = true;
            window.location.reload();
        }

        // Как только ввод закончен (фокус ушёл из поля) — обновляемся.
        document.addEventListener('focusout', function () {
            if (!updateReloadPending) return;
            window.setTimeout(function () {
                if (!isTypingNow()) {
                    updateReloadPending = false;
                    reloadForUpdate();
                }
            }, 600);
        }, true);

        navigator.serviceWorker.addEventListener('controllerchange', function () {
            if (!hadController) return;    // первая установка — перезагружать нечего
            reloadForUpdate();
        });

        window.addEventListener('load', function () {
            navigator.serviceWorker.register('./sw.js').then(function (reg) {
                var checkForUpdate = function () {
                    if (updateReloadDone) return;
                    reg.update().catch(function () {});
                };
                checkForUpdate();
                // Приложение может быть открыто часами: проверяем обновление при возврате в него
                // (в т.ч. установленное на телефон) и раз в минуту, пока оно открыто.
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
            ? ['assets/fonts/inter-cyrillic-wght-normal.woff2', 'assets/fonts/playfair-display-cyrillic-wght-normal.woff2']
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
   РАННЯЯ УСТАНОВКА СЕЗОНА (бывший assets/season-boot.js, влит 18.12.2026)

   Скрипт подключён в <head>, поэтому <body> в этот момент ещё не существует.
   Чтобы первый же кадр рисовался в нужном сезоне и не было «вспышки» осенней
   темы, сезон сразу пишется атрибутом data-boot-season на <html>: парные
   селекторы «html[data-boot-season="winter"] body» в shared.css / index.css /
   planner.css дают ту же палитру, что и настоящий класс body.season-*.
   Как только <body> появляется, ставится настоящий класс, а служебный атрибут
   снимается — чтобы он не спорил с переключением сезона на лету.
   ========================================================================== */
(function () {
    'use strict';
    var SEASONS = ['winter', 'spring', 'summer', 'autumn'];

    function naturalSeason() {
        var m = new Date().getMonth(); // 0 = январь ... 11 = декабрь
        if (m === 11 || m === 0 || m === 1) return 'winter';
        if (m >= 2 && m <= 4) return 'spring';
        if (m >= 5 && m <= 7) return 'summer';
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
        body.setAttribute('data-boot-season', season);
        return true;
    }

    try {
        var season = savedSeason() || naturalSeason();
        if (applyBody(season)) return;
        // <body> ещё не создан — даём палитру через атрибут на <html>.
        document.documentElement.setAttribute('data-boot-season', season);
        var finish = function () {
            if (!document.body) return false;
            if (!document.body.classList.contains('season-' + season)) applyBody(season);
            document.documentElement.removeAttribute('data-boot-season');
            return true;
        };
        if (window.MutationObserver) {
            var mo = new MutationObserver(function () {
                if (finish()) mo.disconnect();
            });
            mo.observe(document.documentElement, { childList: true });
        }
        document.addEventListener('DOMContentLoaded', finish);
    } catch (e) {}
})();

/* ==========================================================================
   РАННЯЯ ТЕМА И ЯЗЫК ДЛЯ ЗАСТАВКИ (v216)

   Скрипт стоит в <head>, поэтому заставка рисуется раньше, чем выполнятся
   shared.js / index.js. Чтобы тёмная тема и выбранный язык были видны уже на
   заставке (и не было вспышки светлой темы), здесь же читаются сохранённые
   настройки: data-boot-theme и data-pl-lang на <html>, а класс dark-theme
   вешается на <body>, как только он появляется. shared.js позже выставит тот
   же класс повторно — операция идемпотентна.
   ========================================================================== */
(function () {
    'use strict';

    function read(key) {
        try { return localStorage.getItem(key); } catch (e) { return null; }
    }

    var theme = 'light';
    var lang = 'ru';
    try {
        var savedTheme = read('kuf_theme') || read('krasnoufimsk_theme');
        if (savedTheme === 'dark') theme = 'dark';
        var fromQuery = /[?&]lang=(ru|en)(?:&|#|$)/.exec(window.location.search || '');
        if (fromQuery) lang = fromQuery[1];
        else if (read('krasnoufimsk_lang') === 'en') lang = 'en';
    } catch (e) {}

    var root = document.documentElement;
    root.setAttribute('data-boot-theme', theme);
    root.setAttribute('data-pl-lang', lang);

    if (theme !== 'dark') return;

    function applyDark() {
        if (!document.body) return false;
        document.body.classList.add('dark-theme');
        return true;
    }

    if (applyDark()) return;
    if (window.MutationObserver) {
        var mo = new MutationObserver(function () {
            if (applyDark()) mo.disconnect();
        });
        mo.observe(document.documentElement, { childList: true });
    }
    document.addEventListener('DOMContentLoaded', applyDark);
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
