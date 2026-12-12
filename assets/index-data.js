/* ==========================================================================
   СПРАВОЧНЫЕ ДАННЫЕ ГЛАВНОЙ СТРАНИЦЫ (index-data.js):
   i18n, 21 эпоха (eventsData), 46 вопросов викторины (quizDataMaster),
   27 объектов наследия (sightsData). Подключается до assets/index.js.
   ========================================================================== */

        const i18n = {
            ru: {
                logoTitle: 'Красноуфимск',
                logoSub: 'Сквозь эпохи',
                cityName: 'Красноуфимск',
                weatherTitle: 'Погода в Красноуфимске',
                weatherCoords: 'Свердловская область • 56,6° с.ш., 57,8° в.д.',
                weatherLive: 'Онлайн',
                weatherFeels: 'Ощущается',
                weatherWind: 'Ветер',
                weatherHumidity: 'Влажность',
                weatherPrecip: 'Осадки',
                weatherPressure: 'Давление',
                weatherForecastTitle: 'Прогноз на 7 дней',
                weatherUpdated: 'Ожидание данных...',
                weatherRefresh: 'Обновить',
                navHome: 'Главная',
                navIntro: 'О городе',
                navTimeline: 'Лента',
                navRoutes: 'Маршруты',
                navMore: 'На сайте',
                navMapShort: 'Карта',
                navPlanner: 'Планировщик',
                navGuide: 'Памятка',
                navQuiz: 'Викторина',
                navMenuTitle: 'Разделы путеводителя',
                heroBadge: '🏛️ Индивидуальный веб-проект • 2026',
                heroMain: 'КРАСНОУФИМСК',
                heroSeason: 'СКВОЗЬ ЭПОХИ',
                heroDesc: 'Интерактивное путешествие сквозь века: от пограничной казачьей крепости на берегах реки Уфы до уютного современного города с уникальным архитектурным и природным наследием.',
                statFounded: 'год основания',
                statEpochs: 'ключевая эпоха',
                statYears: 'истории города',
                statMonuments: 'объектов в каталоге',
                exploreHistory: 'Исследовать историю',
                introHeading: 'Город на живописных берегах реки Уфы',
                introText: 'Красноуфимск — исторический город на юго-западе Свердловской области. Заложенный как форпост для защиты уральских заводов, город вобрал в себя летопись пугачёвского восстания, купеческие традиции, триумф инженерной мысли в виде знаменитых виадуков и трудовой подвиг в годы Великой Отечественной войны. Ниже представлена интерактивная летопись из 21 этапа, определивших судьбу Красноуфимска.',
                seasonSwitchLabel: '🎨 Режим визуализации темы сайта:',
                btnAuto: '🔄 Авто',
                btnAutumn: '🍂 Осень',
                btnWinter: '❄️ Зима',
                btnSpring: '🌿 Весна',
                btnSummer: '☀️ Лето',
                routesBadge: 'Маршруты для самостоятельных поездок и прогулок',
                routesHeading: 'Туристические маршруты по Красноуфимску',
                routesSub: 'Готовые маршруты для самостоятельного знакомства с историческим наследием города',
                r1Title: '«Историческое ядро»',
                r1Desc: 'Знакомство со старинными каменными особняками уездного купечества и духовными центрами города.',
                r2Title: '«Панорама Уфы и Красный Яр»',
                r2Desc: 'Прогулка по видовым холмам крепости с выходом к набережной реки Уфы и территории «Красный Яр»; доступность нижнего уровня уточняйте перед прогулкой.',
                r3Title: '«Виадуки начала XX века»',
                r3Desc: 'Поездка к арочным бетонным виадукам начала XX века. Время и расстояние указаны для автомобиля между точками, без осмотра. Уточняйте подъезды; не выходите на железнодорожные пути.',
                rTime: 'Время:',
                rDist: 'Дистанция:',
                rPoints: 'Точки:',
                r1TimeVal: 'Пешком: примерно 15 минут без остановок',
                r1DistVal: 'Примерно 1,2 км',
                r1PointsVal: 'Музей → Земская управа → Свято-Троицкий собор',
                r2TimeVal: 'Пешком: примерно 36 минут без остановок',
                r2DistVal: 'Примерно 3 км',
                r2PointsVal: 'Красный Яр → Дивья гора → Амфитеатр',
                r3TimeVal: 'На автомобиле: примерно 1 ч 10 мин',
                r3DistVal: 'На автомобиле: примерно 48 км',
                r3PointsVal: 'Рябиновский виадук → виадук Саранинский Лог',
                btnRouteTimeline: 'Смотреть объекты в ленте времени',
                guideBadge: '🎒 Полезно для поездки',
                guideTitle: 'Памятка для туриста: Красноуфимск',
                guideSubtitle: 'Всё самое важное для комфортного путешествия по историческому городу на юго-западе Свердловской области',
                g1Title: 'Как добраться',
                g1Desc: 'Скорые электропоезда Екатеринбург — Красноуфимск (около 3 ч 25 мин; расписание и тип поезда проверяйте на дату) и поезда дальнего следования. На автомобиле из Екатеринбурга — по Р-242 до Ачита и далее по региональной дороге; с запада к Ачиту можно подъехать по М-12 «Восток».',
                g1Btn: '🚆 Маршрут к ж/д вокзалу →',
                g2Title: 'Что посмотреть',
                g2Desc: 'Краеведческий музей с макетом крепости 1736 года, панорама с Дивьей горы на реку Уфу, набережная и территория проекта «Красный Яр» (нижний уровень благоустраивается), исторический вокзал (мастерская А. В. Щусева) и вековые виадуки.',
                g2Btn: '📜 Смотреть объекты в ленте →',
                g3Title: 'Где отдохнуть и поесть',
                g3Desc: 'Уютные городские кафе и кофейни на исторической улице Советской и смотровые площадки у реки Уфы. Попробуйте знаменитую уральскую выпечку, шаньги и травяной чай.',
                g3Btn: '🍽️ Найти кафе на Яндекс.Картах →',
                g4Title: 'Советы для прогулки',
                g4Desc: 'Красноуфимск расположен на живописных холмах — выбирайте удобную обувь для прогулок. Исторический центр города компактен: ключевые особняки легко обойти пешком за 1,5–2 часа.',
                g4Btn: '🚶 Выбрать пеший маршрут →',
                g5Title: 'Лучшие фотолокации',
                g5Desc: '1) Панорама с Дивьей горы на излучину реки Уфы; 2) Видовой амфитеатр набережной; 3) Арочный Рябиновский виадук; 4) Фигурная кирпичная кладка купеческих особняков XIX века.',
                g5Btn: '📷 Открыть Дивью гору на карте →',
                g6Title: 'Сувениры и гостинцы',
                g6Desc: 'Сувениры с серебряным соколом и древней спиралью геликоприона в краеведческом музее, знаменитая свежая красноуфимская выпечка, таёжный мёд и ферментированный иван-чай.',
                g6Btn: '🏛️ Сувенирная лавка в музее →',
                btnPrint: 'Сохранить памятку в PDF',
                quizBadge: '💡 Проверь свои знания',
                quizHeading: 'Викторина: «Знаток Красноуфимска»',
                quizSub: 'Ответьте на вопросы 3 уровней сложности по истории города и получите именной диплом!',
                btnStartQuiz: 'Начать викторину',
                btnCollapseQuiz: 'Свернуть викторину',
                quizRestart: 'Пройти викторину заново',
                quizDownloadCert: 'Скачать JPG (А4)',
                quizPrintCert: 'Распечатать диплом',
                certPreviewLabel: 'Превью диплома • Формат А4 (297 × 210 мм)',
                certPreviewReady: 'Обновляется сразу при вводе имени',
                certClaimLabel: 'Именной диплом знатока (формат А4 для печати)',
                certNamePlaceholder: 'Введите ваше имя и фамилию',
                footerLogo: 'Красноуфимск: Сквозь эпохи',
                footerProject: 'Выполнен в ходе индивидуального проекта.',
                footerCopy: 'Красноуфимск • 2026 год. Разработано с гордостью за родной край.',
                addressLabel: 'Адрес объекта',
                btnMap: 'Показать на Яндекс.Картах',
                btnPrev: '← Предыдущая эпоха',
                btnStart: 'Начало ленты времени',
                btnNext: 'Следующая эпоха →',
                btnFinal: 'Финал ленты времени ✓',
                timelineKicker: 'ИСТОРИЯ ГОРОДА',
                timelineHeading: 'Лента времени',
                timelineHint: 'Выберите дату или листайте ленту, чтобы узнать историю города',
                factTitle: 'Исторический факт:',

                // Навигация
                plannerCtaBadge: '🧭 Планирование поездки • 2026',
                plannerCtaTitle: 'Планируете поездку в Красноуфимск?',
                plannerCtaDesc: 'Сравните варианты дороги из вашего города — поезд, автобус или автомобиль; для Екатеринбурга доступен скорый электропоезд. Планировщик покажет ориентировочное время в пути, примерную смету и рекомендуемую программу, а расписание и тариф нужно проверить на дату поездки.',
                plannerCtaBtn: 'Открыть планировщик поездки →',
                navSights: 'Достопримечательности',
                sightsMenuLabel: 'Меню достопримечательностей:',
                navSightsDropdownHeader: 'Объекты наследия:',

                // Достопримечательности
                sightsBadge: '🏛️ Культурное наследие • Объекты истории, архитектуры и природы',
                sightsHeading: 'Достопримечательности и памятники Красноуфимска',
                sightsSub: 'Интерактивный каталог памятников истории, архитектуры и природы Красноуфимска. Выберите объект, чтобы прочитать описание, исторический факт и адрес, а также найти его на карте.',
                sightsMapBadge: '📍 Интерактивная карта',
                sightsMapTitle: '27 объектов каталога на карте Красноуфимска',
                sightsMapDesc: 'Нажмите на любую метку, чтобы открыть краткую справку и перейти к подробному изучению объекта в каталоге.',
                sightsMapReset: '🎯 Показать все объекты',
                mapFilterAll: '🌟 Все (27)',
                mapFilterArch: '🏛️ Архитектура (12)',
                mapFilterMonuments: '🚩 Памятники (9)',
                mapFilterNature: '🌿 Природа (4)',
                mapFilterEng: '🌉 Виадуки и Ж/Д (2)',
                sightsMapHint: '💡 Нажатие на карточку в каталоге выше автоматически центрирует карту на выбранном памятнике',
                mapPopupMore: '🔍 Подробнее в каталоге',
                btnOpenMap: '📍 Открыть на Яндекс.Картах',
                btnRouteOpenMap: 'Открыть маршрут на Яндекс.Картах',

                // Викторина
                quizExplainerTitle: '💡 Исторический факт-пояснение:',
                quizCounterLabel: 'Вопрос',
                quizCounterOf: 'из',
                quizPrev: '← Назад',
                quizNext: 'Далее →',
                quizFinish: '🏆 Показать результат',
                quizScore: 'Правильных ответов:',
                quizOutOf: 'из',
                quizCorrect: '✅ Верно!',
                quizWrong: '❌ Неверно!',
                quizResult5: '🏆 Отлично! Вы настоящий знаток истории Красноуфимска!',
                quizResult4: '👍 Хорошо! Вы хорошо знаете историю города.',
                quizResult3: '📖 Неплохо! Почитайте о достопримечательностях подробнее.',
                quizResult2: '🔍 Стоит изучить историю города! Пройдите ленту времени.',

                // Паспорт исследователя и достижения
                passportNav: 'Паспорт исследователя',
                passportModalTitle: 'Паспорт исследователя',
                passportModalSub: 'Красноуфимск • Сквозь эпохи',
                passportRankLabel: 'Ранг:',
                passportBadgesLabel: 'наград',
                passportReset: '🔄 Сбросить прогресс',
                passportDone: 'Готово',
                achieveToastTag: 'Новое достижение!',
                achieveToastBtn: 'Паспорт',
                achieveUnlockedTag: 'Получено!',
                achieveLockedTag: 'В процессе',

                // Юридическая информация и конфиденциальность (152-ФЗ / GDPR)
                footerPrivacyLink: '🔒 Политика конфиденциальности и 152-ФЗ',
                footerSurveyTitle: 'Помогите сделать сайт лучше',
                footerSurveyText: 'Пройдите небольшую анкету и расскажите, что вам понравилось и что стоит улучшить. Опрос добровольный.',
                footerSurveyLink: 'Пройти анкету',
                footerSourcesLink: '📚 Источники',
                sourcesModalTitle: 'Источники',
                sourcesModalSub: 'Красноуфимск: Сквозь эпохи • 2026',
                sourcesModalIntro: 'Для проекта использованы открытые источники, в том числе перечисленные ниже. Даты, адреса и юридический статус объектов следует уточнять по актуальным официальным сведениям.',
                sourceOfficial: 'Официальная историческая справка городского округа Красноуфимск',
                sourceMuseumHelicoprion: 'Красноуфимский краеведческий музей: геликоприон',
                sourceMuseumViaducts: 'виадуки',
                sourceCathedral: 'Екатеринбургская епархия: Свято-Троицкий собор',
                sourceWikivoyage: 'Wikivoyage: Красноуфимск',
                sourceHeritageList: 'открытый список культурного наследия',
                sourceWeatherSchool: 'Краеведческий музей: метеорологическая станция при реальном училище (1877)',
                sourceWeatherStation: 'станция Красноуфимск 28434 с 1 июня 1924 года',
                sourceKrasnyYar: 'KSK66: ход благоустройства «Красного Яра» на 16 октября 2026 года',
                sourceMapCredits: 'локальный PMTiles-пакет Protomaps на данных OpenStreetMap',
                sourceMemory: 'KSK66: военно-мемориальное наследие Красноуфимска',
                sourceSalavat: 'Емельян.ру: памятный знак Салавату Юлаеву',
                sourceUraloved: 'Ураловед: история и достопримечательности Красноуфимска',
                sourceViaductMore: 'BSK-портал: виадуки Красноуфимска',
                sourceSchoolHistory: 'Библиотека: история начального образования',
                sourceCollegeHistory: 'Музей аграрного колледжа: история училища',
                sourceSchoolBuilding: 'Краеведческий музей: здание промышленного училища',
                sourceCathedralHistory: 'Наш Урал: история Свято-Троицкого собора',
                sourceRailwayStation: 'Фотолинии: станция Красноуфимск',
                sourceChapel: 'Администрация: часовня Иосифа Песнописца',
                sourceBreeding: 'Краеведческий музей: история селекционной станции',
                sourceShark2020: '2ГИС: скульптура «Акула Геликоприон»',
                sourceEmbankment2020: 'Областная газета: скульптуры на набережной в июне 2020 года',
                sourceFireHistory: 'КСК66: история пожарного депо',
                sourceParkHistory: 'Государственный архив: парк «Целитель»',
                sourceHospitalMuseum: 'Наш Урал: музей земской больницы',
                sourceSharkTrial: 'КСК66: пробная установка скульптуры в 2019 году',
                sourceCossackHut: 'Первая казачья изба',
                sourceAzinHQ: 'штаб 28-й дивизии В. М. Азина',
                sourceDistrictHeraldry: 'Геральдика.ру: герб Красноуфимского района (№ 1029)',
                sourceCityHeraldry: 'Heraldicum: герб города Красноуфимска (№ 1027)',
                sourceZemstvoMuseum: 'здание земской больницы М. И. Мизерова',
                sourceMuseumMore: 'Краеведческий музей (объекты и история):',
                sourceRedChurch: 'Александро-Невская (Красная) церковь',
                sourceShevelin: 'доходный дом К. А. Шевелина',
                sourceZemstvoBoard: 'здание бывшей земской управы',
                sourceStasova: 'дом Е. Д. Стасовой',
                sourceMuseumHistory: 'история музея',
                sourceLocomotive30: 'КСК66: 30 лет памятнику паровозу Л-1699',
                sourceWikiCity: 'Википедия: Красноуфимск',
                sourceWikiRock: 'Соколовский (Соколиный) камень',
                sourceWikiM12: 'автодорога М-12',
                sourceRosaviatsiya: 'Росавиация (ФАВТ)',
                sourceRailAirNote: 'справочные координаты вокзалов и аэропортов — открытые данные OpenStreetMap (без API РЖД)',
                sourceTech: 'Библиотеки карты и PDF, шрифты и погодные сервисы:',
                sourceAi: 'Фотографические изображения, используемые в оформлении, сгенерированы с помощью ИИ и не являются документальными фотографиями.',
                sourcesDoneBtn: 'Понятно',
                printHist1: '<strong>1736</strong> — Основание крепости Красный Яр полковником А. И. Тевкелевым',
                printHist2: '<strong>1781 / 1783</strong> — Статус уездного города (1781 г.), высочайшее утверждение герба с соколом (1783 г.)',
                printHist3: '<strong>1875</strong> — Реальное училище в Красноуфимске',
                printHist4: '<strong>1880–1886</strong> — Работа М. И. Мизерова и строительство земской больницы',
                printHist5: '<strong>1915–1920</strong> — Здание вокзала (1915), первый паровоз (1916), открытие станции для движения (1919), сквозное движение (1920)',
                printHist6: '<strong>1941–1945</strong> — Красноуфимцы на фронте и в тылу',
                printHist7: '<strong>2026</strong> — 290-летие города',
                skipLink: 'Перейти к основному содержанию',
                mapAltText: 'Текстовая альтернатива карте: тот же каталог из 27 объектов находится выше — выбирайте объект кнопками, поиском или списком. Маркеры карты доступны с клавиатуры клавишей Tab.',
                privacyModalTitle: "Политика конфиденциальности",
                privacyModalSub: "Красноуфимск: Сквозь эпохи • 2026",
                privacyP1: "<strong>1. О проекте.</strong> «Красноуфимск: Сквозь эпохи» — некоммерческий образовательный сайт, созданный в ходе индивидуального проекта. По вопросам работы сайта и обработки данных: <span class=\"js-contact-email\"></span>.",
                privacyP2: "<strong>2. Данные в браузере.</strong> Сайт не устанавливает собственные файлы cookie для отслеживания, не использует счётчики веб-аналитики и рекламные трекеры. Локальное хранилище (localStorage) сохраняет настройки языка, темы и сезона, данные паспорта исследователя и достижения, отметки чек-листа и черновик параметров планировщика (<code>kuf_<wbr>planner_<wbr>state_<wbr>v1</code>), выбор о закрытии уведомления и временный кэш (погода, результаты поиска городов и проверенных маршрутов OSRM). Для офлайн-доступа браузер может сохранять файлы сайта и карты. Удалить данные можно кнопкой «Очистить данные в браузере» ниже или в настройках браузера; настройки и достижения при этом будут сброшены.",
                privacyP3: "<strong>3. Имя для диплома и локальные инструменты.</strong> Имя обрабатывается в браузере для отображения и создания диплома; формирование одностраничной памятки и плана поездки (для печати и PDF с QR-кодом), подбор ближайших аэропортов и ж/д вокзалов по встроенным справочникам, сезонный пересчёт цен по дате и расчёты сметы (кроме поиска города и проверки автодороги через OSRM) выполняются локально на устройстве без отправки на сервер. Имя в паспорте исследователя может сохраняться в локальном хранилище; на общем устройстве не вводите лишних сведений.",
                privacyP4: "<strong>4. Внешние сервисы.</strong> Сайт размещён на GitHub Pages; GitHub сообщает, что записывает IP-адреса посетителей в целях безопасности. Встроенная карта работает по локальному файлу без запросов к внешним серверам при просмотре на сайте. Для погоды используются Open-Meteo или Met.no с координатами Красноуфимска. При поиске населённого пункта введённый запрос отправляется в Open-Meteo; не вводите туда конфиденциальные сведения. При выборе найденного пункта в планировщике его координаты могут передаваться на публичный сервер OSRM (router.project-osrm.org) для проверки наличия автомобильной дороги и расчёта расстояния. Если локальная библиотека PDF недоступна, она может загружаться через Cloudflare CDN. Сторонние сервисы могут получать IP-адрес и другие технические сведения по своим правилам. При переходе на внешние сайты — включая добровольную анкету обратной связи в Google Формах (указывать имя не требуется), Яндекс Карты, Яндекс Расписания, 2ГИС и ссылки из раздела «Источники» — действуют правила соответствующих сервисов.",
                privacyP5: "<strong>5. Уведомление.</strong> Кнопка «Понятно» только закрывает уведомление и сохраняет этот выбор в браузере. Она не отключает обращения к внешним сервисам.",
                privacyP6: "<strong>6. Обращения.</strong> Если вы напишете на указанную почту, адрес и содержание письма будут использованы для рассмотрения обращения и ответа. Данные также обрабатываются почтовым сервисом по его правилам. Пожалуйста, не присылайте паспортные данные, платёжные реквизиты и другие сведения, не необходимые для ответа.",
                privacyP7: "<strong>7. Изменения.</strong> Политика может обновляться при изменении функций или сервисов. Актуальная версия доступна на сайте.",
                privacyDoneBtn: 'Понятно',
                privacyClearDataBtn: '🗑️ Очистить данные в браузере',
                backToPlannerBtn: '← В планировщик',
                cookieNotice: 'Сайт сохраняет настройки и достижения в памяти браузера и обращается к внешним сервисам. Кнопка «Понятно» только скрывает уведомление. Подробнее — в политике конфиденциальности.',
                cookieAccept: 'Понятно',
                cookieInfo: 'Подробнее',

                // PWA: Установка веб-приложения
                pwaBadge: '📲 Мобильное приложение PWA',
                pwaTitle: 'Установите путеводитель на смартфон или ПК',
                pwaSubtitle: 'Быстрый доступ ко всем 27 достопримечательностям, истории и викторине даже без интернета (офлайн). Без App Store и Google Play — в 1 клик!',
                pwaFeat1Title: 'Работает офлайн',
                pwaFeat1Desc: 'Все статьи, маршруты и викторина доступны без связи',
                pwaFeat2Title: 'Мгновенный запуск',
                pwaFeat2Desc: 'Отдельное окно на весь экран без лишних рамок браузера',
                pwaFeat3Title: 'Без магазина приложений',
                pwaFeat3Desc: 'Устанавливается из браузера; объём кэша зависит от устройства и браузера',
                pwaBtnInstall: 'Установить приложение',
                pwaHintDefault: 'Для iPhone/iPad: нажмите «Поделиться» ⎋ в Safari и выберите «На экран "Домой" ➕»'
            },
            en: {
                logoTitle: 'Krasnoufimsk',
                logoSub: 'Through the Ages',
                cityName: 'Krasnoufimsk',
                weatherTitle: 'Weather in Krasnoufimsk',
                weatherCoords: 'Sverdlovsk Region • 56.6° N, 57.8° E',
                weatherLive: 'Live',
                weatherFeels: 'Feels like',
                weatherWind: 'Wind',
                weatherHumidity: 'Humidity',
                weatherPrecip: 'Precip.',
                weatherPressure: 'Pressure',
                weatherForecastTitle: '7-Day Forecast',
                weatherUpdated: 'Waiting for data...',
                weatherRefresh: 'Refresh',
                navHome: 'Home',
                navIntro: 'About',
                navTimeline: 'Timeline',
                navRoutes: 'Routes',
                navMore: 'On this site',
                navMapShort: 'Map',
                navPlanner: 'Trip Planner',
                plannerCtaBadge: '🧭 Trip Planning • 2026',
                plannerCtaTitle: 'Planning a trip to Krasnoufimsk?',
                plannerCtaDesc: 'Compare train, bus and car options from your city; a fast electric train is available from Yekaterinburg. The planner shows an estimated journey time, an approximate budget and a recommended itinerary, while timetables and fares must be checked for your travel date.',
                plannerCtaBtn: 'Open Trip Planner →',
                navGuide: 'Tourist Guide',
                navQuiz: 'Quiz',
                navMenuTitle: 'Navigation Menu',
                heroBadge: '🏛️ Individual Web Project • 2026',
                heroMain: 'KRASNOUFIMSK',
                heroSeason: 'THROUGH THE AGES',
                heroDesc: 'An interactive journey through the centuries: from a frontier wooden fortress on the banks of the Ufa River to a modern Ural town with rich cultural and natural heritage.',
                statFounded: 'Year founded',
                statEpochs: 'Key epochs',
                statYears: 'Years of history',
                statMonuments: 'Places in the catalogue',
                exploreHistory: 'Explore history',
                introHeading: 'City on the scenic banks of the Ufa River',
                introText: 'Krasnoufimsk is a historical city in southwestern Sverdlovsk Oblast. Founded as an outpost to protect Ural factories, it witnessed Pugachev’s rebellion, merchant prosperity, landmark viaduct engineering, and wartime labor heroics. Below is an interactive chronicle of 21 defining milestones.',
                seasonSwitchLabel: '🎨 Site theme visualization mode:',
                btnAuto: '🔄 Auto',
                btnAutumn: '🍂 Autumn',
                btnWinter: '❄️ Winter',
                btnSpring: '🌿 Spring',
                btnSummer: '☀️ Summer',
                routesBadge: 'Routes for independent trips and walks',
                routesHeading: 'Tourist Routes in Krasnoufimsk',
                routesSub: 'Ready-made itineraries for exploring the city’s rich historical landmarks',
                r1Title: '“Historic Core”',
                r1Desc: 'Explore historic stone merchant mansions and spiritual centres of the town.',
                r2Title: '“Ufa River Panorama”',
                r2Desc: 'Scenic walk along the fortress hills to the Ufa River embankment and Krasny Yar area; check access to the lower level before your walk.',
                r3Title: '“Early 20th-Century Viaducts”',
                r3Desc: 'A trip to early 20th-century arched concrete viaducts. Time and distance are approximate for driving between points, excluding visits. Check access roads and keep off railway tracks.',
                rTime: 'Time:',
                rDist: 'Distance:',
                rPoints: 'Waypoints:',
                r1TimeVal: 'On foot: approximately 15 minutes without stops',
                r1DistVal: 'Approximately 1.2 km',
                r1PointsVal: 'Museum → Zemstvo Board → Holy Trinity Cathedral',
                r2TimeVal: 'On foot: approximately 36 minutes without stops',
                r2DistVal: 'Approximately 3 km',
                r2PointsVal: 'Krasny Yar → Divya Mountain → Amphitheater',
                r3TimeVal: 'By car: approximately 1 hour 10 minutes',
                r3DistVal: 'By car: approximately 48 km',
                r3PointsVal: 'Ryabinovsky Viaduct → Saraninsky Log Viaduct',
                btnRouteTimeline: 'View landmarks in timeline',
                guideBadge: '🎒 Travel Tips',
                guideTitle: 'Tourist Guide: Krasnoufimsk',
                guideSubtitle: 'Essential information for a comfortable visit to a historical city in southwestern Sverdlovsk Oblast',
                g1Title: 'How to get here',
                g1Desc: 'Fast electric trains from Yekaterinburg to Krasnoufimsk (about 3 h 25 min; check the timetable and train type for your date) and long-distance trains. By car from Yekaterinburg, take R-242 to Achit and then the regional road; from the west, Achit can be reached via the M-12 Vostok expressway.',
                g1Btn: '🚆 Directions to railway station →',
                g2Title: 'What to see',
                g2Desc: 'Regional Lore Museum with 1736 fortress model, panoramic view from Divya Mountain over Ufa River, the embankment and Krasny Yar project area (the lower level is being upgraded), historic railway station (workshop of A. Shchusev), and historic viaducts.',
                g2Btn: '📜 View landmarks in timeline →',
                g3Title: 'Where to eat & relax',
                g3Desc: 'Cozy cafes along historic Sovetskaya Street and scenic viewpoints on the Ufa River. Try traditional Ural shangi, fresh bakery, and wild herbal tea.',
                g3Btn: '🍽️ Find cafes on Yandex Maps →',
                g4Title: 'Walking tips',
                g4Desc: 'Krasnoufimsk is situated on scenic hills — wear comfortable walking shoes. The historic downtown is compact: all key merchant mansions can be easily explored on foot in 1.5–2 hours.',
                g4Btn: '🚶 Choose walking route →',
                g5Title: 'Top photo spots',
                g5Desc: '1) Panorama from Divya Mountain over the Ufa River bend; 2) Scenic embankment amphitheater; 3) Arched Ryabinovsky Viaduct; 4) Decorative brick masonry of 19th-century merchant mansions.',
                g5Btn: '📷 Open Divya Mountain on map →',
                g6Title: 'Souvenirs & Delicacies',
                g6Desc: 'Silver falcon & Helicoprion spiral souvenirs at the museum, fresh Krasnoufimsk bakery goods, natural Ural-Bashkir honey, and fermented fireweed tea (Ivan-chai).',
                g6Btn: '🏛️ Museum souvenir shop →',
                btnPrint: 'Save guide as PDF',
                quizBadge: '💡 Test your knowledge',
                quizHeading: 'Quiz: “Krasnoufimsk Expert”',
                quizSub: 'Answer questions across 3 difficulty levels on city history and claim your personalized diploma!',
                btnStartQuiz: 'Start Quiz',
                btnCollapseQuiz: 'Collapse Quiz',
                quizRestart: 'Restart Quiz',
                quizDownloadCert: 'Download JPG (A4)',
                quizPrintCert: 'Print Diploma',
                certPreviewLabel: 'Diploma Preview • A4 Format (297 × 210 mm)',
                certPreviewReady: 'Updates live as you type your name',
                certClaimLabel: 'Personalized Expert Diploma (Print-Ready A4)',
                certNamePlaceholder: 'Enter your full name',
                footerLogo: 'Krasnoufimsk: Through the Ages',
                footerProject: 'Completed as part of an individual project.',
                footerCopy: 'Krasnoufimsk • 2026. Built with pride for our homeland.',
                addressLabel: 'Location Address',
                btnMap: 'Show on Yandex Maps',
                btnPrev: '← Previous epoch',
                btnStart: 'Start of timeline',
                btnNext: 'Next epoch →',
                btnFinal: 'Timeline Complete ✓',
                timelineKicker: 'THE CITY THROUGH TIME',
                timelineHeading: 'Timeline',
                timelineHint: 'Choose a date or scroll to explore the city’s history',
                factTitle: 'Historical fact:',

                // Navigation
                navSights: 'Sights',
                sightsMenuLabel: 'Landmarks Menu:',
                navSightsDropdownHeader: 'Heritage Objects:',

                // Sights & Heritage
                sightsBadge: '🏛️ Cultural Heritage • Historical, Architectural & Natural Sites',
                sightsHeading: 'Krasnoufimsk Landmarks & Monuments',
                sightsSub: 'Interactive catalogue of key historical, architectural and natural monuments. Choose an object to read its description, historical fact and address, and locate it on the map.',
                sightsMapBadge: '📍 Interactive Map',
                sightsMapTitle: '27 Catalogue Places on the Map of Krasnoufimsk',
                sightsMapDesc: 'Click any marker to view a brief summary and explore the landmark in detail.',
                sightsMapReset: '🎯 Show All Sites',
                mapFilterAll: '🌟 All (27)',
                mapFilterArch: '🏛️ Architecture (12)',
                mapFilterMonuments: '🚩 Monuments (9)',
                mapFilterNature: '🌿 Nature (4)',
                mapFilterEng: '🌉 Viaducts & Rail (2)',
                sightsMapHint: '💡 Selecting an item in the catalog above automatically centers the map on the chosen landmark',
                mapPopupMore: '🔍 View in Catalog',
                btnOpenMap: '📍 Open in Yandex Maps',
                btnRouteOpenMap: 'Open route in Yandex Maps',

                // Quiz
                quizExplainerTitle: '💡 Historical Educational Fact:',
                quizCounterLabel: 'Question',
                quizCounterOf: 'of',
                quizPrev: '← Back',
                quizNext: 'Next →',
                quizFinish: '🏆 Show Result',
                quizScore: 'Correct answers:',
                quizOutOf: 'out of',
                quizCorrect: '✅ Correct!',
                quizWrong: '❌ Incorrect!',
                quizResult5: '🏆 Excellent! You are a true expert!',
                quizResult4: '👍 Good! You know the town’s history well.',
                quizResult3: '📖 Not bad! Read more about the sights.',
                quizResult2: '🔍 Worth exploring! Check out the timeline.',

                // Explorer Passport and Achievements
                passportNav: 'Explorer Passport',
                passportModalTitle: 'Explorer Passport',
                passportModalSub: 'Krasnoufimsk • Through the Ages',
                passportRankLabel: 'Rank:',
                passportBadgesLabel: 'badges',
                passportReset: '🔄 Reset Progress',
                passportDone: 'Done',
                achieveToastTag: 'New Achievement!',
                achieveToastBtn: 'Passport',
                achieveUnlockedTag: 'Unlocked!',
                achieveLockedTag: 'In progress',

                // Legal & Privacy Compliance (152-FZ / GDPR)
                footerPrivacyLink: '🔒 Privacy Policy & 152-FZ',
                footerSurveyTitle: 'Help us improve the website',
                footerSurveyText: 'Share what you liked and what could be improved. Participation is voluntary.',
                footerSurveyLink: 'Take the survey',
                footerSourcesLink: '📚 Sources',
                sourcesModalTitle: 'Sources',
                sourcesModalSub: 'Krasnoufimsk: Through the Ages • 2026',
                sourcesModalIntro: 'The project uses open sources, including those listed below. Dates, addresses and legal heritage statuses should be confirmed against current official records.',
                sourceOfficial: 'Official historical note of the Krasnoufimsk urban district',
                sourceMuseumHelicoprion: 'Krasnoufimsk Local History Museum: Helicoprion',
                sourceMuseumViaducts: 'viaducts',
                sourceCathedral: 'Yekaterinburg Diocese: Holy Trinity Cathedral',
                sourceWikivoyage: 'Wikivoyage: Krasnoufimsk',
                sourceHeritageList: 'open cultural heritage list',
                sourceWeatherSchool: 'Local History Museum: meteorological station at the Real School (1877)',
                sourceWeatherStation: 'Krasnoufimsk station 28434, operating since 1 June 1924',
                sourceKrasnyYar: 'KSK66: Krasny Yar improvement progress as of 16 October 2026',
                sourceMapCredits: 'local Protomaps PMTiles package built from OpenStreetMap data',
                sourceMemory: 'KSK66: Krasnoufimsk war memorial heritage',
                sourceSalavat: 'Emelyan.ru: Salavat Yulayev memorial',
                sourceUraloved: 'Uraloved: Krasnoufimsk history and sights',
                sourceViaductMore: 'BSK Portal: Krasnoufimsk viaducts',
                sourceSchoolHistory: 'Library: history of elementary education',
                sourceCollegeHistory: 'Agrarian College Museum: school history',
                sourceSchoolBuilding: 'Local History Museum: industrial school building',
                sourceCathedralHistory: 'Nash Ural: history of the Holy Trinity Cathedral',
                sourceRailwayStation: 'Photolines: Krasnoufimsk station',
                sourceChapel: 'Municipality: Chapel of St Joseph the Hymnographer',
                sourceBreeding: 'Local History Museum: breeding station history',
                sourceShark2020: '2GIS: Helicoprion Shark sculpture',
                sourceEmbankment2020: 'Oblastnaya Gazeta: embankment sculptures in June 2020',
                sourceFireHistory: 'KSK66: history of the fire station',
                sourceParkHistory: 'State Archive: Tselitel Park',
                sourceHospitalMuseum: 'Nash Ural: Zemstvo Hospital Museum',
                sourceSharkTrial: 'KSK66: trial installation in 2019',
                sourceCossackHut: 'First Cossack Hut',
                sourceAzinHQ: "Azin’s 28th Division Headquarters",
                sourceDistrictHeraldry: 'Geraldika.ru: Krasnoufimsk District Coat of Arms (No. 1029)',
                sourceCityHeraldry: 'Heraldicum: Krasnoufimsk City Coat of Arms (No. 1027)',
                sourceZemstvoMuseum: 'M. I. Mizerov Zemstvo Hospital Building',
                sourceMuseumMore: 'Local History Museum (landmarks and history):',
                sourceRedChurch: 'Alexander Nevsky (Red) Church',
                sourceShevelin: 'K. A. Shevelin Revenue House',
                sourceZemstvoBoard: 'Former Zemstvo Board Building',
                sourceStasova: 'E. D. Stasova House',
                sourceMuseumHistory: 'museum history',
                sourceLocomotive30: 'KSK66: 30th anniversary of the L-1699 steam locomotive monument',
                sourceWikiCity: 'Wikipedia: Krasnoufimsk',
                sourceWikiRock: 'Sokolovsky Rock',
                sourceWikiM12: 'M-12 highway',
                sourceRosaviatsiya: 'Rosaviatsiya (Federal Air Transport Agency)',
                sourceRailAirNote: 'rail station & airport coordinates — open OpenStreetMap reference data (no RZD API)',
                sourceTech: 'Map and PDF libraries, fonts and weather services:',
                sourceAi: 'The photo-style images used in the design were generated with AI and are not documentary photographs.',
                sourcesDoneBtn: 'Got it',
                printHist1: '<strong>1736</strong> — Krasny Yar fortress founded by Colonel A. I. Tevkelev',
                printHist2: '<strong>1781 / 1783</strong> — District-town status (1781) and imperial approval of the falcon coat of arms (1783)',
                printHist3: '<strong>1875</strong> — Real School in Krasnoufimsk',
                printHist4: '<strong>1880–1886</strong> — Work of M. I. Mizerov and construction of the Zemstvo hospital',
                printHist5: '<strong>1915–1920</strong> — Station building (1915), first locomotive (1916), station opened to traffic (1919), through traffic (1920)',
                printHist6: '<strong>1941–1945</strong> — Krasnoufimsk at the front and on the home front',
                printHist7: '<strong>2026</strong> — 290th anniversary of the town',
                skipLink: 'Skip to main content',
                mapAltText: 'Text alternative to the map: the same catalogue of 27 sights is above — choose a sight with the buttons, search or list. Map markers can be reached with the Tab key.',
                privacyModalTitle: "Privacy Policy",
                privacyModalSub: "Krasnoufimsk: Through the Ages • 2026",
                privacyP1: "<strong>1. About the project.</strong> “Krasnoufimsk: Through the Ages” is a non-commercial educational website created as part of an individual project. Questions about the website and data processing: <span class=\"js-contact-email\"></span>.",
                privacyP2: "<strong>2. Data stored in your browser.</strong> This website does not set its own tracking cookies and does not use web analytics counters or advertising trackers. Browser storage (localStorage) saves language, theme and season preferences, explorer passport data and achievements, checklist items, planner draft (<code>kuf_<wbr>planner_<wbr>state_<wbr>v1</code>), notice dismissal, and temporary cache (weather, city search and OSRM road check results). Your browser may cache site and map files for offline use. You can clear stored data via the “Clear browser data” button below or in browser settings; preferences and achievements will be reset.",
                privacyP3: "<strong>3. Diploma name and local tools.</strong> Your name is processed in your browser to display and generate a diploma; single-page guides and trip plans (for printing and PDF with QR code), nearest airport and railway station lookups using built-in reference tables, date-based seasonal fare adjustments and budget estimates (except city search and OSRM road connectivity checks) run locally on your device without being sent to a project server. The explorer passport name may be saved locally; avoid entering unnecessary details on a shared device.",
                privacyP4: "<strong>4. External services.</strong> The site is hosted on GitHub Pages; GitHub states that it logs visitor IP addresses for security. The built-in map loads from a local file without sending map requests to external servers while browsing the site. Weather uses Open-Meteo or Met.no with Krasnoufimsk coordinates. City searches are sent to Open-Meteo; do not enter confidential information. When selecting a searched town in the trip planner, its coordinates may be sent to the public OSRM server (router.project-osrm.org) to check road connectivity and route distance. If the local PDF library is unavailable, it may load from Cloudflare CDN. External services may receive your IP address and other technical details under their own terms. When following external links — including the optional Google Forms feedback survey (no name required), Yandex Maps, Yandex Schedules, 2GIS and links in the “Sources” section — the respective services’ policies apply.",
                privacyP5: "<strong>5. Notice.</strong> The “Got it” button only dismisses the notice and saves that choice in your browser. It does not disable requests to external services.",
                privacyP6: "<strong>6. Contact.</strong> If you email the address above, your email address and message will be used to review and answer your inquiry. The email provider also processes them under its own rules. Please do not send passport details, payment information or other information not needed for a response.",
                privacyP7: "<strong>7. Changes.</strong> This policy may be updated when features or services change. The current version is available on the website.",
                privacyDoneBtn: 'Got it',
                privacyClearDataBtn: '🗑️ Clear browser data',
                backToPlannerBtn: '← Back to Planner',
                cookieNotice: 'This site stores settings and achievements in your browser and uses external services. The button only dismisses this notice. See the privacy policy for details.',
                cookieAccept: 'Got it',
                cookieInfo: 'Details',

                // PWA Installation
                pwaBadge: '📲 PWA Mobile App',
                pwaTitle: 'Install the Guide on Smartphone or PC',
                pwaSubtitle: 'Fast offline access to all 27 sights, timeline history, and quiz without internet. No App Store or Google Play needed — 1 click!',
                pwaFeat1Title: 'Works Offline',
                pwaFeat1Desc: 'All sights, routes, and quiz available with no connection',
                pwaFeat2Title: 'Instant Launch',
                pwaFeat2Desc: 'Runs in fullscreen standalone mode without browser clutter',
                pwaFeat3Title: 'No App Store Needed',
                pwaFeat3Desc: 'Installs from the browser; cache size depends on your device and browser',
                pwaBtnInstall: 'Install App',
                pwaHintDefault: 'For iPhone/iPad: tap "Share" ⎋ in Safari, then select "Add to Home Screen ➕"'
            }
        };

        const eventsData = [
            {
                lat: '56.622143', lon: '57.775834',
                year: '1736',
                tag: { ru: '• Основание', en: '• Foundation' },
                badge: { ru: '🏰 Крепость • Форпост', en: '🏰 Fortress • Outpost' },
                title: { ru: '1736 год — Рождение крепости Красный Яр', en: '1736 — Birth of Krasny Yar Fortress' },
                desc: {
                    ru: 'В 1736 году по распоряжению Оренбургской экспедиции полковник Алексей Иванович Тевкелев основал крепость Красный Яр на берегу реки Уфы. Форпост стал южным щитом горнозаводского Урала от набегов кочевников. Внутри крепости располагались церковь, казарма, пороховой погреб и дома первых поселенцев-казаков.',
                    en: 'In 1736, under orders from the Orenburg Expedition, Colonel Alexey Ivanovich Tevkelev founded Krasny Yar fortress on the bank of the Ufa River. The outpost became the southern shield of the mining Ural against nomadic raids, housing a church, barracks, powder cellar, and homes of the first Cossack settlers.'
                },
                fact: {
                    ru: 'По описаниям краеведов, крепость опоясывали деревянные стены с башнями, а по каменному гребню Камешек (прежде — Болгары) были возведены бастионы с пушками. Гарнизону не раз приходилось отражать набеги.',
                    en: 'According to local historians, timber walls with towers surrounded the fortress, while cannon bastions stood along the rocky Kameshek ridge (formerly Bolgary). The garrison repelled repeated raids.'
                },
                icon: '🏰',
                mapTitle: { ru: 'Набережная «Красный Яр» — место основания крепости', en: 'Krasny Yar Embankment — site of the original fortress' },
                address: { ru: 'Набережная «Красный Яр» (место крепости 1736 г.)', en: 'Krasny Yar Embankment (fortress site 1736)' },
                mapQuery: 'Красноуфимск улица Советская 1'
            },
            {
                lat: '56.614400', lon: '57.764590',
                directUrl: 'https://yandex.ru/maps/org/krasnoufimskiy_krayevedcheskiy_muzey/1023339938/',
                year: '1755',
                tag: { ru: '• Рост города', en: '• Growth' },
                badge: { ru: '🪵 Слобода • Ремёсла', en: '🪵 Township • Crafts' },
                title: { ru: '1755 год — Слобода и первые ремёсла', en: '1755 — Township \u0026 Early Crafts' },
                desc: {
                    ru: 'К середине XVIII века крепость обросла слободой. Вокруг крепостных стен выросли кузни, кожевенные мастерские, торговые ряды. Казаки активно занимались земледелием, пчеловодством и охотой. Население слободы достигло нескольких сотен человек.',
                    en: 'By the mid-18th century the fortress grew into a township. Smithies, leather workshops and trading rows sprang up around the walls. Cossacks engaged in farming, beekeeping and hunting. The population reached several hundred.'
                },
                fact: {
                    ru: 'В самом Красноуфимске металлургических заводов не было: железо везли с соседних демидовских и осокинских заводов, а красноуфимские кузнецы и кожевники славились изделиями на весь край.',
                    en: 'There were no iron foundries in Krasnoufimsk itself: iron was supplied from neighboring Ural works, while local smiths and leather craftsmen supplied goods across the province.'
                },
                icon: '🪵',
                mapTitle: { ru: 'Исторический центр Красноуфимска (ул. Советская)', en: 'Historic center of Krasnoufimsk (Sovetskaya St.)' },
                address: { ru: 'ул. Советская — историческое ядро города', en: 'Sovetskaya St. — historic town core' },
                mapQuery: 'Красноуфимский краеведческий музей'
            },
            {
                lat: '56.606363', lon: '57.739570',
                directUrl: 'https://yandex.ru/maps/org/salavat_yulayev/174865061813/',
                year: '1774',
                tag: { ru: '• Пугачёв', en: '• Pugachev' },
                badge: { ru: '🐎 Крестьянская война • Восстание', en: '🐎 Peasant War • Uprising' },
                title: { ru: '1774 год — В огне Пугачёвского бунта', en: '1774 — In the Fire of Pugachev\'s Rebellion' },
                desc: {
                    ru: 'В январе 1774 года отряды Салавата Юлаева захватили Красноуфимскую крепость. В феврале правительственные войска временно вернули её, но в марте повстанцы вновь заняли город. Эти события происходили во время Крестьянской войны под предводительством Емельяна Пугачёва.',
                    en: 'In January 1774, forces led by Salavat Yulaev captured Krasnoufimsk fortress. Government troops temporarily retook it in February, but rebel forces captured the town again in March. These events took place during Yemelyan Pugachev’s Peasant War.'
                },
                fact: {
                    ru: 'Памятный знак Салавату Юлаеву установлен не на Дивьей горе, а на улице Салавата Юлаева. Его открыли 28 июня 2008 года; выбор места предание связывает с юртой Салавата 12 января 1774 года.',
                    en: 'The memorial marker to Salavat Yulaev is not on Divya Mountain but on Salavat Yulaev Street. It was unveiled on 28 June 2008; tradition links the site with Salavat’s yurt on 12 January 1774.'
                },
                icon: '🐎',
                mapTitle: { ru: 'Памятный знак Салавату Юлаеву', en: 'Memorial Marker to Salavat Yulaev' },
                address: { ru: 'ул. Салавата Юлаева', en: 'Salavat Yulaev St.' },
                mapQuery: 'Красноуфимск памятный знак Салавату Юлаеву улица Салавата Юлаева'
            },
            {
                lat: '56.617826', lon: '57.771051',
                year: '1781',
                tag: { ru: '• Герб Сокола', en: '• Falcon Coat of Arms' },
                badge: { ru: '🦅 Императорский указ • Символика', en: '🦅 Imperial Decree • Heraldry' },
                title: { ru: '1781 год — Статус уездного города и герб с соколом (1783)', en: '1781 — District Town Status \u0026 Falcon Emblem (1783)' },
                desc: {
                    ru: 'Указом императрицы Екатерины II в январе 1781 года Красноуфимск стал уездным городом Пермского наместничества. 17 июля 1783 года городу был высочайше утверждён исторический герб: серебряный сокол на зелёном поле — символ обилия этих благородных птиц в окрестных лесах, зоркости и свободы.',
                    en: 'By decree of Empress Catherine the Great in January 1781, Krasnoufimsk gained district town status in the Perm Viceroyalty. On July 17, 1783, its historic coat of arms was officially granted: a silver falcon on a green field, symbolizing vigilance, nobility and the abundance of these birds in local forests.'
                },
                fact: {
                    ru: 'Образ сокола остаётся главным символом города с момента высочайшего утверждения герба Екатериной II в 1783 году, олицетворяя зоркость, благородство и свободу уральского края.',
                    en: 'The silver falcon has served as the city\'s proud official heraldic emblem since its imperial confirmation by Catherine II in 1783.'
                },
                icon: '🦅',
                mapTitle: { ru: 'Центральная площадь и герб города', en: 'Central Square and Town Coat of Arms' },
                address: { ru: 'пл. Ленина (сердце исторического Красноуфимска)', en: 'Lenina Sq. (historic town center)' },
                directUrl: 'https://yandex.ru/maps/org/v_i_lenin/156209444666/',
                mapQuery: 'Красноуфимск площадь Ленина'
            },
            {
                lat: '56.621297', lon: '57.773395',
                year: '1804',
                tag: { ru: '• Собор', en: '• Cathedral' },
                badge: { ru: '⛪ Каменное зодчество • Духовный центр', en: '⛪ Stone Architecture • Spiritual Center' },
                title: { ru: '1804 год — Возведение Свято-Троицкого собора', en: '1804 — Construction of the Holy Trinity Cathedral' },
                desc: {
                    ru: 'Каменный Свято-Троицкий собор заложили в 1793 году и построили к 1804 году. В 1804 году освятили Никольский придел, а главный Троицкий престол — в 1837 году. Здание переходного от барокко к классицизму стиля с высокой ярусной колокольней стало главной архитектурной доминантой уездного города.',
                    en: 'The stone Holy Trinity Cathedral was begun in 1793 and built by 1804. The St Nicholas side altar was consecrated in 1804 and the main Holy Trinity altar in 1837. Its transitional Baroque-to-Classicism design and tall tiered bell tower made it the district town’s chief architectural landmark.'
                },
                fact: {
                    ru: 'Собор строился на пожертвования горожан и уездного купечества. Сегодня это действующий православный храм и архитектурная доминанта исторического центра.',
                    en: 'The cathedral was built through donations of residents and local merchants. Today it is an active Orthodox church and the architectural dominant of the historic centre.'
                },
                icon: '⛪',
                mapTitle: { ru: 'Свято-Троицкий собор', en: 'Holy Trinity Cathedral' },
                address: { ru: 'ул. Куйбышева, д. 5', en: '5 Kuybysheva St.' },
                directUrl: 'https://yandex.ru/maps/org/sobor_troitsy_zhivonachalnoy_v_krasnoufimske/1031307372/',
                mapQuery: 'Красноуфимск Куйбышева 5 собор'
            },
            {
                lat: '56.614400', lon: '57.764590',
                directUrl: 'https://yandex.ru/maps/org/krasnoufimskiy_krayevedcheskiy_muzey/1023339938/',
                year: '1842',
                mapQuery: 'Красноуфимский краеведческий музей',
                tag: { ru: '• Образование', en: '• Education' },
                badge: { ru: '📚 Уездное училище • Просвещение', en: '📚 County School • Enlightenment' },
                title: { ru: '1842 год — Городское мужское училище', en: '1842 — Town Boys’ School' },
                desc: {
                    ru: 'В Красноуфимске открылось городское мужское двухклассное училище. По архивным сведениям, в 1867 году оно было преобразовано; в дальнейшем развивалась и сеть других учебных заведений.',
                    en: 'A two-class town boys’ school opened in Krasnoufimsk. Archival accounts say it was reorganised in 1867; the network of other schools continued to develop.'
                },
                fact: {
                    ru: 'Краевед М. Н. Соколова отмечала, что точные сведения о самых ранних школах города ещё требуют изучения; открытие мужского двухклассного училища в 1842 году подтверждено архивными материалами.',
                    en: 'Local historian M. N. Sokolova noted that the town’s earliest schools require further research; archival records document the opening of the two-class boys’ school in 1842.'
                },
                icon: '📚',
                mapTitle: { ru: 'Красноуфимск, исторический центр', en: 'Krasnoufimsk, historic center' },
                address: { ru: 'ул. Советская — центр исторического Красноуфимска', en: 'Sovetskaya St. — historic center' }
            },
            {
                lat: '56.621708', lon: '57.769677',
                year: '1875',
                tag: { ru: '• Реальное училище', en: '• Real School' },
                badge: { ru: '📖 Просвещение • Научные кадры', en: '📖 Enlightenment • Science \u0026 Education' },
                title: { ru: '1875 год — Реальное училище: колыбель науки', en: '1875 — Real School: Cradle of Ural Science' },
                desc: {
                    ru: 'Красноуфимское шестиклассное реальное училище открылось в 1875 году. Сначала в нём были общеобразовательные классы; преподавание сельскохозяйственных и технических наук началось в 1880 году, когда училище возглавил Н. А. Соковнин. В 1889 году училище преобразовали в промышленное.',
                    en: 'Krasnoufimsk’s six-grade Real School opened in 1875 with general education classes. Agricultural and technical teaching began in 1880 under N. A. Sokovnin. In 1889 it was reorganised as an industrial school.'
                },
                fact: {
                    ru: 'При Соковнине развивались учебное хозяйство и практическая подготовка; с училищем также связаны имена агрономов Н. Л. Скалозубова и В. Н. Варгина.',
                    en: 'Under Sokovnin, the school developed a training farm and practical education. Agronomists N. L. Skalozubov and V. N. Vargin were also associated with the school.'
                },
                icon: '📖',
                mapTitle: { ru: 'Бывшее промышленное училище (ул. Ленина, 79)', en: 'Former Industrial School (79 Lenina St.)' },
                address: { ru: 'ул. Ленина, 79', en: '79 Lenina St.' },
                directUrl: 'https://yandex.ru/maps/org/zdaniye_byvshego_krasnoufimskogo_promyshlennogo_uchilishcha_gde_rabotali_agronomy_n_a_sokovnin_n_l_skalozubov_v_n_vargin/60652112866/',
                mapQuery: 'Красноуфимск Ленина 79 бывшее промышленное училище'
            },
            {
                lat: '56.647469', lon: '57.771572',
                year: '1877 → 1924',
                tag: { ru: '• Метеослужба', en: '• Weather Service' },
                badge: { ru: '🌦️ Климат Урала • Наблюдения', en: '🌦️ Ural Climate • Research' },
                title: { ru: '1877 → 1924 гг. — Становление службы погоды: станция ВМО 28434', en: '1877 → 1924 — Weather Service: WMO Station 28434' },
                desc: {
                    ru: 'В 1877 году при Красноуфимском реальном училище Уральское общество любителей естествознания устроило метеорологическую станцию. Современная государственная гидрометеорологическая станция Красноуфимск (международный индекс ВМО 28434) основана 1 июня 1924 года и ведёт наблюдения за климатом Предуралья.',
                    en: 'In 1877 the Ural Society of Natural Science Lovers established a meteorological station at the Krasnoufimsk Real School. The modern state hydrometeorological station Krasnoufimsk (WMO 28434) was founded on 1 June 1924 and records the climate of the Cis-Urals.'
                },
                fact: {
                    ru: 'Наблюдения на Красноуфимской метеостанции ведутся с 1 июня 1924 года — более 100 лет.',
                    en: 'Observations at the Krasnoufimsk weather station have been recorded since 1 June 1924 — for more than 100 years.'
                },
                icon: '🌦️',
                mapTitle: { ru: 'Метеостанция Красноуфимск', en: 'Krasnoufimsk Weather Station' },
                address: { ru: 'ул. Кузнецова, 1', en: '1 Kuznetsova St.' },
                mapQuery: 'улица Кузнецова, 1, Красноуфимск, Свердловская область'
            },
            {
                lat: '56.616173', lon: '57.763080',
                year: '1880–1886',
                tag: { ru: '• Земская медицина', en: '• Zemstvo Medicine' },
                badge: { ru: '🏥 Больница Мизерова • Медицина Урала', en: '🏥 Mizerov Hospital • Ural Medicine' },
                title: { ru: '1880–1886 годы — М. И. Мизеров и земская больница', en: '1880–1886 — M. I. Mizerov and the Zemstvo Hospital' },
                desc: {
                    ru: 'Матвей Иванович Мизеров работал земским врачом в Красноуфимске с 1880 по 1909 год. По его инициативе и проекту в 1886 году был возведён образцовый павильонный комплекс земской больницы, окружённый парком «Целитель» со столетними аллеями лип, сосен, берёз и тополей.',
                    en: 'Matvey Ivanovich Mizerov served as a zemstvo physician in Krasnoufimsk from 1880 to 1909. Under his leadership and design, an exemplary pavilion hospital complex surrounded by Tselitel Park, with old alleys of lindens, pines, birches and poplars, was built in 1886.'
                },
                fact: {
                    ru: 'Больницу построили по павильонной системе — с большими окнами на юг для освещения палат и операционных, а рядом Мизеров заложил парк «Целитель» (1884 год, более тысячи деревьев) с аптекарским огородом. Парк сохранился до сих пор.',
                    en: 'The hospital was built on the pavilion principle, with large south-facing windows to light the wards and operating rooms, and Mizerov laid out the Tselitel Park beside it (1884, over a thousand trees) with an apothecary garden. The park survives to this day.'
                },
                icon: '🏥',
                mapTitle: { ru: 'Земская больница Мизерова (ул. Свободы, 16)', en: 'Mizerov Zemstvo Hospital (16 Svobody St.)' },
                address: { ru: 'ул. Свободы, 16 (комплекс земской больницы)', en: '16 Svobody St. (Zemstvo hospital complex)' },
                directUrl: 'https://yandex.ru/maps/org/muzey_filial_krasnoufimskaya_zemskaya_bolnitsa/200501672404/',
                mapQuery: 'Музей-филиал Красноуфимская земская больница'
            },
            {
                lat: '56.614400', lon: '57.764590',
                year: '1890-е',
                tag: { ru: '• Купеческий расцвет', en: '• Merchant Golden Age' },
                badge: { ru: '🏪 Торговля • Каменная застройка', en: '🏪 Commerce • Stone Architecture' },
                title: { ru: '1890-е годы — Купеческий расцвет и каменная застройка', en: '1890s — Merchant Golden Age & Stone Construction' },
                desc: {
                    ru: 'Конец XIX века стал временем активного городского строительства в Красноуфимске. Купцы — в том числе братья Шевелины — и городские предприниматели возводили каменные особняки и доходные дома. Улица Советская (бывшая Соболевская) сложилась как торговый центр уездного города.',
                    en: 'The late 19th century brought active urban building in Krasnoufimsk. Merchants—including the Shevelin brothers—and local entrepreneurs built brick mansions and revenue houses, while Sovetskaya Street (formerly Sobolevskaya) developed into the town’s commercial street.'
                },
                fact: {
                    ru: 'Особняк земского врача Э. М. Сенкевича (ул. Мизерова, 50 / ул. Октября, 29) — исторический полукаменный особняк (каменный низ и деревянный верх). Красноуфимский краеведческий музей был основан в 1912 году земством и сегодня располагается по ул. Советская, 42.',
                    en: 'The mansion of Zemstvo physician E. M. Senkevich (50 Mizerova St. / 29 Oktyabrya St.) is a historic half-stone mansion (stone ground floor and timber upper story). The Krasnoufimsk Museum of Local Lore was founded in 1912 by the Zemstvo and is located today at 42 Sovetskaya St.'
                },
                icon: '🏪',
                mapTitle: { ru: 'Краеведческий музей (ул. Советская, 42)', en: 'Museum of Local Lore (42 Sovetskaya St.)' },
                address: { ru: 'ул. Советская, 42 (Краеведческий музей)', en: '42 Sovetskaya St. (Museum of Local Lore)' },
                directUrl: 'https://yandex.ru/maps/org/krasnoufimskiy_krayevedcheskiy_muzey/1023339938/',
                mapQuery: 'Красноуфимск музей Советская 42'
            },
            {
                lat: '56.616235', lon: '57.772993',
                year: '1914',
                tag: { ru: '• Церковь', en: '• Church' },
                badge: { ru: '🕍 Храм Александра Невского • Русско-византийский стиль', en: '🕍 Alexander Nevsky Church • Russo-Byzantine Style' },
                title: { ru: '1914 год — Церковь святого Александра Невского', en: '1914 — St. Alexander Nevsky Church' },
                desc: {
                    ru: 'На средства горожан и купеческих пожертвований в Красноуфимске была возведена церковь святого Александра Невского в русском стиле. Строительство завершили накануне Первой мировой войны. Храм дополнил архитектурный ансамбль города рядом со Свято-Троицким собором.',
                    en: 'The St. Alexander Nevsky Church in Russo-Byzantine style was built with contributions from residents and merchants, completed on the eve of WWI. It became the city\'s second stone Orthodox parish, complementing the Holy Trinity Cathedral ensemble.'
                },
                fact: {
                    ru: 'Церковь освящена в честь покровителя русского воинства Александра Невского — символично: в том же году началась Первая мировая война, и прихожане уходили на фронт.',
                    en: 'The church was consecrated to Alexander Nevsky, patron of the Russian army — symbolically, the Great War began that same year, and parishioners left for the front.'
                },
                icon: '⛪',
                mapTitle: { ru: 'Церковь Александра Невского', en: 'Alexander Nevsky Church' },
                address: { ru: 'ул. Мизерова, 88', en: '88 Mizerova St.' },
                directUrl: 'https://yandex.ru/maps/org/khram_aleksandra_nevskogo/1282276725/',
                mapQuery: 'Красноуфимск церковь Александра Невского'
            },
            {
                lat: '56.598259', lon: '57.757853',
                year: '1915',
                tag: { ru: '• Железная дорога', en: '• Railway' },
                badge: { ru: '🚂 Казанбургская магистраль • Индустрия', en: '🚂 Kazanburg Railway • Industry' },
                title: { ru: '1915–1920 годы — Железная дорога и виадуки', en: '1915–1920 — Railway & Great Viaducts' },
                desc: {
                    ru: 'Строительство линии и вокзала шло с 1915 года. Первый паровоз пришёл в 1916 году; 14 марта 1919 года торжественно встретили первый поезд после открытия станции для движения. Сквозное движение по линии Казань — Екатеринбург восстановлено 1 июля 1920 года, регулярное — в октябре 1920 года. Виадуки стали ключевыми инженерными сооружениями линии.',
                    en: 'Construction of the line and station began in 1915. The first locomotive arrived in 1916; on 14 March 1919 the first train was ceremonially welcomed as the station opened to traffic. Through traffic on the Kazan–Yekaterinburg line was restored on 1 July 1920, with regular service from October 1920. The viaducts became key engineering structures of the line.'
                },
                fact: {
                    ru: 'Рябиновский и Пудлинговский виадуки — железобетонные арочные мосты. Их проектировали инженеры-мостовики, а не архитектурная мастерская А. В. Щусева.',
                    en: 'The Ryabinovsky and Pudlingovsky viaducts are reinforced-concrete arched bridges designed by bridge engineers, not by A. V. Shchusev’s architectural workshop.'
                },
                icon: '🚂',
                mapTitle: { ru: 'Железнодорожный вокзал Красноуфимск', en: 'Krasnoufimsk Railway Station' },
                address: { ru: 'ул. Станционная, 11', en: '11 Stantsionnaya St.' },
                directUrl: 'https://yandex.ru/maps/org/zdaniye_zheleznodorozhnogo_vokzala_po_planu_arkhitektora_shchuseva_a_v/166739323389/',
                mapQuery: 'Здание железнодорожного вокзала по плану архитектора А. В. Щусева, Красноуфимск'
            },
            {
                lat: '56.614800', lon: '57.760200',
                year: '1918',
                tag: { ru: '• Гражданская война', en: '• Civil War' },
                badge: { ru: '⚔️ Белые vs Красные • Фронт Урала', en: '⚔️ White vs Red • Ural Front' },
                title: { ru: '1918–1919 годы — Красноуфимск в Гражданской войне', en: '1918–1919 — Krasnoufimsk in the Civil War' },
                desc: {
                    ru: 'В годы Гражданской войны Красноуфимск несколько раз переходил из рук в руки. Войска Колчака и Красной армии вели ожесточённые бои за стратегически важный железнодорожный узел. Город подвергся артиллерийским обстрелам, часть деревянных построек сгорела. В 1919 году Красная армия окончательно установила советскую власть.',
                    en: 'During the Civil War, Krasnoufimsk changed hands several times. Kolchak\'s forces and the Red Army fought fiercely for the strategically vital rail junction. The town endured artillery bombardments and some buildings burned. In 1919 the Red Army finally established Soviet power.'
                },
                fact: {
                    ru: 'В Гражданскую войну через Красноуфимск прошли тысячи солдат с обеих сторон. Железная дорога стала главным стратегическим объектом — тот, кто контролировал вокзал, контролировал Средний Урал.',
                    en: 'Thousands of soldiers from both sides passed through Krasnoufimsk. The railway was the main strategic asset — whoever controlled the station controlled the Central Ural.'
                },
                icon: '⚔️',
                mapTitle: { ru: 'Исторический центр Красноуфимска', en: 'Historic center of Krasnoufimsk' },
                address: { ru: 'ул. Советская / пл. Ленина', en: 'Sovetskaya St. / Lenina Sq.' },
                directUrl: 'https://yandex.ru/maps/org/v_i_lenin/156209444666/',
                mapQuery: 'Красноуфимск площадь Ленина'
            },
            {
                lat: '56.615200', lon: '57.767100',
                directUrl: 'https://yandex.ru/maps/org/park_kultury_i_otdykha_imeni_blyukhera/109033798415/',
                year: '1930-е',
                tag: { ru: '• Советизация', en: '• Sovietization' },
                badge: { ru: '🏭 Индустриализация • Коллективизация', en: '🏭 Industrialization • Collectivization' },
                title: { ru: '1930-е годы — Советская перестройка города', en: '1930s — Soviet Transformation of the City' },
                desc: {
                    ru: 'В годы первых пятилеток Красноуфимск преобразился. Открылись педагогическое училище, промышленные предприятия, первый кинотеатр и радиоузел. Купеческие особняки были национализированы. Церкви закрыты. На месте старых рынков разбили парки. Коллективизация изменила деревенскую жизнь всего района.',
                    en: 'During the first Five-Year Plans Krasnoufimsk transformed. A teachers\' college, industrial enterprises, a cinema and radio station opened. Merchant mansions were nationalized, churches closed, parks replaced old markets. Collectivization reshaped rural life across the district.'
                },
                fact: {
                    ru: 'В 1930-х годах Свято-Троицкий собор был закрыт и использовался как склад и цех. Приход собора был вновь официально зарегистрирован в 2001 году, после чего началось постепенное возрождение храма.',
                    en: 'In the 1930s the Holy Trinity Cathedral was closed and used as a warehouse and workshop. The cathedral parish was officially re-registered in 2001, beginning its gradual restoration.'
                },
                icon: '🏭',
                mapTitle: { ru: 'Парк культуры и отдыха им. Блюхера', en: 'Blukher Culture and Recreation Park' },
                address: { ru: 'ул. Советская, Парк культуры и отдыха им. Блюхера', en: 'Sovetskaya St., Blukher Culture and Recreation Park' },
                mapQuery: 'Красноуфимск Парк культуры и отдыха имени Блюхера'
            },
            {
                lat: '56.621350', lon: '57.773858',
                year: '1941–1945',
                tag: { ru: '• Победа', en: '• Victory' },
                badge: { ru: '🎖️ Великая Отечественная • Память', en: '🎖️ Great Patriotic War • Memory' },
                title: { ru: '1941–1945 годы — Фронт, тыл, победа!', en: '1941–1945 — Front, Home Front, Victory!' },
                desc: {
                    ru: 'С первых дней войны тысячи красноуфимцев ушли на фронт. Город стал важным тыловым центром: сюда эвакуировали заводы, госпитали разместили в школах и больнице Мизерова. Женщины и дети работали на полях и предприятиях. Многие земляки были отмечены за боевые заслуги; мемориал «Аллея Памяти» и Вечный огонь у площади Свято-Троицкого собора посвящены памяти погибших и участников войны.',
                    en: 'From the first days of war thousands of Krasnoufimsk residents went to the front. The city became an important rear center: factories were evacuated here, and hospitals occupied schools and Mizerov\'s clinic. Women and children worked fields and factories. Residents of Krasnoufimsk and the surrounding district served at the front and on the home front, and the Alley of Memory memorial and Eternal Flame near Holy Trinity Cathedral square commemorate them.'
                },
                fact: {
                    ru: 'Жители Красноуфимска и района сражались на фронте и трудились в тылу. Мемориал «Аллея Памяти» у площади Свято-Троицкого собора (ул. Куйбышева, 3) открыт в 2010 году и посвящён памяти земляков.',
                    en: 'Residents of Krasnoufimsk and the surrounding district served at the front and worked on the home front. The Alley of Memory memorial near Holy Trinity Cathedral square (3 Kuybysheva St.) was opened in 2010 and commemorates local people.'
                },
                icon: '🎖️',
                mapTitle: { ru: 'Мемориал «Аллея Памяти» и Вечный огонь', en: 'Alley of Memory Memorial \u0026 Eternal Flame' },
                address: { ru: 'ул. Куйбышева, 3, площадь у Свято-Троицкого собора', en: '3 Kuybysheva St., Holy Trinity Cathedral square' },
                directUrl: 'https://yandex.ru/maps/org/alleya_pamyati/75796278043/',
                mapQuery: 'Красноуфимск Куйбышева 3 Аллея Памяти Вечный огонь'
            },
            {
                lat: '56.638961', lon: '57.732145',
                year: '1960-е',
                tag: { ru: '• Наука', en: '• Science' },
                badge: { ru: '🌾 Аграрная наука • Селекция Урала', en: '🌾 Agrarian Science • Ural Breeding' },
                title: { ru: '1960-е годы — Красноуфимская селекционная станция', en: '1960s — Krasnoufimsk Agricultural Research Station' },
                desc: {
                    ru: 'Красноуфимская селекционная станция была создана в 1933 году на базе учебного хозяйства реального училища. С 1956 года она входила в состав Уральского НИИ сельского хозяйства. Здесь выводили сорта сельскохозяйственных культур для условий Урала.',
                    en: 'Krasnoufimsk Breeding Station was established in 1933 on the Real School training farm. From 1956 it was part of the Ural agricultural research institute, developing crop varieties suited to the Urals.'
                },
                fact: {
                    ru: 'На станции работали с зерновыми, горохом и клевером. В 1968 году на испытания передали сорт яровой пшеницы «Красноуфимская 68».',
                    en: 'The station worked with cereals, peas and clover. In 1968 the spring wheat variety Krasnoufimskaya 68 was submitted for testing.'
                },
                icon: '🌾',
                mapTitle: { ru: 'Красноуфимская селекционная станция', en: 'Krasnoufimsk Breeding Station' },
                address: { ru: 'ул. Селекционная, д. 8', en: '8 Selektsionnaya St.' },
                mapQuery: 'Красноуфимск Селекционная станция'
            },
            {
                lat: '56.622143', lon: '57.775834',
                year: '1970-е',
                tag: { ru: '• Советский расцвет', en: '• Soviet Heyday' },
                badge: { ru: '🏗️ Строительство • Городская среда', en: '🏗️ Construction • Urban Development' },
                title: { ru: '1970-е годы — Советский расцвет Красноуфимска', en: '1970s — Soviet Heyday of Krasnoufimsk' },
                desc: {
                    ru: 'В 1970-е годы население Красноуфимска (города областного подчинения с 1946 года и центра Красноуфимского района) приблизилось к 40 000 человек и достигло 41,2 тыс. по переписи 1979 года. Строились многоэтажные жилые дома, школы, здания культуры; старожилы вспоминают и благоустройство набережной у Красного Яра. Развивались предприятия пищевой и лёгкой промышленности.',
                    en: 'In the 1970s the population of Krasnoufimsk (a city of regional subordination since 1946 and administrative centre of Krasnoufimsky District) approached 40,000, reaching 41,246 in the 1979 census. Multi-storey housing, schools and cultural buildings were built, and food-processing and light industries expanded.'
                },
                fact: {
                    ru: 'В 1970-е годы в Красноуфимске работали молочный завод, хлебокомбинат, мясокомбинат и несколько предприятий лёгкой промышленности — основа районной экономики.',
                    en: 'In the 1970s Krasnoufimsk had a dairy, bakery, meat plant and several light industry enterprises — the backbone of the district economy.'
                },
                icon: '🏗️',
                mapTitle: { ru: 'Набережная «Красный Яр»', en: 'Krasny Yar Embankment' },
                address: { ru: 'Набережная «Красный Яр» (ул. Труда)', en: 'Krasny Yar Embankment (Truda St.)' },
                mapQuery: 'Красноуфимск улица Советская 1'
            },
            {
                lat: '56.621297', lon: '57.773395',
                year: '1990-е',
                tag: { ru: '• Новая Россия', en: '• New Russia' },
                badge: { ru: '🆕 Постсоветское время • Возрождение', en: '🆕 Post-Soviet Era • Revival' },
                title: { ru: '1990-е годы — Новая Россия: трудный путь', en: '1990s — New Russia: A Difficult Path' },
                desc: {
                    ru: 'Распад СССР ударил по Красноуфимску, как и по всей стране. Многие предприятия закрылись, население сократилось. Но именно в это время возродилась духовная жизнь: церковь Александра Невского вернули Екатеринбургской епархии в конце 1990-х и повторно освятили 8 сентября 1999 года, а в 2001 году был вновь зарегистрирован приход Свято-Троицкого собора.',
                    en: 'The collapse of the USSR hit Krasnoufimsk hard. Many enterprises closed and the population fell. But spiritual life saw revival: the Alexander Nevsky Church was returned to the Yekaterinburg Diocese in the late 1990s and re-consecrated on 8 September 1999. The Holy Trinity Cathedral parish was officially registered again in 2001, beginning its restoration.'
                },
                fact: {
                    ru: 'В 1990-е годы в Красноуфимске была восстановлена казачья традиция: основано Красноуфимское казачье общество, возродившее связь с историей города-крепости 1736 года.',
                    en: 'In the 1990s the Cossack tradition was revived: the Krasnoufimsk Cossack Society was founded, restoring the link to the fortress city\'s 1736 history.'
                },
                icon: '🆕',
                mapTitle: { ru: 'Свято-Троицкий собор (возвращён общине)', en: 'Holy Trinity Cathedral (returned to community)' },
                address: { ru: 'ул. Куйбышева, 5', en: '5 Kuybysheva St.' },
                directUrl: 'https://yandex.ru/maps/org/sobor_troitsy_zhivonachalnoy_v_krasnoufimske/1031307372/',
                mapQuery: 'Красноуфимск Куйбышева 5 собор'
            },
            {
                lat: '56.614400', lon: '57.764590',
                year: '2000-е',
                tag: { ru: '• Реставрация', en: '• Restoration' },
                badge: { ru: '🔨 Возрождение наследия • Туризм', en: '🔨 Heritage Revival • Tourism' },
                title: { ru: '2000-е годы — Реставрация и туристическое развитие', en: '2000s — Restoration \u0026 Tourism Development' },
                desc: {
                    ru: 'В 2000-е годы развивалось краеведческое и туристическое направление: после переезда в здание на ул. Советской, 42 (1998 г.) Красноуфимский краеведческий музей развернул новые экспозиции, а в городе устанавливались новые памятные объекты, включая знак Салавату Юлаеву (2008 г.). Постепенно складывались экскурсионные маршруты по памятникам архитектуры и природы.',
                    en: 'The 2000s saw steady growth in local-history preservation and tourism: following its 1998 move to 42 Sovetskaya St., the Museum of Local Lore developed new exhibitions, and new commemorative markers—such as the 2008 Salavat Yulaev memorial—were installed alongside curated architectural and nature routes.'
                },
                fact: {
                    ru: 'В августе 2002 года был утверждён герб Красноуфимского района (Государственный геральдический регистр № 1029), продолживший историческую символику сокола на зелёном поле; купеческое и природное наследие стало основой туристической привлекательности города.',
                    en: 'In August 2002 the Krasnoufimsk District coat of arms (State Heraldic Register No. 1029) was adopted, continuing the historic silver-falcon heraldry; the town’s merchant architecture and natural landmarks form the core of its appeal for visitors from across the Urals.'
                },
                icon: '🔨',
                mapTitle: { ru: 'Краеведческий музей (ул. Советская, 42)', en: 'Museum of Local Lore (42 Sovetskaya St.)' },
                address: { ru: 'ул. Советская, 42 (Краеведческий музей)', en: '42 Sovetskaya St. (Museum of Local Lore)' },
                directUrl: 'https://yandex.ru/maps/org/krasnoufimskiy_krayevedcheskiy_muzey/1023339938/',
                mapQuery: 'Красноуфимск музей Советская 42'
            },
            {
                lat: '56.622143', lon: '57.775834',
                year: '2016',
                tag: { ru: '• 280 лет', en: '• 280 years' },
                badge: { ru: '🎂 Юбилей • 280-летие города', en: '🎂 Anniversary • 280th City Birthday' },
                title: { ru: '2016 год — 280-летие Красноуфимска', en: '2016 — 280th Anniversary of Krasnoufimsk' },
                desc: {
                    ru: 'В 2016 году Красноуфимск отметил своё 280-летие. Масштабное преображение нижнего уровня набережной пришлось на 2020-е годы: проект «Красный Яр» победил во Всероссийском конкурсе лучших проектов создания комфортной городской среды, работы начались в 2025 году и по состоянию на октябрь 2026 года продолжаются. Доступность отдельных участков перед визитом лучше уточнять.',
                    en: 'In 2016 Krasnoufimsk celebrated its 280th anniversary. The large-scale transformation of the lower embankment came in the 2020s: the Krasny Yar project won the All-Russian competition for comfortable urban-environment projects, work began in 2025 and was still under way in October 2026. Check which sections are open before visiting.'
                },
                fact: {
                    ru: 'Главная смотровая точка города — Дивья гора: с неё открывается панорама на излучину Уфы и исторический центр. Сведения о памятных объектах, установленных здесь к 280-летию в 2016 году, документального подтверждения не нашли.',
                    en: 'Divya Mountain is the town’s main viewpoint, overlooking the Ufa River bend and the historic centre. No documentary confirmation has been found for claims that memorial objects were installed there for the 280th anniversary in 2016.'
                },
                icon: '🎂',
                mapTitle: { ru: 'Набережная «Красный Яр»', en: 'Krasny Yar Embankment' },
                address: { ru: 'Набережная «Красный Яр» (ул. Труда)', en: 'Krasny Yar Embankment (Truda St.)' },
                mapQuery: 'Красноуфимск улица Советская 1'
            },
            {
                lat: '56.617826', lon: '57.771051',
                directUrl: 'https://yandex.ru/maps/org/v_i_lenin/156209444666/',
                year: '2026',
                tag: { ru: '• 290 лет', en: '• 290 years' },
                badge: { ru: '🎊 Юбилей 290 лет • Сквозь эпохи', en: '🎊 290th Anniversary • Through the Ages' },
                title: { ru: '2026 год — Красноуфимску 290 лет: сквозь эпохи', en: '2026 — Krasnoufimsk Turns 290: Through the Ages' },
                desc: {
                    ru: 'В 2026 году Красноуфимск отмечает 290-летие со дня основания. За почти три века маленькая казачья крепость превратилась в самобытный уральский город с богатейшим историческим, архитектурным и природным наследием. Этот сайт выполнен в ходе индивидуального проекта как цифровой памятник 290-летней истории.',
                    en: 'In 2026 Krasnoufimsk celebrates its 290th anniversary. In nearly three centuries a small Cossack fortress became a distinctive Ural city with rich historical, architectural and natural heritage. This website was completed as part of an individual project as a digital monument to 290 years of history.'
                },
                fact: {
                    ru: 'За 290 лет Красноуфимск дал стране выдающихся агрономов, врачей, военных и деятелей культуры. Город-крепость стал городом-садом, хранящим память обо всех своих жителях.',
                    en: 'Over 290 years Krasnoufimsk gave Russia outstanding agronomists, doctors, military figures and cultural leaders. The fortress city became a garden city preserving the memory of all its people.'
                },
                icon: '🎊',
                mapTitle: { ru: 'Красноуфимск — центр города', en: 'Krasnoufimsk — city center' },
                address: { ru: 'пл. Ленина, Красноуфимск (290 лет с 1736 года)', en: 'Lenina Sq., Krasnoufimsk (290 years since 1736)' },
                mapQuery: 'В.И. Ленин Красноуфимск'
            }
        ];

        const quizDataMaster = [
            // --- EASY (11 questions) ---
            { difficulty: 'easy', q: { ru: 'На какой реке стоит город Красноуфимск?', en: 'On which river is Krasnoufimsk located?' }, options: [{ t: { ru: 'Уфа', en: 'Ufa' }, correct: true }, { t: { ru: 'Волга', en: 'Volga' }, correct: false }, { t: { ru: 'Кама', en: 'Kama' }, correct: false }, { t: { ru: 'Чусовая', en: 'Chusovaya' }, correct: false }], explainer: { ru: 'Город расположен на живописной реке Уфа.', en: 'The city is located on the picturesque Ufa River.' } },
            { difficulty: 'easy', q: { ru: 'В каком году была основана Красноуфимская крепость?', en: 'In what year was the Krasnoufimsk fortress founded?' }, options: [{ t: { ru: '1736', en: '1736' }, correct: true }, { t: { ru: '1703', en: '1703' }, correct: false }, { t: { ru: '1812', en: '1812' }, correct: false }, { t: { ru: '1945', en: '1945' }, correct: false }], explainer: { ru: 'Крепость основана в 1736 году.', en: 'Founded in 1736.' } },
            { difficulty: 'easy', q: { ru: 'Какое ископаемое животное стало одним из символов города (его зубную спираль нашли здесь)?', en: 'What fossil animal became a symbol of the city (its tooth whorl was found here)?' }, options: [{ t: { ru: 'Геликоприон', en: 'Helicoprion' }, correct: true }, { t: { ru: 'Мамонт', en: 'Mammoth' }, correct: false }, { t: { ru: 'Динозавр', en: 'Dinosaur' }, correct: false }, { t: { ru: 'Саблезубый тигр', en: 'Sabertooth tiger' }, correct: false }], explainer: { ru: 'Знаменитая зубная спираль акулы геликоприона была найдена в Красноуфимске.', en: 'The famous tooth whorl of the Helicoprion shark was found here.' } },
            { difficulty: 'easy', q: { ru: 'Какое название изначально носил холм, где заложили крепость?', en: 'What was the original name of the hill where the fortress was built?' }, options: [{ t: { ru: 'Красный Яр', en: 'Krasny Yar' }, correct: true }, { t: { ru: 'Белый Камень', en: 'Bely Kamen' }, correct: false }, { t: { ru: 'Высокая Гора', en: 'Vysokaya Gora' }, correct: false }, { t: { ru: 'Черный Утес', en: 'Cherny Utes' }, correct: false }], explainer: { ru: 'Крепость была заложена на урочище Красный Яр.', en: 'The fortress was built on the Krasny Yar tract.' } },
            { difficulty: 'easy', q: { ru: 'Что означал сокол в историческом гербе Красноуфимска 1783 года?', en: 'What did the falcon mean in Krasnoufimsk’s historic 1783 coat of arms?' }, options: [{ t: { ru: 'Изобилие птиц в округе города', en: 'Abundance of birds around the town' }, correct: true }, { t: { ru: 'Богатые хлебные поля уезда', en: 'Rich grain fields of the district' }, correct: false }, { t: { ru: 'Торговлю по реке Уфе', en: 'Trade along the Ufa River' }, correct: false }, { t: { ru: 'Мирную жизнь казачьей крепости', en: 'Peaceful life of the Cossack fortress' }, correct: false }], explainer: { ru: 'Историческое описание герба 1783 года: серебряный сокол «означающий великое изобилие вокруг того города оных птиц».', en: 'The 1783 blazon says the silver falcon signified the great abundance of birds around the town.' } },
            { difficulty: 'easy', q: { ru: 'Какой статус имеет Красноуфимск сегодня?', en: 'What status does Krasnoufimsk hold today?' }, options: [{ t: { ru: 'Город областного подчинения', en: 'City of regional subordination' }, correct: true }, { t: { ru: 'Деревня в составе сельского поселения', en: 'A village within a rural settlement' }, correct: false }, { t: { ru: 'Поселок городского типа', en: 'Urban-type settlement' }, correct: false }, { t: { ru: 'Село в Красноуфимском районе', en: 'A village in Krasnoufimsk District' }, correct: false }], explainer: { ru: 'Это город областного подчинения в Свердловской области.', en: 'It is a city of regional subordination in the Sverdlovsk Region.' } },
            { difficulty: 'easy', q: { ru: 'В каком регионе России находится Красноуфимск?', en: 'In which region of Russia is Krasnoufimsk located?' }, options: [{ t: { ru: 'Свердловская область', en: 'Sverdlovsk Region' }, correct: true }, { t: { ru: 'Челябинская область', en: 'Chelyabinsk Region' }, correct: false }, { t: { ru: 'Пермский край', en: 'Perm Krai' }, correct: false }, { t: { ru: 'Республика Башкортостан', en: 'Republic of Bashkortostan' }, correct: false }], explainer: { ru: 'Город находится на юго-западе Свердловской области.', en: 'The city is in the south-west of the Sverdlovsk region.' } },
            { difficulty: 'easy', q: { ru: 'Чем знаменит Красноуфимский краеведческий музей?', en: 'What is the local museum famous for?' }, options: [{ t: { ru: 'Богатой палеонтологической коллекцией', en: 'Rich paleontological collection' }, correct: true }, { t: { ru: 'Коллекцией старинных автомобилей и мотоциклов', en: 'A collection of vintage cars and motorcycles' }, correct: false }, { t: { ru: 'Крупнейшей картинной галереей', en: 'Largest art gallery' }, correct: false }, { t: { ru: 'Космическими экспонатами', en: 'Space exhibits' }, correct: false }], explainer: { ru: 'Музей славится находками пермского периода, включая спирали геликоприона.', en: 'The museum is famous for its Permian period fossils.' } },
            { difficulty: 'easy', q: { ru: 'Какой железной дорогой город соединен с остальным миром?', en: 'Which railway connects the city?' }, options: [{ t: { ru: 'Казанский ход Транссиба', en: 'Kazan route of the Trans-Siberian' }, correct: true }, { t: { ru: 'Байкало-Амурская магистраль', en: 'Baikal–Amur Mainline' }, correct: false }, { t: { ru: 'Китайско-Восточная железная дорога', en: 'Chinese Eastern Railway' }, correct: false }, { t: { ru: 'Северная железная дорога', en: 'Northern Railway of Russia' }, correct: false }], explainer: { ru: 'Станция Красноуфимск расположена на казанском (историческом) ходу Транссиба Москва — Казань — Екатеринбург и относится к Ижевскому региону Горьковской железной дороги.', en: 'Krasnoufimsk station lies on the Kazan route of the Trans-Siberian Railway, Moscow — Kazan — Yekaterinburg, in the Izhevsk region of the Gorky Railway.' } },
            { difficulty: 'easy', q: { ru: 'Какой главный памятник архитектуры встречает прибывающих на поездах?', en: 'Which main architectural monument greets train arrivals?' }, options: [{ t: { ru: 'Исторический вокзал Красноуфимска', en: 'Krasnoufimsk historic railway station' }, correct: true }, { t: { ru: 'Башня Сююмбике в Казанском кремле', en: 'Suyumbike Tower in the Kazan Kremlin' }, correct: false }, { t: { ru: 'Нереализованный проект Дворца Советов', en: 'Unbuilt Palace of the Soviets project' }, correct: false }, { t: { ru: 'Московский Кремль', en: 'Moscow Kremlin' }, correct: false }], explainer: { ru: 'Вокзал Красноуфимска — архитектурный шедевр начала XX века.', en: 'The station is an architectural masterpiece of the early 20th century.' } },
            { difficulty: 'easy', q: { ru: 'Какое восстание поддержали казаки Красноуфимска в 1774 году?', en: 'Which rebellion did the Krasnoufimsk Cossacks support in 1774?' }, options: [{ t: { ru: 'Восстание Емельяна Пугачева', en: 'Yemelyan Pugachev\'s rebellion' }, correct: true }, { t: { ru: 'Восстание Степана Тимофеевича Разина', en: 'Rebellion of Stepan Timofeyevich Razin' }, correct: false }, { t: { ru: 'Восстание декабристов', en: 'Decembrist revolt' }, correct: false }, { t: { ru: 'Медный бунт', en: 'Copper Riot' }, correct: false }], explainer: { ru: 'Красноуфимцы примкнули к армии Пугачева и участвовали в Крестьянской войне.', en: 'Krasnoufimsk people joined Pugachev\'s army.' } },

            // --- MEDIUM (15 questions) ---
            { difficulty: 'medium', q: { ru: 'Для защиты от чьих набегов была построена Красноуфимская крепость?', en: 'Whose raids was the fortress built to guard against?' }, options: [{ t: { ru: 'Восставших башкирских отрядов', en: 'Rebellious Bashkir detachments' }, correct: true }, { t: { ru: 'Монголо-татар', en: 'Mongol-Tatars' }, correct: false }, { t: { ru: 'Шведов', en: 'Swedes' }, correct: false }, { t: { ru: 'Войск Сибирского ханства', en: 'Troops of the Siberian Khanate' }, correct: false }], explainer: { ru: 'Она защищала уральские заводы от набегов восставших племен.', en: 'It protected Ural plants from rebel tribes.' } },
            { difficulty: 'medium', q: { ru: 'Кем была основана Красноуфимская крепость в 1736 году по предписанию Оренбургской экспедиции?', en: 'Who founded the Krasnoufimsk fortress in 1736 under orders of the Orenburg Expedition?' }, options: [{ t: { ru: 'Полковником А. И. Тевкелевым', en: 'Colonel A. I. Tevkelev' }, correct: true }, { t: { ru: 'Атаманом Ермаком Тимофеевичем', en: 'Ataman Yermak Timofeyevich' }, correct: false }, { t: { ru: 'Никитой Демидовым', en: 'Nikita Demidov' }, correct: false }, { t: { ru: 'Емельяном Пугачевым', en: 'Yemelyan Pugachev' }, correct: false }], explainer: { ru: 'Именно полковник Алексей Иванович Тевкелев заложил крепость летом 1736 года.', en: 'Colonel Alexey Ivanovich Tevkelev founded the fortress in summer 1736.' } },
            { difficulty: 'medium', q: { ru: 'В каком году Красноуфимск получил статус уездного города Пермского наместничества?', en: 'In what year did Krasnoufimsk receive the status of a district town of the Perm Viceroyalty?' }, options: [{ t: { ru: '1781', en: '1781' }, correct: true }, { t: { ru: '1736', en: '1736' }, correct: false }, { t: { ru: '1812', en: '1812' }, correct: false }, { t: { ru: '1905', en: '1905' }, correct: false }], explainer: { ru: 'По указу Екатерины II в 1781 году крепость стала городом.', en: 'By Catherine II decree in 1781, it became a city.' } },
            { difficulty: 'medium', q: { ru: 'К какому геологическому периоду относятся знаменитые красноуфимские ископаемые?', en: 'To which geological period do the famous Krasnoufimsk fossils belong?' }, options: [{ t: { ru: 'Пермский', en: 'Permian' }, correct: true }, { t: { ru: 'Юрский', en: 'Jurassic' }, correct: false }, { t: { ru: 'Меловой', en: 'Cretaceous' }, correct: false }, { t: { ru: 'Кембрийский', en: 'Cambrian' }, correct: false }], explainer: { ru: 'Эти отложения сформировались около 290 млн лет назад в пермском периоде.', en: 'Formed about 290 million years ago in the Permian period.' } },
            { difficulty: 'medium', q: { ru: 'Кто разработал проект и план расположения павильонов Красноуфимской земской больницы?', en: 'Who designed the layout and pavilion plan of the Krasnoufimsk Zemstvo Hospital?' }, options: [{ t: { ru: 'Доктор М. И. Мизеров', en: 'Dr. M. I. Mizerov' }, correct: true }, { t: { ru: 'Архитектор А. В. Щусев', en: 'Arch. A. V. Shchusev' }, correct: false }, { t: { ru: 'Архитектор М. П. Малахов', en: 'Arch. M. P. Malakhov' }, correct: false }, { t: { ru: 'Архитектор К. А. Тон', en: 'Arch. K. A. Thon' }, correct: false }], explainer: { ru: 'Доктор Матвей Иванович Мизеров лично разработал проект и план павильонов больницы с учётом передовых принципов гигиены и вентиляции.', en: 'Dr. Matvey Ivanovich Mizerov personally designed the hospital pavilion layout based on progressive hygienic principles.' } },
            { difficulty: 'medium', q: { ru: 'Какое училище Красноуфимска в 1889 году было преобразовано в промышленное?', en: 'Which Krasnoufimsk school was reorganized into an industrial school in 1889?' }, options: [{ t: { ru: 'Красноуфимское реальное училище', en: 'Krasnoufimsk Real School' }, correct: true }, { t: { ru: 'Уральский государственный университет', en: 'Ural State University' }, correct: false }, { t: { ru: 'Морская академия дальнего плавания', en: 'Maritime Academy of Long Voyages' }, correct: false }, { t: { ru: 'Государственная консерватория', en: 'State Conservatory' }, correct: false }], explainer: { ru: 'Реальное училище открыто в 1875 году, а 27 августа 1889 года преобразовано в промышленное.', en: 'The Real School opened in 1875 and was reorganized into an Industrial School on 27 August 1889.' } },
            { difficulty: 'medium', q: { ru: 'Чем преимущественно занимался Красноуфимский уезд до революции?', en: 'What was the main economic activity in the Krasnoufimsk district before the revolution?' }, options: [{ t: { ru: 'Сельское хозяйство и ремесла', en: 'Agriculture and crafts' }, correct: true }, { t: { ru: 'Крупная металлургия полного цикла', en: 'Large full-cycle metallurgy' }, correct: false }, { t: { ru: 'Нефтедобыча', en: 'Oil production' }, correct: false }, { t: { ru: 'Машиностроение', en: 'Mechanical engineering' }, correct: false }], explainer: { ru: 'Уезд был преимущественно сельскохозяйственным.', en: 'The district was mainly agricultural.' } },
            { difficulty: 'medium', q: { ru: 'Сколько примерно длилось строительство железной дороги до Красноуфимска?', en: 'How long did the railway construction to Krasnoufimsk take?' }, options: [{ t: { ru: 'С 1915 по 1920 год', en: 'From 1915 to 1920' }, correct: true }, { t: { ru: 'С 1890 по 1895 год', en: 'From 1890 to 1895' }, correct: false }, { t: { ru: 'С 1930 по 1935 год', en: 'From 1930 to 1935' }, correct: false }, { t: { ru: 'Менее года', en: 'Less than a year' }, correct: false }], explainer: { ru: 'Строительство началось в 1915 году; первый поезд встретили в 1919-м, а сквозное движение восстановлено в 1920 году.', en: 'Construction began in 1915; the first train was welcomed in 1919 and through traffic restored in 1920.' } },
            { difficulty: 'medium', q: { ru: 'Какой знаменитый земский врач основал в Красноуфимске образцовую больницу и глазное отделение?', en: 'Which famous Zemstvo doctor founded an exemplary hospital and eye clinic in Krasnoufimsk?' }, options: [{ t: { ru: 'Матвей Иванович Мизеров', en: 'Matvey Ivanovich Mizerov' }, correct: true }, { t: { ru: 'Николай Васильевич Склифосовский', en: 'Nikolay Sklifosovsky' }, correct: false }, { t: { ru: 'Николай Иванович Пирогов', en: 'Nikolay Pirogov' }, correct: false }, { t: { ru: 'Владимир Михайлович Бехтерев', en: 'Vladimir Bekhterev' }, correct: false }], explainer: { ru: 'Доктор М. И. Мизеров создал в Красноуфимске одну из передовых земских больниц Урала и спас тысячи людей от слепоты.', en: 'Dr. Mizerov established one of the leading zemstvo hospitals in the Urals and saved thousands from blindness.' } },
            { difficulty: 'medium', q: { ru: 'Что изображено на гербе Красноуфимского округа (утверждён в 2002 году)?', en: 'What is depicted on the coat of arms of the Krasnoufimsk district (adopted in 2002)?' }, options: [{ t: { ru: 'Летящий сокол и волнистая перевязь', en: 'A flying falcon and a wavy bend' }, correct: true }, { t: { ru: 'Семь серебряных звёзд по числу волостей', en: 'Seven silver stars for seven volosts' }, correct: false }, { t: { ru: 'Золотой сноп пшеницы и шестерня', en: 'A golden wheat sheaf and a cogwheel' }, correct: false }, { t: { ru: 'Бегущий лось на голубом поле', en: 'A running elk on a blue field' }, correct: false }], explainer: { ru: 'Герб района повторяет исторический символ города — сокола, но летящего, и дополнен серебряной волнообразной перевязью — рекой Уфой. Утверждён решением районной Думы от 29.08.2002 № 201, внесён в Государственный геральдический регистр под № 1029.', en: 'The district arms repeat the historic falcon of the town, but in flight, plus a silver wavy bend for the Ufa River. Adopted by District Duma decision No. 201 of 29 August 2002; State Heraldic Register No. 1029.' } },
            { difficulty: 'medium', q: { ru: 'Какие виадуки находятся недалеко от Красноуфимска?', en: 'Which viaducts are located near Krasnoufimsk?' }, options: [{ t: { ru: 'Рябиновский и Пудлинговский виадуки', en: 'Ryabinovsky and Pudlingovsky viaducts' }, correct: true }, { t: { ru: 'Виадук Мийо во Франции', en: 'Millau Viaduct in France' }, correct: false }, { t: { ru: 'Виадук Гленфиннан в Шотландском нагорье', en: 'Glenfinnan Viaduct in the Scottish Highlands' }, correct: false }, { t: { ru: 'Босфорский мост в Турции', en: 'Bosphorus Bridge in Türkiye' }, correct: false }], explainer: { ru: 'В окрестностях города есть живописные старинные виадуки 1910-х годов.', en: 'There are picturesque viaducts from the 1910s nearby.' } },
            { difficulty: 'medium', q: { ru: 'В каком стиле построено здание Свято-Троицкого собора?', en: 'In what style is the Holy Trinity Cathedral built?' }, options: [{ t: { ru: 'Классицизм с чертами барокко', en: 'Classicism with Baroque features' }, correct: true }, { t: { ru: 'Русское узорочье XVII века', en: '17th-century Russian uzorochye' }, correct: false }, { t: { ru: 'Северный модерн начала XX века', en: 'Early 20th-century Northern Art Nouveau' }, correct: false }, { t: { ru: 'Неоготика XIX века', en: '19th-century Neo-Gothic' }, correct: false }], explainer: { ru: 'Собор построен к 1804 году в переходном стиле: классицизм с барочными чертами.', en: 'The cathedral was built by 1804 in a transitional style: Classicism with Baroque features.' } },
            { difficulty: 'medium', q: { ru: 'Какой выдающийся геолог и академик впервые научно описал зубную спираль красноуфимского геликоприона?', en: 'Which prominent geologist scientifically described the Krasnoufimsk Helicoprion tooth whorl?' }, options: [{ t: { ru: 'Александр Карпинский', en: 'Alexander Karpinsky' }, correct: true }, { t: { ru: 'Владимир Афанасьевич Обручев', en: 'Vladimir Obruchev' }, correct: false }, { t: { ru: 'Александр Евгеньевич Ферсман', en: 'Alexander Fersman' }, correct: false }, { t: { ru: 'Владимир Иванович Вернадский', en: 'Vladimir Vernadsky' }, correct: false }], explainer: { ru: 'В 1899 году академик А. П. Карпинский исследовал находку краеведа А. Г. Бессонова и дал научное описание Helicoprion bessonowi.', en: 'In 1899, Academician Karpinsky studied the fossil found by Bessonov and published the first scientific description of Helicoprion bessonowi.' } },
            { difficulty: 'medium', q: { ru: 'Какое учебное заведение Красноуфимска стало одним из первых центров сельскохозяйственного образования на Урале?', en: 'Which Krasnoufimsk institution became one of the first centres of agricultural education in the Urals?' }, options: [{ t: { ru: 'Реальное, затем промышленное училище', en: 'Real, later Industrial, School' }, correct: true }, { t: { ru: 'Уральский государственный университет', en: 'Ural State University in Yekaterinburg' }, correct: false }, { t: { ru: 'Горный институт', en: 'Mining Institute' }, correct: false }, { t: { ru: 'Духовная семинария', en: 'Theological Seminary' }, correct: false }], explainer: { ru: 'В 1875 году открылось реальное училище с сельскохозяйственным направлением; в 1889 году оно стало промышленным.', en: 'The Real School with an agricultural focus opened in 1875; in 1889 it became an Industrial School.' } },
            { difficulty: 'medium', q: { ru: 'Что разместили в школах и больнице Красноуфимска в годы Великой Отечественной войны?', en: 'What was housed in Krasnoufimsk schools and hospital during the Great Patriotic War?' }, options: [{ t: { ru: 'Эвакогоспитали для раненых бойцов', en: 'Evacuation hospitals for wounded soldiers' }, correct: true }, { t: { ru: 'Штабы крупных танковых соединений', en: 'Headquarters of large tank formations' }, correct: false }, { t: { ru: 'Склады трофейной бронетехники', en: 'Warehouses of captured armoured vehicles' }, correct: false }, { t: { ru: 'Курсы военных лётчиков', en: 'Training courses for military pilots' }, correct: false }], explainer: { ru: 'Красноуфимск стал тыловым центром: сюда эвакуировали предприятия, а госпитали размещали в школах и больнице Мизерова.', en: 'Krasnoufimsk became a rear centre: enterprises were evacuated here and hospitals were placed in schools and the Mizerov hospital.' } },

            // --- HARD (20 questions - reused from original script) ---

            {
                difficulty: 'hard', q: {
                    ru: 'В каком году полковник А. И. Тевкелев заложил Красноуфимскую оборонительную крепость на реке Уфе?',
                    en: 'In what year was the Krasnoufimsk defense fortress founded on the Ufa River by Colonel A. I. Tevkelev?'
                },
                options: [
                    { t: { ru: '1736 год', en: '1736' }, correct: true },
                    { t: { ru: '1703 год', en: '1703' }, correct: false },
                    { t: { ru: '1781 год', en: '1781' }, correct: false },
                    { t: { ru: '1812 год', en: '1812' }, correct: false }
                ],
                explainer: {
                    ru: 'Крепость на Красном Яру построена в 1736 году по указу Правительствующего Сената силами Оренбургской экспедиции — для защиты уральских заводов и русских поселений от набегов. Место в урочище Красный Яр в апреле 1734 года выбрал отряд полковника А. И. Тевкелева.',
                    en: 'The fortress on Krasny Yar was built in 1736 under a decree of the Governing Senate by the Orenburg Expedition, to protect Ural ironworks and settlements from raids. The site had been chosen in April 1734 by the detachment of Colonel A. I. Tevkelev.'
                }
            },
            {
                difficulty: 'hard', q: {
                    ru: 'Что изначально означало название урочища «Красный Яр», давшее имя крепости?',
                    en: 'What did the original name of the site "Krasny Yar" mean?'
                },
                options: [
                    { t: { ru: 'Красный крутой берег Уфы', en: 'A steep red bank of the Ufa' }, correct: true },
                    { t: { ru: 'Цвет местной кирпичной глины', en: 'The color of local red clay' }, correct: false },
                    { t: { ru: 'Революционное знамя казаков', en: 'A revolutionary flag of Cossacks' }, correct: false },
                    { t: { ru: 'Обилие ягод шиповника на скалах', en: 'Abundance of rosehips on the rocks' }, correct: false }
                ],
                explainer: {
                    ru: 'Слово «яр» в славянских говорах означает высокий крутой берег или обрыв над рекой, а «красный» — красивый и статный.',
                    en: 'The word "yar" in old Slavic dialects denotes a high steep river bluff, while "krasny" traditionally meant beautiful.'
                }
            },
            {
                difficulty: 'hard', q: {
                    ru: 'Отряд какого сподвижника Емельяна Пугачёва вошёл в Красноуфимск в январе 1774 года?',
                    en: 'Which Pugachev associate led the detachment that entered Krasnoufimsk in January 1774?'
                },
                options: [
                    { t: { ru: 'Салават Юлаев', en: 'Salavat Yulaev' }, correct: true },
                    { t: { ru: 'Степан Разин', en: 'Stepan Razin' }, correct: false },
                    { t: { ru: 'Ермак Тимофеевич', en: 'Yermak Timofeyevich' }, correct: false },
                    { t: { ru: 'Кондратий Булавин', en: 'Kondraty Bulavin' }, correct: false }
                ],
                explainer: {
                    ru: '12 января 1774 года отряд Салавата Юлаева вошёл в Красноуфимск без боя: гарнизон и казаки присягнули Пугачёву. Салават пробыл в городе около трёх дней, назначил атаманом М. Попова, а 15 января выступил на Кунгур. В феврале и марте 1774 года под крепостью шли бои с правительственными войсками.',
                    en: 'On 12 January 1774 Salavat Yulaev\'s detachment entered Krasnoufimsk without a fight: the garrison and local Cossacks swore loyalty to Pugachev. Salavat stayed about three days, appointed M. Popov ataman and marched on Kungur on 15 January; battles near the fortress followed in February and March 1774.'
                }
            },
            {
                difficulty: 'hard', q: {
                    ru: 'Какая птица изображена на историческом гербе Красноуфимска, пожалованном Екатериной II в 1783 году?',
                    en: 'Which bird is depicted on the historic coat of arms of Krasnoufimsk granted by Catherine II in 1783?'
                },
                options: [
                    { t: { ru: 'Сокол на золотом суку', en: 'A falcon on a golden branch' }, correct: true },
                    { t: { ru: 'Беркут с расправленными крыльями', en: 'A golden eagle with spread wings' }, correct: false },
                    { t: { ru: 'Белый лебедь на волнах Уфы', en: 'A white swan on the Ufa waves' }, correct: false },
                    { t: { ru: 'Глухарь в сосновом бору', en: 'A capercaillie in a pine forest' }, correct: false }
                ],
                explainer: {
                    ru: 'Исторический герб утверждён Екатериной II: «В верхней части щита герб Пермский, в нижней — серебряный сокол в зелёном поле, сидящий на золотой ветви, в знак того, что около сего города оных птиц водится великое множество».',
                    en: '"In the lower part is a silver falcon perched on a golden branch in a green field, in sign of the great abundance of these birds around this town."'
                }
            },
            {
                difficulty: 'hard', q: {
                    ru: 'Чем уникально Красноуфимское реальное училище, открытое земством в 1875 году?',
                    en: 'Why is the Krasnoufimsk Real School (1875) historically notable?'
                },
                options: [
                    { t: { ru: 'Ранним сельскохозяйственным образованием', en: 'Early agricultural education' }, correct: true },
                    { t: { ru: 'Первая астрономическая обсерватория Урала', en: 'The first astronomical observatory in the Urals' }, correct: false },
                    { t: { ru: 'Единственное горнозаводское училище в империи', en: 'The only mining school in the Empire' }, correct: false },
                    { t: { ru: 'Там учился писатель Лев Толстой', en: 'Writer Leo Tolstoy studied there' }, correct: false }
                ],
                explainer: {
                    ru: 'Красноуфимское реальное училище (официально открыто 12 августа 1875 года) имело горнозаводское и сельскохозяйственное отделения и стало одним из первых центров аграрного образования на Урале. С 1893 по 1899 год здесь учился будущий Маршал Советского Союза Б. М. Шапошников.',
                    en: 'The Krasnoufimsk Real School (opened 12 August 1875) had mining and agricultural departments and became one of the first centres of agrarian education in the Urals. Future Marshal of the Soviet Union B. M. Shaposhnikov studied here from 1893 to 1899.'
                }
            },
            {
                difficulty: 'hard', q: {
                    ru: 'Какую сенсационную палеонтологическую находку краевед А. Г. Бессонов передал академику А. П. Карпинскому в 1898 году?',
                    en: 'What sensational paleontological find did local historian A. G. Bessonov pass to Academician A. P. Karpinsky in 1898?'
                },
                options: [
                    { t: { ru: 'Зубную спираль геликоприона', en: 'A Helicoprion tooth whorl' }, correct: true },
                    { t: { ru: 'Полный скелет шерстистого мамонта', en: 'A complete skeleton of a woolly mammoth' }, correct: false },
                    { t: { ru: 'Клад золотых монет сарматов', en: 'Sarmatian gold coin hoard' }, correct: false },
                    { t: { ru: 'Череп шерстистого носорога', en: 'A skull of a woolly rhinoceros' }, correct: false }
                ],
                explainer: {
                    ru: 'В 1898 году А. Г. Бессонов прислал фотографию и доставил в Геологический комитет шесть зубных спиралей, найденных в карьере на склоне Дивьей горы; академик А. П. Карпинский научно описал их в 1899 году. Типовая коллекция № 1865 хранится в Центральном научно-исследовательском геологическом музее им. Ф. Н. Чернышёва (ЦНИГР) в Санкт-Петербурге, а в фондах Красноуфимского краеведческого музея — пять подлинных зубных спиралей геликоприона.',
                    en: 'In 1898 A. G. Bessonov sent a photograph and delivered six tooth whorls, found in a quarry on the slope of Divya Mountain, to the Geological Committee; Academician A. P. Karpinsky scientifically described them in 1899. The type collection No. 1865 is kept at the Chernyshev Central Geological Research Museum in St Petersburg, while the Krasnoufimsk museum holds five authentic Helicoprion tooth whorls.'
                }
            },
            {
                difficulty: 'hard', q: {
                    ru: 'Какой выдающийся земский врач построил в Красноуфимске образцовую земскую больницу и заложил парк «Целитель»?',
                    en: 'Which outstanding zemstvo doctor built the model zemstvo hospital in Krasnoufimsk and laid out the Tselitel Park?'
                },
                options: [
                    { t: { ru: 'Доктор Матвей Иванович Мизеров', en: 'Doctor Matvey Ivanovich Mizerov' }, correct: true },
                    { t: { ru: 'Николай Васильевич Склифосовский', en: 'Nikolay Vasilievich Sklifosovsky' }, correct: false },
                    { t: { ru: 'Николай Иванович Пирогов', en: 'Nikolay Ivanovich Pirogov' }, correct: false },
                    { t: { ru: 'Владимир Петрович Филатов', en: 'Vladimir Petrovich Filatov' }, correct: false }
                ],
                explainer: {
                    ru: 'Доктор М. И. Мизеров (1854–1913) работал земским врачом в Красноуфимске в 1880–1909 годах, был доктором медицины и почётным гражданином города. В 1886 году по его проекту построена образцовая земская больница, при ней заложен парк «Целитель». Сегодня здесь — музей «Красноуфимская земская больница», филиал Свердловского областного музея истории медицины (ул. Свободы, 16).',
                    en: 'Dr Matvey Mizerov (1854–1913) served as a zemstvo doctor in Krasnoufimsk from 1880 to 1909 and was an honorary citizen of the town. In 1886 a model zemstvo hospital was built to his design, with the Tselitel Park beside it; today the complex houses the Krasnoufimsk Zemstvo Hospital Museum.'
                }
            },
            {
                difficulty: 'hard', q: {
                    ru: 'Кто из великих русских зодчих (его архитектурная мастерская) спроектировал ансамбль железнодорожного вокзала Красноуфимска в стиле петровского барокко (1915)?',
                    en: 'Which prominent Russian architect (whose workshop) designed the Krasnoufimsk train station ensemble in Petrine Baroque (1915)?'
                },
                options: [
                    { t: { ru: 'Алексей Викторович Щусев', en: 'Alexey Viktorovich Shchusev' }, correct: true },
                    { t: { ru: 'Константин Андреевич Тон', en: 'Konstantin Andreevich Thon' }, correct: false },
                    { t: { ru: 'Фёдор Осипович Шехтель', en: 'Fyodor Osipovich Schechtel' }, correct: false },
                    { t: { ru: 'Карл Иванович Росси', en: 'Carlo Rossi' }, correct: false }
                ],
                explainer: {
                    ru: 'Архитектурная мастерская академика А. В. Щусева (создателя Мавзолея и Казанского вокзала в Москве) разработала проекты станционных комплексов Казанбургской магистрали, включая Красноуфимский вокзал.',
                    en: 'The architectural workshop of academician Alexey Shchusev designed station ensembles along the Kazanburg railway, including the Krasnoufimsk station.'
                }
            },
            {
                difficulty: 'hard', q: {
                    ru: 'Какую уникальную конструктивную особенность имеет памятник «Первая казачья изба» (XVIII в.) на улице Риммы Горбуновой?',
                    en: 'What unique architectural feature does the historic "First Cossack Hut" (18th c.) on Rimma Gorbunova St. possess?'
                },
                options: [
                    { t: { ru: 'Лиственничный сруб с бойницей', en: 'A larch log frame with a loophole' }, correct: true },
                    { t: { ru: 'Двухэтажный кирпичный цоколь с бойницами', en: 'Two-story brick basement with loopholes' }, correct: false },
                    { t: { ru: 'Купольную крышу из листового чугуна', en: 'A dome roof made of cast iron' }, correct: false },
                    { t: { ru: 'Подземный ход к реке Уфе', en: 'An underground passage leading to the Ufa River' }, correct: false }
                ],
                explainer: {
                    ru: '«Первая казачья изба» (ул. Р. Горбуновой, 35) — одна из старейших сохранившихся построек Красноуфимска, сруб середины XVIII века из лиственницы (брёвна диаметром 35–40 см, рубка «в обло»). В стене сохранилась бойница, было и смотровое окно; по преданию, в погребе держали порох. В открытом списке наследия для объекта указан реестровый № 661710757830005; актуальность записи и границы территории следует проверять в ЕГРОКН.',
                    en: 'The First Cossack Hut (35 R. Gorbunova St.) is one of the oldest surviving buildings in Krasnoufimsk: a mid-18th-century larch log house (logs 35–40 cm thick, notched corner joints). A loophole survives in the wall and there was a lookout window; by tradition gunpowder was kept in the cellar. The open heritage list gives registry no. 661710757830005; verify the current record and boundaries in the state register.'
                }
            },
            {
                difficulty: 'hard', q: {
                    ru: 'Какие промышленные предприятия были эвакуированы в Красноуфимск в годы Великой Отечественной войны и какую продукцию поставляли фронту?',
                    en: 'Which industrial enterprises were evacuated to Krasnoufimsk during WWII and what did they supply to the front?'
                },
                options: [
                    { t: { ru: 'Завод ВЭИ: прожекторы и электротехника', en: 'VEI plant: searchlights and electrical gear' }, correct: true },
                    { t: { ru: 'Танковый завод тяжелого машиностроения: башни танков КВ-1', en: 'Heavy tank machinery plant: KV-1 tank turrets' }, correct: false },
                    { t: { ru: 'Авиационный завод: крылья и фюзеляжи самолётов Як-3', en: 'Aviation plant: Yak-3 wings and fuselages' }, correct: false },
                    { t: { ru: 'Пороховой комбинат синтетического каучука', en: 'Synthetic rubber gunpowder combine' }, correct: false }
                ],
                explainer: {
                    ru: 'По постановлению СНК от 16 августа 1941 года в Красноуфимск, в здание сельхозтехникума, подлежали эвакуации Всесоюзный электротехнический институт (ВЭИ) и его опытный завод; в ноябре 1941 года в город прибыла часть опытного завода ВЭИ. Здесь также работали эвакуированные ВИР, часть Московского вагоноремонтного завода и Харьковского механико-машиностроительного института, а на базе эвакуированного оборудования возник механический завод — будущий опытно-экспериментальный.',
                    en: 'By a decree of 16 August 1941 the All-Union Electrotechnical Institute (VEI) and its experimental plant were to be evacuated to Krasnoufimsk, into the agricultural technical school building; part of the VEI plant arrived in November 1941. VIR, part of the Moscow Railway Car Repair Plant and the Kharkov Mechanical Engineering Institute also operated here.'
                }
            },
            {
                difficulty: 'hard', q: {
                    ru: 'Чем знаменита Красноуфимская селекционная станция, основанная учеными-агрономами в 1933 году?',
                    en: 'What made the Krasnoufimsk Crop Breeding Station (founded 1933) renowned nationwide?'
                },
                options: [
                    { t: { ru: 'Сортами зерновых для Урала', en: 'Grain cultivars for the Urals' }, correct: true },
                    { t: { ru: 'Выращиванием винограда на Урале', en: 'Cultivating wine grapes in the Urals' }, correct: false },
                    { t: { ru: 'Первой в стране фабрикой минеральных удобрений', en: 'The country’s first mineral fertilizer plant' }, correct: false },
                    { t: { ru: 'Селекцией тропических цитрусовых культур', en: 'Breeding tropical citrus fruits' }, correct: false }
                ],
                explainer: {
                    ru: 'Сорта зерновых культур красноуфимской селекции создавали для земледелия Урала и Западной Сибири с учётом короткого лета и заморозков.',
                    en: 'Krasnoufimsk-bred grain varieties were developed for farming in the Urals and Western Siberia, taking account of short summers and frosts.'
                }
            },
            {
                difficulty: 'hard', q: {
                    ru: 'Каков геологический возраст знаменитого природного памятника «Соколовский (Соколин) камень» на реке Уфе?',
                    en: 'What is the geological age of the "Sokolovsky (Sokoliy) Rock" natural monument on the Ufa River?'
                },
                options: [
                    { t: { ru: '280–290 млн лет', en: '280–290 million years' }, correct: true },
                    { t: { ru: 'Около 10 тысяч лет (ледниковая морена)', en: 'Approx. 10 thousand years (glacial moraine)' }, correct: false },
                    { t: { ru: '2 миллиона лет (вулканическая лава)', en: '2 million years (volcanic basalt)' }, correct: false },
                    { t: { ru: '500 лет (песчаные наносы)', en: '500 years (sand silt deposits)' }, correct: false }
                ],
                explainer: {
                    ru: 'Соколовский (Соколин) камень — обнажение рифовых известняков Пермского моря возрастом ~280–290 млн лет: три скальных выхода высотой до 80 м на правом берегу Уфы, в окрестностях д. Рябиновки, ниже Красноуфимска по течению. Памятник природы и популярная точка сплавов Красноуфимск — Сарана — Марийские Ключики.',
                    en: 'Sokolovsky (Sokoliy) Rock exposes Permian reef limestones about 280–290 million years old: three outcrops up to 80 m high on the right bank of the Ufa near Ryabinovka village, downstream of Krasnoufimsk. It is a nature monument and a popular stop on rafting routes.'
                }
            },
            {
                difficulty: 'hard', q: {
                    ru: 'Где в Красноуфимске установлен памятный знак Салавату Юлаеву?',
                    en: 'Where is the memorial marker to Salavat Yulaev in Krasnoufimsk?'
                },
                options: [
                    { t: { ru: 'На улице Салавата Юлаева', en: 'On Salavat Yulaev Street' }, correct: true },
                    { t: { ru: 'На вершине Дивьей горы', en: 'On the summit of Divya Mountain' }, correct: false },
                    { t: { ru: 'На центральной площади', en: 'On the central square' }, correct: false },
                    { t: { ru: 'У железнодорожного вокзала', en: 'By the railway station' }, correct: false }
                ],
                explainer: {
                    ru: 'Памятный знак открыт 28 июня 2008 года на улице Салавата Юлаева. По местному преданию, именно там 12 января 1774 года стояла юрта Салавата; на вершине Дивьей горы такого знака нет.',
                    en: 'The marker was unveiled on 28 June 2008 on Salavat Yulaev Street. Local tradition says Salavat’s yurt stood there on 12 January 1774; there is no such marker on the summit of Divya Mountain.'
                }
            },
            {
                difficulty: 'hard', q: {
                    ru: 'Что говорит официальная историческая справка города о числе памятников истории и архитектуры в Красноуфимске?',
                    en: 'What does the city’s official historical note say about the number of historical and architectural monuments in Krasnoufimsk?'
                },
                options: [
                    { t: { ru: '15 региональных и 15 местных памятников', en: '15 regional and 15 local monuments' }, correct: true },
                    { t: { ru: 'Только 3 памятника регионального значения', en: 'Only 3 monuments of regional significance' }, correct: false },
                    { t: { ru: 'Более 100 объектов федерального значения', en: 'More than 100 sites of federal significance' }, correct: false },
                    { t: { ru: 'Памятники официально не учитываются', en: 'Monuments are not officially recorded' }, correct: false }
                ],
                explainer: {
                    ru: 'Официальная историческая справка городского округа называет 15 памятников истории и архитектуры регионального значения и 15 памятников и обелисков местного значения. Это датированный подсчёт по указанной методике, а не актуальная выписка из ЕГРОКН.',
                    en: 'The city’s official historical note lists 15 historical and architectural monuments of regional significance and 15 monuments/obelisks of local significance. This is a dated count by that methodology, not a current registry extract.'
                }
            },
            {
                difficulty: 'hard', q: {
                    ru: 'К какому юбилею со дня основания Красноуфимской крепости приурочен проект «Красноуфимск: Сквозь эпохи»?',
                    en: 'To which anniversary of the Krasnoufimsk fortress is this project dedicated in 2026?'
                },
                options: [
                    { t: { ru: '290-летию крепости', en: '290th anniversary of the fortress' }, correct: true },
                    { t: { ru: '200-летию статуса города', en: '200th anniversary of town status' }, correct: false },
                    { t: { ru: '350-летию первого поселения', en: '350th anniversary of the first settlement' }, correct: false },
                    { t: { ru: '150-летию реального училища', en: '150th anniversary of the Real School' }, correct: false }
                ],
                explainer: {
                    ru: 'В 2026 году исполняется ровно 290 лет с 1736 года, когда в урочище Красный Яр была построена крепость — место для неё в апреле 1734 года выбрал отряд полковника А. И. Тевкелева.',
                    en: 'In 2026 Krasnoufimsk marks exactly 290 years since 1736, when the fortress was built at the Krasny Yar site chosen in April 1734 by Colonel A. I. Tevkelev\'s detachment.'
                }
            }
            ,
            {
                difficulty: 'hard', q: {
                    ru: 'Как называется главный природный ориентир Красноуфимска — скала у реки Уфы?',
                    en: 'What is the name of the main natural landmark of Krasnoufimsk — the cliff by the Ufa River?'
                },
                options: [
                    { t: { ru: 'Соколовский (Соколин) камень', en: 'Sokolovsky (Sokoliy) Rock' }, correct: true },
                    { t: { ru: 'Дивья гора', en: 'Divya Mountain' }, correct: false },
                    { t: { ru: 'Красный Яр у места старой крепости', en: 'Krasny Yar at the old fortress site' }, correct: false },
                    { t: { ru: 'Владиславлева гора', en: 'Vladislavlev Mountain' }, correct: false }
                ],
                explainer: {
                    ru: 'Скала «Соколовский (Соколин) камень» — рифовые известняки пермского периода возрастом ~280–290 млн лет на правом берегу Уфы, у д. Рябиновки (ниже Красноуфимска по течению). Одно из красивейших природных мест округи.',
                    en: 'Sokolovsky (Sokoliy) Rock consists of Permian reef limestones, about 280–290 million years old, on the right bank of the Ufa near Ryabinovka village, downstream of the town. One of the most beautiful natural spots in the district.'
                }
            },
            {
                difficulty: 'hard', q: {
                    ru: 'В каком году железнодорожная линия прошла через Красноуфимск?',
                    en: 'In what year did the railway line pass through Krasnoufimsk?'
                },
                options: [
                    { t: { ru: 'В 1915 году', en: '1915' }, correct: true },
                    { t: { ru: 'В 1890 году', en: '1890' }, correct: false },
                    { t: { ru: 'В 1930 году', en: '1930' }, correct: false },
                    { t: { ru: 'В 1905 году', en: '1905' }, correct: false }
                ],
                explainer: {
                    ru: 'Строительство линии Казань — Екатеринбург (Казанбургская дорога) шло через Красноуфимск с 1915 года: первый паровоз пришёл в 1916-м, а станция открыта для движения в 1919-м. Вокзал возведён по проекту архитектурной мастерской А. В. Щусева — автора Казанского вокзала в Москве и Мавзолея Ленина.',
                    en: 'The Kazan–Yekaterinburg (Kazanburg) railway was built through Krasnoufimsk from 1915: the first locomotive arrived in 1916 and the station opened to traffic in 1919. The station building was designed by the workshop of Alexey Shchusev, architect of Kazansky Railway Station in Moscow and Lenin’s Mausoleum.'
                }
            },
            {
                difficulty: 'hard', q: {
                    ru: 'В каком году в Красноуфимске построили земскую больницу по проекту М. И. Мизерова?',
                    en: 'In what year was the zemstvo hospital in Krasnoufimsk built to M. I. Mizerov’s design?'
                },
                options: [
                    { t: { ru: 'В 1886 году', en: 'In 1886' }, correct: true },
                    { t: { ru: 'В 1875 году', en: 'In 1875' }, correct: false },
                    { t: { ru: 'В 1905 году', en: 'In 1905' }, correct: false },
                    { t: { ru: 'В 1915 году', en: 'In 1915' }, correct: false }
                ],
                explainer: {
                    ru: 'Матвей Иванович Мизеров работал в Красноуфимске с 1880 года; в 1886 году была построена земская больница по его проекту.',
                    en: 'Matvey Ivanovich Mizerov worked in Krasnoufimsk from 1880; the zemstvo hospital was built to his design in 1886.'
                }
            },
            {
                difficulty: 'hard', q: {
                    ru: 'Как называется мемориальный комплекс с Вечным огнём у площади Свято-Троицкого собора?',
                    en: 'What is the memorial complex with the Eternal Flame near Holy Trinity Cathedral Square called?'
                },
                options: [
                    { t: { ru: 'Аллея Памяти', en: 'Alley of Memory' }, correct: true },
                    { t: { ru: 'Аллея Победы', en: 'Victory Alley' }, correct: false },
                    { t: { ru: 'Парк Героев', en: 'Heroes Park' }, correct: false },
                    { t: { ru: 'Сад Истории', en: 'History Garden' }, correct: false }
                ],
                explainer: {
                    ru: 'Мемориальный комплекс «Аллея Памяти» с Вечным огнём открыт у площади Свято-Троицкого собора 22 июня 2010 года, к 65-летию Победы. Рядом — стела воинам локальных войн «Время выбрало нас…» (2014 год).',
                    en: 'The Alley of Memory complex with the Eternal Flame was opened near Holy Trinity Cathedral Square on 22 June 2010, for the 65th anniversary of Victory. Beside it stands the 2014 stele to soldiers of local wars.'
                }
            },
            {
                difficulty: 'hard', q: {
                    ru: 'Из чего построен Рябиновский железнодорожный виадук под Красноуфимском?',
                    en: 'What is the Ryabinovsky Railway Viaduct near Krasnoufimsk made of?'
                },
                options: [
                    { t: { ru: 'Железобетонные арки', en: 'Reinforced-concrete arches' }, correct: true },
                    { t: { ru: 'Металлические фермы на опорах', en: 'Steel trusses on piers' }, correct: false },
                    { t: { ru: 'Кирпичная кладка', en: 'Brick masonry' }, correct: false },
                    { t: { ru: 'Деревянные сваи', en: 'Wooden piles' }, correct: false }
                ],
                explainer: {
                    ru: 'Рябиновский виадук (1915–1919 гг.) — железобетонный арочный мост длиной 283,454 м. С октября 2008 года он законсервирован: поезда идут по новому мосту рядом, а старый стал памятником инженерной архитектуры и точкой туристических маршрутов.',
                    en: 'The Ryabinovsky Viaduct (1915–1919) is a reinforced-concrete arch bridge 283.454 m long. Since October 2008 it has been mothballed: trains run over the new bridge nearby, while the old one has become an engineering monument and tourist attraction.'
                }
            }
        ];

        const sightsData = [
            // ── 1. АРХИТЕКТУРА ─────────────────────────────────────────────────
            {
                id: 'kazachya-izba', hasMapMark: true, cat: 'architecture', icon: '🏡',
                directUrl: 'https://yandex.ru/maps/org/pervaya_kazachya_izba/238640534796/', year: 'XVIII в.',
                lat: '56.630944', lon: '57.771604',
                style: { ru: 'Русское бревенчатое зодчество XVIII в.', en: '18th-century Russian timber log architecture' },
                siteLabel: { ru: 'Мемориальная доска', en: 'Memorial plaque' },
                registryId: '661710757830005',
                legalStatus: { ru: 'ОКН регионального значения; реестровый № 661710757830005 в открытом списке наследия — актуальность и границы проверяйте в ЕГРОКН', en: 'Regional cultural heritage site; registry no. 661710757830005 in the open heritage list — verify current details and boundaries in the state register' },
                title: { ru: 'Казачья изба: колыбель крепости', en: 'Cossack Log Hut: Cradle of the Fortress' },
                desc: { ru: 'Подлинный памятник деревянного зодчества эпохи основания города. На фасаде — официальная мемориальная доска «Первая казачья изба XVIII век». Сруб из уральской лиственницы (брёвна диаметром 35–40 см, рубка «в обло») — по местному преданию, без единого гвоздя. Её считают одной из старейших сохранившихся построек города.', en: 'An authentic log architecture monument from the fortress era. A historic plaque reads "First Cossack Hut of the 18th Century". Built from Ural larch (logs 35–40 cm thick, notched joints) — by local tradition, without a single nail. It is regarded as one of the oldest surviving buildings in town.' },
                fact: { ru: 'На фасаде сохранена историческая табличка с QR-кодом, где изба названа первой казачьей избой Красноуфимска.', en: 'A historic QR plaque on the façade calls it Krasnoufimsk’s first Cossack hut.' },
                address: { ru: 'ул. Р. Горбуновой, д. 35 (Первая казачья изба)', en: '35 Rimmy Gorbunovoy St. (First Cossack Hut)' },
                queryRu: 'Красноуфимск ул Риммы Горбуновой 35 казачья изба', queryEn: 'Krasnoufimsk 35 Rimmy Gorbunovoy St Cossack hut'
            },
            {
                id: 'vokzal', lat: '56.598259', lon: '57.757853', hasMapMark: true, cat: 'engineering', icon: '🚂', year: '1915 г.',
                directUrl: 'https://yandex.ru/maps/org/zdaniye_zheleznodorozhnogo_vokzala_po_planu_arkhitektora_shchuseva_a_v/166739323389/',
                style: { ru: 'Петровское барокко', en: 'Petrine Baroque' },
                siteLabel: { ru: 'Архитектурная доминанта станции', en: 'Architectural landmark of the station' },
                registryId: '661710757820005',
                legalStatus: { ru: 'ОКН регионального значения; реестровый № 661710757820005 в открытом списке наследия — актуальность и границы проверяйте в ЕГРОКН', en: 'Regional cultural heritage site; registry no. 661710757820005 in the open heritage list — verify current details and boundaries in the state register' },
                title: { ru: 'Вокзал Красноуфимска (мастерская А. В. Щусева)', en: 'Krasnoufimsk Station (Shchusev Workshop)' },
                desc: { ru: 'Памятник архитектуры начала XX века, возведённый по проекту архитектурной мастерской академика А. В. Щусева — создателя Казанского вокзала в Москве. Построен в 1915 году для Казанбургской магистрали. Торжественные барочные фронтоны, арочные окна, высокие своды. Неподалёку, у локомотивного депо (ул. Угольная / Сухобского), установлен исторический паровоз-памятник «Лебедянка» (Л-1699).', en: 'An architectural landmark of the early 20th century designed by the workshop of academician Alexey Shchusev, built in 1915 for the Kazan–Yekaterinburg railway. Features Petrine Baroque pediments, grand arched windows, and nearby at the locomotive depot (Ugolnaya/Sukhobskogo St.), an authentic L-1699 steam locomotive monument.' },
                fact: { ru: 'Мастерская Щусева разрабатывала ансамбль станций Казанбургской дороги, и Красноуфимский вокзал стал одним из красивейших на Урале. Первый паровоз пришёл в 1916 году, а станция открыта для движения в 1919-м. Сегодня станция относится к Ижевскому региону Горьковской железной дороги и расположена на казанском ходу Транссиба.', en: 'Shchusev’s workshop designed station ensembles for the Kazanburg line, making Krasnoufimsk station a crown jewel of Ural architecture. The first locomotive arrived in 1916 and the station opened to traffic in 1919. Today it belongs to the Izhevsk region of the Gorky Railway on the Kazan route of the Trans-Siberian.' },
                address: { ru: 'ул. Станционная, 11', en: '11 Stantsionnaya St.' },
                queryRu: 'Здание железнодорожного вокзала по плану архитектора А. В. Щусева, Красноуфимск', queryEn: 'Krasnoufimsk railway station Stantsionnaya 11'
            },
            {
                id: 'museum', hasMapMark: true, cat: 'architecture', icon: '🏛️', year: '1912 г.',
                directUrl: 'https://yandex.ru/maps/org/krasnoufimskiy_krayevedcheskiy_muzey/1023339938/',
                lat: '56.614400', lon: '57.764590',
                style: { ru: 'Советский модернизм (здание Дома быта «Урал»)', en: 'Soviet modernism (former Ural service building)' },
                siteLabel: { ru: 'Главный музей города • Музейный фонд РФ', en: 'Primary City Museum • State Museum Registry' },
                title: { ru: 'Краеведческий музей (ул. Советская, 42)', en: 'Museum of Local Lore (42 Sovetskaya St.)' },
                desc: { ru: 'Музей основан земством в 1912 году; с 1998 года располагается в трёхэтажном кирпичном здании бывшего Дома быта «Урал». Хранит богатейшую палеонтологическую и историческую коллекцию: череп шерстистого носорога, бивни мамонта и пять подлинных зубных спиралей акулы-геликоприона возрастом около 290 млн лет (типовая коллекция А. Г. Бессонова № 1865 хранится в ЦНИГР им. Ф. Н. Чернышёва в Санкт-Петербурге).', en: 'Founded by the Zemstvo in 1912; since 1998 housed in the former Ural service building. Preserves rich paleontological and historic collections: woolly rhino skull, mammoth tusks, and five authentic Helicoprion shark tooth whorls about 290 million years old (the type collection No. 1865 is kept at the Chernyshev Central Geological Research Museum in St Petersburg).' },
                fact: { ru: 'Зубные спирали геликоприона, переданные А. Г. Бессоновым А. П. Карпинскому в 1898 году, стали мировой научной сенсацией.', en: 'The Helicoprion tooth whorls passed by A. G. Bessonov to A. P. Karpinsky in 1898 became a worldwide scientific sensation.' },
                address: { ru: 'ул. Советская, д. 42', en: '42 Sovetskaya St.' },
                queryRu: 'Красноуфимский краеведческий музей Советская 42', queryEn: 'Krasnoufimsk Museum Sovetskaya 42'
            },
            {
                id: 'uchilische', lat: '56.621708', lon: '57.769677', hasMapMark: true, cat: 'architecture', icon: '🎓', year: 'кон. XIX в.',
                directUrl: 'https://yandex.ru/maps/org/zdaniye_byvshego_krasnoufimskogo_promyshlennogo_uchilishcha_gde_rabotali_agronomy_n_a_sokovnin_n_l_skalozubov_v_n_vargin/60652112866/',
                style: { ru: 'Кирпичная эклектика', en: 'Brick Eclectic style' },
                siteLabel: { ru: 'Историческое учебное здание', en: 'Historic school building' },
                registryId: '661710757840005',
                legalStatus: { ru: 'ОКН регионального значения; реестровый № 661710757840005 в открытом списке наследия — актуальность и границы проверяйте в ЕГРОКН', en: 'Regional cultural heritage site; registry no. 661710757840005 in the open heritage list — verify current details and boundaries in the state register' },
                title: { ru: 'Бывшее реальное (промышленное) училище', en: 'Former Real (Industrial) School' },
                desc: { ru: 'Реальное училище открылось в 1875 году; сначала занятия проходили во временном помещении. Здание на улице Ленина, 79 строили с 1875 года, а к 1881 году возвели часть запланированного корпуса. С 1880 года при директоре Н. А. Соковнине преподавали сельскохозяйственные и технические науки. В 1889 году училище преобразовали в промышленное, его директором стал И. И. Барсуков. В 1893–1899 годах здесь учился будущий маршал Б. М. Шапошников.', en: 'The Real School opened in temporary premises in 1875. Construction of the building at 79 Lenina Street began that year; part of the planned building was completed by 1881. Agricultural and technical subjects were taught from 1880 under N. A. Sokovnin. In 1889 it became an industrial school under I. I. Barsukov. Future marshal B. M. Shaposhnikov studied here in 1893–1899.' },
                fact: { ru: 'Современная организация аграрного колледжа имеет адрес ул. Пролетарская, 62, но исторический корпус училища находится на ул. Ленина, 79 — при построении маршрута нужен именно этот адрес.', en: 'The modern Agrarian College organisation is addressed at 62 Proletarskaya St., but the historic school building is at 79 Lenina St.—use that address for directions.' },
                address: { ru: 'ул. Ленина, д. 79', en: '79 Lenina St.' },
                queryRu: 'Здание бывшего красноуфимского промышленного училища, где работали агрономы Н.А. Соковнин, Н.Л. Скалозубов, В.Н. Варгин, Красноуфимск', queryEn: 'Krasnoufimsk 79 Lenina former industrial school'
            },
            {
                id: 'museum-old', hasMapMark: true, cat: 'architecture', icon: '🏠', year: 'XIX в.',
                lat: '56.615363', lon: '57.772474',
                style: { ru: 'Купеческая кирпичная эклектика', en: 'Merchant Brick Eclectic style' },
                siteLabel: { ru: 'Памятник купеческого зодчества', en: 'Merchant Architectural Monument' },
                registryId: '661710757950005',
                legalStatus: { ru: 'ОКН регионального значения; реестровый № 661710757950005 в открытом списке наследия — актуальность и границы проверяйте в ЕГРОКН', en: 'Regional cultural heritage site; registry no. 661710757950005 in the open heritage list — verify current details and boundaries in the state register' },
                title: { ru: 'Доходный дом К. А. Шевелина', en: 'K. A. Shevelin Revenue House' },
                desc: { ru: 'Двухэтажный кирпичный доходный дом К. А. Шевелина на ул. Рогозинниковых, 35 — образец жилой и коммерческой застройки уездного Красноуфимска конца XIX века.', en: 'The two-storey brick revenue house of K. A. Shevelin at 35 Rogozinnikovykh St. is an example of late-19th-century residential and commercial building in district-town Krasnoufimsk.' },
                fact: { ru: 'На месте ориентируйтесь на адрес ул. Рогозинниковых, 35: в открытых источниках здание называют именно доходным домом К. А. Шевелина.', en: 'Use 35 Rogozinnikovykh St. for directions: open sources identify the building specifically as K. A. Shevelin\'s revenue house.' },
                address: { ru: 'ул. Рогозинниковых, 35', en: '35 Rogozinnikovykh St.' },
                directUrl: 'https://yandex.ru/maps/org/dokhodny_dom_k_a_shevelina/4323362804/',
                queryRu: 'Красноуфимск Рогозинниковых 35', queryEn: 'Krasnoufimsk Rogozinnikovykh 35'
            },
            {
                id: 'sobor', hasMapMark: true, cat: 'architecture', icon: '⛪', year: '1804 г.',
                directUrl: 'https://yandex.ru/maps/org/sobor_troitsy_zhivonachalnoy_v_krasnoufimske/1031307372/',
                lat: '56.621297', lon: '57.773395',
                style: { ru: 'Переходный от барокко к классицизму', en: 'Transitional Baroque-to-Classicism' },
                siteLabel: { ru: 'Действующий собор', en: 'Active cathedral' },
                legalStatus: { ru: 'Историческое культовое здание; актуальные охранные реквизиты уточняйте в ЕГРОКН', en: 'Historic religious building; verify current protection details in the state register' },
                title: { ru: 'Свято-Троицкий собор', en: 'Holy Trinity Cathedral' },
                desc: { ru: 'Исторический собор переходного от барокко к классицизму стиля был построен к 1804 году. В прошлом его силуэт дополняла высокая ярусная колокольня; в советское время храм перестроили, а колокольню и купол утратили. Никольский престол освящён в 1804 году, главный Троицкий — в 1837 году. Сегодня храм действует и восстанавливается.', en: 'The historic Baroque-to-Classicism cathedral was built by 1804. Its former appearance included a tall tiered bell tower; the building was altered in Soviet times and the historic bell tower and dome were lost. The St Nicholas altar was consecrated in 1804 and the main Holy Trinity altar in 1837. Today it is an active church undergoing restoration.' },
                fact: { ru: 'В советские годы храм был закрыт и использовался как склад и цех; приход вновь зарегистрирован в 2001 году.', en: 'Closed in the Soviet years and used as a warehouse and workshop, the parish was re-registered in 2001.' },
                address: { ru: 'ул. Куйбышева, д. 5', en: '5 Kuybysheva St.' },
                queryRu: 'Свято-Троицкий собор Красноуфимск Куйбышева 5', queryEn: 'Krasnoufimsk Holy Trinity Cathedral Kuybysheva 5'
            },
            {
                id: 'alexnevsky', hasMapMark: true, cat: 'architecture', icon: '⛪', year: '1903–1914 гг.',
                directUrl: 'https://yandex.ru/maps/org/khram_aleksandra_nevskogo/1282276725/',
                lat: '56.616235', lon: '57.772993',
                style: { ru: 'Русский стиль', en: 'Russian style' },
                siteLabel: { ru: 'Памятник архитектуры', en: 'Architectural Monument' },
                registryId: '661710757920005',
                legalStatus: { ru: 'ОКН регионального значения; реестровый № 661710757920005 в открытом списке наследия — актуальность и границы проверяйте в ЕГРОКН', en: 'Regional cultural heritage site; registry no. 661710757920005 in the open heritage list — verify current details and boundaries in the state register' },
                title: { ru: 'Церковь святого Александра Невского', en: 'St. Alexander Nevsky Church' },
                desc: { ru: 'Заложена в 1903 году по проекту архитектора Д. П. Рябова, выполненному безвозмездно, в память об императоре Александре II (решение думы — от 12 марта 1881 года), подрядчик Ф. Н. Мальков; освящена в 1914 году. Закрыта 6 января 1930 года; в советские годы здание спасло от сноса размещение краеведческого музея. Повторно освящена 8 сентября 1999 года архиепископом Викентием.', en: 'Laid in 1903 to the design of architect D. P. Ryabov, who worked free of charge, in memory of Emperor Alexander II (city duma decision of 12 March 1881), contractor F. N. Malkov; consecrated in 1914. Closed on 6 January 1930 and saved from demolition by housing the local museum; re-consecrated on 8 September 1999 by Archbishop Vikenty.' },
                fact: { ru: 'В 1978–1979 годах здание отреставрировали, в мае 2008 года оно пострадало от пожара; приход действует с конца 1990-х годов.', en: 'The building was restored in 1978–1979 and damaged by fire in May 2008; the parish has operated since the late 1990s.' },
                address: { ru: 'ул. Мизерова, д. 88', en: '88 Mizerova St.' },
                queryRu: 'Красноуфимск церковь Александра Невского Мизерова 88', queryEn: 'Krasnoufimsk St Alexander Nevsky Church Mizerova 88'
            },
            {
                id: 'zemstvo', lat: '56.618921', lon: '57.772353', hasMapMark: true, cat: 'architecture', icon: '⚖️', year: '1912 г.',
                style: { ru: 'Русский кирпичный стиль', en: 'Russian Brick style' },
                siteLabel: { ru: 'Здание земского самоуправления', en: 'Zemstvo self-government building' },
                registryId: '661710757880005',
                legalStatus: { ru: 'ОКН регионального значения; реестровый № 661710757880005 в открытом списке наследия — актуальность и границы проверяйте в ЕГРОКН', en: 'Regional cultural heritage site; registry no. 661710757880005 in the open heritage list — verify current details and boundaries in the state register' },
                title: { ru: 'Здание Земской управы (ул. Советская, 17)', en: 'Zemstvo Board Building (17 Sovetskaya St.)' },
                desc: { ru: 'Монументальное здание из фигурного красного кирпича в русском стиле, возведённое около 1911–1912 годов для Красноуфимской земской управы (по одним данным — по проекту инженера И. И. Зелязе и архитектора К. А. Бернацкого, по другим — архитектора Кавадерова, подрядчик Ф. Н. Мальков). В январе 1918 года здесь проходил I уездный съезд Советов рабочих, солдатских и крестьянских депутатов. Сегодня — Дворец творчества детей и молодёжи.', en: 'Monumental red-brick civic building erected around 1911–1912 for the Krasnoufimsk Zemstvo Board (attributed either to engineer I. I. Zelyaze and architect K. A. Bernatsky, or to architect Kavaderov with contractor F. N. Malkov). In January 1918, the 1st District Congress of Soviets was held here. Today it houses the Youth Creative Center.' },
                fact: { ru: 'Красноуфимское земство признавалось одним из самых передовых на Урале: открывало бесплатные больницы, школы, библиотеки и развивало агрономию.', en: 'The Krasnoufimsk Zemstvo was recognized as one of the most progressive in the Urals, pioneering rural hospitals, schools, and experimental agronomy.' },
                address: { ru: 'ул. Советская, д. 17', en: '17 Sovetskaya St.' },
                directUrl: 'https://yandex.ru/maps/org/zdaniye_byvshey_zemskoy_upravy_gde_v_yanvare_1918_g_prokhodil_pervy_krasnoufimskiy_syezd_sovetov/2611628323/',
                queryRu: 'Советская улица, 17, Красноуфимск, Свердловская область', queryEn: '17 Sovetskaya St., Krasnoufimsk'
            },
            {
                id: 'gorupra', lat: '56.617836', lon: '57.767884', hasMapMark: true, cat: 'architecture', icon: '🏛️', year: 'нач. XX в.',
                style: { ru: 'Промышленная краснокирпичная эклектика', en: 'Industrial Red-Brick Eclectic' },
                siteLabel: { ru: 'Памятник промышленной архитектуры', en: 'Industrial Heritage Monument' },
                registryId: '661710757940005',
                legalStatus: { ru: 'ОКН регионального значения; реестровый № 661710757940005 в открытом списке наследия — актуальность и границы проверяйте в ЕГРОКН', en: 'Regional cultural heritage site; registry no. 661710757940005 in the open heritage list — verify current details and boundaries in the state register' },
                title: { ru: 'Корпус винокуренного завода', en: 'Former Distillery Building' },
                desc: { ru: 'Кирпичное здание начала XX века на ул. Мизерова, 66. В открытом списке наследия оно названо корпусом винокуренного завода; в краеведческих публикациях встречается и версия о винном погребе. Историческое назначение здания требует уточнения.', en: 'An early-20th-century brick building at 66 Mizerova St. An open heritage list calls it a distillery building; local histories also suggest it may have been a wine cellar. Its original purpose requires further research.' },
                fact: { ru: 'В открытом списке наследия объект назван «Корпус винокуренного завода», а в путеводителях встречаются и другие названия; надёжный ориентир — адрес ул. Мизерова, 66.', en: 'An open heritage list calls it the “Distillery Building”, while guidebooks use other names; the reliable landmark is 66 Mizerova St.' },
                address: { ru: 'ул. Мизерова, 66', en: '66 Mizerova St.' },
                directUrl: 'https://yandex.ru/maps/org/korpus_byvshego_vinokurennogo_zavoda/233245918377/',
                queryRu: 'ул. Мизерова, 66, Красноуфимск, Свердловская область', queryEn: '66 Mizerova St., Krasnoufimsk'
            },
            {
                id: 'mizerov', hasMapMark: true, cat: 'architecture', icon: '🏥', year: '1886 г.',
                directUrl: 'https://yandex.ru/maps/org/muzey_filial_krasnoufimskaya_zemskaya_bolnitsa/200501672404/',
                lat: '56.616173', lon: '57.763080',
                style: { ru: 'Деревянный больничный городок в парке «Целитель»', en: 'Wooden Hospital Complex in Tselitel Park' },
                siteLabel: { ru: 'Комплекс земской медицины', en: 'Zemstvo medicine complex' },
                registryId: '661710757870005',
                legalStatus: { ru: 'ОКН регионального значения; реестровый № 661710757870005 в открытом списке наследия — актуальность и границы проверяйте в ЕГРОКН', en: 'Regional cultural heritage site; registry no. 661710757870005 in the open heritage list — verify current details and boundaries in the state register' },
                title: { ru: 'Музей «Красноуфимская земская больница»', en: 'Krasnoufimsk Zemstvo Hospital Museum' },
                desc: { ru: 'Уникальный комплекс земской больницы, построенный в 1886 году по проекту земского врача Матвея Ивановича Мизерова (1854–1913) на склоне Дивьей горы. Бревенчатые корпуса с резными карнизами стоят в парке «Целитель», заложенном Мизеровым в 1884 году. Больница работала здесь до 1976 года, а с 1988 года это музей «Красноуфимская земская больница» — филиал Свердловского областного музея истории медицины. Сегодня комплекс объединяет пять павильонов: рождения (бывший роддом 1908 года), земской медицины, народной медицины, советского периода и современной сельской медицины.', en: 'A unique zemstvo hospital complex built in 1886 to the design of zemstvo doctor Matvey Ivanovich Mizerov (1854–1913) on the slope of Divya Mountain. The preserved log pavilions stand in the Tselitel Park laid out by Mizerov in 1884. The hospital operated here until 1976; since 1988 it has been the Krasnoufimsk Zemstvo Hospital Museum, a branch of the Sverdlovsk Regional Museum of the History of Medicine. The museum complex now brings together five pavilions: childbirth (the former 1908 maternity hospital), zemstvo medicine, folk medicine, the Soviet period and modern rural medicine.' },
                fact: { ru: 'Павильоны стоят в парке «Целитель» площадью около 2 га; режим работы музея и доступность павильонов лучше уточнить перед визитом.', en: 'The pavilions stand in Tselitel Park, which covers about 2 hectares; check the museum\'s opening hours and pavilion availability before visiting.' },
                address: { ru: 'ул. Свободы, д. 16 (Музей земской больницы)', en: '16 Svobody St. (Zemstvo Hospital Museum)' },
                queryRu: 'Музей земская больница Мизерова Красноуфимск Свободы 16', queryEn: 'Krasnoufimsk Zemstvo Hospital Museum Svobody 16'
            },
            {
                id: 'perekrestok-vremen', lat: '56.617580', lon: '57.770255', hasMapMark: true, cat: 'monuments', icon: '⏳', year: 'XXI в.',
                style: { ru: 'Городская скульптура', en: 'City Sculpture' },
                siteLabel: { ru: 'Арт-объект', en: 'Art Object' },
                title: { ru: 'Арт-объект «Перекрёсток времён»', en: 'Crossroads of Times Art Object' },
                desc: { ru: 'Городские часы на центральной площади, известные как «Красноуфимский Биг-Бен». По описанию городского туристического портала, часы на перекрёстке двух дорог символизируют переплетение времён в истории Красноуфимска; в тёмное время объект подсвечивается.', en: 'The city clock on the central square, known as the “Krasnoufimsk Big Ben”. According to the city tourism portal, the clock at the crossing of two roads symbolises the interweaving of eras in Krasnoufimsk\'s history; it is illuminated after dark.' },
                fact: { ru: 'В картах объект также обозначен как «Перекрёсток времён» — по этому названию его удобно искать при построении маршрута.', en: 'Maps also label the object “Crossroads of Times”, a useful name when searching for directions.' },
                address: { ru: 'ул. Советская, д. 22 (сквер с городскими часами)', en: '22 Sovetskaya St. (City Clock Square)' },
                queryRu: 'Красноуфимск городские часы Перекрёсток времён Советская 22', queryEn: 'Krasnoufimsk city clock Crossroads of Times Sovetskaya 22',
                directUrl: 'https://yandex.ru/maps/org/perekryostok_vremen/126384792809/'
            },
            {
                id: 'pozharnoye', lat: '56.619023', lon: '57.774537', hasMapMark: true, cat: 'architecture', icon: '🚒', year: '1953 г.',
                directUrl: 'https://yandex.ru/maps/org/pozharnaya_chast_73/51586748889/',
                style: { ru: 'Послевоенное пожарное депо', en: 'Postwar Fire Station' },
                siteLabel: { ru: 'Историческое пожарное депо', en: 'Historic Fire Station' },
                title: { ru: 'Пожарная часть №73 (ул. Ленина, 100)', en: 'Fire Station No. 73 (100 Lenina St.)' },
                desc: { ru: 'Участок под здание отведён 23 сентября 1949 года, пожарное депо сдано в эксплуатацию в 1953 году. Здание увенчано деревянной смотровой каланчой.', en: 'Land for this station was allocated on September 23, 1949; the fire station opened in 1953. The building is topped with a wooden watchtower.' },
                fact: { ru: 'На втором этаже депо было предусмотрено жильё для семей пожарных.', en: 'The upper floor of the station was designed to accommodate firefighters and their families.' },
                address: { ru: 'ул. Ленина, д. 100 (историческое пожарное депо)', en: '100 Lenina St. (Historic Fire Station)' },
                queryRu: 'Красноуфимск ул Ленина 100 Пожарная часть', queryEn: '100 Lenina St Krasnoufimsk Fire Station'
            },

            // ── 2. ПАМЯТНИКИ И ИСТОРИЯ ─────────────────────────────────────────
            {
                id: 'divizionnaya', lat: '56.618024', lon: '57.761235', cat: 'nature', icon: '⛰️', year: 'Природа',
                hasMapMark: true,
                directUrl: 'https://yandex.ru/maps/org/gora_divya/224956940977/',
                style: { ru: 'Городская гора и смотровая точка', en: 'Urban hill and viewpoint' },
                siteLabel: { ru: 'Природная смотровая точка', en: 'Natural viewpoint' },
                title: { ru: 'Дивья гора', en: 'Divya Mountain' },
                desc: { ru: 'Одна из заметных высот западной части Красноуфимска и природная смотровая точка: с открытых участков видны город и долина реки Уфы. На склоне находятся комплекс бывшей земской больницы и карьер, где А. Г. Бессонов нашёл зубные спирали геликоприона.', en: 'One of the prominent hills in western Krasnoufimsk and a natural viewpoint: its open areas overlook the town and the Ufa River valley. The former zemstvo hospital complex stands on the slope, as does the quarry where A. G. Bessonov found Helicoprion tooth whorls.' },
                fact: { ru: 'Памятный знак Салавату Юлаеву находится не на Дивьей горе, а примерно в 2 км юго-западнее — на одноимённой улице.', en: 'The memorial marker to Salavat Yulaev is not on Divya Mountain; it is about 2 km to the south-west, on the street named after him.' },
                address: { ru: 'Дивья гора, западная часть города', en: 'Divya Mountain, western part of the town' },
                queryRu: 'Гора Дивья, Красноуфимск', queryEn: 'Krasnoufimsk Divya Mountain'
            },
            {
                id: 'ploschad', lat: '56.617826', lon: '57.771051', hasMapMark: true, cat: 'monuments', icon: '🚩', year: 'XX в. – сегодня',
                directUrl: 'https://yandex.ru/maps/org/v_i_lenin/156209444666/',
                style: { ru: 'Городской ансамбль и советский монументализм', en: 'Town Ensemble & Monumental Classicism' },
                siteLabel: { ru: 'Главная городская площадь', en: 'Central Municipal Square' },
                title: { ru: 'Центральная площадь города', en: 'Central Town Square' },
                desc: { ru: 'Центральная площадь Красноуфимска с памятником Ленину — место городских встреч и праздников. Историческая Торговая площадь находилась у Троицкого собора, отдельно от современной центральной площади.', en: 'The central square of Krasnoufimsk, with its Lenin monument, is a place for town gatherings and celebrations. The historic Trade Square was located separately, by Trinity Cathedral.' },
                fact: { ru: 'Бывшая Торговая площадь находилась у Троицкого собора.', en: 'The former Trade Square was located by Trinity Cathedral.' },
                address: { ru: 'Площадь Ленина / ул. Советская', en: 'Lenina Square / Sovetskaya St.' },
                queryRu: 'В.И. Ленин Красноуфимск', queryEn: 'Krasnoufimsk Lenin monument'
            },
            {
                id: 'salavat-memorial', lat: '56.606363', lon: '57.739570', hasMapMark: true, cat: 'monuments', icon: '⚔️', year: '2008 г.',
                directUrl: 'https://yandex.ru/maps/org/salavat_yulayev/174865061813/',
                style: { ru: 'Мемориальный знак', en: 'Memorial Marker' },
                siteLabel: { ru: 'Память о событиях Пугачёвского восстания', en: 'Memory of the Pugachev rebellion' },
                title: { ru: 'Памятный знак Салавату Юлаеву', en: 'Memorial Marker to Salavat Yulaev' },
                desc: { ru: 'Памятный знак открыт 28 июня 2008 года на улице Салавата Юлаева к 450-летию вхождения Башкирии в состав России. Выбор места местное предание связывает с юртой Салавата Юлаева, которая якобы стояла здесь 12 января 1774 года, когда Красноуфимск перешёл к повстанцам без боя.', en: 'The memorial marker was unveiled on 28 June 2008 on Salavat Yulaev Street for the 450th anniversary of Bashkiria joining Russia. Local tradition links the choice of site with Salavat Yulaev\'s yurt, said to have stood here on 12 January 1774, when Krasnoufimsk passed to the rebels without a fight.' },
                fact: { ru: 'Знак не находится на Дивьей горе: между горой и улицей Салавата Юлаева около 2 км по прямой.', en: 'The marker is not on Divya Mountain: the hill and Salavat Yulaev Street are about 2 km apart as the crow flies.' },
                address: { ru: 'ул. Салавата Юлаева', en: 'Salavat Yulaev St.' },
                queryRu: 'Красноуфимск памятный знак Салавату Юлаеву улица Салавата Юлаева', queryEn: 'Krasnoufimsk Salavat Yulaev memorial marker Salavat Yulaev Street'
            },
            {
                id: 'alleya-pamyati', hasMapMark: true, cat: 'monuments', icon: '🕯️', year: '2010 г.',
                directUrl: 'https://yandex.ru/maps/org/alleya_pamyati/75796278043/',
                lat: '56.621350', lon: '57.773858',
                style: { ru: 'Мемориальный комплекс', en: 'Memorial Complex' },
                siteLabel: { ru: 'Главный воинский мемориал города', en: 'Central City War Memorial' },
                title: { ru: 'Аллея Памяти и Вечный огонь', en: 'Alley of Memory & Eternal Flame' },
                desc: { ru: 'Мемориальный комплекс «Аллея Памяти» с Вечным огнём у площади Свято-Троицкого собора открыт 22 июня 2010 года, к 65-летию Победы. 15 февраля 2014 года комплекс дополнила стела воинам локальных войн «Время выбрало нас...». Это единый городской мемориал у собора, а не отдельная аллея бюстов.', en: 'The “Alley of Memory” memorial complex with the Eternal Flame near Holy Trinity Cathedral square opened on 22 June 2010 for the 65th anniversary of Victory. On 15 February 2014 it was joined by the “Time Chose Us...” stele to soldiers of local wars. This is one city memorial by the cathedral, not a separate alley of busts.' },
                fact: { ru: 'С Красноуфимском связывают имена шести Героев Советского Союза: В. И. Винокурова, П. А. Кашпурова, И. И. Марьина, Н. Ф. Сухобского, Н. Х. Хазипова и С. И. Шершавина. В карточке они упомянуты как исторический контекст, без утверждения о ряде бюстов на этой территории.', en: 'Six Heroes of the Soviet Union are linked with Krasnoufimsk: V. I. Vinokurov, P. A. Kashpurov, I. I. Maryin, N. F. Sukhobsky, N. Kh. Khazipov and S. I. Shershavin. They are mentioned here as historical context, without claiming that a row of their busts stands on this site.' },
                address: { ru: 'ул. Куйбышева, 3 (у площади Свято-Троицкого собора)', en: '3 Kuybysheva St. (near Holy Trinity Cathedral Square)' },
                queryRu: 'Красноуфимск Аллея Памяти Вечный огонь Куйбышева 3', queryEn: 'Krasnoufimsk Alley of Memory Eternal Flame Kuybysheva 3'
            },
            {
                id: 'parovoz', lat: '56.601278', lon: '57.767356', hasMapMark: true, cat: 'monuments', icon: '🚂', year: '1951 / 1995 гг.',
                directUrl: 'https://yandex.ru/maps/org/parovoz_pamyatnik_l_1699/82387482330/',
                style: { ru: 'Памятник железнодорожной техники', en: 'Railway Engineering Monument' },
                siteLabel: { ru: 'Памятник у локомотивного депо', en: 'Locomotive Depot Memorial' },
                title: { ru: 'Паровоз-памятник серии «Л» («Лебедянка»)', en: 'L-Series Steam Locomotive "Lebedyanka" Monument' },
                desc: { ru: 'У локомотивного депо станции Красноуфимск установлен подлинный магистральный паровоз серии «Л» (номер Л-1699). Построен на Коломенском заводе в 1951 году; по данным краеведов, установлен как памятник у локомотивного депо в 1995 году, к 50-летию Великой Победы. Символ трудового и ратного подвига уральских железнодорожников.', en: 'An authentic L-series steam locomotive (L-1699) stands by the Krasnoufimsk locomotive depot. Built at Kolomna Plant in 1951 and, according to local historians, dedicated as a monument in 1995 for the 50th anniversary of Victory (symbolizing the railway workers’ wartime and labor achievements).' },
                fact: { ru: '«Лебедянку» прозвали так в честь главного конструктора Л. С. Лебедянского — создателя нескольких поколений советских паровозов.', en: 'The "Lebedyanka" nickname honors lead designer L. S. Lebedyansky, who created several generations of Soviet steam locomotives.' },
                address: { ru: 'ул. Угольная / ул. Сухобского (у локомотивного депо)', en: 'Ugolnaya St. / Sukhobskogo St. (near locomotive depot)' },
                queryRu: 'Паровоз-памятник Л-1699, Красноуфимск', queryEn: 'Krasnoufimsk locomotive monument L-1699'
            },
            {
                id: 'dom-stasovoy', lat: '56.620189', lon: '57.777312', hasMapMark: true, cat: 'architecture', icon: '🏠', year: '1940-е гг.',
                directUrl: 'https://yandex.ru/maps/org/dom_v_kotorom_v_1941_1945_gody_zhila_ye_d_stasova_vidny_deyatel_kpss_s_1898_goda_soratnitsa_v_i_lenina/17082544989/',
                style: { ru: 'Исторический жилой дом', en: 'Historical Residential House' },
                siteLabel: { ru: 'Памятник истории', en: 'Historical Monument' },
                registryId: '661710757890005',
                legalStatus: { ru: 'ОКН регионального значения; реестровый № 661710757890005 в открытом списке наследия — актуальность и границы проверяйте в ЕГРОКН', en: 'Regional cultural heritage site; registry no. 661710757890005 in the open heritage list — verify current details and boundaries in the state register' },
                title: { ru: 'Дом, где жила Е. Д. Стасова', en: 'House of E.D. Stasova' },
                desc: { ru: 'Деревянное здание, в котором в годы Великой Отечественной войны находилась в эвакуации Елена Дмитриевна Стасова — видный деятель партии с 1898 года и соратница В. И. Ленина. Дом сохраняет память о жизни и работе известных личностей в уральском тылу.', en: 'A wooden building where Elena Stasova, a prominent party figure since 1898 and an associate of V.I. Lenin, lived in evacuation during the Great Patriotic War. The house preserves the memory of famous personalities in the Ural rear.' },
                fact: { ru: 'Источники расходятся в датах пребывания Стасовой в Красноуфимске; известно, что она жила здесь в эвакуации в годы войны.', en: 'Sources differ on the dates of Stasova\'s stay in Krasnoufimsk; she lived here during her wartime evacuation.' },
                address: { ru: 'Пролетарская ул., 101', en: '101 Proletarskaya St.' },
                queryRu: 'Дом, в котором в 1941-1945 годы жила Е. Д. Стасова, видный деятель КПСС с 1898 года, соратница В. И. Ленина, Красноуфимск', queryEn: 'Krasnoufimsk E.D. Stasova House'
            },

            // ── 3. ИНЖЕНЕРИЯ И МОСТЫ ───────────────────────────────────────────
            {
                id: 'viaduct', hasMapMark: true, cat: 'engineering', icon: '🌉', year: '1915–1919 гг.',
                directUrl: 'https://yandex.ru/maps/org/viaduk_ryabinovka/183604558232/',
                lat: '56.552628', lon: '57.712260',
                style: { ru: 'Инженерный неоклассицизм', en: 'Engineering Neoclassicism' },
                siteLabel: { ru: 'Шедевр мостостроения • Памятник техники', en: 'Monument of Engineering & Architecture' },
                title: { ru: 'Рябиновский железнодорожный виадук', en: 'Ryabinovsky Railway Viaduct' },
                desc: { ru: 'Главный железнодорожный виадук Красноуфимского района, возведённый в 1915–1919 годах при прокладке магистрали Казань–Екатеринбург. Железобетонная многоарочная конструкция длиной 283,454 м. Строился в суровых условиях Первой мировой войны и стал триумфом инженерной мысли начала XX века.', en: 'The main railway viaduct of Krasnoufimsk district, built in 1915–1919 for the Kazan–Yekaterinburg railroad: a multi-arch reinforced concrete structure 283.454 m long. Erected under WWI conditions, it became a triumph of early 20th-century engineering.' },
                fact: { ru: 'В окрестностях Красноуфимска сохранились исторические арочные виадуки — памятники инженерного искусства начала XX века. С октября 2008 года Рябиновский виадук законсервирован: поезда идут по новому мосту рядом.', en: 'Historic arched viaducts survive in the Krasnoufimsk area as monuments of early 20th-century engineering. Since October 2008 the Ryabinovsky Viaduct has been mothballed: trains now run over the new bridge nearby.' },
                address: { ru: 'Красноуфимский округ, д. Рябиновка', en: 'Krasnoufimsky District, Ryabinovka village' },
                queryRu: 'Рябиновский виадук Красноуфимск', queryEn: 'Ryabinovsky viaduct Krasnoufimsk'
            },

            // ── 4. ПРИРОДА И ГЕОЛОГИЯ ──────────────────────────────────────────
            {
                id: 'naberezhnaya', lat: '56.622143', lon: '57.775834', hasMapMark: true, cat: 'nature', icon: '🌊', year: '2020–2026 гг.',
                style: { ru: 'Современная эко-урбанистика', en: 'Contemporary Eco-Urbanism' },
                siteLabel: { ru: 'Общественное пространство • проект «Красный Яр»', en: 'Public space • Krasny Yar project' },
                title: { ru: 'Набережная реки Уфы и Красный Яр', en: 'Ufa River Embankment & Krasny Yar' },
                desc: { ru: 'Историческая территория у крутого берега реки Уфы, где стояла крепость 1736 года. Нижний уровень набережной («Козий парк») благоустраивают по проекту «Красный Яр», победившему во Всероссийском конкурсе лучших проектов создания комфортной городской среды. По состоянию на октябрь 2026 года работы продолжаются, поэтому перед визитом уточняйте, какие участки открыты.', en: 'Historic ground by the steep bank of the Ufa River, where the 1736 fortress stood. The lower embankment level (Koziy Park) is being upgraded under the Krasny Yar project, a winner of the All-Russian competition for comfortable urban-environment projects. Work was still under way in October 2026, so check which sections are open before visiting.' },
                fact: { ru: 'Проект предусматривает прогулочные зоны, смотровую площадку, модульную сцену, пирс, детские и спортивные площадки и озеленение; к октябрю 2026 года не все работы были завершены.', en: 'The project includes walking areas, a viewpoint, a modular stage, a pier, children’s and sports areas and landscaping; not all work had been completed by October 2026.' },
                address: { ru: 'Верхний уровень набережной у Красного Яра; нижний уровень — «Козий парк»', en: 'Upper embankment level at Krasny Yar; lower level—Koziy Park' },
                queryRu: 'Красноуфимск набережная Красный Яр', queryEn: 'Krasnoufimsk Krasny Yar embankment'
            },
            {
                id: 'sokoliy-kamen', hasMapMark: true, cat: 'nature', icon: '⛰️', year: '~290 млн лет',
                directUrl: 'https://yandex.ru/maps/org/skala_sokolov_kamen/234546884788/',
                lat: '56.529961', lon: '57.715095',
                style: { ru: 'Геологический памятник природы', en: 'Geological Natural Monument' },
                siteLabel: { ru: 'Рифовые известняки пермского периода', en: 'Permian Reef Limestone Monument' },
                title: { ru: 'Скала «Соколиный (Соколовский) камень»', en: '“Sokoliniy (Sokolovsky) Rock” Permian Cliff' },
                desc: { ru: 'Величественный скальный массив на правом берегу реки Уфы, ниже д. Рябиновки и в окрестностях посёлка Сарана, — обнажение древнейшего кораллового и мшанкового рифа Пермского моря (~280–290 миллионов лет). Три скальных выхода высотой до 80 м, белые известняковые утёсы отвесно падают в воду. Памятник природы и популярная точка сплавов. Спирали ископаемой акулы Helicoprion bessonowi А. Г. Бессонов нашёл не здесь, а в карьере на склоне Дивьей горы в Красноуфимске и передал их А. П. Карпинскому в 1898 году.', en: 'A majestic rock massif on the Ufa riverbank, below Ryabinovka village and near Sarana — an exposed reef of the ancient Permian sea (~280–290 million years old). Three rock outcrops reach up to 80 m in height, with white limestone cliffs dropping vertically to the water. A protected natural monument and popular rafting spot. A. G. Bessonov found the Helicoprion bessonowi whorls not here but in a quarry on the slope of Divya Mountain in Krasnoufimsk, and passed them to A. P. Karpinsky in 1898.' },
                fact: { ru: 'Памятник природы регионального значения площадью 200 га включает скальные выходы и окружающие леса; соблюдайте режим охраняемой территории.', en: 'This 200-hectare regional nature monument includes the rock outcrops and surrounding forests; please follow the protected-area rules.' },
                address: { ru: 'Правый берег р. Уфы, ниже д. Рябиновки, в окрестностях пос. Сарана', en: 'Right bank of the Ufa River, below Ryabinovka village, near Sarana settlement' },
                queryRu: 'Соколиный Соколовский камень Красноуфимский район скала', queryEn: 'Sokoliniy Sokolovsky Rock Krasnoufimsk district cliff'
            },
            {
                id: 'braviy-kazak', lat: '56.622623', lon: '57.774121', hasMapMark: true, cat: 'monuments', icon: '⚔️', year: 'XXI в.',
                directUrl: 'https://yandex.ru/maps/org/bravy_kazak/44501147207/',
                style: { ru: 'Городская скульптура', en: 'City Sculpture' },
                siteLabel: { ru: 'Памятник основателям', en: 'Founders Monument' },
                title: { ru: 'Скульптура «Бравый казак»', en: 'Brave Cossack Sculpture' },
                desc: { ru: 'Скульптурная композиция казака Красноуфимской крепости и инсталляция крепости на набережной. По описанию городского туристического портала, образ связан с историей казаков Красноуфимской крепости. Представитель изготовителя называл его собирательным: точных сведений об одежде и снаряжении недостаточно.', en: 'A sculptural composition of a Cossack of the Krasnoufimsk fortress, together with a fortress installation on the embankment. According to the city tourism portal, the figure refers to the Cossacks of Krasnoufimsk fortress. A representative of the maker described it as a composite image because precise details of their clothing and equipment are limited.' },
                fact: { ru: 'Рядом со скульптурой находится пушка, изготовленная по историческим эскизам.', en: 'A cannon made from historical sketches stands near the sculpture.' },
                address: { ru: 'Набережная реки Уфы (Красный Яр, район ул. Куйбышева, 2)', en: 'Ufa River Embankment (Krasny Yar, near 2 Kuybysheva St.)' },
                queryRu: 'Бравый казак Красноуфимск', queryEn: 'Krasnoufimsk Brave Cossack'
            },
            {
                id: 'sosnovye-bory', lat: '56.616047', lon: '57.762592', hasMapMark: true, cat: 'nature', icon: '🌲', year: '1884 г.',
                directUrl: 'https://yandex.ru/maps/org/park_tselitel/59666097211/',
                style: { ru: 'Исторический больничный парк', en: 'Historic hospital park' },
                siteLabel: { ru: 'Парк при земской больнице', en: 'Park by the Zemstvo hospital' },
                title: { ru: 'Парк «Целитель»', en: 'Tselitel Park' },
                desc: { ru: 'Исторический парк при комплексе земской больницы на склоне Дивьей горы. Его заложил М. И. Мизеров в 1884 году как часть больничной среды; сегодня аллеи и старые деревья окружают музейные павильоны земской медицины.', en: 'The historic park of the zemstvo hospital complex on the slope of Divya Mountain. M. I. Mizerov laid it out in 1884 as part of the hospital environment; today its alleys and mature trees surround the zemstvo-medicine museum pavilions.' },
                fact: { ru: 'Площадь парка — около 2 га; точка на карте относится именно к парку «Целитель», а не к отдельной охраняемой сосновой роще за городом.', en: 'The park covers about 2 hectares; the map point refers specifically to Tselitel Park, not to a separate protected pine grove outside the town.' },
                address: { ru: 'Парк «Целитель», у ул. Свободы, 16', en: 'Tselitel Park, by 16 Svobody St.' },
                queryRu: 'парк Целитель Красноуфимск', queryEn: 'Krasnoufimsk Tselitel park'
            },
            {
                id: 'gelikoprion', lat: '56.622152', lon: '57.775134', hasMapMark: true, cat: 'monuments', icon: '🦈', year: 'не позднее 2020 г.',
                directUrl: 'https://yandex.ru/maps/org/akula_gelikoprion/218517186206/',
                style: { ru: 'Арт-объект', en: 'Art Object' },
                siteLabel: { ru: 'Современный арт-объект о палеонтологической находке', en: 'Modern art object about a paleontological discovery' },
                title: { ru: 'Арт-объект «Акула Геликоприон»', en: 'Helicoprion Shark Art Object' },
                desc: { ru: 'Оригинальная скульптура, посвящённая знаменитой ископаемой акуле Геликоприону. О пробной установке сообщалось в 2019 году; скульптура уже стояла на набережной в июне 2020 года. Зубные спирали Helicoprion bessonowi найдены краеведом А. Г. Бессоновым в карьере на склоне Дивьей горы, в 1898 году переданы академику А. П. Карпинскому и научно описаны им в 1899 году. Арт-объект напоминает, что 290 миллионов лет назад здесь плескалось тёплое Пермское море.', en: 'An original sculpture dedicated to the famous fossil shark Helicoprion. A trial installation was reported in 2019; the sculpture was already on the embankment in June 2020. The Helicoprion bessonowi tooth whorls were found by local historian A. G. Bessonov in a quarry on the slope of Divya Mountain, passed to Academician A. P. Karpinsky in 1898 and scientifically described by him in 1899.' },
                fact: { ru: 'Больше ста лет палеонтологи всего мира спорили, где именно у акулы находилась эта зубная спираль (на носу, плавнике или в пасти).', en: 'For over a century, paleontologists worldwide debated where exactly the shark\'s tooth whorl was located (on its snout, fin, or in its jaw).' },
                address: { ru: 'Набережная реки Уфы', en: 'Ufa River Embankment' },
                queryRu: 'Акула Геликоприон Красноуфимск', queryEn: 'Krasnoufimsk Helicoprion Shark'
            },
            {
                id: 'shtab-azina', lat: '56.623991', lon: '57.767153', hasMapMark: true, cat: 'architecture', icon: '⭐', year: '1919 г.',
                directUrl: 'https://yandex.ru/maps/org/zdaniye_v_kotorom_v_iyule_1919_goda_razmeshchalsya_shtab_28_divizii_pod_komandovaniyem_v_m_azina/198984405778/',
                style: { ru: 'Историческое здание', en: 'Historical Building' },
                siteLabel: { ru: 'Памятник истории Гражданской войны', en: 'Civil War Historical Monument' },
                registryId: '661710757900005',
                legalStatus: { ru: 'ОКН регионального значения; реестровый № 661710757900005 в открытом списке наследия — актуальность и границы проверяйте в ЕГРОКН', en: 'Regional cultural heritage site; registry no. 661710757900005 in the open heritage list — verify current details and boundaries in the state register' },
                title: { ru: 'Штаб 28-й дивизии В. М. Азина', en: 'Headquarters of Azin\'s 28th Division' },
                desc: { ru: 'Здание, в котором в 1919 году, в переломный момент Гражданской войны, размещался штаб 28-й стрелковой дивизии Второй армии Восточного фронта. Дивизией командовал легендарный Владимир Мартинович Азин — один из самых известных красных командиров Восточного фронта. Дом бывший Алексеева; памятная доска на фасаде.', en: 'The building where, in 1919, during a turning point of the Civil War, the headquarters of the 28th Rifle Division of the Second Army of the Eastern Front was located. The division was commanded by the legendary Vladimir Azin, a famous Red commander. Former Alekseev house, with a memorial plaque on the facade.' },
                fact: { ru: 'В. М. Азин (настоящее имя Вольдемар Азиньш) прославился личной храбростью в боях за Урал. Здание штаба — объект культурного наследия областного значения (включено в Госсписок решением исполкома Свердловского облсовета от 18.02.1991 № 75). Его имя носит улица в Красноуфимске — бывшая Криулинская.', en: 'V. M. Azin (real name Voldemar Azinsh) was famous for his personal bravery in the battles for the Urals. The headquarters building is a regional cultural heritage site (state list decision of 18 Feb 1991 No. 75); a street in Krasnoufimsk, former Kriulinskaya, bears his name.' },
                address: { ru: 'ул. Свердлова, 9/50 (угол ул. Пролетарской, 50)', en: '9/50 Sverdlova St. (corner of 50 Proletarskaya St.)' },
                queryRu: 'Здание, в котором в 1919 году размещался штаб 28 дивизии под командованием В. М. Азина, Красноуфимск, ул. Свердлова, 9/50, ул. Пролетарская, 50', queryEn: 'Krasnoufimsk Azin 28th division headquarters Sverdlova 9/50 Proletarskaya 50'
            }
        ,
            {
                id: 'girl_airplane', lat: '56.622223', lon: '57.775552', hasMapMark: true, cat: 'monuments', icon: '✈️', year: '2019 г.',
                style: { ru: 'Современная городская скульптура', en: 'Modern Urban Sculpture' },
                siteLabel: { ru: 'Арт-объект', en: 'Art Object' },
                title: { ru: 'Скульптура «Девочка с самолётиком»', en: '“Girl with an Airplane” Sculpture' },
                desc: { ru: 'Бронзовый арт-объект на набережной, установленный в 2019 году в честь уроженки Красноуфимска Ираиды Фёдоровны Вертипраховой — советской лётчицы и заслуженного пилота СССР. Фигура девочки с игрушечным самолётиком рассказывает о детской мечте, которой покорилось небо.', en: 'A bronze art object on the embankment, installed in 2019 in honour of Krasnoufimsk-born Iraida Fyodorovna Vertiprakhova, a Soviet aviator and Honoured Pilot of the USSR. The figure of a girl with a toy aeroplane tells of a childhood dream that reached the sky.' },
                fact: { ru: 'В 2016 году памятную доску И. Ф. Вертипраховой открыли на доме по ул. Ухтомского, 23, где она жила в последние годы.', en: 'In 2016 a memorial plaque to I. F. Vertiprakhova was unveiled at 23 Ukhtomskogo St., where she lived in her final years.' },
                address: { ru: 'Верхний уровень набережной реки Уфы, Красный Яр', en: 'Upper level of the Ufa River embankment, Krasny Yar' },
                directUrl: 'https://yandex.ru/maps/org/devochka_s_samolyotikom/173709599756/',
                queryRu: 'Скульптура Девочка с самолетиком Красноуфимск', queryEn: 'Krasnoufimsk Girl with an Airplane sculpture'
            }
        ,
            {
                id: 'watchtower', lat: '56.622491', lon: '57.771738', hasMapMark: true, cat: 'monuments', icon: '🗼', year: 'XVIII в. / кон. XIX в.',
                style: { ru: 'Место утраченной башни XVIII века и сохранившаяся часовня конца XIX века', en: 'Lost 18th-century watchtower site and surviving late 19th-century chapel' },
                siteLabel: { ru: 'Историческое место', en: 'Historical Site' },
                registryId: '661710817800005',
                legalStatus: { ru: 'Часовня — ОКН регионального значения; реестровый № 661710817800005 в открытом списке наследия — актуальность и границы проверяйте в ЕГРОКН', en: 'The chapel is a regional cultural heritage site; registry no. 661710817800005 in the open heritage list — verify current details and boundaries in the state register' },
                title: { ru: 'Камешек: часовня Иосифа Песнописца и место дозорной башни', en: 'Kameshek: Chapel of St Joseph the Hymnographer & Watchtower Site' },
                desc: { ru: 'Возвышенный берег Уфы на Камешке, где стоит кирпичная часовня Иосифа Песнописца, построенная после 1875 года и восстановленная в 2012–2015 годах. По краеведческим описаниям, прежде здесь находилась дозорная башня Красноуфимской крепости, с которой вели наблюдение за рекой и подступами к поселению. Связь места с Пугачёвым относится к местному преданию.', en: 'The high Ufa bank at Kameshek, where the brick Chapel of St Joseph the Hymnographer stands. Built after 1875, it was restored in 2012–2015. Local-history accounts place a watchtower of the Krasnoufimsk fortress here, overlooking the river and approaches to the settlement. The Pugachev connection is local tradition.' },
                fact: { ru: 'По описаниям краеведов, крепость имела несколько деревянных башен, соединённых высоким тыном, и бастионы с пушками на каменном гребне Камешек. До наших дней дошли лишь единичные деревянные постройки крепостного времени, их датировка уточняется.', en: 'According to local historians, the fortress had several wooden towers linked by a high palisade, plus cannon-armed bastions on the Kameshek rocky ridge. Only a few timber buildings of the fortress era survive, and their dating is still being refined.' },
                address: { ru: 'Пролетарская ул., 81а, Камешек', en: '81A Proletarskaya St., Kameshek' },
                directUrl: 'https://yandex.ru/maps/org/mesto_gde_stoyala_storozhevaya_bashnya_na_reke_ufe/3251418776/',
                queryRu: 'Красноуфимск часовня Иосифа Песнописца Пролетарская 81а Камешек', queryEn: 'Krasnoufimsk watchtower site'
            }
        ];
