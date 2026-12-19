(function () {
    'use strict';
    if (window.__kuf404Init) return;
    window.__kuf404Init = true;

    function safeGet(key) {
        try { return window.localStorage.getItem(key); } catch (e) { return null; }
    }
    function safeSet(key, val) {
        try { window.localStorage.setItem(key, val); } catch (e) {}
    }

    // 1. Язык (по ?lang=..., памяти сайта или умолчанию RU)
    var currentLang = 'ru';
    try {
        var qLang = new URLSearchParams(window.location.search).get('lang');
        if (qLang === 'ru' || qLang === 'en') {
            safeSet('krasnoufimsk_lang', qLang);
            currentLang = qLang;
        } else if (safeGet('krasnoufimsk_lang') === 'en') {
            currentLang = 'en';
        }
    } catch (e) {}

    var returnTarget = 'index.html';
    try {
        if (/plan/i.test(window.location.pathname || '')) {
            returnTarget = 'planner.html';
        }
    } catch (e) {}

    var dict = {
        ru: {
            docTitle: '404 — Страница не найдена | Красноуфимск: Сквозь эпохи',
            docDesc: 'Запрошенная страница не найдена. Вернитесь к интерактивному путеводителю «Красноуфимск: Сквозь эпохи».',
            title: 'Страница не найдена',
            desc: 'Похоже, эта тропа истории ещё не исследована или адрес был введён с опечаткой. Вернитесь к интерактивному путеводителю по Красноуфимску.',
            home: 'Вернуться в путеводитель',
            map: 'Смотреть карту достопримечательностей',
            planner: 'Открыть планировщик поездки',
            countdownPrefix: returnTarget === 'planner.html'
                ? 'Автоматический возврат в планировщик через '
                : 'Автоматический возврат на главную через ',
            countdownSuffix: ' с…',
            langBtn: '🌐 EN',
            langAria: 'Switch to English',
            themeAriaDark: 'Включить светлую тему',
            themeAriaLight: 'Включить тёмную тему'
        },
        en: {
            docTitle: '404 — Page Not Found | Krasnoufimsk: Through the Ages',
            docDesc: 'The requested page could not be found. Return to the Krasnoufimsk: Through the Ages interactive guide.',
            title: 'Page not found',
            desc: 'This historical trail has not been mapped yet, or the address has a typo. Return to the interactive guide to Krasnoufimsk.',
            home: 'Back to the guide',
            map: 'Open landmarks map',
            planner: 'Open trip planner',
            countdownPrefix: returnTarget === 'planner.html'
                ? 'Returning to the trip planner in '
                : 'Returning to the main page in ',
            countdownSuffix: 's…',
            langBtn: '🌐 RU',
            langAria: 'Переключить на русский язык',
            themeAriaDark: 'Switch to light theme',
            themeAriaLight: 'Switch to dark theme'
        }
    };

    // 2. Сезон (из памяти сайта или по текущему месяцу)
    function getNaturalSeason() {
        var m = new Date().getMonth();
        if (m === 11 || m === 0 || m === 1) return 'winter';
        if (m >= 2 && m <= 4) return 'spring';
        if (m >= 5 && m <= 7) return 'summer';
        return 'autumn';
    }
    var savedSeason = safeGet('krasnoufimsk_season') || safeGet('kuf_season_theme') || 'auto';
    var activeSeason = (savedSeason === 'winter' || savedSeason === 'spring' || savedSeason === 'summer' || savedSeason === 'autumn')
        ? savedSeason
        : getNaturalSeason();
    document.documentElement.setAttribute('data-boot-season', activeSeason);
    document.body.classList.add('season-' + activeSeason);

    // 3. Тема (светлая / тёмная из памяти сайта)
    var defaultTheme = 'light';
    var isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    if (isMobile && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        defaultTheme = 'dark';
    }
    var currentTheme = safeGet('kuf_theme') || safeGet('krasnoufimsk_theme') || defaultTheme;
    var isDark = currentTheme === 'dark';

    var seasonBgHex = {
        winter: '#e6f2fd',
        spring: '#eaf6ee',
        summer: '#e6f6f5',
        autumn: '#faf7f2'
    };

    var left = 15;
    var langBtn = document.getElementById('lang-btn');
    var themeBtn = document.getElementById('theme-btn');
    var cdLine = document.getElementById('err-countdown-line');

    var themeSwitchToken = 0;
    function beginInstantThemeSwitch() {
        var root = document.documentElement;
        var token = ++themeSwitchToken;
        root.classList.add('theme-transitioning');
        function release() {
            if (token === themeSwitchToken) root.classList.remove('theme-transitioning');
        }
        if (window.requestAnimationFrame) {
            window.requestAnimationFrame(function () { window.requestAnimationFrame(release); });
        } else {
            window.setTimeout(release, 0);
        }
        window.setTimeout(release, 500);
    }

    function renderTheme() {
        document.body.classList.toggle('dark-theme', isDark);
        document.documentElement.setAttribute('data-boot-theme', isDark ? 'dark' : 'light');
        var metaTheme = document.getElementById('theme-color-meta');
        if (metaTheme) metaTheme.setAttribute('content', isDark ? '#0f172a' : (seasonBgHex[activeSeason] || '#faf7f2'));
        if (themeBtn) {
            var t = dict[currentLang];
            themeBtn.textContent = isDark ? '☀️' : '🌙';
            themeBtn.setAttribute('aria-label', isDark ? t.themeAriaDark : t.themeAriaLight);
        }
    }

    function renderCountdown() {
        var t = dict[currentLang];
        if (!cdLine) return;
        cdLine.textContent = '';
        cdLine.appendChild(document.createTextNode(t.countdownPrefix));
        var span = document.createElement('span');
        span.id = 'countdown';
        span.textContent = String(Math.max(left, 0));
        cdLine.appendChild(span);
        cdLine.appendChild(document.createTextNode(t.countdownSuffix));
    }

    function renderLang() {
        var t = dict[currentLang];
        document.documentElement.lang = currentLang;
        document.title = t.docTitle;
        var metaDesc = document.getElementById('meta-desc');
        if (metaDesc) metaDesc.setAttribute('content', t.docDesc);
        document.getElementById('err-title').textContent = t.title;
        document.getElementById('err-desc').textContent = t.desc;
        document.getElementById('err-home').textContent = t.home;
        document.getElementById('err-map').textContent = t.map;
        document.getElementById('err-planner').textContent = t.planner;
        if (langBtn) {
            langBtn.textContent = t.langBtn;
            // E2 (WCAG 2.5.3): видимое «🌐 EN» должно входить в доступное имя
            langBtn.setAttribute('aria-label', t.langBtn + ' — ' + t.langAria);
        }
        renderCountdown();
        renderTheme();
    }

    renderLang();

    if (langBtn) {
        langBtn.addEventListener('click', function () {
            currentLang = currentLang === 'ru' ? 'en' : 'ru';
            safeSet('krasnoufimsk_lang', currentLang);
            renderLang();
        });
    }
    if (themeBtn) {
        themeBtn.addEventListener('click', function () {
            beginInstantThemeSwitch();
            isDark = !isDark;
            var val = isDark ? 'dark' : 'light';
            safeSet('kuf_theme', val);
            safeSet('krasnoufimsk_theme', val);
            renderTheme();
        });
    }

    // 4. Определение корня сайта для вложенных URL и file://
    var prefix = '';
    var links = document.querySelectorAll('[data-root-link]');
    var iconLinks = document.querySelectorAll('[data-root-href]');
    function applyPrefix() {
        links.forEach(function (el) {
            el.setAttribute('href', prefix + el.getAttribute('data-root-link'));
        });
        iconLinks.forEach(function (el) {
            el.setAttribute('href', prefix + el.getAttribute('data-root-href'));
        });
    }
    function goHome() { window.location.replace(prefix + returnTarget); }

    var timer = setInterval(function () {
        left -= 1;
        var cd = document.getElementById('countdown');
        if (cd) cd.textContent = String(Math.max(left, 0));
        if (left <= 0) { clearInterval(timer); goHome(); }
    }, 1000);
    function stopTimer() { clearInterval(timer); }
    document.addEventListener('pointerdown', stopTimer, { once: true });
    document.addEventListener('keydown', stopTimer, { once: true });

    if (window.location.protocol === 'file:') { applyPrefix(); return; }
    var depth = window.location.pathname.split('/').filter(Boolean).length;
    if (depth <= 1) { applyPrefix(); return; }
    var maxSteps = Math.min(depth + 1, 5);
    var step = 0;
    (function probe() {
        if (step > maxSteps) { prefix = '/'; applyPrefix(); return; }
        fetch(prefix + 'manifest.json').then(function (r) {
            if (r.ok) { applyPrefix(); return; }
            prefix += '../'; step += 1; probe();
        }).catch(function () { prefix += '../'; step += 1; probe(); });
    })();
})();
