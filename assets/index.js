/* Extracted from index.html for separate browser caching (fixed build 2026-10-18). */
/* Ленивая загрузка викторины (бывший assets/quiz-boot.js, влит 18.12.2026).
   Логика викторины подключается по требованию: адрес #quiz, клик по ссылке на
   викторину, секция у экрана, печать или свободное время после загрузки.
   До загрузки работают заглушки renderQuiz()/renderPrintMemo(). */
(function () {
    var state = 'idle';           // idle | loading | ready
    var requestedOpen = false;    // пользователь нажал «Начать викторину» во время загрузки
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

    function openRequestedQuiz() {
        if (!requestedOpen) return;
        requestedOpen = false;
        var quizBody = document.getElementById('quiz-body');
        if (!quizBody) return;
        var isHidden = quizBody.style.display === 'none' || getComputedStyle(quizBody).display === 'none';
        if (!isHidden) return;
        // В модуле уже есть обработчик, который обновляет текст, класс и прокрутку.
        if (typeof toggleQuiz === 'function') {
            try { toggleQuiz(); return; } catch (e) {}
        }
        // Запасной путь не должен оставлять панель скрытой, если модуль загрузился
        // до привязки его обработчиков.
        quizBody.style.display = 'block';
        var toggleBtn = document.getElementById('btn-toggle-quiz');
        if (toggleBtn) toggleBtn.classList.add('expanded');
        var toggleText = document.getElementById('quiz-toggle-text');
        if (toggleText && typeof i18n !== 'undefined' && typeof currentLang !== 'undefined') {
            var dict = i18n[currentLang] || i18n.ru;
            if (dict) toggleText.textContent = dict.btnCollapseQuiz;
        }
    }

    function onReady() {
        state = 'ready';
        try { if (typeof renderQuiz === 'function') renderQuiz(); } catch (e) {}
        openRequestedQuiz();
        if (wantPrintMemo && typeof renderPrintMemo === 'function') {
            try { renderPrintMemo(printLang); } catch (e) {}
        }
        try { document.dispatchEvent(new CustomEvent('kuf:quiz-ready')); } catch (e) {}
    }

    function load(openQuiz) {
        // requestIdleCallback и beforeprint передают в load свой event/deadline;
        // открывать панель нужно только при явном вызове load(true).
        if (openQuiz === true && state !== 'ready') requestedOpen = true;
        if (state !== 'idle') return;
        state = 'loading';
        var s = document.createElement('script');
        s.src = 'assets/index-quiz.min.js?v=253';
        s.async = true;
        s.onload = onReady;
        s.onerror = function () {
            state = 'idle';
            requestedOpen = false;
            // Не накапливать tags с неудачными запросами: следующий click
            // должен сделать один новый запрос, а не дублировать module.
            if (s.parentNode) s.parentNode.removeChild(s);
        };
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
        if (t.closest('#btn-toggle-quiz')) {
            load(true);
            return;
        }
        if (t.closest('a[href="#quiz"], [data-scroll-target="quiz"], [data-mobile-target="quiz"]')) load();
    }, true);

    // 2b. Собирается печатать (Ctrl+P или кнопка печати) — викторина нужна для памятки
    document.addEventListener('keydown', function (e) {
        if ((e.ctrlKey || e.metaKey) && (e.key === 'p' || e.key === 'P')) load();
    }, true);
    document.addEventListener('click', function (e) {
        var t = e.target;
        if (t && t.closest && t.closest('.btn-print-cert, [data-print]')) load();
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

/* ==========================================================================
   РАЗДЕЛЫ НИЖЕ ПЕРВОГО ЭКРАНА НА ТЕЛЕФОНЕ
   Стиль content-visibility откладывает их раскладку, пока страница открывается
   (index.css, .kuf-sections-ready). После load разделы досчитываются по одному
   в свободное время. Переход по ссылке, клавиатура и печать готовят всё сразу,
   чтобы прокрутка попадала точно в нужный раздел.
   ========================================================================== */
(function () {
    'use strict';
    const root = document.documentElement;
    const ids = ['sights', 'routes', 'guide', 'planner-promo', 'quiz', 'pwa-app-section'];
    let done = false;

    function finish() {
        if (done) return;
        done = true;
        root.classList.add('kuf-sections-ready');
    }
    window.kufPrepareSections = finish;

    if (window.location.hash || /[?&]sight=/.test(window.location.search)) { finish(); return; }

    function next() {
        if (done) return;
        const section = document.getElementById(ids.shift());
        if (section) section.classList.add('kuf-section-ready');
        if (ids.length) idle(); else finish();
    }
    function idle() {
        if ('requestIdleCallback' in window) window.requestIdleCallback(next, { timeout: 1500 });
        else window.setTimeout(next, 120);
    }
    if (document.readyState === 'complete') idle();
    else window.addEventListener('load', idle, { once: true });

    ['click', 'keydown', 'hashchange', 'beforeprint'].forEach(function (type) {
        window.addEventListener(type, finish, { capture: true, once: true });
    });
})();

// Предотвращение нежелательного автоскролла браузерами при загрузке страницы
        if ('scrollRestoration' in history) {
            history.scrollRestoration = 'manual';
        }
        window.scrollTo(0, 0);

        function getInitialLanguage() {
            try {
                const q = new URLSearchParams(window.location.search).get('lang');
                if (q === 'ru' || q === 'en') { safeStorageSet('krasnoufimsk_lang', q); return q; }
            } catch (e) {}
            return safeStorageGet('krasnoufimsk_lang', 'ru') === 'en' ? 'en' : 'ru';
        }
        let currentLang = getInitialLanguage();

        initSharedTheme({
            darkClass: 'dark-theme',
            btnElId: 'theme-switch-btn',
            iconElId: 'theme-icon',
            respectMobilePrefersDark: true,
            onToggle: () => {
                if (typeof refreshSightsBaseLayer === 'function') refreshSightsBaseLayer();
            }
        });




        /* ==========================================================================
           МОБИЛЬНОЕ МЕНЮ (АДАПТИВНАЯ НАВИГАЦИЯ ДЛЯ СМАРТФОНОВ)
           ========================================================================== */
        function toggleMobileMenu() {
            const panel = document.getElementById('mobile-nav-panel');
            const btn = document.getElementById('mobile-menu-btn');
            if (!panel || !btn) return;
            const isOpen = panel.classList.toggle('open');
            btn.classList.toggle('open', isOpen);
            btn.setAttribute('aria-expanded', isOpen);
        }

        function closeMobileMenu() {
            const panel = document.getElementById('mobile-nav-panel');
            const btn = document.getElementById('mobile-menu-btn');
            if (panel) panel.classList.remove('open');
            if (btn) {
                btn.classList.remove('open');
                btn.setAttribute('aria-expanded', 'false');
            }
        }

        function openMobilePassport() {
            closeMobileMenu();
            const menuButton = document.getElementById('mobile-menu-btn');
            if (menuButton) menuButton.focus({ preventScroll: true });
            if (typeof openPassportModal === 'function') {
                openPassportModal();
                return;
            }
            document.addEventListener('kuf:quiz-ready', function openWhenReady() {
                if (typeof openPassportModal === 'function') openPassportModal();
            }, { once: true });
            if (typeof window.kufLoadQuiz === 'function') window.kufLoadQuiz();
        }

        function handleMobileNavClick(e, targetId) {
            if (e) e.preventDefault();
            closeMobileMenu();
            // Открытое меню удерживает страницу на месте. Снять это нужно до перехода:
            // иначе отложенное снятие вернёт прежнее положение и отменит прокрутку.
            if (typeof unlockPageScroll === 'function') unlockPageScroll();
            if (targetId === 'hero') {
                window.scrollTo({ top: 0, behavior: getScrollBehavior() });
            } else {
                scrollToSection(targetId);
            }
        }

        document.addEventListener('click', function (e) {
            const panel = document.getElementById('mobile-nav-panel');
            const btn = document.getElementById('mobile-menu-btn');
            if (panel && panel.classList.contains('open')) {
                if (!panel.contains(e.target) && !btn.contains(e.target)) {
                    closeMobileMenu();
                }
            }
            const sightsWrap = document.getElementById('sights-custom-wrap');
            if (sightsWrap && !sightsWrap.contains(e.target)) {
                if (typeof closeSightsCustomMenu === 'function') {
                    closeSightsCustomMenu();
                }
            }
        });

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') {
                if (typeof closeMobileMenu === 'function') {
                    closeMobileMenu();
                }
                if (typeof closeSightsCustomMenu === 'function') {
                    closeSightsCustomMenu();
                }
            }
        });

        // Focus trap: пока открыта модалка, Tab не уходит за её пределы
        document.addEventListener('keydown', function (e) {
            if (e.key !== 'Tab') return;
            var dialogs = document.querySelectorAll('[role="dialog"][aria-modal="true"]');
            var openDlg = null;
            for (var i = 0; i < dialogs.length; i++) {
                var st = window.getComputedStyle(dialogs[i]);
                if (st.display !== 'none' && st.visibility !== 'hidden') { openDlg = dialogs[i]; break; }
            }
            if (!openDlg) return;
            var foc = openDlg.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])');
            if (!foc.length) return;
            var first = foc[0], last = foc[foc.length - 1];
            if (e.shiftKey && (document.activeElement === first || !openDlg.contains(document.activeElement))) {
                e.preventDefault(); last.focus();
            } else if (!e.shiftKey && (document.activeElement === last || !openDlg.contains(document.activeElement))) {
                e.preventDefault(); first.focus();
            }
        });

        // ТЕКСТЫ ДЛЯ 11 КАРТОЧЕК ЭПОХ (ДВУЯЗЫЧНЫЕ)
        // =========================================================================
        // ЛЕНТА ВРЕМЕНИ — 23 КЛЮЧЕВЫЕ ВЕХИ ИСТОРИИ КРАСНОУФИМСКА (1736–2026)
        // =========================================================================

        /* ==========================================================================
           ФУНКЦИЯ [0]: ДИНАМИЧЕСКИЙ РАСЧЕТ ВОЗРАСТА КРАСНОУФИМСКА
           Годовщина основания — 19 июля. До этой даты учитывается прошлая
           годовщина, с 19 июля — текущая. Правила склонения (лет / год / года)
           полностью соблюдены для RU и EN.
           ========================================================================== */
        

        /* ==========================================================================
   [1]: СМЕНА ЯЗЫКА (RU / EN)
   ========================================================================== */
        

        function updateCityAge() {
            const now = new Date();
            const anniversary = new Date(now.getFullYear(), 6, 19);
            const age = Math.max(0, now.getFullYear() - 1736 - (now < anniversary ? 1 : 0));
            const statEl = document.getElementById('city-age-stat');
            if (!statEl) return;

            if (currentLang === 'ru') {
                const mod10 = age % 10;
                const mod100 = age % 100;
                let word = 'лет';
                if (mod100 < 11 || mod100 > 14) {
                    if (mod10 === 1) word = 'год';
                    else if (mod10 >= 2 && mod10 <= 4) word = 'года';
                }
                statEl.textContent = `${age} ${word}`;
            } else {
                statEl.textContent = `${age} ${age === 1 ? 'year' : 'years'}`;
            }
        }

        /* ==========================================================================
                   ФУНКЦИЯ [1]: ПЕРЕКЛЮЧЕНИЕ ЯЗЫКА (RU / EN)
                   Обновляет весь интерфейс, карточки и викторину.
                   ========================================================================== */
        function setLanguage(lang, options = {}) {
            currentLang = lang;
            const surveyLink = document.querySelector('.footer-survey-link');
            if (surveyLink) {
                surveyLink.href = lang === 'en'
                    ? 'https://docs.google.com/forms/d/e/1FAIpQLSf1843ZTvrz4JAWXa1UXNcl8RrQkDKUccxzthWJEzn9t7OySA/viewform'
                    : 'https://docs.google.com/forms/d/e/1FAIpQLSfaRgweg7RePqVn1mUBe4G3vXqyi11Z3IK7AicK20P-5yYHxw/viewform';
            }
            document.documentElement.lang = lang;
            window.dispatchEvent(new CustomEvent('kuf:language-change', { detail: { lang } }));
            document.title = (lang === 'en')
                ? 'Krasnoufimsk: Through the Ages — Interactive Guide'
                : 'Красноуфимск: Сквозь эпохи — Интерактивный путеводитель';
            safeStorageSet('krasnoufimsk_lang', lang);
            // SEO: при первой загрузке не дописываем ?lang= к чистому canonical URL,
            // иначе Google видит главную как переадресацию на ?lang=ru|en.
            // Параметр добавляем только при явном переключении языка пользователем.
            if (options && options.updateUrl) {
                try { const u = new URL(window.location.href); u.searchParams.set('lang', lang); history.replaceState(null, '', u); } catch (e) {}
            }
            const localizedMeta = lang === 'en'
                ? { title: 'Krasnoufimsk: Through the Ages — Interactive Guide', description: 'Krasnoufimsk: Through the Ages is an interactive guide to a Ural town: 23 epochs from the 1736 fortress, routes, viaducts, a map and a local-history quiz.', ogDescription: 'An interactive local-history journey from the Cossack fortress of 1736 to the present day: 23 epochs, curated routes, historic viaducts and a quiz.', locale: 'en_US', url: 'https://krasnoufimsk-history.site/' }
                : { title: 'Красноуфимск: Сквозь эпохи — Интерактивный путеводитель', description: 'Красноуфимск: Сквозь эпохи — интерактивный путеводитель по городу Урала: 23 эпохи от крепости 1736 г., маршруты, виадуки, карта и краеведческая игра.', ogDescription: 'Интерактивное краеведческое путешествие сквозь века: от казачьей крепости 1736 года до современности. 23 эпохи, готовые маршруты, вековые виадуки и викторина знатока.', locale: 'ru_RU', url: 'https://krasnoufimsk-history.site/' };
            const setMeta = (selector, value) => { const el = document.querySelector(selector); if (el) el.setAttribute('content', value); };
            setMeta('meta[name="description"]', localizedMeta.description);
            setMeta('meta[property="og:title"]', localizedMeta.title);
            setMeta('meta[property="og:description"]', localizedMeta.ogDescription);
            setMeta('meta[property="og:url"]', localizedMeta.url);
            setMeta('meta[property="og:locale"]', localizedMeta.locale);
            setMeta('meta[name="twitter:title"]', localizedMeta.title);
            setMeta('meta[name="twitter:description"]', localizedMeta.ogDescription);
            const canonical = document.getElementById('canonical-url'); if (canonical) canonical.href = localizedMeta.url;

            const dict = i18n[lang] || i18n.ru;
            const notice = document.getElementById('cookie-banner');
            if (notice) notice.setAttribute('aria-label', lang === 'en' ? 'Data and external services notice' : 'Уведомление о данных и внешних сервисах');
            const catalogFilterGroup = document.getElementById('sights-cat-filter-tabs');
            if (catalogFilterGroup) catalogFilterGroup.setAttribute('aria-label', lang === 'en' ? 'Attraction category filters' : 'Фильтры категорий каталога');
            const mapFilterGroup = document.getElementById('sights-map-filter-bar');
            if (mapFilterGroup) mapFilterGroup.setAttribute('aria-label', lang === 'en' ? 'Map category filters' : 'Фильтры категорий карты');

            // Обновляем доступность кнопки языка
            const langSwitchBtn = document.getElementById('lang-switch-btn');
            if (langSwitchBtn) {
                langSwitchBtn.setAttribute('aria-label', lang === 'ru' ? 'Переключить на английский' : 'Switch to Russian');
                langSwitchBtn.setAttribute('title', lang === 'ru' ? 'Переключить на английский' : 'Switch to Russian');
            }

            // Обновляем все элементы с атрибутом data-i18n
            // (совпадающий текст не переписываем: каждая запись — это новая раскладка строки).
            const sameText = (a, b) => a.replace(/[ \t\r\n]+/g, ' ').trim() === String(b).trim();
            document.querySelectorAll('[data-i18n]').forEach(el => {
                const key = el.getAttribute('data-i18n');
                if (dict[key] !== undefined) {
                    if (typeof dict[key] === 'string' && dict[key].includes('<')) {
                        if (!sameText(el.innerHTML, dict[key])) el.innerHTML = dict[key];
                    } else if (el.childElementCount || !sameText(el.textContent, dict[key])) {
                        el.textContent = dict[key];
                    }
                }
            });
            // Меню «Достопримечательности» рендерится из данных: при смене языка
            // перерисовываем список, иначе названия остаются на прежнем языке.
            if (typeof renderNavSightsDropdown === 'function') renderNavSightsDropdown();
            if (typeof updateSightsDropdownMenu === 'function') updateSightsDropdownMenu();
            renderPrintMemo(lang);
            // Точки маршрутов называются так же, как объекты в каталоге.
            document.querySelectorAll('.route-point[data-route-sight]').forEach(el => {
                const sight = el.childElementCount ? null : sightsData.find(s => s.id === el.dataset.routeSight);
                if (sight && el.textContent !== sight.short[lang]) el.textContent = sight.short[lang];
            });

            // Сохраняем и переводим актуальную подсказку установки, а не возвращаем её к инструкции для iPhone.
            updatePwaHintLanguage();

            // Обновляем все placeholder-ы с атрибутом data-i18n-placeholder
            document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
                const k = el.getAttribute('data-i18n-placeholder');
                if (dict[k]) el.placeholder = dict[k];
            });

            // Локализуем aria-label/title статичных кнопок
            const setAria = (selector, ruText, enText) => document.querySelectorAll(selector).forEach(el => {
                el.setAttribute('aria-label', lang === 'en' ? enText : ruText);
                if (el.hasAttribute('title')) el.setAttribute('title', lang === 'en' ? enText : ruText);
            });
            setAria('#weather-pill', 'Открыть прогноз погоды в Красноуфимске на 7 дней', 'Open the 7-day weather forecast for Krasnoufimsk');
            setAria('#achieve-btn', 'Паспорт исследователя', 'Explorer Passport');
            // E2: добавляем видимый текст (температура, счётчик наград, RU/EN) в доступное имя
            if (typeof window.syncAccessibleNames === 'function') window.syncAccessibleNames();
            setAria('#timeline', 'Лента времени', 'Timeline');
            setAria('#mobile-menu-btn', 'Меню навигации', 'Navigation menu');
            setAria('.mobile-close-btn', 'Закрыть меню', 'Close menu');
            setAria('#timeline-prev-btn', 'Прокрутить ленту влево', 'Scroll timeline left');
            setAria('#timeline-next-btn', 'Прокрутить ленту вправо', 'Scroll timeline right');
            setAria('#sights-select-dropdown', 'Меню достопримечательностей', 'Attractions menu');
            setAria('#btn-close-weather', 'Закрыть окно погоды', 'Close weather dialog');
            setAria('.passport-close-btn', 'Закрыть', 'Close');
            // Done-кнопки получают accessible name из видимого текста («Готово»,
            // «Понятно», «Done»); dialog context задан через aria-labelledby.
            setAria('#passport-avatar-current', 'Сменить аватар', 'Change avatar');
            setAria('#sights-search-clear-btn', 'Очистить поиск', 'Clear search');
            setAria('#sights-custom-trigger', 'Открыть список достопримечательностей', 'Open the list of attractions');
            setAria('.sights-map-btn-reset', 'Сбросить масштаб и показать весь город', 'Reset zoom and show the whole town');
            setAria('.kuf-viewer-reset', 'Показать все объекты', 'Show all sites');
            setAria('#cert-zoom-reset', 'Сбросить масштаб', 'Reset zoom');
            setAria('.kuf-viewer-step[data-viewer-out]', 'Уменьшить', 'Zoom out');
            setAria('.kuf-viewer-step[data-viewer-in]', 'Увеличить', 'Zoom in');
            setAria('.kuf-viewer-close', 'Закрыть', 'Close');
            setAria('#theme-switch-btn', 'Сменить тему оформления', 'Toggle colour theme');
            setAria('#btn-back-to-top', 'Вернуться к началу страницы', 'Back to top');
            const setAttr = (selector, attr, ruText, enText) => document.querySelectorAll(selector).forEach(el => {
                el.setAttribute(attr, lang === 'en' ? enText : ruText);
            });
            setAttr('#passport-user-name', 'placeholder', 'Ваше имя', 'Your name');
            setAttr('#passport-user-name', 'title', 'Нажмите для смены имени', 'Click to change the name');
            setAttr('.pwa-app-logo', 'alt', 'Логотип Красноуфимск', 'Krasnoufimsk logo');
            setAttr('#cert-coat-of-arms', 'alt', 'Герб Красноуфимска', 'Krasnoufimsk coat of arms');
            setAttr('#cert-preview-img, #cert-zoom-img', 'alt', 'Именной диплом знатока Красноуфимска', 'Personal Krasnoufimsk expert diploma');
            const passportNameLabel = document.querySelector('label[for="passport-user-name"]');
            if (passportNameLabel) passportNameLabel.textContent = lang === 'en' ? 'Your name in the explorer passport' : 'Ваше имя в паспорте исследователя';
            setAria('.sights-map-reset-control-btn', 'Показать все объекты', 'Show all sites');
            if (typeof window.localizeSightsMapControls === 'function') window.localizeSightsMapControls();
            setAria('#sights-map-zoom-open', 'Увеличить — открыть карту на весь экран', 'Expand — open map in full screen');
            setAria('.sights-map-zoom-btn', 'Увеличить — открыть карту на весь экран', 'Expand — open map in full screen');
            setAria('#sights-leaflet-map', 'Интерактивная карта достопримечательностей Красноуфимска', 'Interactive map of Krasnoufimsk attractions');
            const sightNavBtns = document.querySelectorAll('.sights-nav-btn');
            if (sightNavBtns[0]) { sightNavBtns[0].setAttribute('aria-label', lang === 'en' ? 'Previous attraction' : 'Предыдущий объект'); sightNavBtns[0].setAttribute('title', lang === 'en' ? 'Previous attraction' : 'Предыдущий объект'); }
            if (sightNavBtns[1]) { sightNavBtns[1].setAttribute('aria-label', lang === 'en' ? 'Next attraction' : 'Следующий объект'); sightNavBtns[1].setAttribute('title', lang === 'en' ? 'Next attraction' : 'Следующий объект'); }
            const avatarNames = { '🧭': ['Аватар: Компас', 'Avatar: Compass'], '🏛️': ['Аватар: Музей', 'Avatar: Museum'], '🚂': ['Аватар: Паровоз', 'Avatar: Steam locomotive'], '🦈': ['Аватар: Акула Геликоприон', 'Avatar: Helicoprion shark'], '🦅': ['Аватар: Сокол', 'Avatar: Falcon'] };
            document.querySelectorAll('.avatar-opt').forEach(btn => { const pair = avatarNames[btn.textContent.trim()]; if (pair) { btn.setAttribute('aria-label', lang === 'en' ? pair[1] : pair[0]); btn.setAttribute('title', lang === 'en' ? pair[1].replace('Avatar: ', '') : pair[0].replace('Аватар: ', '')); } });

            const lastBadge = window.lastAchievementBadge;
            if (lastBadge) {
                const toastTitle = document.getElementById('achieve-toast-title');
                const toastDesc = document.getElementById('achieve-toast-desc');
                const toastIcon = document.getElementById('achieve-toast-icon');
                if (toastTitle) toastTitle.textContent = lastBadge.title[lang] || lastBadge.title.ru;
                if (toastDesc) toastDesc.textContent = lastBadge.desc[lang] || lastBadge.desc.ru;
                if (toastIcon) toastIcon.textContent = lastBadge.icon;
            }

            // Обновляем текст кнопки языка
            const langLabel = document.getElementById('lang-label');
            if (langLabel) langLabel.textContent = lang === 'ru' ? 'EN' : 'RU';

            // Обновляем текст кнопки раскрытия викторины
            const quizBody = document.getElementById('quiz-body');
            const toggleText = document.getElementById('quiz-toggle-text');
            if (toggleText && quizBody) {
                const isExpanded = quizBody.style.display !== 'none' && getComputedStyle(quizBody).display !== 'none';
                toggleText.textContent = isExpanded ? dict.btnCollapseQuiz : dict.btnStartQuiz;
            }

            // Динамический пересчет возраста Красноуфимска
            updateCityAge();

            // The initial DOMContentLoaded branch below owns catalog construction:
            // staged for an ordinary visit, synchronous for a deep link. Do not
            // build the same timeline/selectors/card in setLanguage and then again
            // in that branch. Explicit RU/EN switches keep the original full path.
            const shouldRenderCatalog = !(options && options.skipCatalogRender);
            // Обновляем теги в кнопках ленты времени
            if (shouldRenderCatalog) document.querySelectorAll('.time-btn').forEach((btn, idx) => {
                const tagSpan = btn.querySelector('.tag');
                if (tagSpan && eventsData[idx]) {
                    tagSpan.textContent = eventsData[idx].tag[lang];
                }
            });

            // Перерисовываем карточки и викторину
            renderCards();
            renderQuiz();

            // Обновляем заголовки сезонов
            let currentSeason = 'autumn';
            if (document.body.classList.contains('season-winter')) currentSeason = 'winter';
            if (document.body.classList.contains('season-spring')) currentSeason = 'spring';
            if (document.body.classList.contains('season-summer')) currentSeason = 'summer';
            updateSeasonText(currentSeason);
            // Обновление интерактивного каталога достопримечательностей
            if (shouldRenderCatalog && typeof renderSightsSelector === 'function') renderSightsSelector();
            if (shouldRenderCatalog && typeof selectSight === 'function') selectSight(currentSightId, false, { syncMap: false });
            if (shouldRenderCatalog && typeof buildTimelineNav === 'function') buildTimelineNav();
            if (shouldRenderCatalog) openEvent(typeof currentEventIndex !== 'undefined' ? currentEventIndex : 0, 'event' + ((typeof currentEventIndex !== 'undefined' ? currentEventIndex : 0) + 1));
            if (shouldRenderCatalog && typeof renderNavSightsDropdown === 'function') renderNavSightsDropdown();
            if (shouldRenderCatalog && typeof updateSightsDropdownMenu === 'function') updateSightsDropdownMenu();
            if (typeof refreshSightsBaseLayer === 'function') refreshSightsBaseLayer();
            if (typeof renderSightsMapMarkers === 'function' && typeof sightsMap !== 'undefined' && sightsMap) {
                const openSightId = Object.keys(sightsMarkersMap).find(id => sightsMarkersMap[id].isPopupOpen());
                renderSightsMapMarkers(typeof currentMapFilter !== 'undefined' ? currentMapFilter : 'all');
                const reopened = openSightId && sightsMarkersMap[openSightId];
                if (reopened) reopened.openPopup();
            }
            if (typeof renderPassportBadges === 'function') renderPassportBadges();
            const mapNotice = document.querySelector('.map-load-notice');
            if (mapNotice && typeof setSightsMapLoadState === 'function') setSightsMapLoadState(mapNotice.dataset.state);
            if (typeof updateWeatherDisplay === 'function') updateWeatherDisplay(lang);

        }

        // Обработчик кнопки смены языка
        document.getElementById('lang-switch-btn').addEventListener('click', function () {
            setLanguage(currentLang === 'ru' ? 'en' : 'ru', { updateUrl: true });
        });

        /* ==========================================================================
           ФУНКЦИЯ [2]: ОТРИСОВКА КАРТОЧЕК ЭПОХ (RENDER CARDS)
           Динамически строит 11 карточек с учетом выбранного языка.
           ========================================================================== */
        let currentEventIndex = 0;
        const totalEvents = eventsData.length;

        /* Подпись снимка: автор и лицензия обязательны по условиям CC BY-SA. */
        const PHOTO_LICENSES = {
            'CC BY-SA 4.0': { ru: 'https://creativecommons.org/licenses/by-sa/4.0/deed.ru', en: 'https://creativecommons.org/licenses/by-sa/4.0/deed.en' },
            'CC0': { ru: 'https://creativecommons.org/publicdomain/zero/1.0/deed.ru', en: 'https://creativecommons.org/publicdomain/zero/1.0/deed.en' }
        };

        function renderPhotoCredit(photo) {
            const ru = currentLang === 'ru';
            if (photo.own) {
                const year = photo.year ? `, ${photo.year}` : '';
                const retouched = photo.retouched ? (ru ? ', ретушь' : ', retouched') : '';
                return `${ru ? 'Фото автора проекта' : 'Photo by the project author'}${year}${retouched}`;
            }
            const external = 'target="_blank" rel="noopener noreferrer"';
            const parts = [];
            if (photo.author) parts.push(`${ru ? 'Фото' : 'Photo'}: ${photo.author[currentLang] || photo.author}, ${photo.year[currentLang] || photo.year}`);
            parts.push(`<a href="${photo.page}" ${external}>${photo.site || 'Wikimedia Commons'}</a>`);
            const licenseUrl = PHOTO_LICENSES[photo.license];
            parts.push(licenseUrl
                ? `<a href="${licenseUrl[currentLang]}" ${external}>${photo.license}</a>`
                : (ru ? 'общественное достояние' : 'public domain'));
            return parts.join(' • ');
        }

        function renderSightPhoto(sight) {
            const photo = sight.photo;
            if (!photo) return '';
            return `
                            <figure class="sight-photo">
                                <img src="images/sights/${sight.id}.webp" width="${photo.w}" height="${photo.h}" alt="${photo.alt[currentLang]}" loading="lazy" decoding="async">
                                <figcaption>${photo.caption ? `<strong>${photo.caption[currentLang]}</strong>` : ''}${renderPhotoCredit(photo)}</figcaption>
                            </figure>`;
        }

        /* Снимок эпохи: либо фото объекта из каталога (photo.sight), либо отдельный файл. */
        function renderEpochPhoto(ev) {
            if (!ev.photo) return '';
            const sight = ev.photo.sight ? sightsData.find(s => s.id === ev.photo.sight) : null;
            const photo = sight ? sight.photo : ev.photo;
            const src = sight ? `images/sights/${sight.id}.webp` : photo.src;
            return `
                    <figure class="epoch-photo${ev.photo.plate ? ' epoch-photo--plate' : photo.h > photo.w * .9 ? ' epoch-photo--tall' : ''}">
                        <img src="${src}" width="${photo.w}" height="${photo.h}" alt="${photo.alt[currentLang]}" loading="lazy" decoding="async">
                        <figcaption><strong>${ev.photo.caption[currentLang]}</strong>${renderPhotoCredit(photo)}</figcaption>
                    </figure>`;
        }

        function renderCards() {
            const container = document.getElementById('events-container');
            if (!container) return;

            const dict = i18n[currentLang];
            let html = '';

            eventsData.forEach((ev, idx) => {
                const isFirst = idx === 0;
                const isLast = idx === totalEvents - 1;
                const activeClass = idx === currentEventIndex ? 'active' : '';

                const cleanYear = localizeSightYear(ev.year);

                html += `
                <article class="event-card ${activeClass}" id="event${idx + 1}" data-index="${idx}">
                    <div class="event-card-watermark" aria-hidden="true">${cleanYear}</div>
                    <div class="card-header-bar">
                        <span class="epoch-badge">${ev.badge[currentLang]}</span>
                    </div>
                    <h3>${ev.title[currentLang]}</h3>${renderEpochPhoto(ev)}
                    <p class="event-desc">${ev.desc[currentLang]}</p>
                    
                    <div class="historical-fact-box">
                        <strong>${dict.factTitle}</strong>
                        ${ev.fact[currentLang]}
                    </div>
                    
                    <div class="map-container">
                        
                        <strong class="map-title">${ev.mapTitle[currentLang]}</strong>

                        <div class="landmark-address-card">
                            <div class="address-header">
                                <span class="address-badge">📍 ${dict.addressLabel}</span>
                            </div>
                            <p class="address-details">${ev.address[currentLang]}</p>
                            <div class="address-map-btn-wrap">
                                <button type="button" class="btn-open-map" data-open-timeline-map="${idx}">
                                    🗺️ ${dict.btnMap}
                                </button>
                            </div>
                        </div>
                    </div>

                    <div class="card-nav-footer">
                        <button type="button" class="btn-step-nav" data-step-event="-1" ${isFirst ? 'disabled' : ''}>${isFirst ? dict.btnStart : dict.btnPrev}</button>
                        <button type="button" class="btn-step-nav" data-step-event="1" ${isLast ? 'disabled' : ''}>${isLast ? dict.btnFinal : dict.btnNext}</button>
                    </div>
                </article>
                `;
            });

            container.innerHTML = html;
            // Файл не загрузился: карточка остаётся целой, просто без снимка.
            container.querySelectorAll('.epoch-photo img').forEach(img => {
                img.addEventListener('error', () => img.closest('.epoch-photo').remove(), { once: true });
            });
            // После перерисовки (в том числе при смене языка) регистрируем новые
            // карточки в том же наблюдателе, не создавая параллельные observer'ы.
            initScrollReveal();
        }

        function updateTimelineArrows() {
            const container = document.getElementById('timeline-scroll-container');
            const prevBtn = document.getElementById('timeline-prev-btn');
            const nextBtn = document.getElementById('timeline-next-btn');
            if (!container) return;
            const nothingToScroll = container.scrollWidth <= container.clientWidth + 2;
            const atStart = container.scrollLeft <= 4;
            const atEnd = (container.scrollLeft + container.clientWidth) >= (container.scrollWidth - 4);
            if (prevBtn) prevBtn.disabled = nothingToScroll || atStart;
            if (nextBtn) nextBtn.disabled = nothingToScroll || atEnd;
        }

        // Плавная свободная прокрутка ленты времени стрелками
        function scrollTimelineTrack(direction) {
            const container = document.getElementById('timeline-scroll-container');
            if (!container) return;
            const scrollAmount = Math.max(300, Math.floor(container.clientWidth * 0.65));
            container.scrollBy({ left: direction * scrollAmount, behavior: getScrollBehavior() });
            setTimeout(updateTimelineArrows, 260);
        }

        // Поддержка свободного перетаскивания ленты мышью (Drag-to-Scroll)
        function enableDragToScroll(el) {
            if (!el || el.dataset.dragEnabled) return;
            el.dataset.dragEnabled = 'true';
            let isDown = false;
            let startX = 0;
            let scrollStart = 0;
            let maxDrag = 0;
            let suppressClickUntil = 0;

            el.addEventListener('mousedown', (e) => {
                if (e.button !== 0) return;
                isDown = true;
                maxDrag = 0;
                startX = e.clientX;
                scrollStart = el.scrollLeft;
                el.classList.add('is-dragging');
                e.preventDefault();
            });

            window.addEventListener('mousemove', (e) => {
                if (!isDown) return;
                const walk = e.clientX - startX;
                maxDrag = Math.max(maxDrag, Math.abs(walk));
                el.scrollLeft = scrollStart - walk;
            });

            const finishDrag = () => {
                if (!isDown) return;
                isDown = false;
                el.classList.remove('is-dragging');
                if (maxDrag > 5) {
                    suppressClickUntil = Date.now() + 180;
                }
                maxDrag = 0;
                updateTimelineArrows();
            };

            window.addEventListener('mouseup', finishDrag);
            window.addEventListener('blur', finishDrag);

            el.addEventListener('click', (e) => {
                if (Date.now() < suppressClickUntil) {
                    e.preventDefault();
                    e.stopPropagation();
                }
            }, true);
        }

        let timelineRailTransitionRaf = null;
        function syncTimelineRail(instant = false, activeOverride = null) {
            const scrollEl = document.getElementById('timeline-scroll-container');
            const rail = document.getElementById('timeline-rail');
            const fill = document.getElementById('timeline-rail-fill');
            if (!scrollEl || !rail || !fill) return;
            const btns = scrollEl.querySelectorAll('.time-btn');
            if (!btns.length) return;
            const first = btns[0];
            const last = btns[btns.length - 1];
            const active = activeOverride || scrollEl.querySelector('.time-btn.active') || first;

            // Сначала одним блоком читаем всю геометрию, затем пишем стили.
            const startX = first.offsetLeft + (first.offsetWidth / 2);
            const endX = last.offsetLeft + (last.offsetWidth / 2);
            const activeX = active.offsetLeft + (active.offsetWidth / 2);
            const totalW = Math.max(0, endX - startX);
            const fillW = Math.max(0, Math.min(totalW, activeX - startX));

            // Отмена transition без void offsetWidth: повторное включение на
            // следующем кадре даёт тот же мгновенный сброс, не заставляя браузер
            // синхронно пересчитывать раскладку посреди функции.
            if (instant) fill.style.transition = 'none';
            rail.style.left = `${startX}px`;
            rail.style.width = `${totalW}px`;
            fill.style.width = `${fillW}px`;
            if (instant) {
                if (timelineRailTransitionRaf !== null) cancelAnimationFrame(timelineRailTransitionRaf);
                timelineRailTransitionRaf = requestAnimationFrame(() => {
                    timelineRailTransitionRaf = null;
                    fill.style.transition = '';
                });
            }
        }

        // Построение музейной ленты времени
        function buildTimelineNav() {
            const container = document.getElementById('timeline-scroll-container');
            if (!container) return;
            const itemsHtml = eventsData.map((ev, i) => {
                const cleanTag = (ev.tag[currentLang] || '').replace(/^[•\s-]+/, '').trim();
                const epochNum = String(i + 1).padStart(2, '0');
                const isActive = (i === currentEventIndex);
                const stateClass = isActive ? 'active' : (i < currentEventIndex ? 'is-passed' : '');
                return `
                    <button class="time-btn ${stateClass}"
                            data-index="${i}"
                            type="button"
                            aria-pressed="${isActive}"
                            title="${localizeSightYear(ev.year)} — ${cleanTag}"
                            aria-label="#${epochNum} · ${localizeSightYear(ev.year)} — ${cleanTag}">
                        <div class="time-btn-pill">
                            <div class="time-year-row">
                                <span class="time-epoch-icon" aria-hidden="true">${ev.icon || '🏛️'}</span>
                                <span class="time-epoch-index">#${epochNum}</span>
                                <span class="time-year-text">${localizeSightYear(ev.year)}</span>
                            </div>
                            <div class="time-topic-row">
                                <span class="time-topic-text tag">${cleanTag}</span>
                            </div>
                        </div>
                        <div class="time-node-anchor" aria-hidden="true">
                            <span class="time-node-dot"></span>
                        </div>
                    </button>
                `;
            }).join('');
            container.innerHTML = `<div class="timeline-rail" id="timeline-rail" aria-hidden="true"><div class="timeline-rail-fill" id="timeline-rail-fill"></div></div>${itemsHtml}`;

            // Колесо мыши над лентой времени плавно прокручивает эпохи по горизонтали.
            if (!container.dataset.wheelBound) {
                container.dataset.wheelBound = 'true';
                container.addEventListener('wheel', (e) => {
                    if (container.scrollWidth <= container.clientWidth) return;
                    const unit = e.deltaMode === 1 ? 32 : (e.deltaMode === 2 ? container.clientWidth : 1);
                    const delta = (Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX) * unit;
                    if (!delta) return;
                    const maxScroll = container.scrollWidth - container.clientWidth;
                    const canScrollLeft = container.scrollLeft > 1;
                    const canScrollRight = container.scrollLeft < maxScroll - 1;
                    if ((delta < 0 && canScrollLeft) || (delta > 0 && canScrollRight) || e.shiftKey) {
                        e.preventDefault();
                        container.scrollBy({ left: delta, behavior: 'instant' });
                        updateTimelineArrows();
                    }
                }, { passive: false });
                // v218: updateTimelineArrows читает scrollWidth/clientWidth,
                // поэтому на каждый scroll-тик без троттлинга — принудительный
                // пересчёт раскладки во время прокрутки. Ограничиваемся одним
                // вызовом за кадр через requestAnimationFrame.
                let arrowsRafId = null;
                container.addEventListener('scroll', () => {
                    if (arrowsRafId) return;
                    arrowsRafId = requestAnimationFrame(() => {
                        arrowsRafId = null;
                        updateTimelineArrows();
                    });
                }, { passive: true });
                window.addEventListener('resize', () => syncTimelineRail(true), { passive: true });
                if (document.fonts && document.fonts.ready) {
                    document.fonts.ready.then(() => syncTimelineRail(true));
                }
            }

            // Включаем свободное перетаскивание ленты мышью
            enableDragToScroll(container);

            requestAnimationFrame(() => syncTimelineRail(true));
            // Первый расчёт стрелок ниже идёт через requestAnimationFrame: синхронный
            // вызов сразу после вставки карточек пересчитывал раскладку повторно.

            // Стрелки пересчитываем не только при прокрутке. Если первый расчёт
            // прошёл до раскладки (ширина контейнера = 0) или страница была
            // открыта в фоновой вкладке, обе стрелки оставались в состоянии
            // «листать нечего» и выглядели пропавшими, пока ленту не тронешь.
            if (typeof ResizeObserver !== 'undefined') {
                const arrowsObserver = new ResizeObserver(() => updateTimelineArrows());
                arrowsObserver.observe(container);
            }
            // Лента появляется на экране позже загрузки — пересчитываем стрелки,
            // как только полоса реально попала во вьюпорт.
            if (typeof IntersectionObserver !== 'undefined') {
                const timelineSectionEl = document.getElementById('timeline');
                if (timelineSectionEl) {
                    const arrowsVisibilityObserver = new IntersectionObserver(
                        () => updateTimelineArrows(),
                        { threshold: [0, 0.05, 0.5, 1] }
                    );
                    arrowsVisibilityObserver.observe(timelineSectionEl);
                }
            }
            // Тап/клик по полосе тоже освежает состояние стрелок: неактивная
            // стрелка пропускает событие сквозь себя, и раньше кнопки
            // «появлялись» только после случайного попадания в карточку эпохи.
            const timelineWrapperEl = document.querySelector('.timeline-wrapper');
            if (timelineWrapperEl) {
                timelineWrapperEl.addEventListener('pointerdown', updateTimelineArrows, { passive: true });
            }
            window.addEventListener('orientationchange', () => setTimeout(updateTimelineArrows, 250));
            document.addEventListener('visibilitychange', () => {
                if (!document.hidden) requestAnimationFrame(updateTimelineArrows);
            });
            window.addEventListener('pageshow', () => requestAnimationFrame(updateTimelineArrows));
            if (document.fonts && document.fonts.ready) {
                document.fonts.ready.then(() => updateTimelineArrows());
            }
            requestAnimationFrame(updateTimelineArrows);
            setTimeout(updateTimelineArrows, 400);
        }

        function openEvent(index, eventId, autoScroll = false) {
            currentEventIndex = index;

            // Снимаем размеры до любых DOM-записей этой функции. Активный класс
            // меняет только transform/цвета, поэтому замер сохраняет нужный центр.
            const timeBtns = document.querySelectorAll('.time-btn');
            const activeBtn = timeBtns[index] || null;
            const scrollContainer = document.querySelector('.timeline-scroll-container');
            let targetLeft = null;
            if (activeBtn && scrollContainer) {
                targetLeft = activeBtn.offsetLeft - (scrollContainer.clientWidth / 2) + (activeBtn.clientWidth / 2);
            }
            // Передаём целевую кнопку явно: rail измеряется до смены классов,
            // после чего все остальные операции этой функции — только записи.
            syncTimelineRail(false, activeBtn);

            const progress = document.getElementById('timeline-progress');
            if (progress) progress.textContent = currentLang === 'en'
                ? `Epoch ${index + 1} of ${eventsData.length}`
                : `Эпоха ${index + 1} из ${eventsData.length}`;

            timeBtns.forEach((btn, i) => {
                btn.setAttribute('aria-pressed', i === index ? 'true' : 'false');
                btn.classList.toggle('is-passed', i < index);
                btn.classList.toggle('active', i === index);
            });
            if (targetLeft !== null && scrollContainer) {
                scrollContainer.scrollTo({ left: targetLeft, behavior: getScrollBehavior() });
            }

            const cards = document.querySelectorAll('.event-card');
            cards.forEach(card => card.classList.remove('active'));

            const target = document.getElementById(eventId);
            if (target) target.classList.add('active');

            // Мягко поднимаем к началу текста карточки эпохи после того,
            // как браузер применит классы и обновит геометрию.
            if (autoScroll) {
                setTimeout(scrollToActiveCard, 40);
            }

            // Достижение «Хранитель эпох» (исследование эпох ленты времени)
            if (typeof trackTimelineEpoch === 'function') {
                trackTimelineEpoch(eventId);
            }
        }

        // Пошаговая навигация (+1 вперед / -1 назад)

        // Плавный скролл к началу ленты и карточки эпохи без перекрытия шапкой
        function scrollToActiveCard() {
            const tl = document.getElementById('timeline');
            const cardContainer = document.getElementById('events-container');
            const isMobile = window.innerWidth <= 768;
            const minTopGap = isMobile ? 78 : 94;
            if (tl) {
                const tlRect = tl.getBoundingClientRect();
                const cardRect = cardContainer ? cardContainer.getBoundingClientRect() : tlRect;
                // Если сама лента и карточка уже удобно видны под шапкой, страницу не дёргаем
                if (tlRect.top >= minTopGap - 4 && tlRect.top <= window.innerHeight * 0.45 && cardRect.top < window.innerHeight * 0.72) {
                    return;
                }
                const targetY = Math.max(0, tlRect.top + (window.scrollY || window.pageYOffset || 0) - minTopGap);
                window.scrollTo({
                    top: targetY,
                    behavior: getScrollBehavior()
                });
                return;
            }
            if (cardContainer) {
                const elementPosition = cardContainer.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - minTopGap;
                window.scrollTo({
                    top: Math.max(0, offsetPosition),
                    behavior: getScrollBehavior()
                });
            }
        }

        function stepEvent(delta) {
            const nextIndex = currentEventIndex + delta;
            if (nextIndex >= 0 && nextIndex < totalEvents) {
                openEvent(nextIndex, 'event' + (nextIndex + 1));
                // Поднимаем вверх к началу текста карточки эпохи
                setTimeout(() => {
                    scrollToActiveCard();
                }, 50);
            }
        }

        // Поддержка клавиш клавиатуры (Стрелки влево / вправо, Escape)
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') {
                closeMobileMenu();
                if (typeof closeWeatherModal === 'function') closeWeatherModal();
                if (typeof closePassportModal === 'function') closePassportModal();
                return;
            }
            if (e.target.isContentEditable || e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;
            if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                if (e.ctrlKey || e.altKey || e.metaKey) return;
                const isModalOpen = document.querySelector('.passport-modal-backdrop.active, .weather-modal-backdrop.active, body.modal-open, #sights-custom-wrap.open');
                if (isModalOpen) return;

                const dir = e.key === 'ArrowRight' ? 1 : -1;
                const activeEl = document.activeElement;
                const tlSec = document.getElementById('timeline');
                const evSec = document.getElementById('events-container');
                const sightsCard = document.getElementById('sight-showcase') || document.getElementById('sights');
                const sightsWrap = document.getElementById('sights');
                const quizBody = document.getElementById('quiz-body');
                const quizReady = typeof isQuizKeyboardReady === 'function' && isQuizKeyboardReady();

                const visibleOverlap = (el) => {
                    if (!el) return 0;
                    const r = el.getBoundingClientRect();
                    if (r.height <= 0 || r.width <= 0) return 0;
                    return Math.max(0, Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0));
                };

                if (quizReady && quizBody && quizBody.contains(activeEl)) {
                    e.preventDefault();
                    quizStep(dir);
                    return;
                }
                if (sightsWrap && sightsWrap.contains(activeEl) && !(document.getElementById('sights-leaflet-map')?.contains(activeEl))) {
                    e.preventDefault();
                    stepSight(dir);
                    return;
                }
                if ((tlSec && tlSec.contains(activeEl)) || (evSec && evSec.contains(activeEl))) {
                    e.preventDefault();
                    stepEvent(dir);
                    return;
                }

                const tlVis = Math.max(visibleOverlap(tlSec), visibleOverlap(evSec));
                const sightsVis = visibleOverlap(sightsCard);
                const quizVis = quizReady ? visibleOverlap(quizBody) : 0;
                const best = Math.max(tlVis, sightsVis, quizVis);
                if (best <= 0) return;

                if (best === quizVis) {
                    e.preventDefault();
                    quizStep(dir);
                } else if (best === sightsVis) {
                    e.preventDefault();
                    stepSight(dir);
                } else {
                    e.preventDefault();
                    stepEvent(dir);
                }
            }
        });

        /* ==========================================================================
           ФУНКЦИИ НАВИГАЦИИ И СКРОЛЛА ПО СЕКЦИЯМ
           ========================================================================== */
        /* ----------------------------------------------------------------------
           v217: «ЧИСТЫЙ АДРЕС» ПОСЛЕ ПЕРЕХОДА
           Раньше после плавной прокрутки к разделу («30 объектов», «Пешие гиды»,
           «Викторина») или после открытия объекта на карте из планировщика
           в адресной строке оставался #hash / ?sight=..., и обновление страницы
           (F5) снова кидало вниз — к карте или к тому же разделу.
           Теперь адрес чистится через history.replaceState, а автовосстановление
           прокрутки браузером выключено (history.scrollRestoration = 'manual'),
           поэтому обычная перезагрузка всегда открывает страницу сверху.
           Якоря модальных окон (#privacy-modal, #sources-modal) не трогаем:
           у них своя логика закрытия.
           ---------------------------------------------------------------------- */
        const SECTION_HASH_IDS = ['hero', 'intro', 'timeline', 'sights', 'sight-showcase', 'sights-map-card', 'map', 'routes', 'guide', 'quiz'];

        function kufClearAddressAnchor() {
            try {
                if (!window.history || typeof history.replaceState !== 'function') return;
                const url = new URL(window.location.href);
                const hash = (url.hash || '').replace(/^#/, '');
                const hadSight = url.searchParams.has('sight');
                const hashIsSection = !!hash && SECTION_HASH_IDS.indexOf(hash) !== -1;
                if (!hadSight && !hashIsSection) return;   // модалки и чужие якоря не трогаем
                if (hadSight) url.searchParams.delete('sight');
                if (hashIsSection) url.hash = '';          // #privacy-modal / #sources-modal сохраняем
                const clean = url.pathname + (url.searchParams.toString() ? '?' + url.searchParams.toString() : '') + url.hash;
                history.replaceState(null, '', clean);
            } catch (e) { /* старые браузеры — просто оставляем адрес как есть */ }
        }

        function scrollToSection(sectionId, headerOffset = 85) {
            let el = document.getElementById(sectionId);
            if (sectionId === 'timeline') {
                el = document.getElementById('timeline-top-marker') || el;
                if (headerOffset === 85) {
                    headerOffset = window.innerWidth <= 768 ? 78 : 94;
                }
            }
            if (!el) return;
            const rect = el.getBoundingClientRect();
            const currentScrollY = window.scrollY || window.pageYOffset || document.documentElement.scrollTop;
            const targetY = Math.max(0, rect.top + currentScrollY - headerOffset);
            window.scrollTo({
                top: targetY,
                behavior: getScrollBehavior()
            });
            // v217: якорь в адресе больше не нужен — прокрутка уже запущена
            kufClearAddressAnchor();
        }

        /* ==========================================================================
           ФУНКЦИЯ [2.1]: ПЕРЕХОД К ОБЪЕКТАМ В ЛЕНТЕ ВРЕМЕНИ ИЗ МАРШРУТОВ И ПАМЯТКИ
           Открывает нужную эпоху и гарантированно плавно поднимает страницу ровно к ленте времени.
           ========================================================================== */
        function jumpToTimelineEvent(index, eventId) {
            openEvent(index, eventId);
            setTimeout(() => {
                scrollToSection('timeline');
            }, 40);
        }

        let lastDialogTrigger = null;
        function focusDialog(backdrop) {
            if (!backdrop) return;
            lastDialogTrigger = document.activeElement;
            const dialog = backdrop.querySelector('[role="dialog"]') || backdrop;
            if (!dialog.hasAttribute('tabindex')) dialog.setAttribute('tabindex', '-1');
            const focusable = dialog.querySelector('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])');
            const target = focusable || dialog;
            if (typeof window.kufFocusWhenVisible === 'function') {
                window.kufFocusWhenVisible(backdrop, target);
            } else {
                // Совместимость со старым shared bundle во время обновления версии.
                setTimeout(() => { target.focus(); }, 50);
            }
        }
        function restoreDialogFocus() {
            if (lastDialogTrigger && document.contains(lastDialogTrigger)) lastDialogTrigger.focus();
            lastDialogTrigger = null;
        }
        document.addEventListener('keydown', function(e) {
            if (e.key !== 'Tab') return;
            const backdrop = document.querySelector('.passport-modal-backdrop.active');
            if (!backdrop || backdrop.id === 'privacy-modal' || backdrop.id === 'sources-modal') return;
            const items = Array.from(backdrop.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')).filter(el => el.offsetParent !== null || el === document.activeElement);
            if (!items.length) return;
            const first = items[0], last = items[items.length - 1];
            if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
            else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        });


        const seasonInfo = {
            winter: {
                ru: { title: 'СКВОЗЬ ЭПОХИ', heading: 'Заснеженный город на берегу реки Уфы' },
                en: { title: 'THROUGH THE AGES', heading: 'Snowy city on the banks of the Ufa River' },
                metaColor: '#0ea5e9'
            },
            spring: {
                ru: { title: 'СКВОЗЬ ЭПОХИ', heading: 'Цветущий город на берегу реки Уфы' },
                en: { title: 'THROUGH THE AGES', heading: 'Blooming city on the banks of the Ufa River' },
                metaColor: '#10b981'
            },
            summer: {
                ru: { title: 'СКВОЗЬ ЭПОХИ', heading: 'Солнечный город на берегу реки Уфы' },
                en: { title: 'THROUGH THE AGES', heading: 'Sunny city on the banks of the Ufa River' },
                metaColor: '#eab308'
            },
            autumn: {
                ru: { title: 'СКВОЗЬ ЭПОХИ', heading: 'Город на живописном берегу реки Уфы' },
                en: { title: 'THROUGH THE AGES', heading: 'City on the scenic banks of the Ufa River' },
                metaColor: '#d9651a'
            }
        };

        function updateSeasonText(season) {
            const info = seasonInfo[season] || seasonInfo.autumn;
            const heroSeason = document.getElementById('hero-season-title');
            const introHead = document.getElementById('intro-heading');
            const metaTheme = document.getElementById('theme-color-meta');

            if (heroSeason) heroSeason.textContent = info[currentLang].title;
            if (introHead) introHead.textContent = info[currentLang].heading;
            if (metaTheme) metaTheme.setAttribute('content', info.metaColor);
        }

        // Печатная памятка (#guide-print-sheet) на экране не видна — она нужна только
        // при печати. От сезона в ней зависят лишь класс с палитрой и блок подсказки,
        // поэтому при смене сезона НЕ пересобираем лист целиком (полная пересборка —
        // это ~250 мс работы и заметное «подвисание» интерфейса), а правим два узла.
        // Полная пересборка гарантированно выполняется перед печатью.
        function refreshPrintMemoSeason(season) {
            const container = document.getElementById('guide-print-sheet');
            if (!container || !container.firstElementChild) return;
            container.className = `guide-print-sheet print-only memo-season-${season}`;
            if (typeof getGuideSeasonMeta !== 'function') return;
            const isRu = typeof currentLang !== 'undefined' ? currentLang !== 'en' : true;
            const meta = getGuideSeasonMeta(isRu);
            const tip = container.querySelector('.memo-season-tip');
            if (!tip || !meta) return;
            tip.textContent = '';
            const strong = document.createElement('strong');
            strong.textContent = meta.seasonTipTitle + ' ';
            tip.appendChild(strong);
            tip.appendChild(document.createTextNode(meta.seasonTip));
        }

        function rebuildPrintMemo() {
            if (typeof renderPrintMemo === 'function') {
                renderPrintMemo(typeof currentLang !== 'undefined' ? currentLang : 'ru');
            }
        }
        window.addEventListener('beforeprint', rebuildPrintMemo);
        if (window.matchMedia) {
            const printMediaQuery = window.matchMedia('print');
            const onPrintMediaChange = (e) => { if (e.matches) rebuildPrintMemo(); };
            if (printMediaQuery.addEventListener) printMediaQuery.addEventListener('change', onPrintMediaChange);
            else if (printMediaQuery.addListener) printMediaQuery.addListener(onPrintMediaChange);
        }

        function setSeasonTheme(season, isAuto = false) {
            // Встроенный bootstrap в <head> выбирает палитру до первого кадра; второй
            // проход ничего не меняет. При ручном выборе переключаем сезон одним кадром.
            const seasonAlreadyApplied = document.body.classList.contains('season-' + season);

            if (!seasonAlreadyApplied && typeof window.kufBeginInstantVisualSwitch === 'function') {
                window.kufBeginInstantVisualSwitch('season-switching');
            }

            if (!seasonAlreadyApplied) {
                document.body.classList.remove('season-winter', 'season-spring', 'season-summer', 'season-autumn');
                document.body.classList.add('season-' + season);
            }

            updateSeasonText(season);
            refreshPrintMemoSeason(season);

            document.querySelectorAll('.season-btn').forEach(btn => {
                if (isAuto && btn.dataset.season === 'auto') {
                    btn.classList.add('active');
                } else if (!isAuto && btn.dataset.season === season) {
                    btn.classList.add('active');
                } else {
                    btn.classList.remove('active');
                }
            });

            requestAnimationFrame(() => initParticleCanvas(season));
            if (typeof trackSeasonExplored === 'function') {
                trackSeasonExplored(season);
            }
        }

        document.querySelectorAll('.season-btn').forEach(btn => {
            btn.addEventListener('click', function () {
                const s = this.dataset.season;
                safeStorageSet('krasnoufimsk_season', s);
                safeStorageSet('kuf_season_theme', s);
                if (s === 'auto') {
                    setSeasonTheme(getNaturalSeason(), true);
                } else {
                    setSeasonTheme(s, false);
                }
            });
        });

        // Модуль викторины вынесен в assets/index-quiz.js

        /* ==========================================================================
           ФУНКЦИЯ [7]: АНИМИРОВАННЫЕ СЕЗОННЫЕ ЧАСТИЦЫ НА ХОЛСТЕ (CANVAS)
           ========================================================================== */
        let particleAnimId = null;
        let particleTimerId = 0;
        let particleHeroVisible = true;
        const particleMotionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');

        function initParticleCanvas(season) {
            const canvas = document.getElementById('particle-canvas');
            if (!canvas) return;
            if (particleAnimId) cancelAnimationFrame(particleAnimId);
            clearTimeout(particleTimerId);
            particleAnimId = null;
            if (particleMotionPreference.matches) {
                canvas.style.display = 'none';
                return;
            }
            canvas.style.display = '';
            if (document.hidden || !particleHeroVisible) return;
            const ctx = canvas.getContext('2d');
            if (!ctx) return;

            // Частицы создаём только после того, как холст получил настоящий размер.
            // Раньше массив собирался до первого замера, т.е. в координатах 300×150
            // (размер canvas по умолчанию) — и весь «снег» сбивался в левый верхний
            // угол, пока следующий кадр не выставлял clientWidth/clientHeight.
            let particles = [];

            function makeParticles(width, height) {
                const count = window.innerWidth < 768 ? 17 : 38;
                return Array.from({ length: count }, (_, i) => ({
                    x: Math.random() * width,
                    y: Math.random() * height,
                    radius: 1.5 + Math.random() * 2.4,
                    speedY: 0.25 + Math.random() * 0.45,
                    speedX: (Math.random() - 0.5) * 0.34,
                    opacity: 0.3 + Math.random() * 0.4,
                    rotation: Math.random() * Math.PI * 2,
                    rotSpeed: (Math.random() - 0.5) * 0.012,
                    phase: Math.random() * Math.PI * 2,
                    detail: i % 4 === 0
                }));
            }

            function resize() {
                const hero = document.getElementById('hero');
                const width = Math.max(1, hero ? hero.clientWidth : window.innerWidth);
                const height = Math.max(1, hero ? hero.clientHeight : window.innerHeight);
                const prevWidth = canvas.width;
                const prevHeight = canvas.height;
                canvas.width = width;
                canvas.height = height;
                if (!particles.length || prevWidth <= 1 || prevHeight <= 1) {
                    // Первый замер (или холст был «нулевым») — раскладываем заново.
                    particles = makeParticles(width, height);
                } else if (prevWidth !== width || prevHeight !== height) {
                    // Обычное изменение размера окна: переносим частицы пропорционально,
                    // чтобы они не выпрыгивали за границы и не собирались в углу.
                    particles.forEach(p => {
                        p.x = (p.x / prevWidth) * width;
                        p.y = (p.y / prevHeight) * height;
                    });
                }
            }
            // Замер холста — после отрисовки первого кадра (без принудительной
            // компоновки в момент загрузки), а частицы рождаются уже внутри resize().
            if (window.requestAnimationFrame) requestAnimationFrame(resize); else resize();
            if (window.__particleResizeHandler) window.removeEventListener('resize', window.__particleResizeHandler);
            window.__particleResizeHandler = resize;
            window.addEventListener('resize', resize);

            let particlePausedUntil = 0;
            window.kufPauseHeroParticles = function (ms) {
                particlePausedUntil = performance.now() + (typeof ms === 'number' ? ms : 400);
            };
            let lastTime = null;
            // На телефоне рисуем 30 кадров в секунду: частицы движутся медленно, разницы
            // не видно, а процессор и батарея нагружаются вдвое меньше. Именно пауза
            // между запросами кадра не даёт браузеру пересчитывать страницу 60 раз в секунду.
            const particleFrameGap = window.innerWidth < 768 ? 24 : 0;
            function nextFrame() {
                if (!particleFrameGap) { particleAnimId = requestAnimationFrame(draw); return; }
                clearTimeout(particleTimerId);
                particleTimerId = setTimeout(function () { particleAnimId = requestAnimationFrame(draw); }, particleFrameGap);
            }

            function draw(time) {
                // Пауза на время переключения темы: перерисовка холста в новых цветах
                // складывалась с перекраской страницы в одну длинную задачу и давала
                // лишнее «залипание». Цикл остаётся живым, кадры просто пропускаются.
                if (typeof time === 'number' && time < particlePausedUntil) {
                    lastTime = null;
                    nextFrame();
                    return;
                }
                const step = lastTime === null ? 1 : Math.min((time - lastTime) / 16.67, 3);
                lastTime = time;
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                if (!particles.length) { nextFrame(); return; }
                particles.forEach(p => {
                    ctx.save();
                    ctx.translate(p.x, p.y);
                    ctx.rotate(p.rotation);
                    if (season === 'winter') {
                        if (p.detail) {
                            // Несколько узорных снежинок среди маленьких снежных точек.
                            const r = p.radius * 2.2 + 2;
                            ctx.strokeStyle = `rgba(230, 247, 255, ${p.opacity})`;
                            ctx.lineWidth = 1.1;
                            ctx.lineCap = 'round';
                            ctx.beginPath();
                            for (let arm = 0; arm < 6; arm++) {
                                const angle = arm * Math.PI / 3;
                                const x = Math.cos(angle), y = Math.sin(angle);
                                ctx.moveTo(0, 0); ctx.lineTo(x * r, y * r);
                                const branch = angle + Math.PI;
                                ctx.moveTo(x * r * .65, y * r * .65);
                                ctx.lineTo(x * r + Math.cos(branch + .6) * r * .32, y * r + Math.sin(branch + .6) * r * .32);
                                ctx.moveTo(x * r * .65, y * r * .65);
                                ctx.lineTo(x * r + Math.cos(branch - .6) * r * .32, y * r + Math.sin(branch - .6) * r * .32);
                            }
                            ctx.stroke();
                        } else {
                            ctx.fillStyle = `rgba(230, 247, 255, ${p.opacity})`;
                            ctx.beginPath(); ctx.arc(0, 0, p.radius * .75, 0, Math.PI * 2); ctx.fill();
                        }
                    } else if (season === 'autumn') {
                        const r = p.radius;
                        ctx.fillStyle = `rgba(251, 154, 77, ${p.opacity})`;
                        ctx.beginPath(); ctx.moveTo(-r * 2, 0);
                        ctx.bezierCurveTo(-r, -r * 1.8, r, -r * 1.8, r * 2, 0);
                        ctx.bezierCurveTo(r, r * 1.8, -r, r * 1.8, -r * 2, 0); ctx.fill();
                        ctx.strokeStyle = `rgba(255, 221, 178, ${p.opacity * .7})`;
                        ctx.lineWidth = .6; ctx.beginPath(); ctx.moveTo(-r * 1.8, 0); ctx.lineTo(r * 1.8, 0); ctx.stroke();
                    } else if (season === 'spring') {
                        const r = p.radius;
                        ctx.fillStyle = `rgba(255, 221, 231, ${p.opacity})`;
                        ctx.beginPath(); ctx.moveTo(0, -r * 1.8);
                        ctx.bezierCurveTo(r * 2, -r, r * 1.5, r * 1.5, 0, r * 2);
                        ctx.bezierCurveTo(-r * 1.5, r * 1.5, -r * 2, -r, 0, -r * 1.8); ctx.fill();
                    } else {
                        const r = p.radius * 1.5;
                        ctx.fillStyle = `rgba(255, 220, 142, ${p.opacity * .18})`;
                        ctx.beginPath(); ctx.arc(0, 0, r * 2.2, 0, Math.PI * 2); ctx.fill();
                        ctx.fillStyle = `rgba(255, 235, 177, ${p.opacity * .75})`;
                        ctx.beginPath(); ctx.arc(0, 0, r * .55, 0, Math.PI * 2); ctx.fill();
                    }
                    ctx.restore();
                    p.phase += .012 * step;
                    p.y += p.speedY * step;
                    p.x += (p.speedX + Math.sin(p.phase) * .22) * step;
                    p.rotation += p.rotSpeed * step;
                    if (p.y > canvas.height + 15) { p.y = -15; p.x = Math.random() * canvas.width; }
                    if (p.x > canvas.width + 15) p.x = -15;
                    if (p.x < -15) p.x = canvas.width + 15;
                });
                nextFrame();
            }
            particleAnimId = requestAnimationFrame(draw);
        }

        function updateParticlesForMotionPreference() {
            let season = 'autumn';
            for (const name of ['winter', 'spring', 'summer']) {
                if (document.body.classList.contains('season-' + name)) season = name;
            }
            initParticleCanvas(season);
        }
        if (particleMotionPreference.addEventListener) {
            particleMotionPreference.addEventListener('change', updateParticlesForMotionPreference);
        } else if (particleMotionPreference.addListener) {
            particleMotionPreference.addListener(updateParticlesForMotionPreference);
        }

        // При скрытии вкладки приостанавливаем анимацию для экономии батареи и ресурсов процессора
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                if (particleAnimId) {
                    cancelAnimationFrame(particleAnimId);
                    clearTimeout(particleTimerId);
                    particleAnimId = null;
                }
            } else {
                if (!particleAnimId && typeof initParticleCanvas === 'function') {
                    let currentSeason = 'autumn';
                    if (document.body.classList.contains('season-winter')) currentSeason = 'winter';
                    if (document.body.classList.contains('season-spring')) currentSeason = 'spring';
                    if (document.body.classList.contains('season-summer')) currentSeason = 'summer';
                    initParticleCanvas(currentSeason);
                }
            }
        });

        // Не рисуем сезонные частицы, пока первый экран находится вне окна.
        if ('IntersectionObserver' in window) {
            document.addEventListener('DOMContentLoaded', () => {
                const hero = document.getElementById('hero');
                if (!hero) return;
                new IntersectionObserver(entries => {
                    const visible = entries[0].isIntersecting;
                    if (visible === particleHeroVisible) return;
                    particleHeroVisible = visible;
                    if (!visible && particleAnimId) {
                        cancelAnimationFrame(particleAnimId);
                        clearTimeout(particleTimerId);
                        particleAnimId = null;
                    } else if (visible && !particleAnimId && !document.hidden) {
                        updateParticlesForMotionPreference();
                    }
                }).observe(hero);
            });
        }

        /* ==========================================================================
           ФУНКЦИЯ [8]: ИНДИКАТОР СКРОЛЛА И КНОПКА "НАВЕРХ"
           ========================================================================== */
        const progressBar = document.getElementById('reading-progress');
        const backToTopBtn = document.getElementById('btn-back-to-top');

        let scrollRafId = null;
        let scrollPauseTimer = null;
        // Начальное значение не считаем: чтение scrollHeight здесь вызывало лишний
        // пересчёт раскладки. Его выполнят ResizeObserver, load и первая прокрутка.
        let cachedMaxScroll = 0;
        const refreshScrollMetrics = () => {
            cachedMaxScroll = Math.max(0, document.documentElement.scrollHeight - document.documentElement.clientHeight);
        };
        window.addEventListener('resize', refreshScrollMetrics, { passive: true });
        window.addEventListener('load', refreshScrollMetrics, { once: true });
        if (typeof ResizeObserver !== 'undefined') {
            new ResizeObserver(refreshScrollMetrics).observe(document.documentElement);
        }
        window.addEventListener('scroll', function () {
            if (!document.body.classList.contains('page-is-scrolling')) document.body.classList.add('page-is-scrolling');
            clearTimeout(scrollPauseTimer);
            scrollPauseTimer = setTimeout(() => document.body.classList.remove('page-is-scrolling'), 140);
            if (scrollRafId) return;
            scrollRafId = requestAnimationFrame(() => {
                const winScroll = window.scrollY || document.documentElement.scrollTop || 0;
                if (cachedMaxScroll <= 0) refreshScrollMetrics();
                const scrolled = cachedMaxScroll > 0 ? Math.min(1, Math.max(0, winScroll / cachedMaxScroll)) : 0;
                if (progressBar) progressBar.style.transform = `scaleX(${scrolled})`;

                if (backToTopBtn) {
                    if (winScroll > 400) {
                        backToTopBtn.classList.add('show');
                    } else {
                        backToTopBtn.classList.remove('show');
                    }
                }
                scrollRafId = null;
            });
        }, { passive: true });

        if (backToTopBtn) {
            backToTopBtn.addEventListener('click', function () {
                window.scrollTo({ top: 0, behavior: getScrollBehavior() });
            });
        }

        /* ==========================================================================
           ФУНКЦИЯ [9]: ПЛАВНОЕ ПОЯВЛЕНИЕ ЭЛЕМЕНТОВ ПРИ ПРОКРУТКЕ (SCROLL REVEAL)
           Использует современный IntersectionObserver API для плавного и
           эффектного появления секций и карточек сайта по мере чтения страницы.
           ========================================================================== */
        let scrollRevealObserver = null;
        let scrollRevealFeaturedObserver = null;
        function initScrollReveal() {
            const featuredSelector = '.intro-card, .timeline-section, .events-container';
            // Выбираем карточки, секционные заголовки, блоки и элементы для живого плавного появления
            const selectors = [
                '.reveal-on-scroll',
                '.section-header',
                '.event-card',
                '.sights-header',
                '.sights-menu-selector-bar',
                '.sight-showcase-card',
                '.sights-map-card',
                '.route-card',
                '.guide-item',
                '.planner-cta-card',
                '.quiz-card'
            ];
            // Featured blocks have their own observer below. In particular, do
            // not let the generic '.reveal-on-scroll' query register them twice
            // on the next catalog render.
            const allElements = [...document.querySelectorAll(selectors.join(', '))]
                .filter(el => !el.matches(featuredSelector));
            const featuredElements = document.querySelectorAll(featuredSelector);

            if (!('IntersectionObserver' in window)) {
                allElements.forEach(el => el.classList.add('is-visible'));
                featuredElements.forEach(el => el.classList.add('is-visible'));
                return;
            }

            const createObserver = function (threshold, rootMargin) {
                return new IntersectionObserver((entries, obs) => {
                    entries.forEach(entry => {
                        if (entry.isIntersecting) {
                            entry.target.classList.add('is-visible');
                            obs.unobserve(entry.target);
                        }
                    });
                }, { threshold, rootMargin });
            };
            // Function is called again after dynamic catalog renders. Reuse both
            // observers; each element belongs to exactly one of them.
            if (!scrollRevealObserver) {
                // matchMedia в отличие от innerWidth не требует раскладки страницы.
                const isMobile = window.matchMedia('(max-width: 768px)').matches;
                scrollRevealObserver = createObserver(0.01, isMobile ? '0px 0px 80px 0px' : '0px 0px 140px 0px');
            }
            if (!scrollRevealFeaturedObserver) {
                // Do not finish these animations while the block is still at the
                // bottom edge of the first screen. The reader must scroll far
                // enough to see a meaningful part before the reveal starts.
                scrollRevealFeaturedObserver = createObserver(0.12, '0px 0px -8% 0px');
            }

            const register = function (el, observer) {
                if (!el.classList.contains('reveal-on-scroll')) el.classList.add('reveal-on-scroll');
                if (!el.classList.contains('is-visible')) observer.observe(el);
            };
            allElements.forEach(el => register(el, scrollRevealObserver));
            featuredElements.forEach(el => register(el, scrollRevealFeaturedObserver));
        }

        /* ==========================================================================
           ТОЧКА ВХОДА ПРИ ЗАГРУЗКЕ СТРАНИЦЫ
           ========================================================================== */

        // =========================================================================
        // УНИВЕРСАЛЬНАЯ КАРТОГРАФИЯ (ЯНДЕКС.КАРТЫ)
        // =========================================================================
        function getMapLocationUrl(lat, lon, queryRu, queryEn, directUrl) {
            // 1. Прямая ссылка на подтверждённую карточку организации в Яндекс.Картах
            if (directUrl && typeof directUrl === 'string' && directUrl.startsWith('https://')) {
                return directUrl;
            }
            
            const hasCoords = lat && lon && !isNaN(parseFloat(lat)) && !isNaN(parseFloat(lon));

            // 2. Самый надёжный и безотказный режим Яндекс.Карт — точная координатная метка whatshere[point]
            // В этом режиме Яндекс гарантированно ставит маркер ровно на нужное здание/памятник,
            // определяет реальный адрес, открывает панорамы и предлагает построить маршрут.
            // Ошибки "Ничего не найдено" в этом режиме не бывает в принципе!
            if (hasCoords) {
                const cLon = parseFloat(lon).toFixed(6);
                const cLat = parseFloat(lat).toFixed(6);
                return `https://yandex.ru/maps/?whatshere[point]=${cLon},${cLat}&whatshere[zoom]=17`;
            }

            // 3. Если координаты отсутствуют — чистый адресный запрос
            const query = (queryRu || queryEn || '').trim();
            if (query !== '') {
                return `https://yandex.ru/maps/?text=${encodeURIComponent(query)}`;
            }

            // 4. По умолчанию — центр Красноуфимска
            return 'https://yandex.ru/maps/20691/krasnoufimsk/?ll=57.767,56.617&z=14';
        }

        function openMapLocation(lat, lon, queryRu, queryEn, directUrl) {
            const url = getMapLocationUrl(lat, lon, queryRu, queryEn, directUrl);
            window.open(url, '_blank', 'noopener,noreferrer');
        }

        // Вспомогательная функция открытия карты для ленты времени (открывает точный адрес / карточку места)
        function openTimelineEventMap(index) {
            const ev = eventsData[index];
            if (!ev) return;
            const queryRu = ev.mapQuery || (ev.address ? `Красноуфимск, ${ev.address.ru}` : '');
            const queryEn = (ev.mapTitle && ev.mapTitle.en) ? (ev.mapTitle.en + ', Krasnoufimsk') : '';
            openMapLocation(ev.lat, ev.lon, queryRu, queryEn, ev.directUrl || '');
        }

        // Вспомогательная функция открытия карты для витрины достопримечательностей
        function openSightMap(index) {
            const sight = sightsData[index];
            if (!sight) return;
            const queryRu = sight.queryRu || (sight.address ? `Красноуфимск, ${sight.address.ru}` : '');
            const queryEn = sight.queryEn || (sight.address ? `Krasnoufimsk, ${sight.address.en}` : '');
            openMapLocation(sight.lat, sight.lon, queryRu, queryEn, sight.directUrl || '');
        }

        // =========================================================================
        // КАТАЛОГ 30 ОБЪЕКТОВ (данные — в index-data.js, факты проверены 2026-10-19)
        // =========================================================================
        let currentSightCategory = 'all';
        let currentSightId = 'kazachya-izba';

        function filterSightsCategory(cat) {
            currentSightCategory = cat;
            document.querySelectorAll('.sights-cat-tab').forEach(b => {
                const active = b.getAttribute('data-cat') === cat;
                b.classList.toggle('active', active);
                b.setAttribute('aria-pressed', String(active));
            });
            updateSightsDropdownMenu();
            const filtered = (cat === 'all') ? sightsData : sightsData.filter(s => s.cat === cat);
            if (filtered.length > 0 && !filtered.some(s => s.id === currentSightId)) {
                selectSight(filtered[0].id, false);
            }
        }

        let sightsCustomSearchQuery = '';

        function toggleSightsCustomMenu(e) {
            if (e) {
                e.preventDefault();
                e.stopPropagation();
            }
            const wrap = document.getElementById('sights-custom-wrap');
            const menu = document.getElementById('sights-custom-menu');
            const trigger = document.getElementById('sights-custom-trigger');
            const bar = document.querySelector('.sights-menu-selector-bar');
            if (!menu || !wrap || !trigger) return;

            const willShow = !menu.classList.contains('show');
            if (willShow) {
                if (bar) bar.classList.add('menu-open');
                wrap.classList.add('open');
                menu.classList.add('show');
                trigger.classList.add('active');
                trigger.setAttribute('aria-expanded', 'true');
                renderSightsCustomOptions(sightsCustomSearchQuery);
                // Поисковая клавиатура открывается только после явного нажатия
                // пользователя в поле. Открытие/повторное открытие списка не
                // переносит фокус с trigger и не вызывает focus() программно.
                scrollCustomMenuToActive();
            } else {
                closeSightsCustomMenu();
            }
        }

        function closeSightsCustomMenu() {
            const wrap = document.getElementById('sights-custom-wrap');
            const menu = document.getElementById('sights-custom-menu');
            const trigger = document.getElementById('sights-custom-trigger');
            const bar = document.querySelector('.sights-menu-selector-bar');
            if (bar) bar.classList.remove('menu-open');
            if (wrap) wrap.classList.remove('open');
            if (menu) menu.classList.remove('show');
            if (trigger) {
                trigger.classList.remove('active');
                trigger.setAttribute('aria-expanded', 'false');
            }
        }

        function chooseCustomSight(id) {
            selectSight(id, false);
            closeSightsCustomMenu();
            const trigger = document.getElementById('sights-custom-trigger');
            if (trigger) trigger.focus();
        }

        function onSightsSearchInput(val) {
            sightsCustomSearchQuery = val || '';
            const clearBtn = document.getElementById('sights-search-clear-btn');
            if (clearBtn) {
                clearBtn.style.display = sightsCustomSearchQuery.trim().length > 0 ? 'flex' : 'none';
            }
            renderSightsCustomOptions(sightsCustomSearchQuery);
        }

        function clearSightsSearch() {
            const input = document.getElementById('sights-search-input');
            if (input) input.value = '';
            // Clear — явное действие с текстом, но не нажатие в поле поиска.
            // Не вызываем focus(): экранная клавиатура появляется только после
            // самостоятельного нажатия пользователя в input.
            onSightsSearchInput('');
        }

        function scrollCustomMenuToActive() {
            setTimeout(() => {
                const list = document.getElementById('sights-custom-options-list');
                const selected = list ? list.querySelector('.sights-custom-opt-item.selected') : null;
                if (list && selected) {
                    const topPos = selected.offsetTop - list.offsetTop - 40;
                    list.scrollTo({ top: Math.max(0, topPos), behavior: getScrollBehavior() });
                }
            }, 60);
        }

        function localizeSightYear(year, lang = currentLang) {
            if (!year || lang !== 'en') return year || '';
            const exact = {
                'не позднее 2020 г.': 'by 2020', 'XX в. – сегодня': '20th century – present', '1940-е гг.': '1940s', 'XVIII в.': '18th century', 'XVIII в. / кон. XIX в.': '18th / late 19th century', 'кон. XIX в.': 'late 19th century', 'XIX в.': '19th century', 'XVIII–XX вв.': '18th–20th centuries',
                '2020-е гг.': '2020s', '1890-е гг.': '1890s', '1880-е гг.': '1880s', '1949–1950-е гг.': '1949–1950s',
                '1774 г. / памятный знак': '1774 / memorial marker', '~290 млн лет': '~290 million years', 'Природа': 'Nature', '2-я пол. XIX в.': 'late 19th century', 'нач. XX в.': 'early 20th century', 'XXI в.': '21st century'
            };
            if (exact[year]) return exact[year];
            return year.replace(/(\d{4})-е/g, '$1s').replace(/\s*гг\./g, '').replace(/\s*г\./g, '').replace('млн лет', 'million years');
        }

        function updateSightsCustomTrigger() {
            const sight = sightsData.find(s => s.id === currentSightId) || sightsData[0];
            const globalIdx = sightsData.findIndex(s => s.id === sight.id);
            const numEl = document.getElementById('sights-trigger-num');
            const iconEl = document.getElementById('sights-trigger-icon');
            const titleEl = document.getElementById('sights-trigger-title');
            const yearEl = document.getElementById('sights-trigger-year');

            if (numEl) numEl.textContent = `${globalIdx + 1}.`;
            if (iconEl) iconEl.textContent = sight.icon;
            if (titleEl) titleEl.textContent = sight.title[currentLang] || sight.title.ru;
            if (yearEl) yearEl.textContent = sight.year ? `(${localizeSightYear(sight.year)})` : '';

            // Обновляем скрытый селект для совместимости
            const selectDropdown = document.getElementById('sights-select-dropdown');
            if (selectDropdown && selectDropdown.value !== sight.id) {
                selectDropdown.value = sight.id;
            }
            // E2: название объекта входит в видимый текст кнопки — синхронизируем доступное имя
            if (typeof window.syncAccessibleNames === 'function') window.syncAccessibleNames();
        }

        function syncSightsCustomMenuSelection() {
            const list = document.getElementById('sights-custom-options-list');
            if (!list) return;
            list.querySelectorAll('.sights-custom-opt-item').forEach(item => {
                const isSelected = (item.getAttribute('data-id') === currentSightId);
                item.classList.toggle('selected', isSelected);
                item.setAttribute('aria-selected', isSelected ? 'true' : 'false');
            });
        }

        function renderSightsCustomOptions(searchQuery = '') {
            const list = document.getElementById('sights-custom-options-list');
            if (!list) return;

            const q = (searchQuery || '').trim().toLowerCase();
            const filteredByCat = (currentSightCategory === 'all')
                ? sightsData
                : sightsData.filter(s => s.cat === currentSightCategory);

            let html = '';
            let matchCount = 0;

            filteredByCat.forEach(s => {
                const globalIdx = sightsData.findIndex(item => item.id === s.id);
                const titleRu = (s.title.ru || '').toLowerCase();
                const titleEn = (s.title.en || '').toLowerCase();
                const styleRu = (s.style && s.style.ru || '').toLowerCase();
                const styleEn = (s.style && s.style.en || '').toLowerCase();
                const yearStr = ((s.year || '') + ' ' + localizeSightYear(s.year || '')).toLowerCase();
                const numStr = (globalIdx + 1).toString();

                let matches = true;
                if (q) {
                    matches = titleRu.includes(q) || titleEn.includes(q) || styleRu.includes(q) || styleEn.includes(q) || yearStr.includes(q) || numStr === q;
                }

                if (matches) {
                    matchCount++;
                    const isSelected = (s.id === currentSightId);
                    const titleText = s.title[currentLang] || s.title.ru;
                    const subText = s.style ? (s.style[currentLang] || s.style.ru) : (s.address ? (s.address[currentLang] || s.address.ru) : '');

                    html += `
                        <div class="sights-custom-opt-item ${isSelected ? 'selected' : ''}" data-id="${s.id}" role="option" tabindex="0" aria-selected="${isSelected}">
                            <div class="sights-opt-left">
                                <span class="sights-opt-num-badge">${globalIdx + 1}.</span>
                                <span class="sights-opt-item-icon">${s.icon}</span>
                                <div class="sights-opt-item-info">
                                    <span class="sights-opt-item-title">${titleText}</span>
                                    <span class="sights-opt-item-sub">${subText}</span>
                                </div>
                            </div>
                            <div class="sights-opt-right">
                                <span class="sights-opt-pill-year">${localizeSightYear(s.year)}</span>
                                <span class="sights-opt-check-mark">✓</span>
                            </div>
                        </div>
                    `;
                }
            });

            if (matchCount === 0) {
                const noText = (currentLang === 'en') ? 'No attractions found for this query' : 'По вашему запросу ничего не найдено';
                html = `<div class="sights-opt-no-results">🔍 ${noText}</div>`;
            }

            list.innerHTML = html;
        }

        /* Плитка каталога: все объекты выбранной категории сразу. */
        function renderSightsGrid(list) {
            const grid = document.getElementById('sights-grid');
            if (!grid) return;
            grid.setAttribute('aria-label', currentLang === 'en' ? 'Places in the catalogue' : 'Объекты каталога');
            grid.innerHTML = list.map(s => `
                <button type="button" class="sight-tile sight-tile--${s.cat}${s.photo ? ' has-photo' : ''}" data-grid-sight="${s.id}" aria-pressed="${s.id === currentSightId}" title="${s.title[currentLang]}">
                    ${s.photo ? `<img src="images/sights/thumbs/${s.id}.webp" width="360" height="270" alt="" loading="lazy" decoding="async">` : `<span class="sight-tile-icon" aria-hidden="true">${s.icon}</span>`}
                    <span class="sight-tile-label"><span class="sight-tile-name">${s.short[currentLang]}</span><span class="sight-tile-year">${localizeSightYear(s.year)}</span></span>
                </button>`).join('');
            grid.querySelectorAll('img').forEach(img => img.addEventListener('error', () => img.remove(), { once: true }));
            grid.scrollLeft = 0;
        }

        function syncSightsGridSelection() {
            const grid = document.getElementById('sights-grid');
            if (!grid) return;
            grid.querySelectorAll('.sight-tile').forEach(tile => {
                tile.setAttribute('aria-pressed', String(tile.dataset.gridSight === currentSightId));
            });
            // На телефоне плитка прокручивается вбок: выбранный объект остаётся на виду.
            requestAnimationFrame(() => {
                const tile = grid.querySelector('[aria-pressed="true"]');
                if (!tile || grid.scrollWidth <= grid.clientWidth + 1) return;
                grid.scrollTo({ left: tile.offsetLeft - (grid.clientWidth - tile.offsetWidth) / 2 });
            });
        }

        function updateSightsDropdownMenu() {
            const select = document.getElementById('sights-select-dropdown');
            const filtered = (currentSightCategory === 'all')
                ? sightsData
                : sightsData.filter(s => s.cat === currentSightCategory);

            if (select) {
                let html = '';
                filtered.forEach(s => {
                    const globalIdx = sightsData.findIndex(item => item.id === s.id);
                    const isSelected = (s.id === currentSightId) ? 'selected' : '';
                    html += `<option value="${s.id}" ${isSelected}>${globalIdx + 1}. ${s.icon} ${s.title[currentLang]} (${localizeSightYear(s.year)})</option>`;
                });
                select.innerHTML = html;
                select.value = currentSightId;
            }

            const searchInput = document.getElementById('sights-search-input');
            if (searchInput) {
                searchInput.placeholder = (currentLang === 'en') ? 'Search 30 attractions...' : 'Поиск объекта...';
            }

            renderSightsGrid(filtered);
            renderSightsCustomOptions(sightsCustomSearchQuery);
            updateSightsCustomTrigger();
        }

        function renderNavSightsDropdown() {
            const list = document.getElementById('nav-sights-dropdown-list');
            if (!list) return;
            let html = '';
            sightsData.forEach(s => {
                html += `
                <div class="nav-dropdown-link" data-sight-id="${s.id}">
                    <span class="nav-dropdown-link-icon">${s.icon}</span>
                    <span class="nav-dropdown-link-title">${s.title[currentLang]}</span>
                </div>
                `;
            });
            list.innerHTML = html;
        }

        function stepSight(dir) {
            const list = (currentSightCategory === 'all')
                ? sightsData
                : sightsData.filter(s => s.cat === currentSightCategory);
            if (list.length === 0) return;
            let currentFilteredIndex = list.findIndex(s => s.id === currentSightId);
            if (currentFilteredIndex === -1) currentFilteredIndex = 0;
            let nextIndex = currentFilteredIndex + dir;
            if (nextIndex < 0) nextIndex = list.length - 1;
            if (nextIndex >= list.length) nextIndex = 0;
            selectSight(list[nextIndex].id, false);
        }

        function scrollToSiteMapAndFocus(id) {
            // v217: просим карту открыть именно этот объект — это отменяет
            // стартовый общий охват всех 30 меток (см. applyFocusedSightsView).
            sightsFocusSightId = id;
            const mapCard = document.getElementById('sights-map-card');
            if (mapCard) {
                mapCard.scrollIntoView({ behavior: getScrollBehavior(), block: 'center' });
            }
            Promise.resolve(initSightsMap()).then(() => {
                if (!sightsMap) return;
                // Объект скрыт фильтром карты: показываем все метки, иначе кнопка не сработает.
                if (!sightsMarkersMap[id] && currentMapFilter !== 'all') showAllSightsMarkers();
                syncSightsMapWithSight(id);
            });
            // Объект передан в адресе (?sight=…#sights-map-card) — параметры
            // выполнили свою задачу, дальше страница должна открываться сверху.
            kufClearAddressAnchor();
        }

        function renderSightsSelector() {
            updateSightsDropdownMenu();
        }

        
        /* ==========================================================================
           ИНТЕРАКТИВНАЯ КАРТА ДОСТОПРИМЕЧАТЕЛЬНОСТЕЙ (LEAFLET + КАРТОГРАФИЯ)
           ========================================================================== */
        let sightsMap = null;
        let sightsMarkersLayer = null;
        // Как только посетитель сам двинул карту, авто-вписывание больше не повторяем.
        let sightsUserMoved = false;
        // То же для ссылки на один объект (?sight=…): после касания карты камеру не трогаем.
        let sightsUserTouched = false;
        let sightsMarkersMap = {};
        let currentMapFilter = 'all';
        /* v217: id объекта, который карта должна показать вместо общего охвата.
           Заполняется при переходе из планировщика (?sight=…), очищается, когда
           человек сам просит общий вид (кнопка ↻ или фильтр категорий). */
        let sightsFocusSightId = null;
        let sightsBaseLayer = null;
        let sightsBaseLayerKey = '';
        let sightsPmtilesArchive = null;
        // Запас вокруг объектов нужен для автоперемещения всплывающих карточек.
        const SIGHTS_MAP_BOUNDS = [[56.35, 57.2], [56.85, 58.3]];
        const SIGHTS_TILE_BOUNDS = [[56.3, 57.1], [56.9, 58.4]];
        const SIGHTS_PMTILES_URL = new URL('assets/maps/krasnoufimsk.pmtiles', document.baseURI).href;

        /* Обе карты используют общую палитру и фабрику в shared.js. */
        function decodeSightsPmtilesBase64() {
            const encoded = window.KRASNOUFIMSK_PMTILES_BASE64;
            if (typeof encoded !== 'string' || !encoded) return null;
            const binary = window.atob(encoded);
            const bytes = new Uint8Array(binary.length);
            for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
            return bytes;
        }

        function createEmbeddedSightsPmtilesArchive() {
            if (sightsPmtilesArchive) return sightsPmtilesArchive;
            if (!window.pmtiles || typeof window.pmtiles.PMTiles !== 'function' || typeof window.pmtiles.FileSource !== 'function') return null;
            const bytes = decodeSightsPmtilesBase64();
            if (!bytes) return null;
            const archiveFile = new File([bytes], 'krasnoufimsk.pmtiles', { type: 'application/octet-stream' });
            sightsPmtilesArchive = new window.pmtiles.PMTiles(new window.pmtiles.FileSource(archiveFile));
            return sightsPmtilesArchive;
        }

        function getSightsPmtilesSource() {
            // Для сайта архив открывает openArchive в shared.js, для file:// он берётся из Base64.
            return sightsPmtilesArchive || SIGHTS_PMTILES_URL;
        }

        function getSightsBaseLayerKey() {
            return `${document.body.classList.contains('dark-theme') ? 'dark' : 'light'}:${currentLang === 'en' ? 'en' : 'ru'}`;
        }

        function createSightsBaseLayer() {
            if (!window.protomapsL || typeof window.protomapsL.leafletLayer !== 'function') return null;
            const isDark = document.body.classList.contains('dark-theme');
            const lang = currentLang === 'en' ? 'en' : 'ru';
            const options = {
                url: getSightsPmtilesSource(),
                lang,
                attribution: '© OpenStreetMap contributors',
                bounds: SIGHTS_TILE_BOUNDS,
                maxDataZoom: 15,
                dark: isDark
            };
            if (window.KufSightsMapTheme && typeof window.KufSightsMapTheme.createBaseLayer === 'function') {
                return window.KufSightsMapTheme.createBaseLayer(window.protomapsL, options);
            }
            return window.protomapsL.leafletLayer({ ...options, flavor: isDark ? 'dark' : 'light' });
        }

        function refreshSightsBaseLayer() {
            if (!sightsMap) return;
            const nextKey = getSightsBaseLayerKey();
            if (sightsBaseLayer && sightsBaseLayerKey === nextKey) return;
            const nextLayer = createSightsBaseLayer();
            if (!nextLayer) return;
            const previousLayer = sightsBaseLayer;
            sightsBaseLayer = nextLayer;
            sightsBaseLayerKey = nextKey;
            if (document.querySelector('.map-load-notice')) watchSightsBaseLayer();
            window.KufSightsMapTheme.replaceBaseLayer(sightsMap, previousLayer, nextLayer);
            const mapEl = document.getElementById('sights-leaflet-map');
            if (mapEl) mapEl.classList.remove('map-base-unavailable');
        }

        let leafletLoadPromise = null;
        function loadLocalScript(src) {
            return new Promise((resolve, reject) => {
                const existing = document.querySelector(`script[src="${src}"]`);
                if (existing) {
                    if (existing.dataset.loaded === 'true') { resolve(); return; }
                    existing.addEventListener('load', () => resolve(), { once: true });
                    existing.addEventListener('error', () => reject(new Error(`${src} failed to load`)), { once: true });
                    return;
                }
                const script = document.createElement('script');
                script.src = src;
                script.onload = () => { script.dataset.loaded = 'true'; resolve(); };
                script.onerror = () => { script.remove(); reject(new Error(`${src} failed to load`)); };
                document.head.appendChild(script);
            });
        }

        function loadLeaflet() {
            if (typeof L !== 'undefined' && window.protomapsL && sightsPmtilesArchive) return Promise.resolve();
            if (leafletLoadPromise) return leafletLoadPromise;
            leafletLoadPromise = (async () => {
                // При быстром переходе к карте даём основным ресурсам страницы загрузиться первыми.
                if (document.readyState !== 'complete') {
                    await new Promise(resolve => {
                        let timer;
                        const done = () => { clearTimeout(timer); window.removeEventListener('load', done); resolve(); };
                        window.addEventListener('load', done, { once: true });
                        timer = setTimeout(done, 8000); // зависший внешний ресурс не блокирует карту навсегда
                    });
                }
                if (!document.querySelector('link[data-leaflet-css]')) {
                    const link = document.createElement('link');
                    link.rel = 'stylesheet'; link.href = 'vendor/leaflet.css'; link.dataset.leafletCss = 'true';
                    // Иначе после сбоя сети повторная попытка оставит карту без стилей.
                    link.onerror = () => link.remove();
                    document.head.appendChild(link);
                }
                if (typeof L === 'undefined') await loadLocalScript('vendor/leaflet.js');
                if (!window.protomapsL) await loadLocalScript('vendor/protomaps-leaflet.js');
                if (!window.pmtiles) await loadLocalScript('vendor/pmtiles.js');
                if (!sightsPmtilesArchive) {
                    if (window.location.protocol === 'file:') {
                        if (!window.KRASNOUFIMSK_PMTILES_BASE64) await loadLocalScript('assets/maps/krasnoufimsk.pmtiles.base64.js');
                        createEmbeddedSightsPmtilesArchive();
                    } else {
                        sightsPmtilesArchive = await window.KufSightsMapTheme.openArchive(SIGHTS_PMTILES_URL);
                    }
                    if (!sightsPmtilesArchive) throw new Error('Map archive unavailable');
                }
            })().catch(err => {
                leafletLoadPromise = null;
                throw err;
            });
            return leafletLoadPromise;
        }
        function setSightsMapLoadState(state) {
            const frame = document.querySelector('.sights-leaflet-frame');
            if (!frame) return;
            frame.classList.toggle('is-map-loading', Boolean(state));
            const zoomButton = frame.querySelector('.sights-map-zoom-btn');
            if (zoomButton) zoomButton.hidden = Boolean(state);
            let notice = frame.querySelector('.map-load-notice');
            if (!state) { if (notice) notice.remove(); return; }
            if (!notice) {
                notice = document.createElement('div');
                notice.className = 'map-load-notice';
                notice.setAttribute('role', 'status');
                frame.appendChild(notice);
            }
            notice.dataset.state = state;
            notice.replaceChildren();
            const symbol = document.createElement('span');
            symbol.className = 'map-load-symbol';
            symbol.setAttribute('aria-hidden', 'true');
            symbol.textContent = state === 'loading' ? '🗺️' : '📍';
            const title = document.createElement('strong');
            title.className = 'map-load-title';
            title.textContent = state === 'loading'
                ? (currentLang === 'en' ? 'Loading the map' : 'Карта загружается')
                : (currentLang === 'en' ? 'Could not load the map' : 'Не удалось загрузить карту');
            notice.append(symbol, title);
            if (state === 'loading') {
                const caption = document.createElement('span');
                caption.className = 'map-load-caption';
                caption.textContent = currentLang === 'en' ? 'Please wait a moment' : 'Пожалуйста, подождите немного';
                const spinner = document.createElement('span');
                spinner.className = 'map-load-spinner';
                spinner.setAttribute('aria-hidden', 'true');
                notice.append(caption, spinner);
            } else {
                const hint = document.createElement('span');
                hint.className = 'map-load-caption';
                hint.textContent = currentLang === 'en'
                    ? 'Check your connection and try again — the catalog below works without the map.'
                    : 'Проверьте соединение и попробуйте ещё раз — каталог объектов ниже работает и без карты.';
                notice.appendChild(hint);
                const retry = document.createElement('button');
                retry.type = 'button';
                retry.textContent = currentLang === 'en' ? 'Try again' : 'Попробовать снова';
                retry.addEventListener('click', () => {
                    // Повторная попытка должна пересоздавать слой целиком:
                    // redraw() не помогает, если тайлы не декодировались или архив не загрузился.
                    setSightsMapLoadState('loading');
                    sightsBaseRetryUsed = false;
                    if (sightsMap && sightsBaseLayer) {
                        try { sightsMap.removeLayer(sightsBaseLayer); } catch (e) {}
                        sightsBaseLayer = null;
                        sightsBaseLayerKey = null;
                        refreshSightsBaseLayer();
                        if (sightsBaseLayer) return;
                    }
                    sightsPmtilesArchive = null;
                    leafletLoadPromise = null;
                    if (sightsMap) { try { sightsMap.remove(); } catch (e) {} sightsMap = null; }
                    if (typeof filterSightsMap === 'function') filterSightsMap(currentMapFilter);
                    else initSightsMap();
                });
                notice.appendChild(retry);
            }
        }

        /* Проверяем, что базовый слой действительно что-то нарисовал.
           Leaflet генерирует событие 'load' даже когда ни один тайл не отрисовался
           (сбой canvas/декодирования, гонка с размером контейнера, обновление драйвера),
           из-за чего карта могла остаться серой без всякого сообщения об ошибке. */
        function sightsBaseHasPaintedTiles(layer) {
            if (!layer || !layer._tiles) return true;
            let tiles;
            try { tiles = Object.values(layer._tiles); } catch (e) { return true; }
            if (!tiles.length) return false;
            let canvasTiles = 0;
            for (const t of tiles) {
                const el = t && t.el;
                if (!el) continue;
                const canvas = el.tagName === 'CANVAS' ? el : (el.querySelector ? el.querySelector('canvas') : null);
                if (!canvas || !canvas.width || !canvas.height) continue;
                canvasTiles++;
                try {
                    const ctx = canvas.getContext('2d', { willReadFrequently: true });
                    if (!ctx) return true; // WebGL-контекст: прочитать пиксели нельзя, считаем успехом
                    const w = Math.min(48, canvas.width);
                    const h = Math.min(48, canvas.height);
                    const data = ctx.getImageData(0, 0, w, h).data;
                    for (let i = 3; i < data.length; i += 4) {
                        if (data[i] !== 0) return true;
                    }
                } catch (e) {
                    return true; // canvas «запачкан» CORS-ом — не повод считать карту пустой
                }
            }
            return canvasTiles === 0 ? true : false;
        }

        let sightsBaseRetryUsed = false;
        let sightsBaseSizeRecheckUsed = false;

        /* Одна автоматическая повторная попытка, затем — честное сообщение с кнопкой.
           Без этого сбой отрисовки приводил к «серой карте без объяснений» у пользователя. */
        function handleSightsBaseFailure(layer, reason) {
            const mapEl = document.getElementById('sights-leaflet-map');
            console.warn('Sights map: базовый слой не отрисован (' + reason + ')');
            const canRetry = !sightsBaseRetryUsed && sightsMap;
            if (canRetry) {
                sightsBaseRetryUsed = true;
                try { sightsMap.invalidateSize({ pan: false }); } catch (e) {}
                try { if (layer) sightsMap.removeLayer(layer); } catch (e) {}
                if (layer === sightsBaseLayer) { sightsBaseLayer = null; sightsBaseLayerKey = null; }
                setSightsMapLoadState('loading');
                refreshSightsBaseLayer();
                if (sightsBaseLayer) return;
            }
            if (mapEl) mapEl.classList.add('map-base-unavailable');
            setSightsMapLoadState('error');
        }

        // Оставляем заставку до появления тайлов; при сбое предлагаем повторить.
        let sightsBaseLoadTimer = null;
        function watchSightsBaseLayer() {
            const layer = sightsBaseLayer;
            if (!layer) return;
            setSightsMapLoadState('loading');
            clearTimeout(sightsBaseLoadTimer);

            let settled = false;
            let settleCheckTimer = null;
            const cleanup = () => {
                layer.off('load', onLoad);
                layer.off('tileload', scheduleCheck);
                layer.off('tileunload', scheduleCheck);
                layer.off('tileerror', onTileError);
                clearTimeout(settleCheckTimer);
            };
            const finishLoad = () => {
                if (settled) return;
                settled = true;
                cleanup();
                if (layer !== sightsBaseLayer) return;
                if (layer._loading && typeof layer._noTilesToLoad === 'function' && layer._noTilesToLoad()) {
                    layer._loading = false;
                }
                clearTimeout(sightsBaseLoadTimer);
                // Скрытая вкладка не рисует тайлы — ложную ошибку не показываем
                if (document.visibilityState === 'hidden') {
                    setSightsMapLoadState(null);
                    return;
                }
                // Нулевой размер контейнера — тоже частая причина «пустой» карты
                const mapSize = sightsMap ? sightsMap.getSize() : null;
                if (!mapSize || !mapSize.x || !mapSize.y) {
                    handleSightsBaseFailure(layer, 'нулевой размер контейнера');
                    return;
                }
                // Рассинхрон размера карты и контейнера: тайлы рисуются «мимо» кадра,
                // поэтому пользователь видит пустое поле с кучкой маркеров в углу.
                const mapElForSize = document.getElementById('sights-leaflet-map');
                const sizeDrift = mapElForSize && (
                    Math.abs(mapSize.x - mapElForSize.clientWidth) > 2 ||
                    Math.abs(mapSize.y - mapElForSize.clientHeight) > 2);
                if (sizeDrift) {
                    try { sightsMap.invalidateSize({ pan: false }); } catch (e) {}
                }
                // 'load' ещё не значит «нарисовано»: проверяем пиксели тайлов
                if (!sightsBaseHasPaintedTiles(layer)) {
                    if (sizeDrift && !sightsBaseSizeRecheckUsed) {
                        // после invalidateSize тайлы перерисовываются — даём им кадр и проверяем снова
                        sightsBaseSizeRecheckUsed = true;
                        setTimeout(() => {
                            if (layer !== sightsBaseLayer) return;
                            if (sightsBaseHasPaintedTiles(layer)) {
                                sightsBaseRetryUsed = false;
                                if (mapElForSize) mapElForSize.classList.remove('map-base-unavailable');
                                setSightsMapLoadState(null);
                            } else {
                                handleSightsBaseFailure(layer, 'пустая отрисовка после пересчёта размера');
                            }
                        }, 500);
                        return;
                    }
                    handleSightsBaseFailure(layer, 'пустая отрисовка');
                    return;
                }
                sightsBaseRetryUsed = false;
                const mapEl = document.getElementById('sights-leaflet-map');
                if (mapEl) mapEl.classList.remove('map-base-unavailable');
                setSightsMapLoadState(null);
            };
            let tileErrors = 0;
            const onTileError = () => {
                if (settled || layer !== sightsBaseLayer) return;
                tileErrors++;
                if (tileErrors < 3) return;
                settled = true;
                cleanup();
                clearTimeout(sightsBaseLoadTimer);
                handleSightsBaseFailure(layer, 'tileerror ×' + tileErrors);
            };
            const onLoad = () => finishLoad();
            const scheduleCheck = () => {
                if (settled || layer !== sightsBaseLayer) return;
                clearTimeout(settleCheckTimer);
                // Страховка на случай бага Leaflet GridLayer: _pruneTiles удаляет уходящие тайлы без генерации 'load'
                settleCheckTimer = setTimeout(() => {
                    if (settled || layer !== sightsBaseLayer) return;
                    const entries = layer._tiles ? Object.values(layer._tiles) : [];
                    const current = entries.filter((t) => t && t.current);
                    if (current.length > 0 && current.every((t) => Boolean(t.loaded))) {
                        finishLoad();
                    }
                }, 150);
            };

            layer.on('load', onLoad);
            layer.on('tileload', scheduleCheck);
            layer.on('tileunload', scheduleCheck);
            layer.on('tileerror', onTileError);
            sightsBaseLoadTimer = setTimeout(() => {
                cleanup();
                if (layer === sightsBaseLayer && !settled) {
                    settled = true;
                    setSightsMapLoadState('error');
                }
            }, 20000);
        }

        // Офлайн-копию карты готовим после загрузки страницы, не в install Service Worker.
        if ('serviceWorker' in navigator && location.protocol !== 'file:') {
            window.addEventListener('load', () => {
                setTimeout(() => {
                    navigator.serviceWorker.ready.then(reg => {
                        if (reg.active) reg.active.postMessage({ type: 'PREFETCH_OFFLINE_MAP' });
                    }).catch(() => {});
                }, 8000);
            }, { once: true });
        }

        /* v214: дефолтные подписи Leaflet у кнопок «+» и «−» — английские
           («Zoom in» / «Zoom out»). Переводим их на язык сайта и при создании
           карты, и при каждом переключении языка. */
        function localizeSightsMapControls() {
            const dict = (typeof i18n !== 'undefined' && i18n[currentLang]) || {};
            const isEn = (typeof currentLang !== 'undefined' && currentLang === 'en');
            const zoomIn = dict.mapZoomInTitle || (isEn ? 'Zoom in' : 'Увеличить');
            const zoomOut = dict.mapZoomOutTitle || (isEn ? 'Zoom out' : 'Уменьшить');
            document.querySelectorAll('#sights-leaflet-map').forEach(function (root) {
                const zin = root.querySelector('.leaflet-control-zoom-in');
                const zout = root.querySelector('.leaflet-control-zoom-out');
                if (zin) { zin.title = zoomIn; zin.setAttribute('aria-label', zoomIn); }
                if (zout) { zout.title = zoomOut; zout.setAttribute('aria-label', zoomOut); }
            });
        }
        window.localizeSightsMapControls = localizeSightsMapControls;

        /* Кнопка «↻» в левом верхнем углу карты — сразу под «+» и «−». */
        function addSightsMapResetControl(map) {
            if (!map || typeof L === 'undefined' || map.__kufResetControl) return;
            const ResetControl = L.Control.extend({
                options: { position: 'topleft' },
                onAdd: function () {
                    const dict = (typeof i18n !== 'undefined' && i18n[currentLang]) ? i18n[currentLang] : {};
                    const label = dict.mapResetViewTitle ||
                        ((typeof currentLang !== 'undefined' && currentLang === 'en') ? 'Show all sites' : 'Показать все объекты');
                    const bar = L.DomUtil.create('div', 'leaflet-bar sights-map-reset-control');
                    const link = L.DomUtil.create('a', 'sights-map-reset-control-btn', bar);
                    link.href = '#';
                    link.setAttribute('role', 'button');
                    link.setAttribute('aria-label', label);
                    link.title = label;
                    link.innerHTML = '↻';
                    L.DomEvent.disableClickPropagation(bar);
                    L.DomEvent.on(link, 'click', function (ev) {
                        L.DomEvent.preventDefault(ev);
                        L.DomEvent.stopPropagation(ev);
                        if (typeof window.resetSightsMapView === 'function') window.resetSightsMapView();
                    });
                    return bar;
                }
            });
            map.addControl(new ResetControl());
            map.__kufResetControl = true;
            localizeSightsMapControls();
        }

        function lazyInitSightsMap() {
            const card = document.getElementById('sights-map-card') || document.getElementById('sights-leaflet-map');
            if (!card || !('IntersectionObserver' in window)) { initSightsMap(); return; }
            const obs = new IntersectionObserver(entries => {
                if (entries.some(e => e.isIntersecting)) { obs.disconnect(); initSightsMap(); }
            }, { rootMargin: '1200px 0px' });
            obs.observe(card);
            // Библиотеки и архив карты готовим заранее: к разделу человек приходит, когда она уже открыта.
            window.KufSightsMapTheme.whenPageIsCalm(() => { loadLeaflet().catch(() => {}); });
        }

        let pendingSightsMapInit = null;
        function initSightsMap() {
            const mapEl = document.getElementById('sights-leaflet-map');
            if (!mapEl) return;
            if (typeof L === 'undefined' || !window.protomapsL || !sightsPmtilesArchive) {
                if (pendingSightsMapInit) return pendingSightsMapInit;
                setSightsMapLoadState('loading');
                pendingSightsMapInit = loadLeaflet().then(() => {
                    pendingSightsMapInit = null;
                    return initSightsMap();
                }).catch(err => {
                    pendingSightsMapInit = null;
                    console.warn('Map load notice:', err);
                    setSightsMapLoadState('error');
                    return null;
                });
                return pendingSightsMapInit;
            }
            if (sightsMap) {
                sightsMap.invalidateSize();
                return Promise.resolve(sightsMap);
            }

            try {
                // Центр Красноуфимска
                sightsMap = L.map('sights-leaflet-map', {
                    center: [56.6160, 57.7660],
                    zoom: 13,
                    minZoom: 11,
                    maxZoom: 20,
                    maxBounds: SIGHTS_MAP_BOUNDS,
                    maxBoundsViscosity: 0.85,
                    scrollWheelZoom: false,
                    // На сенсорных экранах зум фиксируется на целых уровнях: тайлы
                    // переиспользуются между щипками, меньше перерисовок и мерцания.
                    // На десктопе дробный зум оставлен: иначе общий охват 30 объектов
                    // прилипает к целому уровню и по краям остаются заметные пустые поля.
                    zoomSnap: ('ontouchstart' in window) ? 1 : 0,
                    zoomDelta: 1,
                    // Анимация зума удерживает старые клетки растянутыми, пока
                    // новые дорисовываются (с плотности 1 это ~0,45 с даже на
                    // слабом телефоне), поэтому «пустого периода» не видно.
                    zoomAnimation: true,
                    attributionControl: true
                });
                sightsMap.attributionControl.setPrefix(false);
                // Нижняя граница масштаба зависит от размера карты: на странице и во весь экран она разная.
                allowSightsOverview();
                sightsMap.on('resize zoomend', allowSightsOverview);
                // Экземпляр карты доступен снаружи этого блока: он нужен окну
                // полноэкранного просмотра (KufViewer, режим mode: 'map').
                window.sightsMap = sightsMap;
                sightsMap.on('zoomend', syncSightsMapMarkerSizes);
                // На узких экранах кнопки масштаба не должны перекрывать открытую карточку.
                const markUserMove = () => { sightsUserMoved = true; sightsUserTouched = true; };
                sightsMap.on('dragstart', markUserMove);
                mapEl.addEventListener('pointerdown', markUserMove, { passive: true });
                mapEl.addEventListener('touchstart', markUserMove, { passive: true });
                mapEl.addEventListener('keydown', markUserMove);
                // Esc закрывает карточку объекта и возвращает фокус на его метку.
                mapEl.addEventListener('keydown', (e) => {
                    if (e.key !== 'Escape' || mapEl.classList.contains('kuf-viewer-map')) return;
                    const marker = Object.values(sightsMarkersMap).find(m => m.isPopupOpen());
                    if (!marker) return;
                    marker.closePopup();
                    const pin = marker.getElement();
                    if (pin) pin.focus({ preventScroll: true });
                });
                // Leaflet keeps a popup in the DOM for a 200 ms opacity fade.
                // During fade-in its inline target is already opacity: 1 while the
                // computed opacity can still be 0, so an invisible popup would
                // otherwise intercept marker clicks. Disable the whole subtree only
                // during the actual transition; restore entering popups on transitionend.
                const popupPointerStates = new WeakMap();
                const clearPopupPointerState = el => {
                    const state = popupPointerStates.get(el);
                    if (!state) return;
                    if (state.timer !== null) clearTimeout(state.timer);
                    if (state.onTransitionEnd) el.removeEventListener('transitionend', state.onTransitionEnd);
                    el.classList.remove(state.className);
                    popupPointerStates.delete(el);
                };
                const disablePopupPointerDuringTransition = (popup, className) => {
                    if (!sightsMap._fadeAnimated || !popup || typeof popup.getElement !== 'function') return;
                    const el = popup.getElement();
                    if (!el) return;
                    clearPopupPointerState(el);
                    el.classList.add(className);
                    const state = { className, timer: null, onTransitionEnd: null };
                    popupPointerStates.set(el, state);
                    // A leaving element is removed by Leaflet. Its class is cleared
                    // if the same popup reopens; no timer can re-enable a fading-out popup.
                    if (className === 'kuf-popup-leaving') return;
                    const finish = () => {
                        if (popupPointerStates.get(el) !== state) return;
                        if (state.timer !== null) clearTimeout(state.timer);
                        if (state.onTransitionEnd) el.removeEventListener('transitionend', state.onTransitionEnd);
                        el.classList.remove(className);
                        popupPointerStates.delete(el);
                    };
                    state.onTransitionEnd = event => {
                        if (event.target === el && event.propertyName === 'opacity') finish();
                    };
                    el.addEventListener('transitionend', state.onTransitionEnd);
                    state.timer = setTimeout(finish, 250);
                };
                sightsMap.on('popupopen', event => {
                    // Marker/cluster selection is user intent too. Pending initial
                    // fit timers must not close the chosen popup and yank the view.
                    sightsUserMoved = true;
                    mapEl.classList.add('sight-popup-open');
                    disablePopupPointerDuringTransition(event.popup, 'kuf-popup-entering');
                });
                sightsMap.on('popupclose', event => {
                    mapEl.classList.remove('sight-popup-open');
                    disablePopupPointerDuringTransition(event.popup, 'kuf-popup-leaving');
                });

                // Полностью локальный векторный PMTiles-пакет территории всех 30 объектов.
                // Данные до zoom 15; при большем зуме Leaflet/Protomaps масштабирует
                // имеющиеся тайлы. Это не появление новых деталей местного архива.
                sightsBaseLayer = createSightsBaseLayer();
                sightsBaseLayerKey = getSightsBaseLayerKey();
                if (sightsBaseLayer) {
                    watchSightsBaseLayer();
                    sightsBaseLayer.addTo(sightsMap);
                } else {
                    mapEl.classList.add('map-base-unavailable');
                    console.warn('Local PMTiles layer is unavailable; markers remain usable.');
                }

                // Колесо продолжает прокручивать страницу; масштаб карты меняется
                // кнопками +/−, клавиатурой или жестом на сенсорном экране.

                sightsMarkersLayer = L.layerGroup().addTo(sightsMap);
                renderSightsMapMarkers(currentMapFilter);
                // Первый вид — не центр с фиксированным зумом, а охват всех меток...
                // ...но только если в адресе не передан конкретный объект (v217).
                addSightsMapResetControl(sightsMap);
                const fitHome = function () {
                    // sightsFocusSightId — переход из планировщика: общий охват отменён,
                    // иначе он через 350/1200 мс сдёргивал камеру с выбранного объекта.
                    if (!sightsMap || sightsUserMoved || sightsFocusSightId) return;
                    sightsMap.invalidateSize({ pan: false });
                    fitSightsMapToObjects(sightsMap, false);
                };
                const initialView = function () {
                    if (!sightsMap) return;
                    if (sightsFocusSightId && (sightsUserTouched || applyFocusedSightsView(sightsFocusSightId, false))) return;
                    fitHome();
                };
                initialView();
                if (typeof requestAnimationFrame === 'function') requestAnimationFrame(initialView);
                setTimeout(initialView, 350);
                setTimeout(initialView, 1200);
                if (!sightsBaseLayer) setSightsMapLoadState('error');
                // После изменения размера контейнера Leaflet пересчитывает размер и видимые тайлы.
                if ('ResizeObserver' in window) {
                    let lastSize = '';
                    new ResizeObserver(() => {
                        const size = mapEl.clientWidth + 'x' + mapEl.clientHeight;
                        if (size !== lastSize) { lastSize = size; sightsMap.invalidateSize({ pan: false }); }
                    }).observe(mapEl);
                }
                return Promise.resolve(sightsMap);
            } catch (err) {
                console.warn('Map initialization notice:', err);
                if (sightsMap) { sightsMap.remove(); sightsMap = null; }
                setSightsMapLoadState('error');
                return Promise.resolve(null);
            }
        }

        /* Диагностика карты для будущих обращений: выполнить в консоли
           kufSightsMapDiagnose() и прислать вывод, если карта снова станет пустой. */
        window.kufSightsMapDiagnose = function () {
            const mapEl = document.getElementById('sights-leaflet-map');
            const notice = document.querySelector('.map-load-notice');
            let canvases = 0, painted = 0, tiles = 0;
            if (sightsBaseLayer && sightsBaseLayer._tiles) {
                const list = Object.values(sightsBaseLayer._tiles);
                tiles = list.length;
                list.forEach(t => {
                    const el = t && t.el;
                    const canvas = el && (el.tagName === 'CANVAS' ? el : (el.querySelector ? el.querySelector('canvas') : null));
                    if (!canvas) return;
                    canvases++;
                    try {
                        const ctx = canvas.getContext('2d', { willReadFrequently: true });
                        const data = ctx.getImageData(0, 0, Math.min(32, canvas.width), Math.min(32, canvas.height)).data;
                        for (let i = 3; i < data.length; i += 4) { if (data[i] !== 0) { painted++; break; } }
                    } catch (e) {}
                });
            }
            return {
                версия: (document.querySelector('meta[name="version"]') || {}).content || document.documentElement.dataset.build || 'не указана',
                картаСоздана: !!sightsMap,
                размерКарты: sightsMap ? sightsMap.getSize() : null,
                размерКонтейнера: mapEl ? [mapEl.clientWidth, mapEl.clientHeight] : null,
                архивЗагружен: !!sightsPmtilesArchive,
                библиотеки: { leaflet: typeof L, protomaps: typeof window.protomapsL, pmtiles: typeof window.pmtiles },
                тайлов: tiles,
                канвасов: canvases,
                сРисунком: painted,
                состояниеУведомления: notice ? notice.dataset.state : null,
                маркеров: document.querySelectorAll('.leaflet-marker-icon').length,
                тема: document.body.classList.contains('dark-theme') ? 'тёмная' : 'светлая',
                сезон: (document.body.className.match(/season-\w+/) || ['—'])[0]
            };
        };

        const SIGHTS_MAP_OVERVIEW_MARKER_SIZE = 26;
        const SIGHTS_MAP_DETAIL_MARKER_SIZE = 36;

        function getSightsMapMarkerSize() {
            return sightsMap && sightsMap.getZoom() >= 14
                ? SIGHTS_MAP_DETAIL_MARKER_SIZE
                : SIGHTS_MAP_OVERVIEW_MARKER_SIZE;
        }

        function createSightsMapMarkerIcon(sight, size) {
            const title = sight.title[currentLang] || '';
            const sizeClass = size === SIGHTS_MAP_OVERVIEW_MARKER_SIZE ? ' custom-map-pin--overview' : '';
            const iconHtml = '<div class="custom-map-pin' + sizeClass + '" title="' + title + '">' +
                (sight.icon || '📍') + '</div>';
            return L.divIcon({
                html: iconHtml,
                className: 'custom-map-pin-wrap',
                iconSize: [size, size],
                iconAnchor: [size / 2, size / 2],
                popupAnchor: [0, -(size / 2)]
            });
        }

        function syncSightsMapMarkerSizes() {
            if (!sightsMap) return;
            const size = getSightsMapMarkerSize();
            Object.values(sightsMarkersMap).forEach(function(marker) {
                if (!marker || marker._kufMarkerSize === size) return;
                marker.setIcon(createSightsMapMarkerIcon(marker._kufSightData, size));
                marker._kufMarkerSize = size;
                const element = marker.getElement();
                if (element) element.dataset.kufSightId = String(marker._kufSightData.id);
            });
        }

        function renderSightsMapMarkers(category) {
            if (!sightsMap || !sightsMarkersLayer) return;
            category = category || currentMapFilter || 'all';
            sightsMarkersLayer.clearLayers();
            sightsMarkersMap = {};

            const dict = (typeof i18n !== 'undefined' && i18n[currentLang]) ? i18n[currentLang] : {};
            const popupBtnLabel = dict.mapPopupMore || ((currentLang === 'ru') ? 'Подробнее в каталоге' : 'View in Catalog');

            sightsData.forEach(function(s) {
                if (!s.lat || !s.lon) return;

                // Фильтрация
                if (category !== 'all') {
                    if (category === 'architecture' && s.cat !== 'architecture') return;
                    if (category === 'monuments' && s.cat !== 'monuments') return;
                    if (category === 'nature' && s.cat !== 'nature') return;
                    if (category === 'engineering' && s.cat !== 'engineering') return;
                }

                const lat = parseFloat(s.lat);
                const lon = parseFloat(s.lon);

                const markerSize = getSightsMapMarkerSize();
                const customIcon = createSightsMapMarkerIcon(s, markerSize);
                const marker = L.marker([lat, lon], {
                    icon: customIcon,
                    keyboard: true,
                    title: (s.title[currentLang] || ''),
                    alt: (s.title[currentLang] || ''),
                    riseOnHover: true,
                    riseOffset: 1400,
                    zIndexOffset: 0
                });
                marker._kufSightData = s;
                marker._kufMarkerSize = markerSize;

                const catLabel = s.style ? s.style[currentLang] : (s.cat || '');
                const popupHtml = '<div class="map-popup-card">' +
                    '<div class="map-popup-header">' +
                        '<span class="map-popup-icon">' + (s.icon || '🏛️') + '</span>' +
                        '<div class="map-popup-header-content">' +
                            '<div class="map-popup-badge">' + (s.year ? localizeSightYear(s.year) + ' • ' : '') + catLabel + '</div>' +
                            '<div class="map-popup-title">' + (s.title[currentLang] || '') + '</div>' +
                        '</div>' +
                    '</div>' +
                    '<div class="map-popup-desc">' + (s.desc[currentLang] || '') + '</div>' +
                    '<button type="button" class="map-popup-btn" data-focus-sight="' + s.id + '">' +
                        '<span>' + popupBtnLabel + '</span>' +
                    '</button>' +
                '</div>';

                marker.bindPopup(popupHtml, { maxWidth: 330, minWidth: 0, autoPanPadding: [12, 12] });
                marker.on('popupopen', function() { marker.setZIndexOffset(1400); });
                marker.on('popupclose', function() { marker.setZIndexOffset(0); });
                marker.on('click keypress', function(e) {
                    if (e.type === 'keypress' && !(e.originalEvent && e.originalEvent.key === 'Enter')) return;
                    if (typeof trackMapExplore === 'function') trackMapExplore(s.id);
                });
                sightsMarkersLayer.addLayer(marker);
                const markerElement = marker.getElement();
                if (markerElement) markerElement.dataset.kufSightId = String(s.id);
                sightsMarkersMap[s.id] = marker;
            });
        }

        function showAllSightsMarkers() {
            currentMapFilter = 'all';
            document.querySelectorAll('.map-filter-btn').forEach(btn => {
                const active = btn.getAttribute('data-cat') === 'all';
                btn.classList.toggle('active', active);
                btn.setAttribute('aria-pressed', String(active));
            });
            renderSightsMapMarkers('all');
        }

        function getSightsMapFitOptions(map, animate) {
            const container = map && map.getContainer ? map.getContainer() : null;
            const frame = container && container.closest ? container.closest('.sights-leaflet-frame') : null;
            const expandButton = frame ? frame.querySelector('.sights-map-zoom-btn') : null;
            const expandVisible = expandButton && !expandButton.hidden && window.getComputedStyle(expandButton).display !== 'none';
            return {
                paddingTopLeft: [30, 30],
                // Reserve the actual bottom control band, plus marker radius and
                // a small gap. In the fullscreen viewer only attribution remains.
                paddingBottomRight: [30, expandVisible ? 96 : 56],
                maxZoom: 15,
                animate: !!animate,
                // A same-zoom fit can otherwise become panBy(0), leaving the
                // rounded center after invalidateSize. Force Leaflet's exact
                // synchronous reset for home fits; animated fits keep their path.
                reset: !animate,
                duration: animate ? 0.45 : 0
            };
        }

        window.filterSightsMap = async function(category) {
            currentMapFilter = category;
            sightsUserMoved = true;      // явный фильтр отменяет отложенный initial fit
            sightsFocusSightId = null;   // v217: фильтр по категориям — это снова общий вид
            document.querySelectorAll('.map-filter-btn').forEach(btn => {
                const active = btn.getAttribute('data-cat') === category;
                btn.classList.toggle('active', active);
                btn.setAttribute('aria-pressed', String(active));
            });
            if (!sightsMap) await initSightsMap();
            // Последний выбранный фильтр имеет приоритет, даже при медленной загрузке.
            if (!sightsMap || currentMapFilter !== category) return;
            sightsMap.closePopup();
            renderSightsMapMarkers(category);
            sightsMap.invalidateSize({ pan: false });
            const points = Object.values(sightsMarkersMap).map(marker => marker.getLatLng());
            if (points.length) {
                allowSightsOverview();
                sightsMap.fitBounds(L.latLngBounds(points), getSightsMapFitOptions(sightsMap, false));
            }
        };

        /* Единый «домашний» вид карты: все 30 объектов — и центр города, и
           загородные метки (виадуки в сторону Пудлингового на юге). */
        function allowSightsOverview() {
            if (!sightsMap || !window.KufSightsMapTheme) return;
            const all = L.latLngBounds(sightsData.map(s => [parseFloat(s.lat), parseFloat(s.lon)]));
            window.KufSightsMapTheme.allowFit(sightsMap, all, getSightsMapFitOptions(sightsMap, false));
        }

        function fitSightsMapToObjects(map, animate) {
            if (!map || typeof L === 'undefined') return false;
            const points = sightsData
                .filter(s => s && s.lat && s.lon)
                .map(s => [parseFloat(s.lat), parseFloat(s.lon)]);
            if (!points.length) return false;
            try { map.closePopup(); } catch (e) {}
            // Страховка: общий охват должен считаться без привязки к целым уровням.
            try { map.options.zoomSnap = 0; } catch (e) {}
            allowSightsOverview();
            map.fitBounds(L.latLngBounds(points), getSightsMapFitOptions(map, animate));
            return true;
        }
        window.fitSightsMapToObjects = fitSightsMapToObjects;

        /* v217: камера на конкретном объекте и открытая карточка-балун.
           Возвращает true, если объект найден и вид применён: в этом случае
           стартовый fitBounds по всем 30 объектам не выполняется. */
        function applyFocusedSightsView(id, animate) {
            if (!sightsMap || typeof L === 'undefined') return false;
            let marker = sightsMarkersMap[id];
            if (!marker && currentMapFilter !== 'all') {
                // Объект скрыт активным фильтром категории — показываем все метки.
                showAllSightsMarkers();
                marker = sightsMarkersMap[id];
            }
            if (!marker) return false;
            const latLng = marker.getLatLng();
            let opened = false;
            const openCard = function () {
                if (opened) return;
                opened = true;
                try { marker.openPopup(); } catch (e) {}
            };
            try {
                const size = sightsMap.getSize();
                if (!size || !size.x || !size.y) sightsMap.invalidateSize({ pan: false });
                sightsMap.once('moveend', openCard);
                sightsMap.setView(latLng, 16, { animate: !!animate, duration: animate ? 0.6 : 0 });
                // Страховка: если moveend не придёт (нулевой зум/скрытый контейнер),
                // карточка всё равно откроется.
                window.setTimeout(openCard, animate ? 700 : 80);
            } catch (e) {
                openCard();
            }
            return true;
        }

        window.resetSightsMapView = function(animate) {
            const run = function () {
                if (!sightsMap) return;
                showAllSightsMarkers();
                sightsMap.invalidateSize({ pan: false });
                sightsUserMoved = false;
                sightsFocusSightId = null;   // v217: человек сам попросил общий вид
                fitSightsMapToObjects(sightsMap, animate !== false);
            };
            if (!sightsMap) return initSightsMap().then(run);
            return run();
        };

        function getCatalogStickyOffset() {
            const header = document.querySelector('.header-wrapper');
            const headerBottom = header ? header.getBoundingClientRect().bottom : 48;
            return Math.max(58, Math.min(120, Math.ceil(headerBottom + 10)));
        }

        function scrollToCatalogSection(behavior) {
            const section = document.getElementById('sights');
            if (!section) return false;
            const top = Math.max(0, section.getBoundingClientRect().top + window.scrollY - getCatalogStickyOffset());
            window.scrollTo({ top, behavior: behavior || getScrollBehavior() });
            return true;
        }

        window.focusSightFromMap = function(id) {
            const wasFullscreen = !!(sightsMapViewer && sightsMapViewer.isOpen());
            // Каталог должен открыться после закрытия fullscreen viewer, а не под ним.
            if (wasFullscreen) sightsMapViewer.close();
            if (typeof selectSight === 'function') {
                selectSight(id, false);
            }
            // Keep the section heading, selector and selected card together below the sticky header.
            scrollToCatalogSection(getScrollBehavior());
            if (wasFullscreen) {
                // Не оставляем keyboard focus на карте, которая теперь ниже viewport.
                const trigger = document.getElementById('sights-custom-trigger');
                if (trigger) {
                    try { trigger.focus({ preventScroll: true }); } catch (e) { trigger.focus(); }
                }
            }
        };

        let pendingSightPopup = null;

        function syncSightsMapWithSight(id) {
            // Флаг sightsFocusSightId здесь НЕ ставим: выбрать карточку в каталоге —
            // не то же самое, что прийти по ссылке «показать этот объект на карте».
            // Иначе обычная загрузка (#sights без ?sight=) открывалась бы не обзором.
            if (!sightsMap || !sightsMarkersMap[id]) return;
            const marker = sightsMarkersMap[id];
            const latLng = marker.getLatLng();
            // При быстром перелистывании открывается только карточка последнего объекта.
            if (pendingSightPopup) sightsMap.off('moveend', pendingSightPopup);
            pendingSightPopup = () => {
                sightsMap.off('moveend', pendingSightPopup);
                pendingSightPopup = null;
                if (sightsMarkersMap[id] === marker && marker._map) marker.openPopup();
            };
            // В системе включено «Уменьшить движение»: без перелёта.
            if (getScrollBehavior() === 'auto' || !L.Browser.any3d) {
                sightsMap.on('moveend', pendingSightPopup);
                sightsMap.setView(latLng, 16, { animate: false });
            } else {
                // Начало перелёта прерывает прежнее движение и само шлёт moveend: ждём следующий.
                sightsMap.flyTo(latLng, 16, { animate: true, duration: 1.0 });
                sightsMap.on('moveend', pendingSightPopup);
            }
        }


        function renderLegalStatusPill(sight) {
            if (!sight.legalStatus || !sight.legalStatus[currentLang]) return '';
            if (!sight.registryId) {
                return `<span class="sight-meta-pill">⚖️ ${currentLang === 'ru' ? 'Объект культурного наследия' : 'Cultural heritage site'}</span>`;
            }
            const shortText = sight.id === 'watchtower'
                ? (currentLang === 'ru' ? 'Часовня — ОКН регионального значения' : 'Chapel — regional heritage site')
                : (currentLang === 'ru' ? 'ОКН регионального значения' : 'Regional cultural heritage site');
            const visibleText = `⚖️ ${shortText}`;
            const actionText = currentLang === 'ru'
                ? `Показать реестровый номер объекта: ${sight.registryId}`
                : `Show the registry number: ${sight.registryId}`;
            const aria = `${visibleText} — ${actionText}`;
            return `<button type="button" class="sight-meta-pill registry-pill" data-registry-id="${sight.registryId}" data-short-text="${shortText}" aria-expanded="false" aria-label="${aria}" title="${aria}">${visibleText}</button>`;
        }

        window.toggleRegistryNumber = function(button) {
            const expanded = button.getAttribute('aria-expanded') !== 'true';
            button.setAttribute('aria-expanded', String(expanded));
            const shortText = button.dataset.shortText || '';
            const registryId = button.dataset.registryId || '';
            const visibleText = expanded ? `⚖️ ${shortText} • № ${registryId}` : `⚖️ ${shortText}`;
            const actionText = expanded
                ? (currentLang === 'ru' ? `Скрыть реестровый номер объекта: ${registryId}` : `Hide the registry number: ${registryId}`)
                : (currentLang === 'ru' ? `Показать реестровый номер объекта: ${registryId}` : `Show the registry number: ${registryId}`);
            const aria = `${visibleText} — ${actionText}`;
            button.textContent = visibleText;
            button.setAttribute('aria-label', aria);
            button.setAttribute('title', aria);
        };

        function selectSight(id, shouldScroll = false, options = {}) {
            let sight;
            let sightIndex;
            if (typeof id === 'number') {
                sightIndex = Math.max(0, Math.min(id, sightsData.length - 1));
                sight = sightsData[sightIndex];
                currentSightId = sight.id;
            } else {
                currentSightId = id;
                sight = sightsData.find(s => s.id === id) || sightsData[0];
                sightIndex = sightsData.findIndex(s => s.id === sight.id);
            }

            // Sync dropdown selector
            const selectDropdown = document.getElementById('sights-select-dropdown');
            if (selectDropdown && selectDropdown.value !== id) {
                selectDropdown.value = id;
            }
            if (typeof updateSightsCustomTrigger === 'function') {
                updateSightsCustomTrigger();
            }
            if (typeof syncSightsCustomMenuSelection === 'function') {
                syncSightsCustomMenuSelection();
            }
            syncSightsGridSelection();

            // Render showcase card
            const showcase = document.getElementById('sight-showcase');
            if (!showcase) return;

            const dict = i18n[currentLang];
            const btnMapText = dict.btnOpenMap || ((currentLang === 'ru') ? '📍 Открыть на Яндекс.Картах' : '📍 Open in Yandex Maps');
            const counterText = (currentLang === 'ru')
                ? `Объект ${sightIndex + 1} из ${sightsData.length}`
                : `Object ${sightIndex + 1} of ${sightsData.length}`;

            // Меняем только цветовую категорию. Присваивание className здесь
            // стирало reveal-on-scroll/is-visible и отключало плавное появление.
            Array.from(showcase.classList).forEach(function (className) {
                if (className.indexOf('cat-') === 0) showcase.classList.remove(className);
            });
            showcase.classList.add('cat-' + (sight.cat || 'architecture'));

            const btnSiteMapText = (currentLang === 'ru') ? '🗺️ На карте сайта' : '🗺️ View on Site Map';

            showcase.innerHTML = `
                <div class="sight-showcase-body sight-showcase-body--full sight-fade-in">
                    <div class="sight-showcase-top">
                        <div class="sight-showcase-meta">
                            <span class="sight-meta-pill">📍 ${counterText}</span>
                            <span class="sight-meta-pill">🗓️ ${localizeSightYear(sight.year)}</span>
                            <span class="sight-meta-pill">🎨 ${sight.style[currentLang]}</span>
                            ${(sight.siteLabel && sight.siteLabel[currentLang]) ? `<span class="sight-meta-pill">⭐ ${sight.siteLabel[currentLang]}</span>` : ''}
                            ${renderLegalStatusPill(sight)}
                        </div>
                        <h3 class="sight-showcase-title">${sight.icon} ${sight.title[currentLang]}</h3>
                        <div class="sight-showcase-main${sight.photo ? ' has-photo' : ''}">${renderSightPhoto(sight)}
                        <div class="sight-showcase-text">
                        <p class="sight-showcase-desc">${sight.desc[currentLang]}</p>
                        <div class="sight-showcase-fact">
                            <div class="sight-fact-header">
                                <span class="sight-fact-icon">💡</span>
                                <strong class="sight-fact-label">${currentLang === 'ru' ? 'Исторический факт' : 'Historical Fact'}</strong>
                            </div>
                            <p class="sight-fact-text">${sight.fact[currentLang]}</p>
                        </div>
                        <div class="sight-showcase-address">
                            <span>📍</span> <span>${sight.address[currentLang]}</span>
                        </div>
                        </div>
                        </div>
                    </div>
                    <div class="sight-showcase-footer">
                        <div class="sight-showcase-actions">
                            <button type="button" class="btn-sight-site-map" data-site-map-sight="${sight.id}" title="${currentLang === 'ru' ? 'Показать этот объект на интерактивной карте ниже' : 'Show this place on the interactive map below'}">
                                ${btnSiteMapText}
                            </button>
                            <button type="button" class="btn-map-universal" data-open-sight-map="${sightIndex}" title="${currentLang === 'ru' ? 'Построить точный маршрут в приложении Яндекс.Карты' : 'Open in Yandex Maps navigator'}">
                                🧭 ${btnMapText.replace('📍 ', '')}
                            </button>
                        </div>
                    </div>
                </div>
            `;

            // Файл не загрузился: карточка остаётся целой, просто без снимка.
            const photoImage = showcase.querySelector('.sight-photo img');
            if (photoImage) photoImage.addEventListener('error', () => {
                const main = photoImage.closest('.sight-showcase-main');
                photoImage.closest('.sight-photo').remove();
                if (main) main.classList.remove('has-photo');
            }, { once: true });

            if (shouldScroll) {
                showcase.scrollIntoView({ behavior: getScrollBehavior(), block: 'start' });
            }

            // Синхронизация с интерактивной картой. Deep link из попапа
            // планировщика на витрину выбирает карточку, но не перемещает камеру.
            if (options.syncMap !== false && typeof syncSightsMapWithSight === 'function') {
                syncSightsMapWithSight(sight.id);
            }

            // Трекинг прогресса для Паспорта исследователя
            if (typeof trackSightExplored === 'function') {
                trackSightExplored(sight.id);
            }
        }

        // =========================================================================


        // =========================================================================
        function bindIndexEvents() {
            const on = (id, ev, fn) => {
                const el = document.getElementById(id);
                if (el) el.addEventListener(ev, fn);
                return el;
            };
            const isActivateKey = (e) => e.key === 'Enter' || e.key === ' ';

            // Общие ссылки плавной прокрутки в шапке и первом экране (кроме мобильного меню)
            document.addEventListener('click', (e) => {
                const topLink = e.target.closest('a[data-scroll-top]');
                if (topLink) {
                    e.preventDefault();
                    window.scrollTo({ top: 0, behavior: getScrollBehavior() });
                    return;
                }
                const targetLink = e.target.closest('a[data-scroll-target]');
                if (targetLink && !e.target.closest('#mobile-nav-panel')) {
                    e.preventDefault();
                    scrollToSection(targetLink.dataset.scrollTarget);
                }
            });

            // v217: обычные якорные ссылки (skip-link в подвале, ссылки без
            // data-scroll-target) тоже ведут плавно и не оставляют #hash в адресе.
            // Ссылки с data-scroll-target / data-scroll-top обрабатываются выше,
            // skip-link оставляем нативным: он переносит фокус в содержимое.
            document.addEventListener('click', (e) => {
                if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
                const link = e.target.closest('a[href^="#"]');
                if (!link || link.classList.contains('skip-link')) return;
                if (link.dataset.scrollTarget || link.dataset.scrollTop || link.dataset.mobileTarget) return;
                const rawId = (link.getAttribute('href') || '').slice(1);
                if (!rawId || SECTION_HASH_IDS.indexOf(rawId) === -1) return;
                e.preventDefault();
                scrollToSection(rawId === 'map' ? 'sights-map-card' : rawId);
                kufClearAddressAnchor();
            });

            // Шапка и модальное окно погоды
            on('weather-pill', 'click', openWeatherModal);
            on('mobile-menu-btn', 'click', toggleMobileMenu);
            on('achieve-btn', 'click', () => {
                if (typeof openPassportModal !== 'function') {
                    document.addEventListener('kuf:quiz-ready', function openWhenReady() {
                        if (typeof openPassportModal === 'function') openPassportModal();
                    }, { once: true });
                    if (typeof window.kufLoadQuiz === 'function') window.kufLoadQuiz();
                }
            });
            on('weather-modal-backdrop', 'click', handleWeatherBackdropClick);
            on('btn-close-weather', 'click', closeWeatherModal);
            on('btn-refresh-weather', 'click', refreshWeatherWithAnimation);

            // Мобильная панель навигации
            on('mobile-nav-panel', 'click', (e) => {
                if (e.target.closest('.mobile-close-btn')) {
                    closeMobileMenu();
                    return;
                }
                if (e.target.closest('a[data-mobile-passport]')) {
                    e.preventDefault();
                    openMobilePassport();
                    return;
                }
                const navLink = e.target.closest('a.mobile-nav-link[data-mobile-target]');
                if (navLink) {
                    handleMobileNavClick(e, navLink.dataset.mobileTarget);
                }
            });

            // Лента времени и карточки эпох
            on('timeline-prev-btn', 'click', () => scrollTimelineTrack(-1));
            on('timeline-next-btn', 'click', () => scrollTimelineTrack(1));
            on('timeline-scroll-container', 'click', (e) => {
                const btn = e.target.closest('.time-btn[data-index]');
                if (btn) {
                    const idx = parseInt(btn.dataset.index, 10);
                    openEvent(idx, 'event' + (idx + 1), true);
                }
            });
            on('events-container', 'click', (e) => {
                const mapBtn = e.target.closest('.btn-open-map[data-open-timeline-map]');
                if (mapBtn) {
                    openTimelineEventMap(parseInt(mapBtn.dataset.openTimelineMap, 10));
                    return;
                }
                const stepBtn = e.target.closest('.btn-step-nav[data-step-event]');
                if (stepBtn && !stepBtn.disabled) {
                    stepEvent(parseInt(stepBtn.dataset.stepEvent, 10));
                }
            });

            // Выпадающий список достопримечательностей в шапке
            on('nav-sights-dropdown-list', 'click', (e) => {
                const link = e.target.closest('.nav-dropdown-link[data-sight-id]');
                if (link) selectSight(link.dataset.sightId, true);
            });

            // Каталог 30 объектов: фильтры, селектор, витрина и интерактивная карта
            on('sights-grid', 'click', (e) => {
                const tile = e.target.closest('.sight-tile[data-grid-sight]');
                if (tile) selectSight(tile.dataset.gridSight, true);
            });
            // Витрина каталога свёрнута по умолчанию: кнопка разворачивает и сворачивает её.
            on('sights-grid-toggle', 'click', () => {
                const grid = document.getElementById('sights-grid');
                const btn = document.getElementById('sights-grid-toggle');
                if (!grid || !btn) return;
                const willOpen = grid.hidden;
                grid.hidden = !willOpen;
                btn.classList.toggle('is-open', willOpen);
                btn.setAttribute('aria-expanded', String(willOpen));
            });
            // Горизонтальную витрину на компьютере листают колесом мыши без Shift:
            // вертикального хода у неё нет, а Shift+колесо остаётся для страниц-фреймов.
            const sightsGridWheel = document.getElementById('sights-grid');
            if (sightsGridWheel) {
                sightsGridWheel.addEventListener('wheel', (e) => {
                    if (e.shiftKey || e.altKey || e.ctrlKey || e.metaKey || e.deltaY === 0) return;
                    const grid = e.currentTarget;
                    if (grid.scrollWidth <= grid.clientWidth + 1) return;
                    e.preventDefault();
                    grid.scrollLeft += e.deltaY;
                }, { passive: false });
            }
            on('sights-cat-filter-tabs', 'click', (e) => {
                const tab = e.target.closest('.sights-cat-tab[data-cat]');
                if (tab) filterSightsCategory(tab.dataset.cat);
            });
            const sightsControls = document.querySelector('.sights-menu-controls');
            if (sightsControls) {
                sightsControls.addEventListener('click', (e) => {
                    const stepBtn = e.target.closest('.sights-nav-btn[data-step-sight]');
                    if (stepBtn) stepSight(parseInt(stepBtn.dataset.stepSight, 10));
                });
            }
            on('sights-custom-trigger', 'click', toggleSightsCustomMenu);
            on('sights-search-input', 'input', (e) => onSightsSearchInput(e.target.value));
            on('sights-search-clear-btn', 'click', clearSightsSearch);
            on('sights-select-dropdown', 'change', (e) => selectSight(e.target.value, false));

            const sightsOptsList = document.getElementById('sights-custom-options-list');
            if (sightsOptsList) {
                sightsOptsList.addEventListener('click', (e) => {
                    const opt = e.target.closest('.sights-custom-opt-item[data-id]');
                    if (opt) chooseCustomSight(opt.dataset.id);
                });
                sightsOptsList.addEventListener('keydown', (e) => {
                    const opt = e.target.closest('.sights-custom-opt-item[data-id]');
                    if (!opt) return;
                    if (isActivateKey(e)) {
                        e.preventDefault();
                        chooseCustomSight(opt.dataset.id);
                    } else if (e.key === 'Escape') {
                        closeSightsCustomMenu();
                        document.getElementById('sights-custom-trigger')?.focus();
                    }
                });
            }

            on('sight-showcase', 'click', (e) => {
                const regBtn = e.target.closest('.registry-pill');
                if (regBtn) {
                    toggleRegistryNumber(regBtn);
                    return;
                }
                const siteMapBtn = e.target.closest('.btn-sight-site-map[data-site-map-sight]');
                if (siteMapBtn) {
                    scrollToSiteMapAndFocus(siteMapBtn.dataset.siteMapSight);
                    return;
                }
                const yandexBtn = e.target.closest('.btn-map-universal[data-open-sight-map]');
                if (yandexBtn) {
                    openSightMap(parseInt(yandexBtn.dataset.openSightMap, 10));
                }
            });

            const mapResetBtn = document.querySelector('.sights-map-btn-reset');
            if (mapResetBtn) mapResetBtn.addEventListener('click', resetSightsMapView);
            on('sights-map-filter-bar', 'click', (e) => {
                const filterBtn = e.target.closest('.map-filter-btn[data-cat]');
                if (filterBtn) filterSightsMap(filterBtn.dataset.cat);
            });
            on('sights-leaflet-map', 'click', (e) => {
                const popupBtn = e.target.closest('.map-popup-btn[data-focus-sight]');
                if (popupBtn) focusSightFromMap(popupBtn.dataset.focusSight);
            });

            // Туристические маршруты, памятка, планировщик CTA и PWA
            const routesGrid = document.querySelector('#routes .routes-grid');
            if (routesGrid) {
                routesGrid.addEventListener('click', (e) => {
                    const btn = e.target.closest('.btn-route-timeline[data-timeline-idx][data-timeline-id]');
                    if (btn) jumpToTimelineEvent(parseInt(btn.dataset.timelineIdx, 10), btn.dataset.timelineId);
                    const point = e.target.closest('.route-point[data-route-sight]');
                    if (point) selectSight(point.dataset.routeSight, true);
                });
            }
            const guideGrid = document.querySelector('#guide .guide-grid');
            if (guideGrid) {
                guideGrid.addEventListener('click', (e) => {
                    const btn = e.target.closest('.guide-item-action-btn');
                    if (!btn) return;
                    e.stopPropagation();
                    if (btn.dataset.mapUrl) {
                        openMapLocation(btn.dataset.mapLat, btn.dataset.mapLon, btn.dataset.mapRu, btn.dataset.mapEn, btn.dataset.mapUrl);
                    } else if (btn.dataset.scrollSection) {
                        scrollToSection(btn.dataset.scrollSection, parseInt(btn.dataset.scrollOffset || '85', 10));
                    } else if (btn.dataset.extUrl) {
                        window.open(btn.dataset.extUrl, '_blank', 'noopener,noreferrer');
                    }
                });
            }
            const plannerCtaBtn = document.querySelector('.planner-cta-btn');
            if (plannerCtaBtn) {
                plannerCtaBtn.addEventListener('click', () => {
                    if (typeof trackPlannerOpen === 'function') trackPlannerOpen();
                });
            }
            on('btn-install-pwa', 'click', handlePwaInstallClick);

            // Баннер согласия на использование cookie
            const cookieBanner = document.getElementById('cookie-banner');
            if (cookieBanner) {
                cookieBanner.addEventListener('click', (e) => {
                    if (e.target.closest('.cookie-btn-accept')) acceptCookies();
                });
            }
        }

        /* ==========================================================================
           ПОРЦИОННОЕ ПОСТРОЕНИЕ КАТАЛОГА
           Тяжёлые части страницы (лента эпох, выпадающие списки, список объектов,
           карточка объекта, появление при прокрутке) строятся разными задачами.
           Суммарная работа та же, но нет одного длинного такта: интерфейс
           реагирует на клики, как только отрисован первый экран.
           ========================================================================== */
        let catalogRenderQueue = [];
        let catalogRenderTimer = null;
        function runCatalogQueueNow() {
            // Доделать оставшееся синхронно (нужно перед печатью и при переходе по ссылке).
            while (catalogRenderQueue.length) {
                const step = catalogRenderQueue.shift();
                try { step(); } catch (e) { console.error('Построение каталога:', e); }
            }
        }
        function renderCatalogInStages(initialSightId) {
            const eventIndex = (typeof currentEventIndex !== 'undefined' ? currentEventIndex : 0);
            catalogRenderQueue = [
                function () { buildTimelineNav(); },
                function () { openEvent(eventIndex, 'event' + (eventIndex + 1)); },
                function () { renderNavSightsDropdown(); },
                function () { renderSightsSelector(); },
                function () { selectSight(initialSightId || 'kazachya-izba'); },
                function () { initScrollReveal(); }
            ];
            const tick = function () {
                catalogRenderTimer = null;
                const step = catalogRenderQueue.shift();
                if (step) {
                    try { step(); } catch (e) { console.error('Построение каталога:', e); }
                }
                if (catalogRenderQueue.length) catalogRenderTimer = setTimeout(tick, 0);
                else {
                    try { window.dispatchEvent(new Event('kuf:catalog-ready')); } catch (e) {}
                }
            };
            // Первую порцию — сразу после отрисовки первого экрана.
            if (window.requestAnimationFrame) requestAnimationFrame(function () { catalogRenderTimer = setTimeout(tick, 0); });
            else catalogRenderTimer = setTimeout(tick, 0);
        }
        window.kufFlushCatalogRender = function () {
            if (catalogRenderTimer) { clearTimeout(catalogRenderTimer); catalogRenderTimer = null; }
            runCatalogQueueNow();
        };
        if (typeof window !== 'undefined' && window.addEventListener) {
            window.addEventListener('beforeprint', function () {
                if (typeof window.kufFlushCatalogRender === 'function') window.kufFlushCatalogRender();
            });
            // Ctrl+P сбрасывал прокрутку страницы на начало: запоминаем позицию
            // перед печатью и возвращаем её после закрытия диалога печати.
            window.addEventListener('beforeprint', function () {
                if (typeof window.__kufScrollY === 'undefined') window.__kufScrollY = window.scrollY;
            });
            window.addEventListener('afterprint', function () {
                if (typeof window.__kufScrollY === 'number') {
                    window.scrollTo(0, window.__kufScrollY);
                    window.__kufScrollY = undefined;
                }
            });
        }

        document.addEventListener('DOMContentLoaded', function () {
            bindIndexEvents();
            resolvePwaHintPlatform();
            // Поддержка прямого перехода к конкретной достопримечательности из планировщика (?sight=...)
            let requestedSightId = null;
            try {
                const candidateSight = new URLSearchParams(window.location.search).get('sight');
                if (candidateSight && Array.isArray(sightsData) && sightsData.some(s => s.id === candidateSight)) {
                    requestedSightId = candidateSight;
                }
            } catch (e) {}

            // v217: стартовый якорь запоминаем ДО любой чистки адреса — иначе
            // после ?sight=…#sights-map-card прокрутка к карте не выполнится.
            const initialHashSection = window.location.hash.slice(1);

            // Язык ставим сразу: он нужен для правильного первого экрана.
            // Инициализация языка (автоматически рассчитывает возраст города)
            setLanguage(currentLang, { skipCatalogRender: true });

            // Каталог (23 эпохи + 30 объектов + выпадающие списки) строим отдельными
            // короткими задачами: раньше всё это шло одним тактом ~0,45 с и давало
            // длинную блокирующую задачу (TBT). Прямая ссылка внутрь страницы
            // (?sight=…, #sights, #timeline) строится синхронно, как раньше,
            // чтобы прокрутка и выделение объекта сработали сразу.
            const hasRequestedSight = !!(typeof requestedSightId === 'string' && requestedSightId);
            const requestsMapFocus = initialHashSection === 'sights-map-card' ||
                initialHashSection === 'map' || initialHashSection === 'sights' || !initialHashSection;
            // Ссылки из попапа каталога можно направлять прямо на витрину объекта
            // (#sight-showcase), не перескакивая на карту. Старые ссылки с #sights,
            // #map или #sights-map-card сохраняют прежний переход к метке.
            if (hasRequestedSight) {
                if (requestsMapFocus) sightsFocusSightId = requestedSightId;
                kufClearAddressAnchor();
            }
            const hashSection = window.location.hash.slice(1);
            // ?kufsync=1 — служебный флаг: строить каталог синхронно (как до оптимизации).
            // Нужен для честного сравнения «одним тактом» и «порциями» на одном и том же коде.
            const forceSyncRender = /[?&]kufsync=1/.test(window.location.search);
            const deepLinkNeedsCatalog = forceSyncRender || hasRequestedSight ||
                hashSection === 'sights' || hashSection === 'sight-showcase' || hashSection === 'timeline' || hashSection === 'map' || hashSection === 'sights-map-card';
            const catalogCardDeepLink = hasRequestedSight && initialHashSection === 'sight-showcase';
            if (deepLinkNeedsCatalog) {
                buildTimelineNav();
                openEvent(typeof currentEventIndex !== 'undefined' ? currentEventIndex : 0, 'event' + ((typeof currentEventIndex !== 'undefined' ? currentEventIndex : 0) + 1));
                renderNavSightsDropdown();
                renderSightsSelector();
                selectSight(requestedSightId || 'kazachya-izba', false, { syncMap: !catalogCardDeepLink });
                initScrollReveal();
            } else {
                renderCatalogInStages(requestedSightId || 'kazachya-izba');
            }

            // Инициализация динамического возраста города
            updateCityAge();

            // Плавное появление при прокрутке запускается в конце построения каталога
            // (см. renderCatalogInStages) или сразу в синхронной ветке — иначе новые
            // карточки остались бы без анимации появления.

            // Инициализация темы оформления (сезона):
            // По умолчанию стоит 'auto' (по календарю).
            // Если пользователь ранее выбрал другую тему — восстанавливаем её из localStorage.
            const savedSeasonChoice = safeStorageGet('krasnoufimsk_season', null) || safeStorageGet('kuf_season_theme', 'auto');
            const validSeasons = ['winter', 'spring', 'summer', 'autumn'];
            if (savedSeasonChoice && validSeasons.includes(savedSeasonChoice)) {
                setSeasonTheme(savedSeasonChoice, false);
            } else {
                const natSeason = getNaturalSeason();
                setSeasonTheme(natSeason, true);
            }

            // Первичный запрос актуальной погоды и прогноза Красноуфимска.
            // v216: внешний API (met.no / open-meteo) не должен конкурировать за канал
            // с CSS и шрифтами первого экрана — уходим в свободное время после load.
            (function scheduleWeatherFetch() {
                const run = function () { try { fetchKrasnoufimskWeather(); } catch (e) {} };
                const start = function () {
                    if ('requestIdleCallback' in window) window.requestIdleCallback(run, { timeout: 2500 });
                    else window.setTimeout(run, 800);
                };
                if (document.readyState === 'complete') start();
                else window.addEventListener('load', start);
            })();

            // Ссылки из планировщика и со страницы 404 ведут к соответствующему разделу, а не к началу страницы.
            const hashTargetMap = {
                timeline: 'timeline-top-marker',
                map: 'sights-map-card'
            };
            const validSectionHashes = new Set(['intro', 'timeline', 'sights', 'sight-showcase', 'sights-map-card', 'map', 'routes', 'guide', 'quiz']);
            // v217: адрес чистится в самом начале обработчика (см. ?sight=), поэтому
            // стартовый якорь (initialHashSection) запомнен выше и используется дальше.
            const scrollToInitialHashSection = (explicitHash) => {
                const targetHash = typeof explicitHash === 'string' ? explicitHash : window.location.hash.slice(1);
                if (!validSectionHashes.has(targetHash)) return;
                const resolvedId = hashTargetMap[targetHash] || targetHash;
                const catalogDeepLink = resolvedId === 'sight-showcase' && !!requestedSightId;
                const target = document.getElementById(catalogDeepLink ? 'sights' : resolvedId);
                if (!target) return;
                if (catalogDeepLink) {
                    // Start at the section, not at the card: heading, selector and card remain visible.
                    scrollToCatalogSection('instant');
                } else {
                    const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - 85);
                    window.scrollTo({ top, behavior: 'instant' });
                }
                if (requestedSightId && (resolvedId === 'sights-map-card' || resolvedId === 'sights')) {
                    if (typeof scrollToSiteMapAndFocus === 'function') {
                        scrollToSiteMapAndFocus(requestedSightId);
                    }
                }
                // v217: якорь сработал — убираем его, чтобы F5 открывал страницу сверху
                kufClearAddressAnchor();
            };
            if (validSectionHashes.has(initialHashSection)) {
                const runInitialScroll = () => scrollToInitialHashSection(initialHashSection);
                // Каталог и шрифты могут достроиться уже после прокрутки и сдвинуть раздел.
                // Пока человек ничего не нажимал и не прокручивал, держим раздел на месте.
                const settledId = hashTargetMap[initialHashSection] || initialHashSection;
                const settledTarget = (!requestedSightId || initialHashSection === 'sight-showcase') && document.getElementById(settledId);
                if (settledTarget) {
                    let touched = false;
                    let watcher = null;
                    const touch = () => { touched = true; if (watcher) watcher.disconnect(); };
                    ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(type =>
                        window.addEventListener(type, touch, { capture: true, passive: true, once: true }));
                    const settle = () => {
                        if (touched) return;
                        // offsetTop не учитывает сдвиг анимации появления, в отличие от getBoundingClientRect.
                        let top = -85;
                        for (let node = settledTarget; node; node = node.offsetParent) top += node.offsetTop;
                        if (Math.abs(window.scrollY - top) > 2) window.scrollTo({ top: Math.max(0, top), behavior: 'instant' });
                    };
                    const afterLoad = () => {
                        if (touched) return;
                        settle();
                        if (typeof ResizeObserver === 'undefined') return;
                        watcher = new ResizeObserver(settle);
                        watcher.observe(document.body);
                        setTimeout(touch, 4000);
                    };
                    if (document.readyState === 'complete') afterLoad();
                    else window.addEventListener('load', () => setTimeout(afterLoad, 0), { once: true });
                }
                // Шрифты могут изменить высоту блоков; дождаться их перед переходом.
                if (document.fonts && document.fonts.ready) document.fonts.ready.then(runInitialScroll);
                else setTimeout(runInitialScroll, 100);
            }
            window.addEventListener('hashchange', () => {
                const changedHash = window.location.hash.slice(1);
                scrollToInitialHashSection(changedHash);
                // v217: ссылка-якорь отработала — в адресе её больше не держим
                kufClearAddressAnchor();
            });
        });


        
        // Модули диплома, PDF-памятки и паспорта исследователя вынесены в assets/index-quiz.js
    
        // Инициализация интерактивной карты памятников
        window.addEventListener('DOMContentLoaded', function() {
            lazyInitSightsMap();
        });
        window.addEventListener('resize', function() {
            if (sightsMap) sightsMap.invalidateSize();
        });


        // Закрытие по клавише Escape
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') {
                if (typeof closePassportModal === 'function') closePassportModal();
                if (typeof closeWeatherModal === 'function') closeWeatherModal();
            }
        });

        window.clearAllSiteData = function() {
            const en = (typeof currentLang !== 'undefined' && currentLang === 'en');
            const msg = en
                ? 'Clear all locally saved site data (passport achievements, theme, planner draft, checklist and cache)?'
                : 'Удалить все сохранённые в браузере данные сайта (паспорт исследователя, тему, черновик планировщика, чек-лист и кэш)?';
            if (!confirm(msg)) return;
            const removed = typeof clearSiteLocalData === 'function' ? clearSiteLocalData() : 0;
            passportState = {
                name: '',
                avatar: '🧭',
                unlocked: {},
                progress: { sights_viewed: [], timeline_viewed: [], seasons_viewed: [], map_markers_viewed: [] }
            };
            const nameInput = document.getElementById('cert-name-input');
            if (nameInput) {
                nameInput.value = '';
                // После сброса данных возвращаем подсветку пустой строки в дипломе.
                if (typeof updateDiplomaPreview === 'function') updateDiplomaPreview(false);
                else if (typeof certSyncNameField === 'function') certSyncNameField();
            }
            if (typeof renderPassportBadges === 'function') renderPassportBadges();
            if (typeof updatePassportBadgeCount === 'function') updatePassportBadgeCount();
            initCookieBanner();
            showWeatherToast(en ? `✅ Local browser data cleared (${removed})` : `✅ Локальные данные сайта очищены (${removed})`);
        };

        window.acceptCookies = function() {
            safeStorageSet('kuf_cookie_consent', 'accepted');
            const b = document.getElementById('cookie-banner');
            if (b) {
                b.style.opacity = '0';
                b.style.transform = 'translateY(10px)';
                setTimeout(() => b.style.display = 'none', 300);
                document.body.classList.remove('cookie-banner-visible');
            }
        };

        function initCookieBanner() {
            const consent = safeStorageGet('kuf_cookie_consent', null);
            if (!consent) {
                const b = document.getElementById('cookie-banner');
                if (b) {
                    b.style.display = 'flex';
                    document.body.classList.add('cookie-banner-visible');
                }
            }
        }

        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                initCookieBanner();
            });
        } else {
            initCookieBanner();
        }

        /* =========================================================================
           PWA: ОБРАБОТЧИК УСТАНОВКИ ВЕБ-ПРИЛОЖЕНИЯ
           ========================================================================= */
        let pwaDeferredPrompt = null;
        // var доступен при ранней инициализации языка до DOMContentLoaded.
        var pwaHintState = 'default';

        /* E7: подсказка установки должна соответствовать платформе сразу, а не после клика.
           Раньше до первого нажатия на кнопку всем показывался текст про iPhone/iPad. */
        function resolvePwaHintPlatform() {
            if (pwaHintState && pwaHintState !== 'default') return;
            var isIos = /iphone|ipad|ipod/.test(window.navigator.userAgent.toLowerCase());
            var isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;
            var isLocal = window.location.protocol === 'file:';
            pwaHintState = isStandalone ? 'standalone' : isIos ? 'ios' : isLocal ? 'local' : 'browser';
            updatePwaHintLanguage();
        }

        function updatePwaHintLanguage() {
            const hint = document.getElementById('pwa-install-hint');
            if (!hint || !pwaHintState || pwaHintState === 'default') return;
            const en = currentLang === 'en';
            if (pwaHintState === 'ready') {
                hint.textContent = en ? 'Click the button above to install the app on your device!' : 'Нажмите кнопку выше, чтобы установить путеводитель на ваше устройство!';
            } else if (pwaHintState === 'installed') {
                hint.textContent = en ? '✅ The app has been successfully installed!' : '✅ Приложение успешно установлено на ваше устройство!';
            } else if (pwaHintState === 'standalone') {
                hint.textContent = en ? '✅ The app is already installed and running!' : '✅ Приложение уже установлено и запущено на вашем устройстве!';
            } else if (pwaHintState === 'ios') {
                hint.innerHTML = en
                    ? '📲 In Safari, tap the <strong>Share</strong> button ⎋ (bottom of screen), then select <strong>“Add to Home Screen ➕”</strong>.'
                    : '📲 В Safari нажмите кнопку <strong>«Поделиться» ⎋</strong> (внизу экрана) и выберите <strong>«На экран "Домой" ➕»</strong>.';
            } else if (pwaHintState === 'local') {
                hint.innerHTML = en
                    ? '🌐 1-click install works on the live site (<a href="https://krasnoufimsk-history.site" target="_blank" rel="noopener noreferrer" style="color:var(--main-color);font-weight:600;text-decoration:underline;">krasnoufimsk-history.site</a>). Browsers restrict PWA installation from local disk files.'
                    : '🌐 Установка в 1 клик работает на опубликованном сайте (<a href="https://krasnoufimsk-history.site" target="_blank" rel="noopener noreferrer" style="color:var(--main-color);font-weight:600;text-decoration:underline;">krasnoufimsk-history.site</a>). Локальные файлы с диска браузер блокирует ради безопасности.';
            } else if (pwaHintState === 'browser') {
                hint.innerHTML = en
                    ? '🖥️ Click the <strong>Install icon ⬇️</strong> in the browser address bar (top right) or open menu (⋮) → <strong>“Install app”</strong>.'
                    : '🖥️ Нажмите на <strong>значок установки ⬇️</strong> в адресной строке браузера (вверху справа) или откройте меню (⋮) ➔ <strong>«Установить приложение»</strong>.';
            }
        }

        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            pwaDeferredPrompt = e;
            const btn = document.getElementById('btn-install-pwa');
            if (btn) btn.classList.add('ready');
            pwaHintState = 'ready';
            updatePwaHintLanguage();
        });

        window.handlePwaInstallClick = function() {
            if (pwaDeferredPrompt) {
                pwaDeferredPrompt.prompt();
                pwaDeferredPrompt.userChoice.then((choiceResult) => {
                    if (choiceResult.outcome === 'accepted') {
                        const btn = document.getElementById('btn-install-pwa');
                        if (btn) btn.style.display = 'none';
                        pwaHintState = 'installed';
                    } else {
                        pwaHintState = 'browser';
                    }
                    pwaDeferredPrompt = null;
                    updatePwaHintLanguage();
                });
            } else {
                const isIos = /iphone|ipad|ipod/.test(window.navigator.userAgent.toLowerCase());
                const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;
                const isLocal = window.location.protocol === 'file:';
                pwaHintState = isStandalone ? 'standalone' : isIos ? 'ios' : isLocal ? 'local' : 'browser';
                updatePwaHintLanguage();
            }
        };
        window.addEventListener('appinstalled', () => {
            pwaDeferredPrompt = null;
            const btn = document.getElementById('btn-install-pwa');
            if (btn) btn.style.display = 'none';
            pwaHintState = 'installed';
            updatePwaHintLanguage();
        });

        /* ===== Фит-гард шапки: если навигация не помещается по ширине —
           сначала компактный режим, затем бургер-меню (любая ширина экрана).
           Проверяется не только фактический выход за край, но и минимальный
           свободный зазор между логотипом и правой группой: так шапка не
           остаётся «впритык» при другом шрифте, масштабе или поздней
           загрузке температуры/языка. ===== */
        var headerFitGuardTimers = [];
        var headerFitGuardRunning = false;
        var headerFitGuardPending = false;
        var headerFitGuardThemeTimer = null;
        function scheduleHeaderFitGuard(delay) {
            var baseDelay = typeof delay === 'number' ? delay : 80;
            // Во время смены темы страница перекрашивается целиком: измерения шапки
            // в этот момент вызывают лишние пересчёты вёрстки. Ждём конца перекраски.
            if (document.documentElement.classList.contains('theme-switching')) {
                clearTimeout(headerFitGuardThemeTimer);
                headerFitGuardThemeTimer = setTimeout(function () { scheduleHeaderFitGuard(baseDelay); }, 240);
                return;
            }
            headerFitGuardTimers.forEach(clearTimeout);
            headerFitGuardTimers = [];
            // Вторая проверка нужна после CSS-переходов пунктов меню (~0,3 с):
            // первое измерение может увидеть ещё промежуточную ширину.
            [baseDelay, baseDelay + 380].forEach(function(ms) {
                headerFitGuardTimers.push(setTimeout(headerFitGuard, ms));
            });
        }
        function headerFitGuard() {
            if (headerFitGuardRunning) {
                headerFitGuardPending = true;
                return;
            }
            headerFitGuardRunning = true;
            var body = document.body;
            var hdr = document.querySelector('header');
            var links = hdr ? hdr.querySelector('.nav-links') : null;
            var left = hdr ? hdr.querySelector('.header-left') : null;
            var right = hdr ? hdr.querySelector('.header-right') : null;

            function finish() {
                headerFitGuardRunning = false;
                if (headerFitGuardPending) {
                    headerFitGuardPending = false;
                    scheduleHeaderFitGuard(0);
                }
            }
            // Даём браузеру применить изменения между сбросом классов и замером;
            // это убирает read-after-write (forced reflow) из фит-гарда шапки.
            function afterLayout(callback) {
                if (window.requestAnimationFrame) {
                    requestAnimationFrame(function () { requestAnimationFrame(callback); });
                } else {
                    setTimeout(function () { setTimeout(callback, 16); }, 16);
                }
            }
            function visible(el) {
                return !!(el && el.getClientRects && el.getClientRects().length &&
                    window.getComputedStyle(el).display !== 'none');
            }
            function overflows() {
                if (hdr.scrollWidth > hdr.clientWidth + 1) return true;
                var hr = hdr.getBoundingClientRect();
                var cs = window.getComputedStyle(hdr);
                var padL = parseFloat(cs.paddingLeft) || 0;
                var padR = parseFloat(cs.paddingRight) || 0;
                if (visible(left) && visible(right)) {
                    var leftRect = left.getBoundingClientRect();
                    var rightRect = right.getBoundingClientRect();
                    if (rightRect.left - leftRect.right < 16) return true;
                    if (leftRect.left < hr.left + padL - 1 ||
                        rightRect.right > hr.right - padR + 1) return true;
                }
                if (visible(links)) {
                    if (links.scrollWidth > links.clientWidth + 1) return true;
                    var lr = links.getBoundingClientRect();
                    if (lr.left < hr.left + padL - 1 ||
                        lr.right > hr.right - padR + 1) return true;
                }
                return false;
            }

            // Сброс — только запись. Проверку делаем после двух кадров, чтобы
            // getBoundingClientRect()/scrollWidth не заставляли браузер синхронно
            // пересчитывать стили в том же кадре.
            body.classList.remove('nav-compact-force', 'nav-burger-force');
            if (!hdr || window.innerWidth <= 1100) {
                finish();
                return;
            }
            afterLayout(function () {
                try {
                    if (!overflows()) {
                        finish();
                        return;
                    }
                    body.classList.add('nav-compact-force');
                    afterLayout(function () {
                        try {
                            if (overflows()) body.classList.add('nav-burger-force');
                        } catch (e) { /* защитный код — не ломаем страницу */ }
                        finish();
                    });
                } catch (e) {
                    finish();
                }
            });
        }
        window.addEventListener('load', function() {
            // Замер шапки — это чтение вёрстки. В момент загрузки он попадал в критический
            // путь и давал «принудительную компоновку» в отчёте Lighthouse. Отдаём его
            // в свободное время: результат тот же, но без лишнего пересчёта в критический момент.
            if (window.requestIdleCallback) {
                requestIdleCallback(function() { scheduleHeaderFitGuard(0); }, { timeout: 900 });
            } else {
                setTimeout(function() { scheduleHeaderFitGuard(0); }, 200);
            }
        });
        window.addEventListener('resize', function() { scheduleHeaderFitGuard(80); });
        window.addEventListener('orientationchange', function() { scheduleHeaderFitGuard(120); });
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(function() { scheduleHeaderFitGuard(0); });
        document.addEventListener('click', function(e) {
            var t = e.target;
            if (t && t.closest && t.closest('.lang-switch-btn')) scheduleHeaderFitGuard(80);
        });
        if (window.MutationObserver) {
            var headerForObserver = document.querySelector('header');
            if (headerForObserver) {
                new MutationObserver(function() { scheduleHeaderFitGuard(120); })
                    .observe(headerForObserver, { subtree: true, childList: true, characterData: true });
            }
        }

// Дополнительные разделы настольной навигации.
(() => {
    const root = document.getElementById('nav-more');
    const button = document.getElementById('nav-more-button');
    const menu = document.getElementById('nav-more-menu');
    if (!root || !button || !menu) return;
    function closeMenu() { menu.hidden = true; button.setAttribute('aria-expanded', 'false'); }
    button.addEventListener('click', () => { const open = menu.hidden; menu.hidden = !open; button.setAttribute('aria-expanded', String(open)); });
    menu.addEventListener('click', e => { if (e.target.closest('a')) closeMenu(); });
    document.addEventListener('click', e => { if (!root.contains(e.target)) closeMenu(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { closeMenu(); button.focus(); } });
})();

/* ==========================================================================
   ПОЛНОЭКРАННЫЙ ПРОСМОТР КАРТЫ

   Окно и вся механика (шаг 25 %, колесо мыши, сброс на 100 %, перетаскивание,
   ✕ / Esc / клик по фону) берутся из общего модуля KufViewer в shared.js —
   того же, что у диплома. Отличие режима mode: 'map' только в том, что внутрь
   окна переезжает живая карта Leaflet, а масштаб меняется дробным зумом карты.
   ========================================================================== */
let sightsMapViewer = null;

/* Экземпляр карты: внутри файла он объявлен в области видимости скрипта, но
   обращаемся через безопасный аксессор — так код не зависит от места объявления. */
function currentSightsMap() {
    try {
        if (typeof sightsMap !== 'undefined' && sightsMap) return sightsMap;
    } catch (e) { /* вне области видимости — берём ссылку из window */ }
    return window.sightsMap || null;
}

function ensureSightsMap() {
    const map = currentSightsMap();
    if (map) return Promise.resolve(map);
    if (typeof initSightsMap === 'function') return Promise.resolve(initSightsMap());
    if (typeof window.lazyInitSightsMap === 'function') {
        try { window.lazyInitSightsMap(); } catch (e) {}
    }
    return Promise.resolve(currentSightsMap());
}

function getSightsMapViewer() {
    if (!sightsMapViewer && window.KufViewer) {
        sightsMapViewer = window.KufViewer.create({
            modal: 'map-viewer',
            stage: 'map-viewer-stage',
            level: 'map-viewer-level',
            mode: 'map',
            min: 0.5,
            // Жёсткий предел полноэкранного просмотрщика — 9000 %: 100 % — все 30 объектов,
            // поэтому улица видна крупно только при большом проценте.
            max: 90,
            // 25 % до 400 %, дальше шаг 100 % — иначе до предела слишком долго.
            step: 0.25,
            stepLarge: 1,
            stepLargeFrom: 4,
            getMap: () => currentSightsMap(),
            // 100 % и кнопка сброса — единый охват всех объектов, как на странице.
            fitHome: (map, animate) => {
                if (typeof window.fitSightsMapToObjects === 'function') {
                    window.fitSightsMapToObjects(map, animate);
                }
            }
        });
    }
    return sightsMapViewer;
}

function openSightsMapViewer(returnFocus) {
    const viewer = getSightsMapViewer();
    if (!viewer) return;
    // Явное открытие — пользовательский intent: отложенные initial-fit таймеры
    // не должны потом перезаписать сохранённый вид даже при очень быстром клике.
    if (typeof sightsUserMoved !== 'undefined') sightsUserMoved = true;
    // Карта могла ещё не подняться (ленивая инициализация) — сначала дожидаемся её.
    ensureSightsMap().then(() => {
        if (!currentSightsMap()) return;   // без рабочей карты окно не открываем
        // Фокус после закрытия — на карту или на кнопку «Увеличить».
        viewer.open(returnFocus || document.getElementById('sights-leaflet-map'));
    }).catch(() => {});
}

(function bindSightsMapViewer() {
    const openBtn = document.getElementById('sights-map-zoom-open');
    if (openBtn) openBtn.addEventListener('click', () => openSightsMapViewer(openBtn));

    const mapEl = document.getElementById('sights-leaflet-map');
    if (!mapEl) return;

    // Клик по самой карте тоже раскрывает её на весь экран. Чтобы это не мешало
    // обычной работе с картой, окно не открывается при клике по маркеру,
    // попапу или элементу управления, после перетаскивания, на тач-экранах
    // (там касание — это панорамирование) и если в этот момент открыта карточка
    // объекта: первый клик просто закрывает её.
    function isInteractiveMapTarget(target) {
        return !!(target && target.closest && target.closest('.leaflet-marker-icon, .leaflet-popup, .leaflet-control, button, a'));
    }
    let downX = 0, downY = 0, moved = false, popupWasOpen = false, downOnMapBackground = false;

    mapEl.addEventListener('pointerdown', (e) => {
        downX = e.clientX; downY = e.clientY; moved = false;
        popupWasOpen = mapEl.classList.contains('sight-popup-open');
        // A marker/popup can move out from under the pointer before click.
        // Remember the gesture origin so that such a click cannot be reclassified
        // as an intentional map-background fullscreen request.
        downOnMapBackground = !isInteractiveMapTarget(e.target);
    }, true);

    mapEl.addEventListener('pointermove', (e) => {
        if (Math.abs(e.clientX - downX) > 6 || Math.abs(e.clientY - downY) > 6) moved = true;
    }, true);

    mapEl.addEventListener('click', (e) => {
        var startedOnMapBackground = downOnMapBackground;
        downOnMapBackground = false;
        if (!currentSightsMap() || moved || popupWasOpen || !startedOnMapBackground) { popupWasOpen = false; return; }
        if (e.button && e.button !== 0) return;
        if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) return;
        if (isInteractiveMapTarget(e.target)) return;
        openSightsMapViewer(mapEl);
    });
})();
