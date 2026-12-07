/* Extracted from index.html for separate browser caching (fixed build 2026-10-18). */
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

        function handleMobileNavClick(e, targetId) {
            if (e) e.preventDefault();
            closeMobileMenu();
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
        // ЛЕНТА ВРЕМЕНИ — 21 КЛЮЧЕВАЯ ЭПОХАЛЬНАЯ ВЕХА ИСТОРИИ КРАСНОУФИМСКА (1736–2026)
        // =========================================================================

        /* ==========================================================================
           ФУНКЦИЯ [0]: ДИНАМИЧЕСКИЙ РАСЧЕТ ВОЗРАСТА КРАСНОУФИМСКА
           Красноуфимск основан в 1736 году. Возраст автоматически высчитывается
           из текущего года (в 2026 году = 290 лет, в 2027 = 291 год и т.д.).
           Правила склонения (лет / год / года) полностью соблюдены для RU и EN.
           ========================================================================== */
        

        /* ==========================================================================
   [1]: СМЕНА ЯЗЫКА (RU / EN)
   ========================================================================== */
        

        function updateCityAge() {
            const currentYear = new Date().getFullYear();
            const age = Math.max(0, currentYear - 1736);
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
        function getContactEmailAddress() {
            return ['krasnoufimsk', 'history', 'contact'].join('.') + String.fromCharCode(64) + ['mail', 'ru'].join('.');
        }

        function hydrateContactEmails(root = document) {
            const addr = getContactEmailAddress();
            root.querySelectorAll('.js-contact-email').forEach(slot => {
                const link = document.createElement('a');
                link.href = 'mailto:' + addr;
                link.textContent = addr;
                slot.replaceChildren(link);
            });
        }

        function setLanguage(lang, options = {}) {
            currentLang = lang;
            const surveyLink = document.querySelector('.footer-survey-link');
            if (surveyLink) {
                surveyLink.href = lang === 'en'
                    ? 'https://docs.google.com/forms/d/e/1FAIpQLSf1843ZTvrz4JAWXa1UXNcl8RrQkDKUccxzthWJEzn9t7OySA/viewform'
                    : 'https://docs.google.com/forms/d/e/1FAIpQLSfaRgweg7RePqVn1mUBe4G3vXqyi11Z3IK7AicK20P-5yYHxw/viewform';
            }
            document.documentElement.lang = lang;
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
                ? { title: 'Krasnoufimsk: Through the Ages — Interactive Guide', description: 'Krasnoufimsk: Through the Ages is an interactive guide to a Ural town: 21 epochs from the 1736 fortress, routes, viaducts, a map and a local-history quiz.', ogDescription: 'An interactive local-history journey from the Cossack fortress of 1736 to the present day: 21 epochs, curated routes, historic viaducts and a quiz.', locale: 'en_US', url: 'https://krasnoufimsk-history.site/' }
                : { title: 'Красноуфимск: Сквозь эпохи — Интерактивный путеводитель', description: 'Красноуфимск: Сквозь эпохи — интерактивный путеводитель по городу Урала: 21 эпоха от крепости 1736 г., маршруты, виадуки, карта и краеведческая игра.', ogDescription: 'Интерактивное краеведческое путешествие сквозь века: от казачьей крепости 1736 года до современности. 21 эпоха, готовые маршруты, вековые виадуки и викторина знатока.', locale: 'ru_RU', url: 'https://krasnoufimsk-history.site/' };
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

            // Обновляем доступность кнопки языка
            const langSwitchBtn = document.getElementById('lang-switch-btn');
            if (langSwitchBtn) {
                langSwitchBtn.setAttribute('aria-label', lang === 'ru' ? 'Переключить на английский' : 'Switch to Russian');
                langSwitchBtn.setAttribute('title', lang === 'ru' ? 'Переключить на английский' : 'Switch to Russian');
            }

            // Обновляем все элементы с атрибутом data-i18n
            document.querySelectorAll('[data-i18n]').forEach(el => {
                const key = el.getAttribute('data-i18n');
                if (dict[key] !== undefined) {
                    if (typeof dict[key] === 'string' && dict[key].includes('<')) {
                        el.innerHTML = dict[key];
                    } else {
                        el.textContent = dict[key];
                    }
                }
            });
            hydrateContactEmails();
            renderPrintMemo(lang);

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
            setAria('#timeline', 'Лента времени', 'Timeline');
            setAria('#mobile-menu-btn', 'Меню навигации', 'Navigation menu');
            setAria('.mobile-close-btn', 'Закрыть меню', 'Close menu');
            setAria('#timeline-prev-btn', 'Прокрутить ленту влево', 'Scroll timeline left');
            setAria('#timeline-next-btn', 'Прокрутить ленту вправо', 'Scroll timeline right');
            setAria('#sights-select-dropdown', 'Меню достопримечательностей', 'Attractions menu');
            setAria('#btn-close-weather', 'Закрыть окно погоды', 'Close weather dialog');
            setAria('.passport-close-btn', 'Закрыть', 'Close');
            setAria('.passport-done-btn', 'Закрыть паспорт исследователя', 'Close Explorer Passport');
            setAria('.sources-done-btn', 'Закрыть источники', 'Close Sources');
            setAria('#passport-avatar-current', 'Сменить аватар', 'Change avatar');
            setAria('#sights-search-clear-btn', 'Очистить поиск', 'Clear search');
            setAria('#sights-custom-trigger', 'Открыть список достопримечательностей', 'Open the list of attractions');
            setAria('.sights-map-btn-reset', 'Сбросить масштаб и показать весь город', 'Reset zoom and show the whole town');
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

            // Обновляем теги в кнопках ленты времени
            document.querySelectorAll('.time-btn').forEach((btn, idx) => {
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
            if (typeof renderSightsSelector === 'function') renderSightsSelector(currentSightCategory);
            if (typeof selectSight === 'function') selectSight(currentSightId);
            if (typeof buildTimelineNav === 'function') buildTimelineNav();
            openEvent(typeof currentEventIndex !== 'undefined' ? currentEventIndex : 0, 'event' + ((typeof currentEventIndex !== 'undefined' ? currentEventIndex : 0) + 1));
            if (typeof renderNavSightsDropdown === 'function') renderNavSightsDropdown();
            if (typeof updateSightsDropdownMenu === 'function') updateSightsDropdownMenu();
            if (typeof refreshSightsBaseLayer === 'function') refreshSightsBaseLayer();
            if (typeof renderSightsMapMarkers === 'function' && typeof sightsMap !== 'undefined' && sightsMap) {
                renderSightsMapMarkers(typeof currentMapFilter !== 'undefined' ? currentMapFilter : 'all');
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

        function renderCards() {
            const container = document.getElementById('events-container');
            if (!container) return;

            const dict = i18n[currentLang];
            let html = '';

            eventsData.forEach((ev, idx) => {
                const isFirst = idx === 0;
                const isLast = idx === totalEvents - 1;
                const activeClass = idx === currentEventIndex ? 'active' : '';

                html += `
                <article class="event-card ${activeClass}" id="event${idx + 1}" data-index="${idx}">
                    <div class="event-card-watermark" aria-hidden="true">${localizeSightYear(ev.year)}</div>
                    <div class="card-header-bar">
                        <span class="epoch-badge">${ev.badge[currentLang]}</span>
                    </div>
                    <h3>${ev.title[currentLang]}</h3>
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
                                <button type="button" class="btn-open-map" onclick="openTimelineEventMap(${idx})">
                                    🗺️ ${dict.btnMap}
                                </button>
                            </div>
                        </div>
                    </div>

                    <div class="card-nav-footer">
                        <button type="button" class="btn-step-nav" onclick="stepEvent(-1)" ${isFirst ? 'disabled' : ''}>${isFirst ? dict.btnStart : dict.btnPrev}</button>
                        <button type="button" class="btn-step-nav" onclick="stepEvent(1)" ${isLast ? 'disabled' : ''}>${isLast ? dict.btnFinal : dict.btnNext}</button>
                    </div>
                </article>
                `;
            });

            container.innerHTML = html;
        }

        function updateTimelineArrows() {
            const container = document.getElementById('timeline-scroll-container');
            const prevBtn = document.getElementById('timeline-prev-btn');
            const nextBtn = document.getElementById('timeline-next-btn');
            if (!container) return;
            const atStart = container.scrollLeft <= 8;
            const atEnd = (container.scrollLeft + container.clientWidth) >= (container.scrollWidth - 8);
            if (prevBtn) prevBtn.disabled = atStart;
            if (nextBtn) nextBtn.disabled = atEnd;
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
            let dragDistance = 0;

            el.addEventListener('mousedown', (e) => {
                if (e.button !== 0) return;
                isDown = true;
                dragDistance = 0;
                startX = e.pageX - el.offsetLeft;
                scrollStart = el.scrollLeft;
                el.classList.add('is-dragging');
            });

            window.addEventListener('mouseup', () => {
                if (!isDown) return;
                isDown = false;
                el.classList.remove('is-dragging');
                setTimeout(() => { dragDistance = 0; }, 60);
                updateTimelineArrows();
            });

            el.addEventListener('mousemove', (e) => {
                if (!isDown) return;
                e.preventDefault();
                const x = e.pageX - el.offsetLeft;
                const walk = x - startX;
                dragDistance = Math.abs(walk);
                el.scrollLeft = scrollStart - walk;
            });

            el.addEventListener('click', (e) => {
                if (dragDistance > 6) {
                    e.preventDefault();
                    e.stopPropagation();
                }
            }, true);
        }

        // Построение музейной ленты времени
        function buildTimelineNav() {
            const container = document.getElementById('timeline-scroll-container');
            if (!container) return;
            container.innerHTML = eventsData.map((ev, i) => {
                const cleanTag = (ev.tag[currentLang] || '').replace(/^[•\s-]+/, '').trim();
                const epochNum = String(i + 1).padStart(2, '0');
                const isActive = (i === currentEventIndex);
                return `
                    <button class="time-btn ${isActive ? 'active' : ''}" 
                            onclick="openEvent(${i}, 'event${i + 1}', true)"
                            data-index="${i}"
                            type="button"
                            aria-pressed="${isActive}"
                            title="${localizeSightYear(ev.year)} — ${cleanTag}"
                            aria-label="${localizeSightYear(ev.year)} — ${cleanTag}">
                        <div class="time-btn-pill">
                            <div class="time-year-row">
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

            // Обычное колесо прокручивает страницу. Shift + колесо — ленту.
            if (!container.dataset.wheelBound) {
                container.dataset.wheelBound = 'true';
                container.addEventListener('wheel', (e) => {
                    if (e.shiftKey && Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
                        e.preventDefault();
                        container.scrollBy({ left: e.deltaY, behavior: 'instant' });
                    }
                }, { passive: false });
                container.addEventListener('scroll', updateTimelineArrows, { passive: true });
            }

            // Включаем свободное перетаскивание ленты мышью
            enableDragToScroll(container);

            updateTimelineArrows();
        }

        function openEvent(index, eventId, autoScroll = false) {
            currentEventIndex = index;
            const progress = document.getElementById('timeline-progress');
            if (progress) progress.textContent = currentLang === 'en'
                ? `Epoch ${index + 1} of ${eventsData.length}`
                : `Эпоха ${index + 1} из ${eventsData.length}`;

            const timeBtns = document.querySelectorAll('.time-btn');
            timeBtns.forEach((btn, i) => {
                btn.setAttribute('aria-pressed', i === index ? 'true' : 'false');
                if (i === index) {
                    btn.classList.add('active');
                    const scrollContainer = document.querySelector('.timeline-scroll-container');
                    if (scrollContainer) {
                        const targetLeft = btn.offsetLeft - (scrollContainer.clientWidth / 2) + (btn.clientWidth / 2);
                        scrollContainer.scrollTo({ left: targetLeft, behavior: getScrollBehavior() });
                    }
                } else {
                    btn.classList.remove('active');
                }
            });

            updateTimelineArrows();

            const cards = document.querySelectorAll('.event-card');
            cards.forEach(card => card.classList.remove('active'));

            const target = document.getElementById(eventId);
            if (target) target.classList.add('active');

            // Мягко поднимаем к началу текста карточки эпохи
            const container = document.getElementById('events-container');
            if (container) {
                const rect = container.getBoundingClientRect();
                const threshold = window.innerWidth <= 960 ? 124 : 138;
                if (autoScroll) {
                    setTimeout(scrollToActiveCard, 40);
                }
            }

            // Достижение «Хранитель эпох» (исследование эпох ленты времени)
            if (typeof trackTimelineEpoch === 'function') {
                trackTimelineEpoch(eventId);
            }
        }

        // Пошаговая навигация (+1 вперед / -1 назад)

        // Плавный скролл к началу текста карточки эпохи
        function scrollToActiveCard() {
            const container = document.getElementById('events-container');
            if (container) {
                const isMobile = window.innerWidth <= 960;
                const headerOffset = isMobile ? 124 : 138; // отступ с учетом высоты шапки и залипающего таймлайна
                const elementPosition = container.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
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
                const isModalOpen = document.querySelector('.passport-modal-backdrop.active, .weather-modal-backdrop.active, body.modal-open');
                if (isModalOpen) return;
                const tl = document.getElementById('timeline');
                if (tl) {
                    const r = tl.getBoundingClientRect();
                    if (r.top < window.innerHeight && r.bottom > 0) {
                        if (e.key === 'ArrowRight') stepEvent(1);
                        if (e.key === 'ArrowLeft') stepEvent(-1);
                    }
                }
            }
        });

        /* ==========================================================================
           ФУНКЦИИ НАВИГАЦИИ И СКРОЛЛА ПО СЕКЦИЯМ
           ========================================================================== */
        function scrollToSection(sectionId, headerOffset = 85) {
            let el = document.getElementById(sectionId);
            if (sectionId === 'timeline') {
                el = document.getElementById('timeline-top-marker') || el;
            }
            if (!el) return;
            const rect = el.getBoundingClientRect();
            const currentScrollY = window.scrollY || window.pageYOffset || document.documentElement.scrollTop;
            const targetY = Math.max(0, rect.top + currentScrollY - headerOffset);
            window.scrollTo({
                top: targetY,
                behavior: getScrollBehavior()
            });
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
            setTimeout(() => { (focusable || dialog).focus(); }, 50);
        }
        function restoreDialogFocus() {
            if (lastDialogTrigger && document.contains(lastDialogTrigger)) lastDialogTrigger.focus();
            lastDialogTrigger = null;
        }
        document.addEventListener('keydown', function(e) {
            if (e.key !== 'Tab') return;
            const backdrop = document.querySelector('.passport-modal-backdrop.active');
            if (!backdrop) return;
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
                ru: { title: 'СКВОЗЬ ЭПОХИ', heading: 'Цветущий город на живописном берегу реки Уфы' },
                en: { title: 'THROUGH THE AGES', heading: 'Blooming city on the scenic banks of the Ufa River' },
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

        function setSeasonTheme(season, isAuto = false) {
            const hero = document.getElementById('hero');
            if (hero) {
                hero.classList.remove('season-morphing');
                void hero.offsetWidth;
                hero.classList.add('season-morphing');
                setTimeout(() => { hero.classList.remove('season-morphing'); }, 700);
            }

            document.body.classList.remove('season-winter', 'season-spring', 'season-summer', 'season-autumn');
            document.body.classList.add('season-' + season);

            updateSeasonText(season);

            document.querySelectorAll('.season-btn').forEach(btn => {
                if (isAuto && btn.dataset.season === 'auto') {
                    btn.classList.add('active');
                } else if (!isAuto && btn.dataset.season === season) {
                    btn.classList.add('active');
                } else {
                    btn.classList.remove('active');
                }
            });

            initParticleCanvas(season);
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

        /* ==========================================================================
           ФУНКЦИЯ [6]: ИНТЕРАКТИВНАЯ ВИКТОРИНА (QUIZ)
           ========================================================================== */
        let quizData = [];
        let currentQuizIndex = 0;
        let quizAnswers = {};
        let quizSelected = {};
        let quizFinished = false;

        function renderQuiz() {
            const quizContainer = document.getElementById('quiz-container');
            if (!quizContainer) return;
            quizContainer.style.display = '';

            if (quizData.length === 0) {
                const isEn = (currentLang === 'en');
                const title = isEn ? 'Choose Difficulty' : 'Выберите уровень сложности';
                const subtitle = isEn
                    ? 'Select your preferred pace and number of historical questions'
                    : 'Выберите подходящий темп и количество вопросов о городе';
                const startLabel = isEn ? 'Start' : 'Начать';

                const easyTitle = isEn ? 'Easy' : 'Лёгкий';
                const easyBadge = isEn ? '10 questions' : '10 вопросов';
                const easyDesc = isEn ? 'Fast & friendly introduction' : 'Для первого знакомства';

                const medTitle = isEn ? 'Medium' : 'Средний';
                const medBadge = isEn ? '15 questions' : '15 вопросов';
                const medDesc = isEn ? 'Test your local knowledge' : 'Проверьте свою эрудицию';

                const hardTitle = isEn ? 'Hard' : 'Сложный';
                const hardBadge = isEn ? '20 questions' : '20 вопросов';
                const hardDesc = isEn ? 'For true Krasnoufimsk experts' : 'Для знатоков истории';

                quizContainer.innerHTML = `
                    <div class="quiz-start-screen">
                        <h3 class="quiz-diff-title">${title}</h3>
                        <p class="quiz-diff-subtitle">${subtitle}</p>
                        <div class="quiz-diff-grid">
                            <button type="button" class="quiz-diff-card quiz-diff-card--easy" onclick="startQuizWithDifficulty('easy')" title="${easyTitle}: ${easyBadge}">
                                <div class="quiz-diff-icon-wrap">
                                    <span class="quiz-diff-icon">🌱</span>
                                </div>
                                <div class="quiz-diff-name">${easyTitle}</div>
                                <div class="quiz-diff-badge">${easyBadge}</div>
                                <div class="quiz-diff-desc">${easyDesc}</div>
                                <div class="quiz-diff-btn-action">${startLabel} →</div>
                            </button>
                            <button type="button" class="quiz-diff-card quiz-diff-card--medium" onclick="startQuizWithDifficulty('medium')" title="${medTitle}: ${medBadge}">
                                <div class="quiz-diff-icon-wrap">
                                    <span class="quiz-diff-icon">🧭</span>
                                </div>
                                <div class="quiz-diff-name">${medTitle}</div>
                                <div class="quiz-diff-badge">${medBadge}</div>
                                <div class="quiz-diff-desc">${medDesc}</div>
                                <div class="quiz-diff-btn-action">${startLabel} →</div>
                            </button>
                            <button type="button" class="quiz-diff-card quiz-diff-card--hard" onclick="startQuizWithDifficulty('hard')" title="${hardTitle}: ${hardBadge}">
                                <div class="quiz-diff-icon-wrap">
                                    <span class="quiz-diff-icon">🏆</span>
                                </div>
                                <div class="quiz-diff-name">${hardTitle}</div>
                                <div class="quiz-diff-badge">${hardBadge}</div>
                                <div class="quiz-diff-desc">${hardDesc}</div>
                                <div class="quiz-diff-btn-action">${startLabel} →</div>
                            </button>
                        </div>
                    </div>
                `;
                const banner = document.getElementById('quiz-results');
                if (banner) banner.style.display = 'none';
                return;
            }

            if (quizFinished) {
                finishQuiz(true);
                return;
            }

            if (currentQuizIndex >= quizData.length) {
                currentQuizIndex = 0;
            }

            renderQuizQuestion();
            const banner = document.getElementById('quiz-results');
            if (banner) banner.style.display = 'none';
        }

        window.startQuizWithDifficulty = function (diff) {
            window.currentQuizDifficulty = diff;
            quizAnswers = {};
            quizSelected = {};
            currentQuizIndex = 0;
            quizFinished = false;
            const pool = quizDataMaster.filter(q => q.difficulty === diff);
            const limit = diff === 'easy' ? 10 : (diff === 'medium' ? 15 : 20); // medium: 15 questions per run
            const poolCopy = pool.slice();
            for (let i = poolCopy.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [poolCopy[i], poolCopy[j]] = [poolCopy[j], poolCopy[i]];
            }
            quizData = poolCopy.slice(0, limit);

            // Надежно перемешиваем варианты ответов (Fisher-Yates)
            quizData.forEach(q => {
                // Создаем глубокую копию опций, чтобы не портить оригинал при рестартах
                const optionsCopy = JSON.parse(JSON.stringify(q.options));
                for (let i = optionsCopy.length - 1; i > 0; i--) {
                    const j = Math.floor(Math.random() * (i + 1));
                    [optionsCopy[i], optionsCopy[j]] = [optionsCopy[j], optionsCopy[i]];
                }
                q.shuffledOptions = optionsCopy;
            });

            renderQuiz();
        };

        window.restartQuiz = function () {
            quizData = [];
            currentQuizIndex = 0;
            quizAnswers = {};
            quizSelected = {};
            quizFinished = false;
            window.currentQuizDifficulty = null;
            const banner = document.getElementById('quiz-results');
            if (banner) banner.style.display = 'none';
            renderQuiz();
        };

        function renderQuizQuestion() {
            const quizContainer = document.getElementById('quiz-container');
            if (!quizContainer) return;

            const total = quizData.length;
            const idx = currentQuizIndex;
            const qItem = quizData[idx];
            const qNum = idx + 1;
            const dict = i18n[currentLang] || i18n.ru;
            const answered = quizAnswers[qNum] !== undefined;
            const isLast = (idx === total - 1);
            const answeredCount = Object.keys(quizAnswers).length;

            const progressPct = Math.round((answeredCount / total) * 100);

            quizContainer.innerHTML = `
                <div class="quiz-progress-header">
                    <div class="quiz-counter-pill">
                        <span>🧭</span>
                        <span>${dict.quizCounterLabel || 'Вопрос'} <strong>${qNum}</strong> ${dict.quizCounterOf || 'из'} ${total}</span>
                    </div>
                    <div class="quiz-percent-pill" id="quiz-percent-text">${progressPct}%</div>
                </div>
                <div class="quiz-progress-bar-wrap">
                    <div class="quiz-progress-bar" style="width: ${progressPct}%">
                        <div class="quiz-progress-bar-glow"></div>
                    </div>
                </div>
                <div class="question-box" data-q="${qNum}" ${answered ? 'data-answered="true"' : ''}>
                    <div class="question-title">
                        <span class="question-num">${qNum}</span>
                        <span>${qItem.q[currentLang]}</span>
                    </div>
                    <div class="options-list">
                        ${(qItem.shuffledOptions || qItem.options).map((opt, optIdx) => `
                            <button type="button" class="option-btn ${answered && opt.correct ? 'correct' : ''} ${answered && quizSelected[qNum] === optIdx && !opt.correct ? 'wrong' : ''}" 
                                    onclick="checkAnswer(this, ${optIdx}, ${qNum})" 
                                    ${answered ? 'disabled' : ''}>
                                ${opt.t[currentLang]}
                            </button>
                        `).join('')}
                    </div>
                    <div class="question-feedback" id="feedback-${qNum}" style="${answered ? 'display: block;' : ''}">
                        ${answered ? `
                            <div class="${quizAnswers[qNum] ? 'feedback-correct' : 'feedback-wrong'}">
                                ${quizAnswers[qNum] ? (dict.quizCorrect || '✅ Верно!') : (dict.quizWrong || '❌ Неверно!')}
                            </div>
                        ` : ''}
                        ${answered && qItem.explainer ? `
                            <div class="quiz-explainer-box">
                                <strong>${dict.quizExplainerTitle || '💡 Интересный факт:'}</strong>
                                <div>${qItem.explainer[currentLang]}</div>
                            </div>
                        ` : ''}
                    </div>
                </div>
                <div class="quiz-nav-btns">
                    <button type="button" class="quiz-nav-btn quiz-nav-prev" onclick="quizStep(-1)" ${idx === 0 ? 'disabled' : ''}>
                        ${dict.quizPrev || '← Назад'}
                    </button>
                    <span class="quiz-nav-dots">
                        ${quizData.map((_, i) => `<span class="quiz-dot ${i === idx ? 'active' : ''} ${quizAnswers[i + 1] !== undefined ? (quizAnswers[i + 1] ? 'answered-correct' : 'answered-wrong') : ''}"></span>`).join('')}
                    </span>
                    ${isLast ? `
                        <button type="button" class="quiz-nav-btn quiz-nav-finish" onclick="finishQuiz()">
                            ${dict.quizFinish || '🏆 Показать результат'}
                        </button>
                    ` : `
                        <button type="button" class="quiz-nav-btn quiz-nav-next" onclick="quizStep(1)">
                            ${dict.quizNext || 'Далее →'}
                        </button>
                    `}
                </div>
            `;
        }

        function quizStep(dir) {
            const newIdx = currentQuizIndex + dir;
            if (newIdx < 0 || newIdx >= quizData.length) return;
            currentQuizIndex = newIdx;
            renderQuizQuestion();
        }

        function checkAnswer(btn, optIndex, qNum) {
            const parent = btn.closest('.question-box');
            if (!parent || parent.dataset.answered) return;
            const qItemForAnswer = quizData[qNum - 1];
            const optsForAnswer = qItemForAnswer.shuffledOptions || qItemForAnswer.options;
            const isCorrect = !!(optsForAnswer[optIndex] && optsForAnswer[optIndex].correct);
            parent.dataset.answered = 'true';
            quizAnswers[qNum] = isCorrect;
            quizSelected[qNum] = optIndex;

            parent.querySelectorAll('.option-btn').forEach(b => {
                b.disabled = true;
                b.classList.add('disabled');
            });

            // Выделяем правильный ответ
            const qItem = quizData[qNum - 1];
            const currentOpts = qItem.shuffledOptions || qItem.options;
            parent.querySelectorAll('.option-btn').forEach((b, i) => {
                if (currentOpts[i].correct) b.classList.add('correct');
            });
            if (!isCorrect) btn.classList.add('wrong');

            const feedback = parent.querySelector('.question-feedback');
            // qItem already defined above
            const dict = i18n[currentLang] || i18n.ru;

            const explainerHtml = (qItem && qItem.explainer) ? `
                <div class="quiz-explainer-box">
                    <strong>${dict.quizExplainerTitle || '💡 Интересный факт:'}</strong>
                    <div>${qItem.explainer[currentLang]}</div>
                </div>
            ` : '';

            if (feedback) {
                feedback.style.display = 'block';
                feedback.innerHTML = `
                    <div class="${isCorrect ? 'feedback-correct' : 'feedback-wrong'}">
                        ${isCorrect ? (dict.quizCorrect || '✅ Верно!') : (dict.quizWrong || '❌ Неверно!')}
                    </div>
                    ${explainerHtml}
                `;
            }

            // Обновляем точки прогресса
            const dotsSpan = document.querySelector('.quiz-nav-dots');
            if (dotsSpan) {
                dotsSpan.innerHTML = quizData.map((_, i) => `<span class="quiz-dot ${i === currentQuizIndex ? 'active' : ''} ${quizAnswers[i + 1] !== undefined ? (quizAnswers[i + 1] ? 'answered-correct' : 'answered-wrong') : ''}"></span>`).join('');
            }

            // Прогресс-бар и процент
            const answeredCount = Object.keys(quizAnswers).length;
            const pct = Math.round((answeredCount / quizData.length) * 100);
            const bar = document.querySelector('.quiz-progress-bar');
            if (bar) bar.style.width = pct + '%';
            const pctText = document.getElementById('quiz-percent-text');
            if (pctText) pctText.textContent = pct + '%';
        }

        function finishQuiz(preserveView = false) {
            const total = quizData.length;
            const answered = Object.keys(quizAnswers).length;
            if (!preserveView && answered < total) {
                const left = total - answered;
                const msg = currentLang === 'en'
                    ? `You still have ${left} unanswered question(s). Finish now? Unanswered questions will count as wrong.`
                    : `У вас осталось неотвеченных вопросов: ${left}. Завершить сейчас? Они будут засчитаны как неверные.`;
                if (!confirm(msg)) return;
            }
            quizFinished = true;
            const correct = Object.values(quizAnswers).filter(v => v === true).length;
            const dict = i18n[currentLang] || i18n.ru;

            const banner = document.getElementById('quiz-results');
            const scoreText = document.getElementById('quiz-score-text');
            const descText = document.getElementById('quiz-desc-text');
            const diffBadge = document.getElementById('quiz-results-diff-badge');

            // Определение и отображение уровня сложности
            const diff = window.currentQuizDifficulty || (total <= 10 ? 'easy' : (total <= 15 ? 'medium' : 'hard'));
            window.currentQuizDifficulty = diff;

            if (diffBadge) {
                let badgeText = '';
                if (currentLang === 'en') {
                    if (diff === 'easy') badgeText = `🌱 Basic Level • ${total} questions`;
                    else if (diff === 'medium') badgeText = `⚡ Advanced Level • ${total} questions`;
                    else badgeText = `🏆 Expert Level • ${total} questions`;
                } else {
                    if (diff === 'easy') badgeText = `🌱 Базовый уровень • ${total} вопросов`;
                    else if (diff === 'medium') badgeText = `⚡ Продвинутый уровень • ${total} вопросов`;
                    else badgeText = `🏆 Экспертный уровень • ${total} вопросов`;
                }
                diffBadge.textContent = badgeText;
                diffBadge.className = `quiz-diff-tag quiz-diff-tag--${diff}`;
            }

            if (scoreText) scoreText.textContent = `${dict.quizScore || 'Правильных ответов:'} ${correct} ${dict.quizOutOf || 'из'} ${total}`;

            let desc = '';
            const pct = total > 0 ? (correct / total) : 0;
            window.lastQuizScore = correct;
            window.lastQuizTotal = total;

            if (pct >= 0.9) desc = dict.quizResult5 || '🏆 Отлично! Вы настоящий знаток истории Красноуфимска!';
            else if (pct >= 0.7) desc = dict.quizResult4 || '👍 Хорошо! Вы хорошо знаете историю города.';
            else if (pct >= 0.5) desc = dict.quizResult3 || '📖 Неплохо! Почитайте о достопримечательностях подробнее.';
            else desc = dict.quizResult2 || '🔍 Стоит изучить историю города! Пройдите ленту времени.';

            if (descText) descText.textContent = desc;

            // Динамическая смена иконки триумфа
            const trophyElem = banner ? banner.querySelector('.trophy-icon') : null;
            if (trophyElem) {
                if (pct >= 0.95) trophyElem.textContent = '🏆';
                else if (pct >= 0.8) trophyElem.textContent = '🥇';
                else if (pct >= 0.7) trophyElem.textContent = '🥈';
                else trophyElem.textContent = '📜';
            }

            const nameInp = document.getElementById('cert-name-input');
            if (nameInp) {
                nameInp.placeholder = (currentLang === 'en') ? 'Enter your full name' : 'Введите ваше имя и фамилию';
                if (!nameInp.value && typeof passportState !== 'undefined' && passportState.name && passportState.name !== 'Исследователь' && passportState.name !== 'Explorer') {
                    nameInp.value = passportState.name;
                }
            }

            const certBox = document.getElementById('cert-box');
            if (certBox) {
                if (pct >= 0.7) {
                    certBox.style.display = 'block';
                    if (!preserveView && typeof launchConfetti === 'function') {
                        launchConfetti({ count: 110 });
                    }
                } else {
                    certBox.style.display = 'none';
                }
            }

            // Достижение «Абсолютный эрудит» (идеальный результат: все вопросы решены верно, минимум 10)
            if (correct === total && total >= 10 && typeof unlockAchievement === 'function') {
                unlockAchievement('quiz_erudite');
            }

            const quizContainerEl = document.getElementById('quiz-container');
            if (quizContainerEl) quizContainerEl.style.display = 'none';

            if (banner) {
                banner.style.display = 'block';
                if (!preserveView) {
                    banner.scrollIntoView({ behavior: getScrollBehavior(), block: 'start' });
                }
            }
        }

        /* ==========================================================================
           ФУНКЦИЯ [6.1]: РАСКРЫТИЕ / СВОРАЧИВАНИЕ ВИКТОРИНЫ ПО КНОПКЕ
           Открывает викторину по клику пользователя, сохраняя страницу аккуратной.
           ========================================================================== */
        function toggleQuiz() {
            const quizBody = document.getElementById('quiz-body');
            const toggleBtn = document.getElementById('btn-toggle-quiz');
            const toggleText = document.getElementById('quiz-toggle-text');
            if (!quizBody || !toggleBtn) return;

            const isHidden = quizBody.style.display === 'none' || getComputedStyle(quizBody).display === 'none';
            const dict = i18n[currentLang] || i18n.ru;

            if (isHidden) {
                quizBody.style.display = 'block';
                toggleBtn.classList.add('expanded');
                if (toggleText) toggleText.textContent = dict.btnCollapseQuiz;
                quizBody.scrollIntoView({ behavior: getScrollBehavior(), block: 'nearest' });
            } else {
                quizBody.style.display = 'none';
                toggleBtn.classList.remove('expanded');
                if (toggleText) toggleText.textContent = dict.btnStartQuiz;
            }
        }

        /* ==========================================================================
           ФУНКЦИЯ [7]: АНИМИРОВАННЫЕ СЕЗОННЫЕ ЧАСТИЦЫ НА ХОЛСТЕ (CANVAS)
           ========================================================================== */
        let particleAnimId = null;
        let particleHeroVisible = true;
        const particleMotionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');

        function initParticleCanvas(season) {
            const canvas = document.getElementById('particle-canvas');
            if (!canvas) return;
            if (particleAnimId) cancelAnimationFrame(particleAnimId);
            particleAnimId = null;
            if (particleMotionPreference.matches) {
                canvas.style.display = 'none';
                return;
            }
            canvas.style.display = '';
            if (document.hidden || !particleHeroVisible) return;
            const ctx = canvas.getContext('2d');
            if (!ctx) return;

            function resize() {
                const hero = document.getElementById('hero');
                canvas.width = hero ? hero.clientWidth : window.innerWidth;
                canvas.height = hero ? hero.clientHeight : window.innerHeight;
            }
            resize();
            if (window.__particleResizeHandler) window.removeEventListener('resize', window.__particleResizeHandler);
            window.__particleResizeHandler = resize;
            window.addEventListener('resize', resize);

            const count = window.innerWidth < 768 ? 17 : 38;
            const particles = Array.from({ length: count }, (_, i) => ({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                radius: 1.5 + Math.random() * 2.4,
                speedY: 0.25 + Math.random() * 0.45,
                speedX: (Math.random() - 0.5) * 0.34,
                opacity: 0.3 + Math.random() * 0.4,
                rotation: Math.random() * Math.PI * 2,
                rotSpeed: (Math.random() - 0.5) * 0.012,
                phase: Math.random() * Math.PI * 2,
                detail: i % 4 === 0
            }));
            let lastTime = null;

            function draw(time) {
                const step = lastTime === null ? 1 : Math.min((time - lastTime) / 16.67, 3);
                lastTime = time;
                ctx.clearRect(0, 0, canvas.width, canvas.height);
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
                particleAnimId = requestAnimationFrame(draw);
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
        let cachedMaxScroll = Math.max(0, document.documentElement.scrollHeight - document.documentElement.clientHeight);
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
        function initScrollReveal() {
            // Выбираем карточки, секционные заголовки, блоки и элементы для живого плавного появления
            const selectors = [
                '.reveal-on-scroll',
                '.section-header',
                '.event-card',
                '.sight-showcase-card',
                '.route-card',
                '.guide-item',
                '.intro-card',
                '.planner-cta-card',
                '.quiz-card'
            ];
            const allElements = document.querySelectorAll(selectors.join(', '));

            if (!('IntersectionObserver' in window)) {
                allElements.forEach(el => el.classList.add('is-visible'));
                return;
            }

            // Навешиваем базовый класс анимации, если его ещё нет
            allElements.forEach(el => {
                if (!el.classList.contains('reveal-on-scroll')) {
                    el.classList.add('reveal-on-scroll');
                }
            });

            const isMobile = window.innerWidth <= 768;
            const observer = new IntersectionObserver((entries, obs) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        obs.unobserve(entry.target);
                    }
                });
            }, {
                threshold: isMobile ? 0.05 : 0.08,
                rootMargin: isMobile ? '0px 0px -20px 0px' : '0px 0px -55px 0px'
            });

            allElements.forEach(el => {
                // Если элемент находится в верхних 65% экрана при первой загрузке — проявляем его
                const rect = el.getBoundingClientRect();
                if (rect.top < window.innerHeight * 0.65 && rect.bottom > 0) {
                    el.classList.add('is-visible');
                } else {
                    observer.observe(el);
                }
            });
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
        // =========================================================================
        // ДАННЫЕ 27 ОБЪЕКТОВ НАСЛЕДИЯ КРАСНОУФИМСКА
        // =========================================================================


        function normalizeDateFields(item) {
            const label = String(item.year || '');
            const years = [...label.matchAll(/\b(1[5-9]\d{2}|20\d{2})\b/g)].map(m => Number(m[1]));
            let endYear = years.length > 1 ? years[years.length - 1] : (years[0] ?? null);
            const shortRange = label.match(/\b(1[5-9]\d{2}|20\d{2})\s*[–-]\s*(\d{2})\b/);
            if (shortRange && years.length === 1) endYear = Math.floor(years[0] / 100) * 100 + Number(shortRange[2]);
            item.yearLabel = { ru: label, en: localizeSightYear(label, 'en') };
            item.startYear = years[0] ?? null;
            item.endYear = endYear;
            item.dateNote = label.includes('/') ? label.split('/').slice(1).join('/').trim() : (label === 'Природа' ? 'natural site' : '');
        }
        eventsData.forEach(event => {
            normalizeDateFields(event);
            event.checkedAt = '2026-10-19';
        });
        quizDataMaster.forEach(question => { question.checkedAt = '2026-10-19'; });
        sightsData.forEach(sight => {
            normalizeDateFields(sight);
            sight.checkedAt = '2026-10-19';
        });
        let currentSightCategory = 'all';
        let currentSightId = 'kazachya-izba';
        let currentSightIndex = 0;

        function filterSightsCategory(cat) {
            currentSightCategory = cat;
            document.querySelectorAll('.sights-cat-tab').forEach(b => {
                b.classList.toggle('active', b.getAttribute('data-cat') === cat);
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
                const searchInput = document.getElementById('sights-search-input');
                if (searchInput) {
                    setTimeout(() => searchInput.focus(), 60);
                }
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
            if (input) {
                input.value = '';
                input.focus();
            }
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
                '1774 г. / памятный знак': '1774 / memorial marker', '~290 млн лет': '~290 million years', 'Природа': 'Nature'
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
                        <div class="sights-custom-opt-item ${isSelected ? 'selected' : ''}" data-id="${s.id}" onclick="chooseCustomSight('${s.id}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();chooseCustomSight('${s.id}');}else if(event.key==='Escape'){closeSightsCustomMenu();document.getElementById('sights-custom-trigger').focus();}" role="option" tabindex="0" aria-selected="${isSelected}">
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
                searchInput.placeholder = (currentLang === 'en') ? 'Search 27 attractions...' : 'Поиск объекта...';
            }

            renderSightsCustomOptions(sightsCustomSearchQuery);
            updateSightsCustomTrigger();
        }

        function renderNavSightsDropdown() {
            const list = document.getElementById('nav-sights-dropdown-list');
            if (!list) return;
            let html = '';
            sightsData.forEach(s => {
                html += `
                <div class="nav-dropdown-link" onclick="selectSight('${s.id}', true)">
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
            const mapCard = document.getElementById('sights-map-card');
            if (mapCard) {
                mapCard.scrollIntoView({ behavior: getScrollBehavior(), block: 'center' });
            }
            Promise.resolve(initSightsMap()).then(() => {
                if (sightsMap) syncSightsMapWithSight(id);
            });
        }

        function renderSightsSelector(filterCat = 'all') {
            updateSightsDropdownMenu();
        }

        
        /* ==========================================================================
           ИНТЕРАКТИВНАЯ КАРТА ДОСТОПРИМЕЧАТЕЛЬНОСТЕЙ (LEAFLET + КАРТОГРАФИЯ)
           ========================================================================== */
        let sightsMap = null;
        let sightsMarkersLayer = null;
        let sightsMarkersMap = {};
        let currentMapFilter = 'all';
        let sightsBaseLayer = null;
        let sightsBaseLayerKey = '';
        let sightsPmtilesArchive = null;
        // Запас вокруг объектов нужен для автоперемещения всплывающих карточек.
        const SIGHTS_MAP_BOUNDS = [[56.35, 57.2], [56.85, 58.3]];
        const SIGHTS_TILE_BOUNDS = [[56.3, 57.1], [56.9, 58.4]];
        const SIGHTS_PMTILES_URL = new URL('assets/maps/krasnoufimsk.pmtiles', document.baseURI).href;

        /* Собственные палитры карты на базе Protomaps light/dark: светлее и теплее
           стандартных (по просьбе владельца; стандартный dark почти чёрный #1f1f1f,
           а light — серо-мятный с белыми дорогами). Главные дороги подкрашены,
           как на классической схеме OSM. */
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
            // FileSource использует локальную копию: из fetch для сайта и Base64 для file://.
            return sightsPmtilesArchive || SIGHTS_PMTILES_URL;
        }

        function getSightsBaseLayerKey() {
            return `${document.body.classList.contains('dark-theme') ? 'dark' : 'light'}:${currentLang === 'en' ? 'en' : 'ru'}`;
        }

        function createSightsBaseLayer() {
            if (!window.protomapsL || typeof window.protomapsL.leafletLayer !== 'function') return null;
            const isDark = document.body.classList.contains('dark-theme');
            const lang = currentLang === 'en' ? 'en' : 'ru';
            const baseOptions = {
                url: getSightsPmtilesSource(),
                lang,
                attribution: '© OpenStreetMap contributors',
                bounds: SIGHTS_TILE_BOUNDS,
                maxDataZoom: 15
            };
            if (typeof window.protomapsL.paintRules === 'function' && typeof window.protomapsL.labelRules === 'function') {
                const flavor = isDark ? SIGHTS_MAP_FLAVOR_DARK : SIGHTS_MAP_FLAVOR_LIGHT;
                return window.protomapsL.leafletLayer({
                    ...baseOptions,
                    paintRules: window.protomapsL.paintRules(flavor),
                    // Номера домов уже содержатся в локальных данных OSM на z15.
                    // Показываем их только при сильном приближении, чтобы не загромождать карту.
                    labelRules: [
                        ...window.protomapsL.labelRules(flavor, lang),
                        {
                            dataLayer: 'buildings',
                            minzoom: 17,
                            filter: (zoom, feature) => feature.props.kind === 'address' && !!feature.props.addr_housenumber,
                            symbolizer: new window.protomapsL.CenteredTextSymbolizer({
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
            return window.protomapsL.leafletLayer({ ...baseOptions, flavor: isDark ? 'dark' : 'light' });
        }

        function refreshSightsBaseLayer() {
            if (!sightsMap) return;
            const nextKey = getSightsBaseLayerKey();
            if (sightsBaseLayer && sightsBaseLayerKey === nextKey) return;
            const nextLayer = createSightsBaseLayer();
            if (!nextLayer) return;
            if (sightsBaseLayer) sightsMap.removeLayer(sightsBaseLayer);
            sightsBaseLayer = nextLayer;
            sightsBaseLayerKey = nextKey;
            if (document.querySelector('.map-load-notice')) watchSightsBaseLayer();
            sightsBaseLayer.addTo(sightsMap);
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
                        // Один полный ответ исключает разрывы множества Range-запросов.
                        // Service Worker сохраняет этот же файл для офлайн-режима.
                        const response = await fetch(SIGHTS_PMTILES_URL, { priority: 'low' });
                        if (!response.ok || response.status !== 200) throw new Error('Map archive failed to load');
                        const blob = await response.blob();
                        if (blob.size < 127) throw new Error('Map archive is incomplete');
                        const header = new Uint8Array(await blob.slice(0, 8).arrayBuffer());
                        if (String.fromCharCode(...header.slice(0, 7)) !== 'PMTiles' || header[7] !== 3) throw new Error('Invalid map archive');
                        sightsPmtilesArchive = new window.pmtiles.PMTiles(new window.pmtiles.FileSource(new File([blob], 'krasnoufimsk.pmtiles', { type: 'application/octet-stream' })));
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
                const retry = document.createElement('button');
                retry.type = 'button';
                retry.textContent = currentLang === 'en' ? 'Try again' : 'Попробовать снова';
                retry.addEventListener('click', () => {
                    if (sightsMap && sightsBaseLayer) { watchSightsBaseLayer(); sightsBaseLayer.redraw(); }
                    else filterSightsMap(currentMapFilter);
                });
                notice.appendChild(retry);
            }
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
                setSightsMapLoadState(null);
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
            sightsBaseLoadTimer = setTimeout(() => {
                cleanup();
                if (layer === sightsBaseLayer && !settled) {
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

        function lazyInitSightsMap() {
            const card = document.getElementById('sights-map-card') || document.getElementById('sights-leaflet-map');
            if (!card || !('IntersectionObserver' in window)) { initSightsMap(); return; }
            const obs = new IntersectionObserver(entries => {
                if (entries.some(e => e.isIntersecting)) { obs.disconnect(); initSightsMap(); }
            }, { rootMargin: '600px 0px' });
            obs.observe(card);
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
                    maxZoom: 18,
                    maxBounds: SIGHTS_MAP_BOUNDS,
                    maxBoundsViscosity: 0.85,
                    scrollWheelZoom: false,
                    attributionControl: true
                });
                sightsMap.attributionControl.setPrefix(false);
                // На узких экранах кнопки масштаба не должны перекрывать открытую карточку.
                sightsMap.on('popupopen', () => mapEl.classList.add('sight-popup-open'));
                sightsMap.on('popupclose', () => mapEl.classList.remove('sight-popup-open'));

                // Полностью локальный векторный PMTiles-пакет территории всех 27 объектов.
                // Данные до zoom 15; Leaflet/Protomaps масштабирует их при приближении до 18.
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

                const iconHtml = '<div class="custom-map-pin" title="' + (s.title[currentLang] || '') + '">' + (s.icon || '📍') + '</div>';
                const customIcon = L.divIcon({
                    html: iconHtml,
                    className: 'custom-map-pin-wrap',
                    iconSize: [36, 36],
                    iconAnchor: [18, 18],
                    popupAnchor: [0, -18]
                });

                const marker = L.marker([lat, lon], { icon: customIcon, keyboard: true, title: (s.title[currentLang] || ''), alt: (s.title[currentLang] || '') });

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
                    '<button type="button" class="map-popup-btn" onclick="focusSightFromMap(\'' + s.id + '\')">' +
                        '<span>' + popupBtnLabel + '</span>' +
                    '</button>' +
                '</div>';

                marker.bindPopup(popupHtml, { maxWidth: 330, minWidth: 0, autoPanPadding: [12, 12] });
                marker.on('click', function() {
                    if (typeof trackMapExplore === 'function') trackMapExplore(s.id);
                });
                sightsMarkersLayer.addLayer(marker);
                sightsMarkersMap[s.id] = marker;
            });
        }

        window.filterSightsMap = async function(category) {
            currentMapFilter = category;
            document.querySelectorAll('.map-filter-btn').forEach(btn => {
                btn.classList.toggle('active', btn.getAttribute('data-cat') === category);
            });
            if (!sightsMap) await initSightsMap();
            // Последний выбранный фильтр имеет приоритет, даже при медленной загрузке.
            if (!sightsMap || currentMapFilter !== category) return;
            sightsMap.closePopup();
            renderSightsMapMarkers(category);
            sightsMap.invalidateSize({ pan: false });
            const points = Object.values(sightsMarkersMap).map(marker => marker.getLatLng());
            if (points.length) {
                sightsMap.fitBounds(L.latLngBounds(points), { padding: [36, 36], maxZoom: 15, animate: false });
            }
        };

        window.resetSightsMapView = function() {
            return filterSightsMap('all');
        };

        window.focusSightFromMap = function(id) {
            if (typeof selectSight === 'function') {
                selectSight(id, false);
            }
            const showcase = document.getElementById('sight-showcase');
            if (showcase) {
                showcase.scrollIntoView({ behavior: getScrollBehavior(), block: 'center' });
            }
        };

        function syncSightsMapWithSight(id) {
            if (!sightsMap || !sightsMarkersMap[id]) return;
            const marker = sightsMarkersMap[id];
            const latLng = marker.getLatLng();
            sightsMap.once('moveend', () => marker.openPopup());
            sightsMap.flyTo(latLng, 16, { animate: true, duration: 1.0 });
        }


        function renderLegalStatusPill(sight) {
            if (!sight.legalStatus || !sight.legalStatus[currentLang]) return '';
            if (!sight.registryId) {
                return `<span class="sight-meta-pill">⚖️ ${currentLang === 'ru' ? 'Объект культурного наследия' : 'Cultural heritage site'}</span>`;
            }
            const shortText = sight.id === 'watchtower'
                ? (currentLang === 'ru' ? 'Часовня — ОКН регионального значения' : 'Chapel — regional heritage site')
                : (currentLang === 'ru' ? 'ОКН регионального значения' : 'Regional cultural heritage site');
            const aria = currentLang === 'ru'
                ? `Показать реестровый номер объекта: ${sight.registryId}`
                : `Show the registry number: ${sight.registryId}`;
            return `<button type="button" class="sight-meta-pill registry-pill" data-registry-id="${sight.registryId}" data-short-text="${shortText}" aria-expanded="false" aria-label="${aria}" title="${aria}" onclick="toggleRegistryNumber(this)">⚖️ ${shortText}</button>`;
        }

        window.toggleRegistryNumber = function(button) {
            const expanded = button.getAttribute('aria-expanded') !== 'true';
            button.setAttribute('aria-expanded', String(expanded));
            const shortText = button.dataset.shortText || '';
            const registryId = button.dataset.registryId || '';
            button.textContent = expanded ? `⚖️ ${shortText} • № ${registryId}` : `⚖️ ${shortText}`;
            button.setAttribute('aria-label', expanded
                ? (currentLang === 'ru' ? `Скрыть реестровый номер объекта: ${registryId}` : `Hide the registry number: ${registryId}`)
                : (currentLang === 'ru' ? `Показать реестровый номер объекта: ${registryId}` : `Show the registry number: ${registryId}`));
        };

        function selectSight(id, shouldScroll = false) {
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
            currentSightIndex = sightIndex;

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

            // Render showcase card
            const showcase = document.getElementById('sight-showcase');
            if (!showcase) return;

            const dict = i18n[currentLang];
            const btnMapText = dict.btnOpenMap || ((currentLang === 'ru') ? '📍 Открыть на Яндекс.Картах' : '📍 Open in Yandex Maps');
            const counterText = (currentLang === 'ru')
                ? `Объект ${sightIndex + 1} из ${sightsData.length}`
                : `Object ${sightIndex + 1} of ${sightsData.length}`;

            // Применяем цветовую категорию к родительской карточке
            showcase.className = 'sight-showcase-card cat-' + (sight.cat || 'architecture');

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
                    <div class="sight-showcase-footer">
                        <div class="sight-showcase-actions">
                            <button type="button" class="btn-sight-site-map" onclick="scrollToSiteMapAndFocus('${sight.id}')" title="${currentLang === 'ru' ? 'Показать этот объект на интерактивной карте ниже' : 'Show this place on the interactive map below'}">
                                ${btnSiteMapText}
                            </button>
                            <button type="button" class="btn-map-universal" onclick="openSightMap(${sightIndex})" title="${currentLang === 'ru' ? 'Построить точный маршрут в приложении Яндекс.Карты' : 'Open in Yandex Maps navigator'}">
                                🧭 ${btnMapText.replace('📍 ', '')}
                            </button>
                        </div>
                    </div>
                </div>
            `;

            if (shouldScroll) {
                showcase.scrollIntoView({ behavior: getScrollBehavior(), block: 'start' });
            }

            // Синхронизация с интерактивной картой
            if (typeof syncSightsMapWithSight === 'function') {
                syncSightsMapWithSight(sight.id);
            }

            // Трекинг прогресса для Паспорта исследователя
            if (typeof trackSightExplored === 'function') {
                trackSightExplored(sight.id, sight.cat);
            }
        }

        // =========================================================================


        // =========================================================================
        document.addEventListener('DOMContentLoaded', function () {
            // Поддержка прямого перехода к конкретной достопримечательности из планировщика (?sight=...)
            let requestedSightId = null;
            try {
                const candidateSight = new URLSearchParams(window.location.search).get('sight');
                if (candidateSight && Array.isArray(sightsData) && sightsData.some(s => s.id === candidateSight)) {
                    requestedSightId = candidateSight;
                }
            } catch (e) {}

            // Инициализация каталога достопримечательностей
            buildTimelineNav();
            openEvent(typeof currentEventIndex !== 'undefined' ? currentEventIndex : 0, 'event' + ((typeof currentEventIndex !== 'undefined' ? currentEventIndex : 0) + 1));
            renderNavSightsDropdown();
            renderSightsSelector('all');
            selectSight(requestedSightId || 'kazachya-izba');



            // Инициализация языка (автоматически рассчитывает возраст города)
            setLanguage(currentLang);

            // Инициализация динамического возраста города
            updateCityAge();

            // Инициализация плавного появления элементов при прокрутке
            initScrollReveal();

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

            // Первичный запрос актуальной погоды и прогноза Красноуфимска
            fetchKrasnoufimskWeather();

            // Автоматическое открытие служебных модальных окон по прямой ссылке с хэшем
            const openHashModal = function() {
                if (window.location.hash === '#privacy-modal' || window.location.hash === '#privacy') {
                    if (typeof openPrivacyModal === 'function') openPrivacyModal();
                }
                if (window.location.hash === '#sources-modal' || window.location.hash === '#sources') {
                    if (typeof openSourcesModal === 'function') openSourcesModal();
                }
            };
            setTimeout(openHashModal, 150);
            // Ссылки из планировщика и со страницы 404 ведут к соответствующему разделу, а не к началу страницы.
            const hashTargetMap = {
                timeline: 'timeline-top-marker',
                map: 'sights-map-card'
            };
            const validSectionHashes = new Set(['intro', 'timeline', 'sights', 'sights-map-card', 'map', 'routes', 'guide', 'quiz']);
            const scrollToInitialHashSection = () => {
                const targetHash = window.location.hash.slice(1);
                if (!validSectionHashes.has(targetHash)) return;
                const resolvedId = hashTargetMap[targetHash] || targetHash;
                const target = document.getElementById(resolvedId);
                if (!target) return;
                const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - 85);
                window.scrollTo({ top, behavior: 'instant' });
                if (requestedSightId && (resolvedId === 'sights-map-card' || resolvedId === 'sights')) {
                    if (typeof scrollToSiteMapAndFocus === 'function') {
                        scrollToSiteMapAndFocus(requestedSightId);
                    }
                }
            };
            if (validSectionHashes.has(window.location.hash.slice(1))) {
                // Шрифты могут изменить высоту блоков; дождаться их перед переходом.
                if (document.fonts && document.fonts.ready) document.fonts.ready.then(scrollToInitialHashSection);
                else setTimeout(scrollToInitialHashSection, 100);
            }
            window.addEventListener('hashchange', () => {
                openHashModal();
                scrollToInitialHashSection();
            });
        });


        


        function downloadCertificate() {
            const coatImgEl = document.getElementById('cert-coat-of-arms');
            if (coatImgEl && !coatImgEl.complete) {
                if (!coatImgEl.dataset.certWait) {
                    coatImgEl.dataset.certWait = '1';
                    const retryCertificate = () => {
                        delete coatImgEl.dataset.certWait;
                        downloadCertificate();
                    };
                    coatImgEl.addEventListener('load', retryCertificate, { once: true });
                    coatImgEl.addEventListener('error', retryCertificate, { once: true });
                }
                return;
            }
            let coatImg = coatImgEl && coatImgEl.naturalWidth ? coatImgEl : null;
            if (coatImg) {
                try {
                    const coatTestCanvas = document.createElement('canvas');
                    coatTestCanvas.width = 1;
                    coatTestCanvas.height = 1;
                    coatTestCanvas.getContext('2d').drawImage(coatImg, 0, 0, 1, 1);
                    coatTestCanvas.toDataURL();
                } catch (e) {
                    // Если браузер запретил экспорт canvas из-за внешней картинки,
                    // диплом всё равно должен скачаться, просто без растрового герба.
                    coatImg = null;
                }
            }
            const rawNameInput = document.getElementById('cert-name-input');
            const rawName = rawNameInput ? rawNameInput.value.trim() : '';
            const fallbackName = currentLang === 'ru' ? 'Знаток истории Красноуфимска' : 'Explorer of Krasnoufimsk';
            const finalName = rawName !== '' ? rawName.slice(0, 50) : fallbackName;

            const score = typeof window.lastQuizScore === 'number' ? window.lastQuizScore : 0;
            const total = typeof window.lastQuizTotal === 'number' && window.lastQuizTotal > 0 ? window.lastQuizTotal : 20;
            const pct = Math.round((score / total) * 100);
            const diff = window.currentQuizDifficulty || (total <= 10 ? 'easy' : (total <= 15 ? 'medium' : 'hard'));

            // Международный стандарт печати Landscape A4 (297 x 210 мм): 2480 x 1754 px
            const W = 2480;
            const H = 1754;
            const canvas = document.createElement('canvas');
            canvas.width = W;
            canvas.height = H;
            const ctx = canvas.getContext('2d');

            // Герб рисуется из присланного владельцем изображения герба,
            // а не приблизительными canvas-линиями: так сокол и ветвь совпадают с оригиналом.
            function drawCoatOfArmsImage(centerX, topY, width, alpha) {
                if (!coatImg) return false;
                const height = width * (coatImg.naturalHeight / coatImg.naturalWidth);
                const left = centerX - width / 2;
                ctx.save();
                ctx.globalAlpha = alpha;
                ctx.imageSmoothingEnabled = true;
                ctx.imageSmoothingQuality = 'high';
                // Лёгкая обрезка по силуэту щита убирает возможную светлую кайму исходника.
                ctx.beginPath();
                ctx.moveTo(left, topY);
                ctx.lineTo(left + width, topY);
                ctx.lineTo(left + width, topY + height * 0.84);
                ctx.quadraticCurveTo(left + width * 0.965, topY + height * 0.955, centerX, topY + height);
                ctx.quadraticCurveTo(left + width * 0.035, topY + height * 0.955, left, topY + height * 0.84);
                ctx.closePath();
                ctx.clip();
                ctx.drawImage(coatImg, left, topY, width, height);
                ctx.restore();
                return true;
            }

            // Безопасный полифилл roundRect для старых браузеров
            if (!ctx.roundRect) {
                ctx.roundRect = function (x, y, w, h, r) {
                    if (w < 2 * r) r = w / 2;
                    if (h < 2 * r) r = h / 2;
                    this.beginPath();
                    this.moveTo(x + r, y);
                    this.arcTo(x + w, y, x + w, y + h, r);
                    this.arcTo(x + w, y + h, x, y + h, r);
                    this.arcTo(x, y + h, x, y, r);
                    this.arcTo(x, y, x + w, y, r);
                    this.closePath();
                    return this;
                };
            }

            // 1. Благородный фон: Слоновая кость / Музейный пергамент
            const bgGrad = ctx.createLinearGradient(0, 0, W, H);
            bgGrad.addColorStop(0, '#fefdfb');
            bgGrad.addColorStop(0.5, '#faf6ec');
            bgGrad.addColorStop(1, '#f4ece0');
            ctx.fillStyle = bgGrad;
            ctx.fillRect(0, 0, W, H);

            // Мягкая виньетка по краям (эффект благородного старения бумаги)
            const vig = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, W * 0.72);
            vig.addColorStop(0, 'rgba(255, 255, 255, 0)');
            vig.addColorStop(1, 'rgba(180, 134, 40, 0.08)');
            ctx.fillStyle = vig;
            ctx.fillRect(0, 0, W, H);

            // 2. Фоновый защитный водяной знак и гравюрные виньетки (Гознак-стиль, повышенная четкость)
            ctx.save();
            ctx.translate(W / 2, H / 2 - 20);
            ctx.strokeStyle = 'rgba(160, 112, 28, 0.27)';
            ctx.fillStyle = 'rgba(180, 134, 40, 0.055)';
            ctx.lineWidth = 2.8;

            // Концентрические гильош-кольца
            for (let r of [160, 240, 320, 420, 520, 620]) {
                ctx.beginPath();
                ctx.arc(0, 0, r, 0, Math.PI * 2);
                ctx.stroke();
            }

            // Фоновая гильош-розетка из 24 лепестков
            for (let i = 0; i < 24; i++) {
                const ang = (i * Math.PI * 2) / 24;
                ctx.beginPath();
                ctx.ellipse(Math.cos(ang) * 380, Math.sin(ang) * 380, 150, 45, ang, 0, Math.PI * 2);
                ctx.stroke();
            }

            // Лучи славы водяного знака
            for (let i = 0; i < 36; i++) {
                const ang = (i * Math.PI * 2) / 36;
                ctx.beginPath();
                ctx.moveTo(Math.cos(ang) * 450, Math.sin(ang) * 450);
                ctx.lineTo(Math.cos(ang) * 600, Math.sin(ang) * 600);
                ctx.stroke();
            }

            // В центре водяного знака — тот же присланный герб, только сильно приглушённый.
            drawCoatOfArmsImage(0, -208, 332, 0.075);

            ctx.restore();

            // 2.1. Боковые декоративные гравюрные виньетки (заполняют пустоту по левому и правому краям)
            function drawSideFlourish(baseX, isLeft) {
                ctx.save();
                ctx.translate(baseX, H / 2);
                ctx.strokeStyle = 'rgba(140, 94, 20, 0.58)';
                ctx.fillStyle = 'rgba(160, 112, 28, 0.28)';
                ctx.lineWidth = 2.2;

                const dir = isLeft ? 1 : -1;

                // Вертикальная ветвь с листьями и ягодами
                ctx.beginPath();
                ctx.moveTo(0, -420);
                ctx.quadraticCurveTo(dir * 25, 0, 0, 420);
                ctx.stroke();

                // Листья лавра вдоль ветви
                for (let y = -380; y <= 380; y += 48) {
                    ctx.beginPath();
                    ctx.ellipse(dir * 18, y, 16, 7, dir * 0.45, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.stroke();

                    ctx.beginPath();
                    ctx.ellipse(dir * -12, y + 24, 13, 6, dir * -0.4, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.stroke();

                    // Ягоды
                    ctx.beginPath();
                    ctx.arc(dir * 4, y + 10, 3.5, 0, Math.PI * 2);
                    ctx.fill();
                }

                // Верхний завиток-виньетка
                ctx.beginPath();
                ctx.arc(dir * 15, -435, 18, 0, Math.PI * 1.8);
                ctx.stroke();

                // Нижний завиток-виньетка
                ctx.beginPath();
                ctx.arc(dir * 15, 435, 18, 0, Math.PI * 1.8);
                ctx.stroke();

                ctx.restore();
            }

            drawSideFlourish(160, true);
            drawSideFlourish(W - 160, false);

            // 3. Многослойная императорская золотая рамка (Imperial Gold Border)
            const goldGrad = ctx.createLinearGradient(0, 0, W, H);
            goldGrad.addColorStop(0, '#c59b27');
            goldGrad.addColorStop(0.25, '#fef08a');
            goldGrad.addColorStop(0.5, '#b48608');
            goldGrad.addColorStop(0.75, '#facc15');
            goldGrad.addColorStop(1, '#92400e');

            // Внешний массивный золотой кант
            ctx.strokeStyle = goldGrad;
            ctx.lineWidth = 16;
            ctx.strokeRect(52, 52, W - 104, H - 104);

            // Тонкий внутренний золотой кант
            ctx.strokeStyle = '#b48608';
            ctx.lineWidth = 3;
            ctx.strokeRect(74, 74, W - 148, H - 148);

            // Внутренний декоративный контур
            ctx.strokeStyle = 'rgba(180, 134, 8, 0.45)';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(96, 96, W - 192, H - 192);

            // Классические угловые филигранные розетки (Corner Flourishes)
            function drawCornerOrnament(cx, cy, dirX, dirY) {
                ctx.save();
                ctx.translate(cx, cy);
                ctx.strokeStyle = '#b48608';
                ctx.fillStyle = '#d4af37';
                ctx.lineWidth = 2.5;

                ctx.beginPath();
                ctx.moveTo(0, dirY * 46);
                ctx.quadraticCurveTo(dirX * 22, dirY * 22, dirX * 46, 0);
                ctx.stroke();

                ctx.beginPath();
                ctx.moveTo(0, dirY * 26);
                ctx.quadraticCurveTo(dirX * 13, dirY * 13, dirX * 26, 0);
                ctx.stroke();

                // Угловой алмаз (Diamond stud)
                ctx.beginPath();
                ctx.moveTo(dirX * 20, dirY * 20 - 9);
                ctx.lineTo(dirX * 20 + 9, dirY * 20);
                ctx.lineTo(dirX * 20, dirY * 20 + 9);
                ctx.lineTo(dirX * 20 - 9, dirY * 20);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();

                ctx.restore();
            }

            drawCornerOrnament(96, 96, 1, 1);
            drawCornerOrnament(W - 96, 96, -1, 1);
            drawCornerOrnament(96, H - 96, 1, -1);
            drawCornerOrnament(W - 96, H - 96, -1, -1);

            // Тонкие симметричные гравюрные ветви заполняют верхние поля,
            // не затрагивая герб, заголовок и угловые украшения рамки.
            function drawTopBranch(isLeft) {
                ctx.save();
                ctx.translate(W / 2, 225);
                ctx.scale(isLeft ? -1 : 1, 1);
                ctx.strokeStyle = 'rgba(142, 97, 24, 0.58)';
                ctx.fillStyle = 'rgba(160, 112, 28, 0.30)';
                ctx.lineWidth = 2.6;
                ctx.beginPath();
                ctx.moveTo(275, 0);
                ctx.bezierCurveTo(390, -12, 570, -12, 760, 0);
                ctx.stroke();
                for (let i = 0; i < 8; i++) {
                    const x = 330 + i * 52;
                    const y = -5 - Math.sin(i / 7 * Math.PI) * 5;
                    ctx.beginPath();
                    ctx.ellipse(x, y - 13, 18, 6, -0.38, 0, Math.PI * 2);
                    ctx.fill(); ctx.stroke();
                    ctx.beginPath();
                    ctx.ellipse(x + 23, y + 12, 18, 6, 0.38, 0, Math.PI * 2);
                    ctx.fill(); ctx.stroke();
                }
                ctx.beginPath();
                ctx.arc(780, 0, 4, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }
            drawTopBranch(true);
            drawTopBranch(false);

            // 4. Герб Красноуфимска — присланное владельцем изображение
            // (серебряный сокол в профиль на золотой ветви в зелёном поле).
            const crestX = W / 2;
            drawCoatOfArmsImage(crestX, 98, 154, 1);

            // Лента основания под гербом
            ctx.save();
            ctx.fillStyle = '#78350f';
            ctx.beginPath();
            ctx.roundRect(crestX - 150, 298, 300, 30, 7);
            ctx.fill();
            ctx.strokeStyle = '#d4af37';
            ctx.lineWidth = 2;
            ctx.stroke();

            ctx.font = 'bold 17px "Segoe UI", Arial, sans-serif';
            ctx.fillStyle = '#fff8d5';
            ctx.textAlign = 'center';
            const ribbonText = currentLang === 'en' ? '★ 1736 • KRASNOUFIMSK ★' : '★ 1736 • КРАСНОУФИМСК ★';
            ctx.fillText(ribbonText, crestX, 319);
            ctx.restore();

            // 5. Текстовые блоки диплома
            ctx.textAlign = 'center';

            // Верхний подзаголовок проекта
            ctx.font = '700 24px "Segoe UI", Arial, sans-serif';
            ctx.fillStyle = '#8a6d3b';
            const topHeader = currentLang === 'en' 
                ? '—  HISTORICAL & CULTURAL HERITAGE INITIATIVE  —'
                : '—  НАУЧНО-ИСТОРИЧЕСКИЙ КРАЕВЕДЧЕСКИЙ ПРОЕКТ  —';
            ctx.fillText(topHeader, W / 2, 363);

            // Главный заголовок «ДИПЛОМ ЗНАТОКА»
            ctx.font = 'bold 82px "Playfair Display", Georgia, "Times New Roman", serif';
            const titleGrad = ctx.createLinearGradient(W / 2 - 400, 420, W / 2 + 400, 470);
            titleGrad.addColorStop(0, '#78350f');
            titleGrad.addColorStop(0.35, '#b45309');
            titleGrad.addColorStop(0.65, '#d97706');
            titleGrad.addColorStop(1, '#78350f');
            ctx.fillStyle = titleGrad;
            ctx.fillText(currentLang === 'en' ? 'DIPLOMA OF EXCELLENCE' : 'ДИПЛОМ ЗНАТОКА', W / 2, 455);

            // Название проекта
            ctx.font = '600 27px "Segoe UI", Arial, sans-serif';
            ctx.fillStyle = '#334155';
            ctx.fillText(currentLang === 'en' ? '“KRASNOUFIMSK: THROUGH THE AGES”' : '«КРАСНОУФИМСК: СКВОЗЬ ЭПОХИ»', W / 2, 507);

            // Декоративная разделительная черта с ромбом
            ctx.save();
            ctx.strokeStyle = '#d4af37';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(W / 2 - 300, 536);
            ctx.lineTo(W / 2 - 24, 536);
            ctx.moveTo(W / 2 + 24, 536);
            ctx.lineTo(W / 2 + 300, 536);
            ctx.stroke();

            ctx.fillStyle = '#b48608';
            ctx.beginPath();
            ctx.moveTo(W / 2, 528);
            ctx.lineTo(W / 2 + 9, 536);
            ctx.lineTo(W / 2, 544);
            ctx.lineTo(W / 2 - 9, 536);
            ctx.closePath();
            ctx.fill();
            ctx.restore();

            // Преамбула вручения
            ctx.font = 'italic 36px "Playfair Display", Georgia, serif';
            ctx.fillStyle = '#303e49';
            ctx.fillText(currentLang === 'en' ? 'This diploma is proudly awarded to' : 'Настоящим дипломом награждается', W / 2, 598);

            // Имя награждаемого с каллиграфическими виньетками
            let nameSize = 70;
            ctx.font = `bold italic ${nameSize}px "Playfair Display", Georgia, serif`;
            while (ctx.measureText(`❦  ${finalName}  ❦`).width > 1650 && nameSize > 34) {
                nameSize -= 2;
                ctx.font = `bold italic ${nameSize}px "Playfair Display", Georgia, serif`;
            }
            ctx.fillStyle = '#0f172a';
            ctx.fillText(`❦  ${finalName}  ❦`, W / 2, 685);

            // Золотой каллиграфический росчерк под именем
            ctx.save();
            ctx.strokeStyle = '#c59b27';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(W / 2 - 340, 720);
            ctx.quadraticCurveTo(W / 2, 730, W / 2 + 340, 720);
            ctx.stroke();
            ctx.restore();

            // Развернутая торжественная формулировка заслуги
            ctx.font = '400 27px "Segoe UI", Arial, sans-serif';
            ctx.fillStyle = '#334155';
            if (currentLang === 'en') {
                ctx.fillText('For distinguished knowledge of the multi-century history, architecture, and heritage', W / 2, 786);
                ctx.fillText('of Krasnoufimsk from the founding of the Krasny Yar fortress to the modern era of 2026:', W / 2, 828);
            } else {
                ctx.fillText('За отличные знания многовековой истории, уникального архитектурного достояния', W / 2, 786);
                ctx.fillText('и вех развития Красноуфимска со времён основания крепости Красный Яр до эпохи 2026 года:', W / 2, 828);
            }

            // 6. Наградная плашка-картуш уровня сложности и набранного счета
            const plaqueW = 1080;
            const plaqueH = 88;
            const plaqueX = (W - plaqueW) / 2;
            const plaqueY = 878;

            let diffText = '';
            let diffBorder = '#b48608';
            let diffBgStart = 'rgba(254, 243, 199, 0.75)';
            let diffBgEnd = 'rgba(253, 230, 138, 0.45)';
            let diffTextColor = '#92400e';

            if (diff === 'easy') {
                diffText = currentLang === 'en'
                    ? `🌱  BASIC LEVEL  •  SCORE: ${score} OF ${total} (${pct}%)`
                    : `🌱  БАЗОВЫЙ УРОВЕНЬ  •  РЕЗУЛЬТАТ: ${score} ИЗ ${total} (${pct}%)`;
                diffBorder = '#10b981';
                diffBgStart = 'rgba(209, 250, 229, 0.75)';
                diffBgEnd = 'rgba(167, 243, 208, 0.45)';
                diffTextColor = '#065f46';
            } else if (diff === 'medium') {
                diffText = currentLang === 'en'
                    ? `⚡  ADVANCED LEVEL  •  SCORE: ${score} OF ${total} (${pct}%)`
                    : `⚡  ПРОДВИНУТЫЙ УРОВЕНЬ  •  РЕЗУЛЬТАТ: ${score} ИЗ ${total} (${pct}%)`;
                diffBorder = '#0284c7';
                diffBgStart = 'rgba(224, 242, 254, 0.75)';
                diffBgEnd = 'rgba(186, 230, 253, 0.45)';
                diffTextColor = '#0369a1';
            } else {
                diffText = currentLang === 'en'
                    ? `🏆  EXPERT LEVEL  •  SCORE: ${score} OF ${total} (${pct}%)`
                    : `🏆  ЭКСПЕРТНЫЙ УРОВЕНЬ  •  РЕЗУЛЬТАТ: ${score} ИЗ ${total} (${pct}%)`;
                diffBorder = '#d97706';
                diffBgStart = 'rgba(254, 243, 199, 0.75)';
                diffBgEnd = 'rgba(253, 230, 138, 0.45)';
                diffTextColor = '#92400e';
            }

            ctx.save();
            // Фоновый картуш с ленточными ласточкиными вырезами
            const plGrad = ctx.createLinearGradient(plaqueX, plaqueY, plaqueX + plaqueW, plaqueY + plaqueH);
            plGrad.addColorStop(0, diffBgStart);
            plGrad.addColorStop(1, diffBgEnd);
            ctx.fillStyle = plGrad;
            ctx.beginPath();
            ctx.roundRect(plaqueX, plaqueY, plaqueW, plaqueH, 18);
            ctx.fill();
            ctx.strokeStyle = diffBorder;
            ctx.lineWidth = 3;
            ctx.stroke();

            ctx.font = 'bold 31px "Segoe UI", Arial, sans-serif';
            ctx.fillStyle = diffTextColor;
            ctx.fillText(diffText, W / 2, plaqueY + 56, plaqueW - 72);
            ctx.restore();

            // Оценка экспертной коллегии
            const certDict = i18n[currentLang] || i18n.ru;
            const certFrac = total > 0 ? score / total : 0;
            const appraisal = certFrac >= 0.9
                ? (certDict.quizResult5 || '🏆 Отлично! Вы настоящий знаток истории Красноуфимска!')
                : certFrac >= 0.7
                    ? (certDict.quizResult4 || '👍 Хорошо! Вы хорошо знаете историю города.')
                    : certFrac >= 0.5
                        ? (certDict.quizResult3 || '📖 Неплохо! Почитайте о достопримечательностях подробнее.')
                        : (certDict.quizResult2 || '🔍 Стоит изучить историю города! Пройдите ленту времени.');
            ctx.font = 'italic 32px "Playfair Display", Georgia, serif';
            ctx.fillStyle = '#172536';
            ctx.fillText(currentLang === 'en' ? appraisal : `«${appraisal}»`, W / 2, 1025, W - 360);

            // 7. Сбалансированный нижний официальный блок:
            // Слева: Реестровый номер, дата, защита и формат А4
            // По центру: Торжественная 24-лучевая золотая печать с шелковыми лентами
            // Справа: Официальный блок проекта

            const baseLineY = 1275;

            // --- Левая колонка (Реестр и валидация) ---
            ctx.save();
            ctx.textAlign = 'left';

            const serialCode = String((score * 79 + total * 41 + (new Date().getDate())) % 8999 + 1000);
            const serialNum = (currentLang === 'en' ? 'KF-2026-' : 'КФ-2026-') + serialCode;
            const dateStr = new Date().toLocaleDateString(currentLang === 'en' ? 'en-US' : 'ru-RU', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });

            ctx.font = 'bold 25px "Segoe UI", Arial, monospace';
            ctx.fillStyle = '#0f172a';
            ctx.fillText(currentLang === 'en' ? `COMMEMORATIVE NO. ${serialNum}` : `НОМЕР ПАМЯТНОГО ДИПЛОМА ${serialNum}`, 220, baseLineY - 45);

            ctx.font = '500 25px "Segoe UI", Arial, sans-serif';
            ctx.fillStyle = '#334155';
            ctx.fillText(currentLang === 'en' ? `Issue Date: ${dateStr}` : `Дата выдачи: ${dateStr}`, 220, baseLineY - 12);
            ctx.fillText(currentLang === 'en' ? 'Status: Commemorative project diploma' : 'Статус: Памятный диплом проекта', 220, baseLineY + 26);
            ctx.fillText(currentLang === 'en' ? 'Format: Print-ready A4 image (ISO 216)' : 'Формат: Печатное изображение А4 (ISO 216)', 220, baseLineY + 64);

            // Защитные микро-штрихи подлинности
            ctx.fillStyle = '#94a3b8';
            let bx = 220;
            const barHeights = [24, 18, 24, 24, 14, 24, 20, 24, 16, 24, 18, 24, 24, 14, 24, 20, 24, 18, 24, 24, 14, 24];
            for (let b = 0; b < barHeights.length; b++) {
                ctx.fillRect(bx, baseLineY + 100, (b % 3 === 0 ? 4 : 2), 22);
                bx += (b % 3 === 0 ? 8 : 6);
            }
            ctx.restore();

            // --- Центральная колонка (24-лучевая золотая печать с шелковыми лентами) ---
            const sealX = W / 2;
            const sealY = 1275;

            // Алые шелковые ленты (Crimson Silk Ribbons)
            ctx.save();
            function drawRibbonTail(startX, startY, endX, endY, ctrlX, ctrlY) {
                const ribGrad = ctx.createLinearGradient(startX, startY, endX, endY);
                ribGrad.addColorStop(0, '#991b1b');
                ribGrad.addColorStop(0.5, '#b91c1c');
                ribGrad.addColorStop(1, '#7f1d1d');
                ctx.fillStyle = ribGrad;
                ctx.beginPath();
                ctx.moveTo(startX - 24, startY);
                ctx.quadraticCurveTo(ctrlX - 24, ctrlY, endX - 33, endY);
                ctx.lineTo(endX, endY - 20);
                ctx.lineTo(endX + 33, endY);
                ctx.quadraticCurveTo(ctrlX + 24, ctrlY, startX + 24, startY);
                ctx.closePath();
                ctx.fill();
                ctx.strokeStyle = '#d4af37';
                ctx.lineWidth = 1.8;
                ctx.stroke();
            }
            drawRibbonTail(sealX - 26, sealY + 42, sealX - 80, sealY + 210, sealX - 58, sealY + 122);
            drawRibbonTail(sealX + 26, sealY + 42, sealX + 80, sealY + 210, sealX + 58, sealY + 122);
            ctx.restore();

            // 24-лучевая золотая печать
            ctx.save();
            ctx.translate(sealX, sealY);
            // Увеличенная печать сохраняет пропорции, но лучше читается на А4.
            ctx.scale(1.32, 1.32);

            ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
            ctx.shadowBlur = 20;
            ctx.shadowOffsetY = 8;

            ctx.beginPath();
            const points = 24;
            const outerR = 104;
            const innerR = 91;
            for (let i = 0; i < points * 2; i++) {
                const r = (i % 2 === 0) ? outerR : innerR;
                const angle = (i * Math.PI) / points;
                const px = Math.cos(angle) * r;
                const py = Math.sin(angle) * r;
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            }
            ctx.closePath();

            const sealGrad = ctx.createRadialGradient(-16, -22, 10, 0, 0, outerR);
            sealGrad.addColorStop(0, '#fef08a');
            sealGrad.addColorStop(0.4, '#eab308');
            sealGrad.addColorStop(0.7, '#ca8a04');
            sealGrad.addColorStop(1, '#854d0e');
            ctx.fillStyle = sealGrad;
            ctx.fill();

            ctx.shadowColor = 'transparent';
            ctx.strokeStyle = '#fef08a';
            ctx.lineWidth = 2.8;
            ctx.stroke();

            // Внутренние кольца печати
            ctx.strokeStyle = '#92400e';
            ctx.lineWidth = 3.2;
            ctx.beginPath();
            ctx.arc(0, 0, 78, 0, Math.PI * 2);
            ctx.stroke();

            // Золотые бусины по окружности (32 шт)
            ctx.fillStyle = '#fef08a';
            for (let i = 0; i < 32; i++) {
                const ang = (i * Math.PI * 2) / 32;
                ctx.beginPath();
                ctx.arc(Math.cos(ang) * 70, Math.sin(ang) * 70, 2.4, 0, Math.PI * 2);
                ctx.fill();
            }

            ctx.strokeStyle = '#78350f';
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.arc(0, 0, 62, 0, Math.PI * 2);
            ctx.stroke();

            // Текст внутри печати (двуязычный)
            ctx.textAlign = 'center';
            const sealCity = currentLang === 'en' ? 'KRASNOUFIMSK' : 'КРАСНОУФИМСК';
            let sealFontSize = 15;
            ctx.font = `bold ${sealFontSize}px "Segoe UI", Arial, sans-serif`;
            while (ctx.measureText(sealCity).width > 108 && sealFontSize > 8) {
                sealFontSize -= 0.5;
                ctx.font = `bold ${sealFontSize}px "Segoe UI", Arial, sans-serif`;
            }
            ctx.fillStyle = '#451a03';
            ctx.fillText(sealCity, 0, -24);

            ctx.font = 'bold 23px "Segoe UI", Arial, sans-serif';
            ctx.fillStyle = '#451a03';
            ctx.fillText('★ 1736 ★', 0, 4);

            ctx.fillStyle = '#451a03';
            function drawSealCaption(text, y, maxWidth) {
                let size = 12;
                ctx.font = `bold ${size}px "Segoe UI", Arial, sans-serif`;
                while (ctx.measureText(text).width > maxWidth && size > 7) {
                    size -= 0.5;
                    ctx.font = `bold ${size}px "Segoe UI", Arial, sans-serif`;
                }
                ctx.fillText(text, 0, y);
            }
            drawSealCaption(currentLang === 'en' ? 'PROJECT SEAL' : 'ПЕЧАТЬ ПРОЕКТА', 24, 100);
            drawSealCaption(currentLang === 'en' ? 'MERIT AWARD' : 'ЗНАК КАЧЕСТВА', 40, 86);

            ctx.restore();

            // --- Правая колонка: Официальный блок проекта ---
            ctx.save();
            ctx.textAlign = 'right';

            ctx.font = 'bold 25px "Segoe UI", Arial, sans-serif';
            ctx.fillStyle = '#0f172a';
            ctx.fillText(currentLang === 'en' ? 'Heritage Project' : 'Краеведческий проект', W - 220, baseLineY - 76);
            ctx.fillText(currentLang === 'en' ? '“Krasnoufimsk: Through the Ages”' : '«Красноуфимск: Сквозь эпохи»', W - 220, baseLineY - 45);

            ctx.font = '500 25px "Segoe UI", Arial, sans-serif';
            ctx.fillStyle = '#334155';
            ctx.fillText('krasnoufimsk-history.site', W - 220, baseLineY - 12);
            ctx.fillText(currentLang === 'en' ? 'Generated locally in your browser' : 'Сформировано локально в браузере', W - 220, baseLineY + 26);
            ctx.fillText(currentLang === 'en' ? 'Commemorative named diploma' : 'Памятный именной диплом знатока', W - 220, baseLineY + 64);

            // Защитные микро-штрихи справа
            ctx.fillStyle = '#94a3b8';
            let rx = W - 220;
            for (let b = 0; b < barHeights.length; b++) {
                ctx.fillRect(rx - (b % 3 === 0 ? 8 : 6), baseLineY + 100, (b % 3 === 0 ? 4 : 2), 22);
                rx -= (b % 3 === 0 ? 8 : 6);
            }
            ctx.restore();

            // 8. Нижняя подпись — читаемая и внутри рамки на всех уровнях.
            ctx.textAlign = 'center';
            ctx.font = '600 26px "Segoe UI", Arial, sans-serif';
            ctx.fillStyle = '#334155';
            ctx.fillText(currentLang === 'en'
                ? 'Krasnoufimsk • Sverdlovsk Region • Educational Heritage Portal 2026 • A4 sheet format (297 × 210 mm)'
                : 'Красноуфимск • Свердловская область • Научно-образовательный портал 2026 • Формат листа А4 (297 × 210 мм)',
                W / 2, H - 145);

            // Подготавливаем файл диплома для скачивания по кнопке
            const translit = {а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'e',ж:'zh',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'kh',ц:'ts',ч:'ch',ш:'sh',щ:'shch',ъ:'',ы:'y',ь:'',э:'e',ю:'yu',я:'ya',А:'A',Б:'B',В:'V',Г:'G',Д:'D',Е:'E',Ё:'E',Ж:'Zh',З:'Z',И:'I',Й:'Y',К:'K',Л:'L',М:'M',Н:'N',О:'O',П:'P',Р:'R',С:'S',Т:'T',У:'U',Ф:'F',Х:'Kh',Ц:'Ts',Ч:'Ch',Ш:'Sh',Щ:'Shch',Ъ:'',Ы:'Y',Ь:'',Э:'E',Ю:'Yu',Я:'Ya'};
            const safeName = (finalName.split('').map(ch => translit[ch] ?? ch).join('').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9_-]/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '') || 'Explorer').slice(0, 60);
            const safeDiff = diff.toUpperCase();
            const diplomaFileName = `Diplom_Krasnoufimsk_${safeDiff}_${safeName}.jpg`;
            const triggerDiplomaDownload = (href, isObjectUrl) => {
                const link = document.createElement('a');
                link.href = href;
                link.download = diplomaFileName;
                link.rel = 'noopener';
                link.style.display = 'none';
                document.body.appendChild(link);
                link.click();
                if (typeof launchConfetti === 'function') {
                    launchConfetti({ count: 95 });
                }
                setTimeout(() => {
                    link.remove();
                    if (isObjectUrl) URL.revokeObjectURL(href);
                }, 4000);
            };

            // Короткий Blob-URL надёжнее гигантской data-ссылки: последняя молча
            // игнорируется частью мобильных браузеров и установленных PWA.
            // Скачивание происходит только по явному нажатию кнопки диплома:
            // без этого нажатия файл на устройство не загружается.
            const diplomaDataUrl = canvas.toDataURL('image/jpeg', 0.92);
            let diplomaHref = diplomaDataUrl;
            let revokeDiplomaUrl = false;
            try {
                const commaPos = diplomaDataUrl.indexOf(',');
                const mime = diplomaDataUrl.slice(5, commaPos).split(';')[0] || 'image/jpeg';
                const binary = atob(diplomaDataUrl.slice(commaPos + 1));
                const bytes = new Uint8Array(binary.length);
                for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
                diplomaHref = URL.createObjectURL(new Blob([bytes], { type: mime }));
                revokeDiplomaUrl = true;
            } catch (e) {
                diplomaHref = diplomaDataUrl;
                revokeDiplomaUrl = false;
            }
            triggerDiplomaDownload(diplomaHref, revokeDiplomaUrl);
        }

        /* ==========================================================================
           САЛЮТ КОНФЕТТИ (NATIVE CANVAS CONFETTI ENGINE)
           Легковесный, автономный салют с 3D-вращением и благородной уральской палитрой.
           ========================================================================== */
        function launchConfetti(opts = {}) {
            if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
            const count = opts.count || 90;
            const colors = opts.colors || ['#f59e0b', '#fbbf24', '#10b981', '#06b6d4', '#3b82f6', '#ec4899', '#ffffff'];

            let canvas = document.getElementById('confetti-canvas');
            if (canvas && canvas.parentNode) {
                canvas.parentNode.removeChild(canvas);
            }
            canvas = document.createElement('canvas');
            canvas.id = 'confetti-canvas';
            canvas.style.position = 'fixed';
            canvas.style.inset = '0';
            canvas.style.width = '100vw';
            canvas.style.height = '100vh';
            canvas.style.pointerEvents = 'none';
            canvas.style.zIndex = '999999';
            document.body.appendChild(canvas);

            const ctx = canvas.getContext('2d');
            const dpr = window.devicePixelRatio || 1;
            const w = window.innerWidth;
            const h = window.innerHeight;
            canvas.width = w * dpr;
            canvas.height = h * dpr;
            ctx.scale(dpr, dpr);

            const particles = [];
            for (let i = 0; i < count; i++) {
                const isLeft = Math.random() < 0.5;
                const startX = opts.origin ? (opts.origin.x * w) : (isLeft ? w * 0.15 : w * 0.85);
                const startY = opts.origin ? (opts.origin.y * h) : (h * 0.82);
                const baseAngle = isLeft ? -0.32 * Math.PI : -0.68 * Math.PI;
                const angle = baseAngle + (Math.random() - 0.5) * 0.55;
                const speed = Math.random() * 16 + 11;

                particles.push({
                    x: startX,
                    y: startY,
                    vx: Math.cos(angle) * speed + (Math.random() - 0.5) * 4,
                    vy: Math.sin(angle) * speed,
                    color: colors[Math.floor(Math.random() * colors.length)],
                    size: Math.random() * 8 + 6,
                    aspect: Math.random() * 0.6 + 0.4,
                    tilt: Math.random() * 10,
                    tiltSpeed: Math.random() * 0.12 + 0.05,
                    rotation: Math.random() * 360,
                    rotationSpeed: (Math.random() - 0.5) * 8,
                    gravity: 0.38,
                    drag: 0.982,
                    opacity: 1,
                    decay: Math.random() * 0.008 + 0.005,
                    shape: Math.random() > 0.3 ? 'rect' : 'circle'
                });
            }

            let animationId = null;
            const startTime = performance.now();

            function frame(now) {
                ctx.clearRect(0, 0, w, h);
                let alive = 0;

                for (let i = 0; i < particles.length; i++) {
                    const p = particles[i];
                    if (p.opacity <= 0 || p.y > h + 50) continue;
                    alive++;

                    p.x += p.vx;
                    p.y += p.vy;
                    p.vy += p.gravity;
                    p.vx *= p.drag;
                    p.vy *= p.drag;
                    p.tilt += p.tiltSpeed;
                    p.rotation += p.rotationSpeed;
                    p.opacity -= p.decay;

                    ctx.save();
                    ctx.translate(p.x, p.y);
                    ctx.rotate((p.rotation * Math.PI) / 180);
                    ctx.globalAlpha = Math.max(0, p.opacity);
                    ctx.fillStyle = p.color;

                    const scaleX = Math.cos(p.tilt);
                    if (p.shape === 'rect') {
                        ctx.fillRect(-p.size / 2 * scaleX, -p.size * p.aspect / 2, p.size * scaleX, p.size * p.aspect);
                    } else {
                        ctx.beginPath();
                        ctx.arc(0, 0, (p.size / 2) * Math.abs(scaleX), 0, Math.PI * 2);
                        ctx.fill();
                    }
                    ctx.restore();
                }

                if (alive > 0 && (now - startTime) < 4000) {
                    animationId = requestAnimationFrame(frame);
                } else {
                    if (canvas && canvas.parentNode) {
                        canvas.parentNode.removeChild(canvas);
                    }
                }
            }

            animationId = requestAnimationFrame(frame);
        }
        window.launchConfetti = launchConfetti;

/* ---- next original script block ---- */

// Modal Scroll Bleed Protection
        document.addEventListener('click', function (e) {
            setTimeout(function () {
                let isModalOpen = false;

                const weather = document.getElementById('weather-modal-backdrop');
                if (weather && weather.classList.contains('active')) isModalOpen = true;

                const passport = document.getElementById('passport-modal');
                if (passport && passport.classList.contains('active')) isModalOpen = true;

                const mobilePanel = document.getElementById('mobile-nav-panel');
                if (mobilePanel && mobilePanel.classList.contains('open')) isModalOpen = true;

                if (isModalOpen) {
                    document.body.classList.add('modal-open');
                } else {
                    document.body.classList.remove('modal-open');
                    document.body.style.overflow = '';
                }
            }, 60);
        });

/* ---- next original script block ---- */

// ==========================================
        // ГЕНЕРАЦИЯ И СКАЧИВАНИЕ PDF ЧЕРЕЗ PDFMAKE
        // ==========================================
        // ==========================================
        // ЕДИНАЯ ОДНОСТРАНИЧНАЯ ПАМЯТКА (CTRL+P И PDFMAKE)
        // ==========================================
        function getUnifiedMemoData(isRu) {
            const langKey = isRu ? 'ru' : 'en';
            const dict = i18n[langKey] || i18n.ru;
            const strip = value => String(value || '').replace(/<[^>]+>/g, '');
            const chronicle = [1, 2, 3, 4, 5, 6, 7].map(n => {
                const raw = dict['printHist' + n] || '';
                const match = raw.match(/<strong>(.*?)<\/strong>\s*[—-]\s*(.*)/);
                return {
                    year: match ? strip(match[1]) : '',
                    text: match ? strip(match[2]) : strip(raw)
                };
            });
            const routes = [1, 2, 3].map(n => ({
                num: n,
                title: dict['r' + n + 'Title'],
                meta: `${dict.rTime} ${dict['r' + n + 'TimeVal']}   |   ${dict.rDist} ${dict['r' + n + 'DistVal']}`,
                points: `${dict.rPoints} ${dict['r' + n + 'PointsVal'].replace(/ → /g, ' — ')}`,
                desc: dict['r' + n + 'Desc']
            }));
            const topSights = ['museum', 'sobor', 'vokzal', 'mizerov', 'naberezhnaya']
                .map(id => (typeof sightsData !== 'undefined' ? sightsData.find(sight => sight.id === id) : null))
                .filter(Boolean)
                .map(sight => {
                    const rawTitle = sight.title[langKey] || sight.title.ru;
                    const shortTitle = rawTitle.replace(/\s*\([^)]*42[^)]*\)/i, '');
                    const rawAddr = sight.address[langKey] || sight.address.ru;
                    const addr = rawAddr.replace(/\s*\((?:Музей земской больницы|Zemstvo Hospital Museum)\)/i, '');
                    return { title: shortTitle, addr };
                });
            const practical = isRu ? [
                { label: 'Единая служба спасения:', text: '112 (бесплатно)' },
                { label: 'Красноуфимская ЦРБ:', text: 'ул. Транспортная, 12' },
                { label: 'Вокзалы (ул. Станционная, 11 и 12А):', text: 'ж/д (8 800 775-00-00) и автовокзал' },
                { label: 'Центр, отели и кафе:', text: 'пл. Ленина / ул. Советская (уральские шаньги)' },
                { label: 'Сувениры и транспорт:', text: 'музей (ул. Советская, 42); местное такси и автобусы' }
            ] : [
                { label: 'Emergency dispatch:', text: '112 (toll-free)' },
                { label: 'Central District Hospital:', text: '12 Transportnaya St.' },
                { label: 'Stations (11 & 12A Stantsionnaya St.):', text: 'railway (8 800 775-00-00) & bus terminal' },
                { label: 'Centre, hotels & cafes:', text: 'Lenin Sq. / Sovetskaya St. (traditional Ural shangi)' },
                { label: 'Souvenirs & transport:', text: 'Museum shop (42 Sovetskaya St.); local taxis & buses' }
            ];
            return {
                isRu,
                brandTitle: isRu ? 'КРАСНОУФИМСК' : 'KRASNOUFIMSK',
                brandSubtitle: isRu ? 'СКВОЗЬ ЭПОХИ • ЕДИНАЯ ПАМЯТКА ТУРИСТА' : 'THROUGH THE AGES • UNIFIED TOURIST GUIDE',
                brandTag: isRu ? '290 ЛЕТ ИСТОРИИ (1736–2026) • СВЕРДЛОВСКАЯ ОБЛАСТЬ' : '290 YEARS OF HISTORY (1736–2026) • SVERDLOVSK REGION',
                brandCoords: isRu ? 'Координаты: 56,6167° с.ш., 57,7667° в.д. | Живописный берег реки Уфы' : 'Coordinates: 56.6167° N, 57.7667° E | Scenic banks of the Ufa River',
                qrDomain: 'krasnoufimsk-history.site',
                qrHint: isRu ? 'Наведите камеру' : 'Scan with camera',
                chronicleTitle: isRu ? 'ХРОНИКА И ВЕХИ ГОРОДА' : 'CHRONICLE & HISTORICAL MILESTONES',
                chronicle,
                routesTitle: isRu ? '3 ТУРИСТИЧЕСКИХ МАРШРУТА' : '3 SIGHTSEEING ROUTES',
                routes,
                sightsTitle: isRu ? 'ТОП-5 ДОСТОПРИМЕЧАТЕЛЬНОСТЕЙ' : 'TOP 5 SIGHTS & ADDRESSES',
                topSights,
                practicalTitle: isRu ? 'ПРАКТИЧЕСКАЯ СПРАВКА И СВЯЗЬ' : 'PRACTICAL INFO & CONTACTS',
                practical,
                onlineTitle: isRu ? 'ИССЛЕДУЙТЕ КРАСНОУФИМСК ОНЛАЙН' : 'EXPLORE KRASNOUFIMSK ONLINE',
                onlineDesc: isRu
                    ? 'Интерактивная лента времени (21 эпоха), 27 объектов на карте, викторина, паспорт и планировщик:'
                    : 'Interactive timeline (21 epochs), 27 sights on the map, quiz, explorer passport and planner:',
                onlineUrl: 'https://krasnoufimsk-history.site/',
                credit: isRu
                    ? 'Красноуфимск • Сквозь эпохи  |  Выполнен в ходе индивидуального проекта • 2026'
                    : 'Krasnoufimsk • Through the Ages  |  Completed as part of an individual project • 2026'
            };
        }

        function renderPrintMemo(lang) {
            const container = document.getElementById('guide-print-sheet');
            if (!container) return;
            const memo = getUnifiedMemoData(lang !== 'en');
            const esc = value => typeof escapeHtml === 'function'
                ? escapeHtml(value)
                : String(value || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

            const chronicleRowsHtml = memo.chronicle.map(item =>
                `<tr><td class="memo-year">${esc(item.year)}</td><td>${esc(item.text)}</td></tr>`
            ).join('');

            const routesHtml = memo.routes.map(route => `
                <div class="memo-route-row ${route.num % 2 ? 'is-alt' : ''}">
                    <div class="memo-route-title">${route.num}. ${esc(route.title)}</div>
                    <div class="memo-route-meta r${route.num}">${esc(route.meta)}</div>
                    <div class="memo-route-points">${esc(route.points)}</div>
                    <div class="memo-route-desc">${esc(route.desc)}</div>
                </div>
            `).join('');

            const sightsHtml = memo.topSights.map(s =>
                `<li><strong>${esc(s.title)}:</strong> ${esc(s.addr)}</li>`
            ).join('');

            const practicalHtml = memo.practical.map(p =>
                `<li><strong>${esc(p.label)}</strong> ${esc(p.text)}</li>`
            ).join('');

            container.innerHTML = `
                <div class="memo-sheet-header">
                    <div class="memo-brand-col">
                        <div class="memo-brand-title">${esc(memo.brandTitle)}</div>
                        <div class="memo-brand-subtitle">${esc(memo.brandSubtitle)}</div>
                        <div class="memo-brand-tag">${esc(memo.brandTag)}</div>
                        <div class="memo-brand-coords">${esc(memo.brandCoords)}</div>
                    </div>
                    <div class="memo-qr-col">
                        <img src="images/qr_code_site.png" alt="QR ${esc(memo.qrDomain)}" class="memo-qr-img">
                        <div class="memo-qr-domain">${esc(memo.qrDomain)}</div>
                        <div class="memo-qr-hint">${esc(memo.qrHint)}</div>
                    </div>
                </div>
                <div class="memo-accent-rule"></div>
                <div>
                    <div class="memo-section-title">${esc(memo.chronicleTitle)}</div>
                    <table class="memo-chronicle-table">${chronicleRowsHtml}</table>
                </div>
                <div>
                    <div class="memo-section-title">${esc(memo.routesTitle)}</div>
                    <div class="memo-routes-box">${routesHtml}</div>
                </div>
                <div class="memo-two-cols">
                    <div>
                        <div class="memo-sub-title">${esc(memo.sightsTitle)}</div>
                        <ul class="memo-list">${sightsHtml}</ul>
                    </div>
                    <div>
                        <div class="memo-sub-title">${esc(memo.practicalTitle)}</div>
                        <ul class="memo-list">${practicalHtml}</ul>
                    </div>
                </div>
                <div class="memo-online-box">
                    <div class="memo-online-title">${esc(memo.onlineTitle)}</div>
                    <div class="memo-online-desc">${esc(memo.onlineDesc)}</div>
                    <div class="memo-online-url">${esc(memo.onlineUrl)}</div>
                </div>
                <div class="memo-credit">${esc(memo.credit)}</div>
            `;
        }

        function downloadGuidePDF() {
            const btnText = document.querySelector('.guide-download-btn span:last-child');
            const originalText = btnText ? btnText.innerText : 'Сохранить';
            if (btnText) btnText.innerText = currentLang === 'en' ? 'Generating PDF...' : 'Генерация PDF...';

            ensurePdfMakeLoaded().then(() => executePdfMake(btnText, originalText)).catch(() => {
                alert((typeof currentLang !== 'undefined' && currentLang === 'en')
                    ? 'Failed to load the PDF library from local files or CDN. Please check your connection.'
                    : 'Ошибка загрузки библиотеки PDF из локальных файлов и CDN. Проверьте соединение.');
                if (btnText) btnText.innerText = (i18n[currentLang] || i18n.ru).btnPrint;
            });
        }

        function executePdfMake(btnText, originalText) {
            try {
                if (typeof unlockAchievement === 'function') {
                    unlockAchievement('guide_reader');
                }
                const isRu = typeof currentLang !== 'undefined' ? currentLang === 'ru' : true;
                const memo = getUnifiedMemoData(isRu);
                const routeRows = memo.routes.map(route => ([{
                    fillColor: route.num % 2 ? '#f8fafc' : '#ffffff',
                    margin: [4, 3.5, 4, 3.5],
                    stack: [
                        { text: `${route.num}. ${route.title}`, bold: true, fontSize: 9.2, color: '#0f172a' },
                        { text: route.meta, fontSize: 7.8, color: route.num === 1 ? '#b45309' : (route.num === 2 ? '#0284c7' : '#059669'), bold: true, margin: [0, 1, 0, 1] },
                        { text: route.points, fontSize: 7.8, color: '#334155' },
                        { text: route.desc, fontSize: 7.2, color: '#64748b', italics: true, margin: [0, 1, 0, 0] }
                    ]
                }]));
                const chronicleRows = memo.chronicle.map(item => [
                    { text: item.year, bold: true, color: '#b45309', fontSize: 8.2 },
                    { text: item.text, fontSize: 8.2, color: '#1e293b' }
                ]);
                const pdfSightDirectory = memo.topSights.map(s => ({
                    text: [{ text: `${s.title}: `, bold: true }, s.addr]
                }));
                const pdfPracticalList = memo.practical.map(p => ({
                    text: [{ text: `${p.label} `, bold: true }, p.text]
                }));

                const docDefinition = {
                    pageSize: 'A4',
                    pageMargins: [ 32, 26, 32, 32 ],
                    footer: function(currentPage, pageCount) {
                        return {
                            columns: [
                                {
                                    text: memo.credit,
                                    fontSize: 7.5,
                                    color: '#94a3b8',
                                    margin: [32, 0, 0, 0]
                                },
                                {
                                    text: `${currentPage} / ${pageCount}`,
                                    alignment: 'right',
                                    fontSize: 7.5,
                                    color: '#94a3b8',
                                    margin: [0, 0, 32, 0]
                                }
                            ]
                        };
                    },
                    content: [
                        // Верхний фирменный блок (Шапка + Вечный QR-код)
                        {
                            columns: [
                                {
                                    width: '*',
                                    stack: [
                                        { text: memo.brandTitle, style: 'brandTitle' },
                                        { text: memo.brandSubtitle, style: 'brandSubtitle' },
                                        { text: memo.brandTag, style: 'brandTag' },
                                        { text: memo.brandCoords, style: 'brandCoords' }
                                    ]
                                },
                                {
                                    width: 90,
                                    alignment: 'right',
                                    stack: [
                                        { qr: memo.onlineUrl, fit: 60, alignment: 'right' },
                                        { text: memo.qrDomain, fontSize: 6.5, color: '#475569', alignment: 'right', margin: [0, 2, 0, 0] },
                                        { text: memo.qrHint, fontSize: 6.5, color: '#b45309', bold: true, alignment: 'right' }
                                    ]
                                }
                            ],
                            margin: [0, 0, 0, 7]
                        },

                        // Золотая акцентная линия
                        {
                            table: {
                                widths: ['*'],
                                body: [[{ text: '', fillColor: '#d97706', height: 2 }]]
                            },
                            layout: 'noBorders',
                            margin: [0, 0, 0, 7]
                        },

                        // Блок 1: Хроника и вехи истории
                        { text: memo.chronicleTitle, style: 'sectionTitle' },
                        {
                            table: {
                                widths: ['18%', '82%'],
                                body: chronicleRows
                            },
                            layout: {
                                hLineWidth: () => 0.5,
                                vLineWidth: () => 0,
                                hLineColor: () => '#e2e8f0',
                                paddingTop: () => 2,
                                paddingBottom: () => 2
                            },
                            margin: [0, 0, 0, 7]
                        },

                        // Блок 2: 3 Официальных пешеходных маршрута с сайта
                        { text: memo.routesTitle, style: 'sectionTitle' },
                        {
                            table: {
                                widths: ['*'],
                                body: routeRows
                            },
                            layout: {
                                hLineWidth: () => 0.5,
                                vLineWidth: () => 0.5,
                                hLineColor: () => '#cbd5e1',
                                vLineColor: () => '#cbd5e1'
                            },
                            margin: [0, 0, 0, 7]
                        },

                        // Блок 3: 2 Колонки: Адреса достопримечательностей + Памятка и связь
                        {
                            columns: [
                                {
                                    width: '52%',
                                    stack: [
                                        { text: memo.sightsTitle, style: 'sectionSubTitle' },
                                        {
                                            ul: pdfSightDirectory,
                                            fontSize: 7.4,
                                            color: '#334155',
                                            lineHeight: 1.24
                                        }
                                    ]
                                },
                                {
                                    width: '48%',
                                    stack: [
                                        { text: memo.practicalTitle, style: 'sectionSubTitle' },
                                        {
                                            ul: pdfPracticalList,
                                            fontSize: 7.4,
                                            color: '#334155',
                                            lineHeight: 1.24
                                        }
                                    ]
                                }
                            ],
                            margin: [0, 0, 0, 8]
                        },

                        // Нижняя плашка с вечной ссылкой: светлый вариант для ч/б печати
                        {
                            table: {
                                widths: ['*'],
                                body: [
                                    [
                                        {
                                            fillColor: '#ffffff',
                                            margin: [6, 5, 6, 5],
                                            alignment: 'center',
                                            stack: [
                                                { text: memo.onlineTitle, bold: true, fontSize: 8.8, color: '#0f172a' },
                                                { text: memo.onlineDesc, fontSize: 7.2, color: '#334155', margin: [0, 1.5, 0, 1.5] },
                                                { text: memo.onlineUrl, link: memo.onlineUrl, fontSize: 8.2, bold: true, color: '#0f172a' }
                                            ]
                                        }
                                    ]
                                ]
                            },
                            layout: {
                                hLineWidth: () => 1,
                                vLineWidth: () => 1,
                                hLineColor: () => '#334155',
                                vLineColor: () => '#334155'
                            }
                        }
                    ],
                    styles: {
                        brandTitle: { fontSize: 18, bold: true, color: '#0f172a', letterSpacing: 0.4 },
                        brandSubtitle: { fontSize: 8.5, bold: true, color: '#d97706', margin: [0, 1, 0, 1] },
                        brandTag: { fontSize: 7, bold: true, color: '#475569' },
                        brandCoords: { fontSize: 6.5, color: '#64748b', margin: [0, 1, 0, 0] },
                        sectionTitle: { fontSize: 9.5, bold: true, color: '#0f172a', margin: [0, 2, 0, 3] },
                        sectionSubTitle: { fontSize: 8.3, bold: true, color: '#0f172a', margin: [0, 1, 0, 2.5] }
                    },
                    defaultStyle: { font: 'Roboto' }
                };

                const fileName = isRu ? 'Krasnoufimsk_Tourist_Guide.pdf' : 'Krasnoufimsk_Tourist_Guide_EN.pdf';
                pdfMake.createPdf(docDefinition).download(fileName);

                if (typeof launchConfetti === 'function') {
                    launchConfetti({ count: 65 });
                }

                setTimeout(() => {
                    if (btnText) btnText.innerText = (i18n[currentLang] || i18n.ru).btnPrint;
                }, 1000);

            } catch (error) {
                console.error(error);
                alert(typeof currentLang !== 'undefined' && currentLang === 'en' ? 'Error generating PDF' : 'Произошла ошибка при создании PDF');
                if (btnText) btnText.innerText = (i18n[currentLang] || i18n.ru).btnPrint;
            }
        }
    
        // Инициализация интерактивной карты памятников
        window.addEventListener('DOMContentLoaded', function() {
            lazyInitSightsMap();
        });
        window.addEventListener('resize', function() {
            if (sightsMap) sightsMap.invalidateSize();
        });

        /* =========================================================================
           [13. ПАСПОРТ ИССЛЕДОВАТЕЛЯ И ХАРДКОРНЫЕ ДОСТИЖЕНИЯ — 2026]
           ========================================================================= */
        const PASSPORT_STORAGE_KEY = 'krasnoufimsk_passport_v3';

        const PASSPORT_BADGES = [
            {
                id: 'all_sights_master',
                icon: '🏛️',
                title: { ru: '«Главный краевед Урала»', en: 'Master Ural Historian' },
                desc: { ru: 'Изучить все 27 достопримечательностей города в каталоге (27 из 27)', en: 'Explore all 27 city sights and monuments in the catalogue (27/27)' },
                target: sightsData.length
            },
            {
                id: 'chrono_master',
                icon: '📜',
                title: { ru: '«Повелитель всех эпох»', en: 'Master of All Epochs' },
                desc: { ru: 'Изучить 21 историческую эпоху на ленте времени от 1736 до 2026 года (21 из 21)', en: 'Explore all 21 historical epochs on timeline from 1736 to 2026 (21/21)' },
                target: 21
            },
            {
                id: 'quiz_erudite',
                icon: '🎯',
                title: { ru: '«Абсолютный эрудит»', en: 'Absolute Erudite' },
                desc: { ru: 'Пройти любой уровень викторины на 100% без единой ошибки', en: 'Complete any quiz level with a perfect 100% score' },
                target: 1
            },
            {
                id: 'season_master',
                icon: '🍁',
                title: { ru: '«Властелин 4 сезонов»', en: 'Master of 4 Seasons' },
                desc: { ru: 'Опробовать все 4 сезонные темы оформления сайта: Осень, Зиму, Весну и Лето (4 из 4)', en: 'Experience all 4 seasonal themes: Autumn, Winter, Spring, Summer (4/4)' },
                target: 4
            },
            {
                id: 'route_planner_pro',
                icon: '🧭',
                title: { ru: '«Штурман экспедиции»', en: 'Expedition Navigator' },
                desc: { ru: 'Открыть «Умный планировщик» и рассчитать маршрут и бюджет поездки в Красноуфимск', en: 'Open Smart Travel Planner and calculate your journey to Krasnoufimsk' },
                target: 1
            },
            {
                id: 'railway_trio',
                icon: '🚂',
                title: { ru: '«Магистраль виадуков»', en: 'Railway & Viaducts Trio' },
                desc: { ru: 'Изучить все 3 ж/д объекта: вокзал (мастерская Щусева), паровоз Л-1699 и вековой виадук (3 из 3)', en: 'Explore all 3 railway landmarks: Shchusev workshop station, L-1699 train & viaduct (3/3)' },
                target: 3
            },
            {
                id: 'cossack_fortress',
                icon: '⚔️',
                title: { ru: '«Казачья застава»', en: 'Cossack Fortress Guard' },
                desc: { ru: 'Изучить все 3 казачьих памятника: казачью избу XVIII в., место дозорной башни и скульптуру «Бравый казак» (3 из 3)', en: 'Explore all 3 Cossack monuments: 18th-century hut, Watchtower & Brave Cossack (3/3)' },
                target: 3
            },
            {
                id: 'nature_wonders',
                icon: '🌲',
                title: { ru: '«Заповедный Красноуфимск»', en: 'Wild Nature Wonders' },
                desc: { ru: 'Изучить 4 природных места: набережную Уфы, Дивью гору, Соколиный камень и парк «Целитель» (4 из 4)', en: 'Explore 4 nature sites: Ufa embankment, Divya Mountain, Falcon Rock & Tselitel Park (4/4)' },
                target: 4
            },
            {
                id: 'map_explorer',
                icon: '🗺️',
                title: { ru: '«Картограф Урала»', en: 'Ural Cartographer' },
                desc: { ru: 'Исследовать не менее 15 уникальных меток на интерактивной карте города (15 из 15)', en: 'Explore at least 15 unique interactive markers on the city map (15/15)' },
                target: 15
            },
            {
                id: 'zemstvo_healer',
                icon: '🩺',
                title: { ru: '«Наследие Мизерова»', en: 'Mizerov Medical Heritage' },
                desc: { ru: 'Изучить комплекс земской медицины: музей земской больницы и парк «Целитель» (2 из 2)', en: 'Explore the zemstvo medicine complex: the Zemstvo Hospital Museum and Tselitel Park (2/2)' },
                target: 2
            },
            {
                id: 'guide_reader',
                icon: '📄',
                title: { ru: '«Сертифицированный турист»', en: 'Certified Tourist' },
                desc: { ru: 'Сформировать и скачать PDF-путеводитель по Красноуфимску', en: 'Generate and download the Krasnoufimsk PDF guide' },
                target: 1
            },
            {
                id: 'honorary_citizen',
                icon: '👑',
                title: { ru: '«Почётный гражданин»', en: 'Honorary Citizen' },
                desc: { ru: 'Завоевать все 11 основных достижений Красноуфимска (11 из 11)', en: 'Complete all 11 core achievements of Krasnoufimsk (11/11)' },
                target: 11
            }
        ];

        let isPassportLoaded = false;
        let passportState = {
            name: 'Исследователь',
            avatar: '🧭',
            unlocked: {},
            progress: {
                sights_viewed: [],
                timeline_viewed: [],
                seasons_viewed: [],
                map_markers_viewed: []
            }
        };

        function loadPassportState() {
            try {
                const saved = safeStorageGet(PASSPORT_STORAGE_KEY, null);
                if (saved) {
                    const parsed = JSON.parse(saved);
                    if (parsed && typeof parsed === 'object') {
                        if (parsed.name) passportState.name = parsed.name;
                        if (parsed.avatar) passportState.avatar = parsed.avatar;
                        if (parsed.unlocked && typeof parsed.unlocked === 'object') passportState.unlocked = parsed.unlocked;
                        if (parsed.progress && typeof parsed.progress === 'object') {
                            passportState.progress = parsed.progress;
                        }
                    }
                }
            } catch (e) {
                console.warn('Passport load notice:', e);
            }
            if (!Array.isArray(passportState.progress.sights_viewed)) {
                passportState.progress.sights_viewed = Array.isArray(passportState.progress.arch_viewed) ? passportState.progress.arch_viewed : [];
            }
            if (!Array.isArray(passportState.progress.timeline_viewed)) {
                passportState.progress.timeline_viewed = [];
            }
            if (!Array.isArray(passportState.progress.seasons_viewed)) {
                passportState.progress.seasons_viewed = [];
            }
            if (!Array.isArray(passportState.progress.map_markers_viewed)) {
                passportState.progress.map_markers_viewed = [];
            }
            // Merged catalogue cards retain their progress under the surviving object.
            const mergedSightIds = {
                'ambulatoria': 'mizerov',
                'memorial-boards': 'uchilische',
                'alleya-geroev': 'alleya-pamyati'
            };
            const validSightIds = new Set(sightsData.map(sight => sight.id));
            const normalizeSightProgress = ids => [...new Set(ids.map(id => mergedSightIds[id] || id))].filter(id => validSightIds.has(id));
            passportState.progress.sights_viewed = normalizeSightProgress(passportState.progress.sights_viewed);
            passportState.progress.map_markers_viewed = normalizeSightProgress(passportState.progress.map_markers_viewed);
            isPassportLoaded = true;
            updatePassportBadgeCount();
            checkAutoAchievements();
        }

        function savePassportState() {
            if (!isPassportLoaded) {
                loadPassportState();
            }
            try {
                safeStorageSet(PASSPORT_STORAGE_KEY, JSON.stringify(passportState));
            } catch (e) {
                console.warn('Passport save notice:', e);
            }
            updatePassportBadgeCount();
        }

        function getUnlockedCount() {
            return Object.keys(passportState.unlocked).length;
        }

        function updatePassportBadgeCount() {
            const count = getUnlockedCount();
            const badge = document.getElementById('achieve-count-badge');
            if (badge) {
                badge.textContent = count;
                badge.classList.remove('pulse');
                void badge.offsetWidth;
                badge.classList.add('pulse');
            }
            const mobileBadge = document.getElementById('mobile-achieve-count-badge');
            if (mobileBadge) {
                mobileBadge.textContent = `${count}/${PASSPORT_BADGES.length}`;
            }
        }

        function checkAutoAchievements() {
            try {
                // Если был открыт планировщик
                if (safeStorageGet('kuf_planner_opened', null) === 'true') {
                    if (!passportState.unlocked['route_planner_pro']) {
                        unlockAchievement('route_planner_pro');
                    }
                }
                // Если викторина сдана на 100% (не менее 10 вопросов)
                if (typeof window.lastQuizScore === 'number' && typeof window.lastQuizTotal === 'number'
                    && window.lastQuizScore === window.lastQuizTotal && window.lastQuizTotal >= 10) {
                    if (!passportState.unlocked['quiz_erudite']) {
                        unlockAchievement('quiz_erudite');
                    }
                }
            } catch (e) {
                console.warn('Auto achieve check:', e);
            }
        }

        window.trackTimelineEpoch = function(eventId) {
            if (!isPassportLoaded) loadPassportState();
            if (!Array.isArray(passportState.progress.timeline_viewed)) {
                passportState.progress.timeline_viewed = [];
            }
            if (eventId && !passportState.progress.timeline_viewed.includes(eventId)) {
                passportState.progress.timeline_viewed.push(eventId);
                savePassportState();
            }
            if (passportState.progress.timeline_viewed.length >= 21 && typeof unlockAchievement === 'function') {
                unlockAchievement('chrono_master');
            }
        };

        window.trackSeasonExplored = function(season) {
            if (!isPassportLoaded) loadPassportState();
            if (!['winter', 'spring', 'summer', 'autumn'].includes(season)) return;
            if (!Array.isArray(passportState.progress.seasons_viewed)) {
                passportState.progress.seasons_viewed = [];
            }
            if (!passportState.progress.seasons_viewed.includes(season)) {
                passportState.progress.seasons_viewed.push(season);
                savePassportState();
            }
            const all4 = ['winter', 'spring', 'summer', 'autumn'];
            if (all4.every(s => passportState.progress.seasons_viewed.includes(s))) {
                unlockAchievement('season_master');
            }
        };

        window.trackPlannerOpen = function() {
            try {
                safeStorageSet('kuf_planner_opened', 'true');
            } catch (e) {}
            unlockAchievement('route_planner_pro');
        };

        function unlockAchievement(id) {
            if (!isPassportLoaded) loadPassportState();
            if (passportState.unlocked[id]) return;
            const badge = PASSPORT_BADGES.find(b => b.id === id);
            if (!badge) return;

            passportState.unlocked[id] = Date.now();

            // Проверка главного достижения «Почётный гражданин»
            if (id !== 'honorary_citizen') {
                const countOthers = Object.keys(passportState.unlocked).filter(k => k !== 'honorary_citizen').length;
                if (countOthers >= 11 && !passportState.unlocked['honorary_citizen']) {
                    setTimeout(() => unlockAchievement('honorary_citizen'), 1200);
                }
            }

            savePassportState();
            showAchieveToast(badge);

            const modal = document.getElementById('passport-modal');
            if (modal && modal.classList.contains('active')) {
                renderPassportBadges();
            }
        }

        let toastTimer = null;
        function showAchieveToast(badge) {
            const toast = document.getElementById('achieve-toast');
            if (!toast) return;
            const iconEl = document.getElementById('achieve-toast-icon');
            const titleEl = document.getElementById('achieve-toast-title');
            const descEl = document.getElementById('achieve-toast-desc');

            window.lastAchievementBadge = badge;
            const lang = (typeof currentLang !== 'undefined' && currentLang === 'en') ? 'en' : 'ru';
            if (iconEl) iconEl.textContent = badge.icon;
            if (titleEl) titleEl.textContent = badge.title[lang] || badge.title.ru;
            if (descEl) descEl.textContent = badge.desc[lang] || badge.desc.ru;

            toast.classList.add('show');
            if (typeof launchConfetti === 'function') {
                launchConfetti({ count: 45 });
            }
            if (toastTimer) clearTimeout(toastTimer);
            toastTimer = setTimeout(() => {
                hideAchieveToast();
            }, 4500);
        }

        function hideAchieveToast() {
            const toast = document.getElementById('achieve-toast');
            if (toast) toast.classList.remove('show');
        }

        function getPassportRank(unlockedCount, lang) {
            if (lang === 'en') {
                if (unlockedCount >= 12) return '👑 Honorary Citizen';
                if (unlockedCount >= 11) return '⚔️ Master Historian';
                if (unlockedCount >= 9) return '🏅 Krasnoufimsk Connoisseur';
                if (unlockedCount >= 6) return '🧭 Experienced Explorer';
                if (unlockedCount >= 3) return '🎒 Curious Tourist';
                return '🏛️ City Guest';
            }
            if (unlockedCount >= 12) return '👑 Почётный гражданин';
            if (unlockedCount >= 11) return '⚔️ Мастер краеведения';
            if (unlockedCount >= 9) return '🏅 Знаток Красноуфимска';
            if (unlockedCount >= 6) return '🧭 Опытный исследователь';
            if (unlockedCount >= 3) return '🎒 Любознательный турист';
            return '🏛️ Гость города';
        }

        function renderPassportBadges() {
            const grid = document.getElementById('passport-badges-grid');
            if (!grid) return;

            const lang = (typeof currentLang !== 'undefined' && currentLang === 'en') ? 'en' : 'ru';
            const dict = (typeof i18n !== 'undefined' && i18n[lang]) ? i18n[lang] : {};
            const unlockedTag = dict.achieveUnlockedTag || (lang === 'ru' ? 'Получено!' : 'Unlocked!');
            const lockedTag = dict.achieveLockedTag || (lang === 'ru' ? 'В процессе' : 'In progress');

            const unlockedCount = getUnlockedCount();
            const totalBadges = PASSPORT_BADGES.length;
            const pct = Math.round((unlockedCount / totalBadges) * 100);

            // Обновляем шапку профиля
            const nameInput = document.getElementById('passport-user-name');
            if (nameInput) {
                const isDefaultName = !passportState.name || passportState.name === 'Исследователь' || passportState.name === 'Explorer';
                nameInput.value = isDefaultName ? (lang === 'en' ? 'Explorer' : 'Исследователь') : passportState.name;
                nameInput.placeholder = lang === 'en' ? 'Your name' : 'Ваше имя';
                nameInput.title = lang === 'en' ? 'Click to change your name' : 'Нажмите для смены имени';
                nameInput.setAttribute('aria-label', lang === 'en' ? 'Your explorer passport name' : 'Ваше имя в паспорте исследователя');
            }

            const avatarBtn = document.getElementById('passport-avatar-current');
            if (avatarBtn) avatarBtn.textContent = passportState.avatar;

            const rankBadge = document.getElementById('passport-rank-val');
            if (rankBadge) rankBadge.textContent = getPassportRank(unlockedCount, lang);

            const ratioEl = document.getElementById('passport-progress-ratio');
            if (ratioEl) ratioEl.textContent = `${unlockedCount}/${totalBadges}`;

            const fillEl = document.getElementById('passport-bar-fill');
            if (fillEl) fillEl.style.width = `${pct}%`;

            const sViewed = passportState.progress.sights_viewed || [];
            const tViewed = passportState.progress.timeline_viewed || [];
            const seaViewed = passportState.progress.seasons_viewed || [];
            const mMapViewed = passportState.progress.map_markers_viewed || [];

            let html = '';
            PASSPORT_BADGES.forEach(b => {
                const isUnlocked = !!passportState.unlocked[b.id];
                const cardClass = isUnlocked ? 'badge-card unlocked' : 'badge-card locked';
                const statusIcon = isUnlocked ? '✅' : '🔒';
                
                // Прогресс для подсказки
                let progressText = isUnlocked ? `✨ ${unlockedTag}` : `🔒 ${lockedTag}`;
                if (!isUnlocked) {
                    if (b.id === 'all_sights_master') {
                        const cur = Math.min(b.target, sViewed.length);
                        progressText = `[${cur}/${b.target}] ${lockedTag}`;
                    } else if (b.id === 'chrono_master') {
                        const cur = Math.min(b.target, tViewed.length);
                        progressText = `[${cur}/${b.target}] ${lockedTag}`;
                    } else if (b.id === 'season_master') {
                        const cur = Math.min(b.target, seaViewed.length);
                        progressText = `[${cur}/${b.target}] ${lockedTag}`;
                    } else if (b.id === 'map_explorer') {
                        const cur = Math.min(b.target, mMapViewed.length);
                        progressText = `[${cur}/${b.target}] ${lockedTag}`;
                    } else if (b.id === 'railway_trio') {
                        const cur = ['vokzal', 'parovoz', 'viaduct'].filter(id => sViewed.includes(id)).length;
                        progressText = `[${cur}/${b.target}] ${lockedTag}`;
                    } else if (b.id === 'cossack_fortress') {
                        const cur = ['kazachya-izba', 'watchtower', 'braviy-kazak'].filter(id => sViewed.includes(id)).length;
                        progressText = `[${cur}/${b.target}] ${lockedTag}`;
                    } else if (b.id === 'nature_wonders') {
                        const cur = ['naberezhnaya', 'divizionnaya', 'sokoliy-kamen', 'sosnovye-bory'].filter(id => sViewed.includes(id)).length;
                        progressText = `[${cur}/${b.target}] ${lockedTag}`;
                    } else if (b.id === 'zemstvo_healer') {
                        const cur = ['mizerov', 'sosnovye-bory'].filter(id => sViewed.includes(id)).length;
                        progressText = `[${cur}/${b.target}] ${lockedTag}`;
                    } else if (b.id === 'honorary_citizen') {
                        const cur = Object.keys(passportState.unlocked).filter(k => k !== 'honorary_citizen').length;
                        progressText = `[${cur}/${b.target}] ${lockedTag}`;
                    } else {
                        progressText = `[0/1] ${lockedTag}`;
                    }
                }

                html += `
                    <div class="${cardClass}">
                        <div class="badge-icon-box">${b.icon}</div>
                        <div class="badge-info">
                            <div class="badge-title-row">
                                <h4 class="badge-title">${b.title[lang] || b.title.ru}</h4>
                                <span class="badge-status-icon">${statusIcon}</span>
                            </div>
                            <p class="badge-desc">${b.desc[lang] || b.desc.ru}</p>
                            <span class="badge-prog-tag">${progressText}</span>
                        </div>
                    </div>
                `;
            });

            grid.innerHTML = html;
        }

        window.openPassportModal = function() {
            loadPassportState();
            const modal = document.getElementById('passport-modal');
            if (!modal) return;
            renderPassportBadges();
            modal.classList.add('active');
            modal.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';
            document.body.classList.add('modal-open');
            focusDialog(modal);
        };

        window.closePassportModal = function() {
            const modal = document.getElementById('passport-modal');
            if (!modal) return;
            modal.classList.remove('active');
            modal.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = '';
            document.body.classList.remove('modal-open');
            const drop = document.getElementById('passport-avatar-dropdown');
            if (drop) drop.style.display = 'none';
            restoreDialogFocus();
        };

        window.handlePassportBackdropClick = function(e) {
            if (e.target && e.target.id === 'passport-modal') {
                closePassportModal();
            }
        };

        window.toggleAvatarDropdown = function(e) {
            if (e && e.stopPropagation) e.stopPropagation();
            const drop = document.getElementById('passport-avatar-dropdown');
            if (drop) {
                drop.style.display = drop.style.display === 'none' ? 'flex' : 'none';
            }
        };

        window.setPassportAvatar = function(emoji) {
            passportState.avatar = emoji;
            savePassportState();
            const btn = document.getElementById('passport-avatar-current');
            if (btn) btn.textContent = emoji;
            const drop = document.getElementById('passport-avatar-dropdown');
            if (drop) drop.style.display = 'none';
        };

        window.savePassportName = function(name) {
            const previousName = passportState.name;
            const certNameInput = document.getElementById('cert-name-input');
            // Продолжаем синхронизацию только пока имя диплома не изменено отдельно.
            const followsPassport = certNameInput && (!certNameInput.value || certNameInput.value === previousName);
            passportState.name = name.trim() || 'Исследователь';
            savePassportState();
            if (followsPassport) {
                certNameInput.value = (passportState.name === 'Исследователь' || passportState.name === 'Explorer') ? '' : passportState.name;
            }
        };

        window.resetPassportProgress = function() {
            const lang = (typeof currentLang !== 'undefined' && currentLang === 'en') ? 'en' : 'ru';
            const msg = lang === 'en' 
                ? 'Are you sure you want to reset all achievements and start the Hardcore challenge from scratch?' 
                : 'Вы уверены, что хотите сбросить все достижения и начать испытание «Максимальный хардкор» с нуля?';
            if (confirm(msg)) {
                passportState.unlocked = {};
                passportState.progress = {
                    sights_viewed: [],
                    timeline_viewed: [],
                    seasons_viewed: [],
                    map_markers_viewed: []
                };
                try {
                    safeStorageRemove('kuf_planner_opened');
                } catch(e) {}
                savePassportState();
                renderPassportBadges();
                if (typeof updatePassportBadgeCount === 'function') {
                    updatePassportBadgeCount();
                }
                showWeatherToast(lang === 'en' ? '✅ Achievement progress has been reset' : '✅ Прогресс достижений сброшен');
            }
        };

        window.trackSightExplored = function(sightId, cat) {
            if (!isPassportLoaded) loadPassportState();
            if (!Array.isArray(passportState.progress.sights_viewed)) {
                passportState.progress.sights_viewed = [];
            }
            if (sightId && !passportState.progress.sights_viewed.includes(sightId)) {
                passportState.progress.sights_viewed.push(sightId);
                savePassportState();
            }

            const sViewed = passportState.progress.sights_viewed;

            // 1. Все объекты текущего каталога
            if (sViewed.length >= sightsData.length) {
                unlockAchievement('all_sights_master');
            }

            // 2. Ж/д коллекция (вокзал мастерской Щусева, паровоз, виадук)
            const railwayIds = ['vokzal', 'parovoz', 'viaduct'];
            if (railwayIds.every(id => sViewed.includes(id))) {
                unlockAchievement('railway_trio');
            }

            // 3. Казачья застава (казачья изба, место дозорной башни, бравый казак)
            const cossackIds = ['kazachya-izba', 'watchtower', 'braviy-kazak'];
            if (cossackIds.every(id => sViewed.includes(id))) {
                unlockAchievement('cossack_fortress');
            }

            // 4. Заповедный Красноуфимск (набережная, Дивья гора, Соколиный камень, парк «Целитель»)
            const natureIds = ['naberezhnaya', 'divizionnaya', 'sokoliy-kamen', 'sosnovye-bory'];
            if (natureIds.every(id => sViewed.includes(id))) {
                unlockAchievement('nature_wonders');
            }

            // 5. Комплекс медицины Мизерова (музей больницы и парк «Целитель»)
            const mizerovIds = ['mizerov', 'sosnovye-bory'];
            if (mizerovIds.every(id => sViewed.includes(id))) {
                unlockAchievement('zemstvo_healer');
            }
        };

        window.trackMapExplore = function(sightId) {
            if (!isPassportLoaded) loadPassportState();
            if (!Array.isArray(passportState.progress.map_markers_viewed)) {
                passportState.progress.map_markers_viewed = [];
            }
            if (sightId && !passportState.progress.map_markers_viewed.includes(sightId)) {
                passportState.progress.map_markers_viewed.push(sightId);
                savePassportState();
            }
            if (passportState.progress.map_markers_viewed.length >= 15) {
                unlockAchievement('map_explorer');
            }
            if (sightId && typeof trackSightExplored === 'function') {
                const s = sightsData.find(x => x.id === sightId);
                trackSightExplored(sightId, s ? s.cat : '');
            }
        };

        // Экспорт глобальных функций
        window.unlockAchievement = unlockAchievement;
        window.loadPassportState = loadPassportState;
        window.savePassportState = savePassportState;
        window.renderPassportBadges = renderPassportBadges;
        window.trackSeasonExplored = trackSeasonExplored;
        window.trackPlannerOpen = trackPlannerOpen;

        // Загрузка состояния немедленно при парсинге скрипта
        loadPassportState();

        // Загрузка состояния при DOMContentLoaded и pageshow
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', loadPassportState);
        }
        window.addEventListener('pageshow', loadPassportState);
        window.addEventListener('focus', loadPassportState);

        // Закрытие по клавише Escape
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') {
                if (typeof closePassportModal === 'function') closePassportModal();
                if (typeof closeWeatherModal === 'function') closeWeatherModal();
                if (typeof closePrivacyModal === 'function') closePrivacyModal();
                if (typeof closeSourcesModal === 'function') closeSourcesModal();
            }
        });

        /* =========================================================================
           152-ФЗ / GDPR: ПОЛИТИКА КОНФИДЕНЦИАЛЬНОСТИ И COOKIE CONSENT
           ========================================================================= */
        // These long dialogs own the scroll: preserve the page position, including on iOS.
        let legalScrollLock = null;
        function lockLegalPageScroll() {
            if (legalScrollLock) return;
            const body = document.body;
            legalScrollLock = {
                y: window.scrollY,
                position: body.style.position, top: body.style.top,
                width: body.style.width, overflow: body.style.overflow
            };
            document.documentElement.classList.add('legal-dialog-open');
            body.style.position = 'fixed';
            body.style.top = `-${legalScrollLock.y}px`;
            body.style.width = '100%';
            body.style.overflow = 'hidden';
        }
        function unlockLegalPageScroll() {
            if (!legalScrollLock || document.querySelector('#privacy-modal.active, #sources-modal.active')) return;
            const saved = legalScrollLock;
            legalScrollLock = null;
            document.documentElement.classList.remove('legal-dialog-open');
            Object.assign(document.body.style, {
                position: saved.position, top: saved.top,
                width: saved.width, overflow: saved.overflow
            });
            window.scrollTo({ top: saved.y, left: 0, behavior: 'instant' });
        }
        function openLegalDialog(id) {
            const m = document.getElementById(id);
            if (!m || m.classList.contains('active')) return;
            lockLegalPageScroll();
            m.classList.add('active');
            m.setAttribute('aria-hidden', 'false');
            focusDialog(m);
        }
        function closeLegalDialog(id) {
            const m = document.getElementById(id);
            if (!m || !m.classList.contains('active')) return;
            m.classList.remove('active');
            m.setAttribute('aria-hidden', 'true');
            unlockLegalPageScroll();
            restoreDialogFocus();
        }
        function updateLegalReturnLinks() {
            let fromPlanner = false;
            try {
                const sp = new URLSearchParams(window.location.search);
                fromPlanner = sp.get('from') === 'planner' || (document.referrer && document.referrer.indexOf('planner.html') !== -1);
            } catch (e) {}
            document.querySelectorAll('.legal-return-planner').forEach(el => {
                el.style.display = fromPlanner ? 'inline-flex' : 'none';
            });
        }
        window.openPrivacyModal = function() { hydrateContactEmails(); updateLegalReturnLinks(); openLegalDialog('privacy-modal'); };
        window.closePrivacyModal = function() { closeLegalDialog('privacy-modal'); };
        window.openSourcesModal = function() { updateLegalReturnLinks(); openLegalDialog('sources-modal'); };
        window.closeSourcesModal = function() { closeLegalDialog('sources-modal'); };

        window.clearAllSiteData = function() {
            const en = (typeof currentLang !== 'undefined' && currentLang === 'en');
            const msg = en
                ? 'Clear all locally saved site data (passport achievements, theme, planner draft, checklist and cache)?'
                : 'Удалить все сохранённые в браузере данные сайта (паспорт исследователя, тему, черновик планировщика, чек-лист и кэш)?';
            if (!confirm(msg)) return;
            const removed = typeof clearSiteLocalData === 'function' ? clearSiteLocalData() : 0;
            passportState = {
                unlocked: {},
                progress: { sights_viewed: [], timeline_viewed: [], seasons_viewed: [], map_markers_viewed: [] }
            };
            const nameInput = document.getElementById('cert-name-input');
            if (nameInput) nameInput.value = '';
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

        function checkPrivacyHash() {
            const h = window.location.hash;
            if (h === '#privacy' || h === '#privacy-modal') {
                openPrivacyModal();
            } else if (h === '#sources-modal') {
                openSourcesModal();
            }
        }
        window.addEventListener('hashchange', checkPrivacyHash);

        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                initCookieBanner();
                checkPrivacyHash();
            });
        } else {
            initCookieBanner();
            checkPrivacyHash();
        }

        /* =========================================================================
           PWA: ОБРАБОТЧИК УСТАНОВКИ ВЕБ-ПРИЛОЖЕНИЯ
           ========================================================================= */
        let pwaDeferredPrompt = null;
        // var доступен при ранней инициализации языка до DOMContentLoaded.
        var pwaHintState = 'default';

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
        function scheduleHeaderFitGuard(delay) {
            var baseDelay = typeof delay === 'number' ? delay : 80;
            headerFitGuardTimers.forEach(clearTimeout);
            headerFitGuardTimers = [];
            // Вторая проверка нужна после CSS-переходов пунктов меню (~0,3 с):
            // первое измерение может увидеть ещё промежуточную ширину.
            [baseDelay, baseDelay + 380].forEach(function(ms) {
                headerFitGuardTimers.push(setTimeout(headerFitGuard, ms));
            });
        }
        function headerFitGuard() {
            if (headerFitGuardRunning) return;
            headerFitGuardRunning = true;
            try {
                var body = document.body;
                var hdr = document.querySelector('header');
                var links = hdr ? hdr.querySelector('.nav-links') : null;
                var left = hdr ? hdr.querySelector('.header-left') : null;
                var right = hdr ? hdr.querySelector('.header-right') : null;
                body.classList.remove('nav-compact-force', 'nav-burger-force');
                if (!hdr || window.innerWidth <= 1100) return;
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
                if (overflows()) {
                    body.classList.add('nav-compact-force');
                    if (overflows()) body.classList.add('nav-burger-force');
                }
            } catch (e) { /* защитный код — не ломаем страницу */ }
            finally { headerFitGuardRunning = false; }
        }
        window.addEventListener('load', function() { scheduleHeaderFitGuard(0); });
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
