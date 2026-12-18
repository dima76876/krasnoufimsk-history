/* ==========================================================================
   ЛЕНИВАЯ ЗАГРУЗКА ВИКТОРИНЫ (assets/quiz-boot.js)
   Логика викторины (assets/index-quiz.js, ~118 КБ) подключается не вместе
   со страницей, а когда она действительно нужна:
     1) человек пришёл сразу к викторине (адрес с #quiz)   — сразу;
     2) клик по любой ссылке/кнопке, ведущей к викторине   — сразу;
     3) секция викторины подошла к экрану                  — сразу;
     4) иначе — в свободное время после загрузки страницы.
   До загрузки работают заглушки, поэтому код главной страницы не падает.
   Офлайн работает: файл входит в офлайн-пакет Service Worker.
   ========================================================================== */
(function () {
    var state = 'idle';           // idle | loading | ready
    var wantPrintMemo = false;
    var printLang = 'ru';

    // Заглушки: index.js вызывает renderQuiz() и renderPrintMemo() при инициализации.
    window.renderQuiz = window.renderQuiz || function () {};
    window.renderPrintMemo = function (lang) {
        // Запоминаем запрос: настоящая памятка отрисуется сразу после загрузки викторины.
        // Саму загрузку здесь не запускаем — index.js зовёт эту функцию при инициализации.
        wantPrintMemo = true;
        if (lang) printLang = lang;
    };

    function onReady() {
        state = 'ready';
        try { if (typeof renderQuiz === 'function') renderQuiz(); } catch (e) {}
        if (wantPrintMemo && typeof renderPrintMemo === 'function') {
            try { renderPrintMemo(printLang); } catch (e) {}
        }
        try { document.dispatchEvent(new CustomEvent('kuf:quiz-ready')); } catch (e) {}
    }

    function load() {
        if (state !== 'idle') return;
        state = 'loading';
        var s = document.createElement('script');
        s.src = 'assets/index-quiz.js';
        s.async = true;
        s.onload = onReady;
        s.onerror = function () { state = 'idle'; };
        (document.head || document.documentElement).appendChild(s);
    }
    window.kufLoadQuiz = load;

    // 1. Пришли сразу к викторине
    if (location.hash === '#quiz') load();
    window.addEventListener('hashchange', function () {
        if (location.hash === '#quiz') load();
    });

    // 2. Клик по элементу, ведущему к викторине (навигация, кнопка старта)
    document.addEventListener('click', function (e) {
        var t = e.target;
        if (!t || !t.closest) return;
        if (t.closest('#btn-toggle-quiz, a[href="#quiz"], [data-scroll-target="quiz"], [data-mobile-target="quiz"]')) load();
    }, true);

    // 2b. Собирается печатать (Ctrl+P или кнопка печати) — викторина нужна для памятки
    document.addEventListener('keydown', function (e) {
        if ((e.ctrlKey || e.metaKey) && (e.key === 'p' || e.key === 'P')) load();
    }, true);
    document.addEventListener('click', function (e) {
        var t = e.target;
        if (t && t.closest && t.closest('.btn-print-cert, .btn-print-guide, [data-print]')) load();
    }, true);
    window.addEventListener('beforeprint', load);

    // 3. Секция викторины подходит к экрану
    function watchSection() {
        var quiz = document.getElementById('quiz');
        if (!quiz || state !== 'idle') return;
        if (!('IntersectionObserver' in window)) return;
        var io = new IntersectionObserver(function (entries) {
            for (var i = 0; i < entries.length; i++) {
                if (entries[i].isIntersecting) { io.disconnect(); load(); return; }
            }
        }, { rootMargin: '400px 0px' });
        io.observe(quiz);
    }

    // 4. В свободное время после загрузки страницы
    function schedule() {
        watchSection();
        if (state !== 'idle') return;
        if ('requestIdleCallback' in window) window.requestIdleCallback(load, { timeout: 3000 });
        else window.setTimeout(load, 1500);
    }
    if (document.readyState === 'complete') schedule();
    else window.addEventListener('load', schedule);
})();
