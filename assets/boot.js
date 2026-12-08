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
        window.addEventListener('load', function () {
            navigator.serviceWorker.register('./sw.js').then(function (reg) {
                reg.update().catch(function () {});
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
