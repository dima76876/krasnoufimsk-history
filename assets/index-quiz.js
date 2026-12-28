/* Модуль викторины, паспорта исследователя, диплома А4 и PDF-памятки (подключается после assets/index.js) */

/* ==========================================================================
   ФУНКЦИЯ [6]: ИНТЕРАКТИВНАЯ ВИКТОРИНА (QUIZ)
   ========================================================================== */
// 90 вопросов. Лежат здесь, а не в index-data.js: первому экрану они не нужны.
const quizDataMaster = [
    // --- EASY (22 вопроса, в игру идёт 10) ---
    { difficulty: 'easy', q: { ru: 'На какой реке стоит город Красноуфимск?', en: 'On which river is Krasnoufimsk located?' }, options: [{ t: { ru: 'Уфа', en: 'Ufa' }, correct: true }, { t: { ru: 'Волга', en: 'Volga' }, correct: false }, { t: { ru: 'Кама', en: 'Kama' }, correct: false }, { t: { ru: 'Чусовая', en: 'Chusovaya' }, correct: false }], explainer: { ru: 'Город расположен на живописной реке Уфа.', en: 'The city is located on the picturesque Ufa River.' } },
    { difficulty: 'easy', q: { ru: 'В каком году была основана Красноуфимская крепость?', en: 'In what year was the Krasnoufimsk fortress founded?' }, options: [{ t: { ru: '1736', en: '1736' }, correct: true }, { t: { ru: '1703', en: '1703' }, correct: false }, { t: { ru: '1812', en: '1812' }, correct: false }, { t: { ru: '1945', en: '1945' }, correct: false }], explainer: { ru: 'Крепость основана в 1736 году.', en: 'Founded in 1736.' } },
    { difficulty: 'easy', q: { ru: 'Какое ископаемое животное стало одним из символов города (его зубную спираль нашли здесь)?', en: 'What fossil animal became a symbol of the city (its tooth whorl was found here)?' }, options: [{ t: { ru: 'Геликоприон', en: 'Helicoprion' }, correct: true }, { t: { ru: 'Мамонт', en: 'Mammoth' }, correct: false }, { t: { ru: 'Динозавр', en: 'Dinosaur' }, correct: false }, { t: { ru: 'Саблезубый тигр', en: 'Sabertooth tiger' }, correct: false }], explainer: { ru: 'Знаменитая зубная спираль акулы геликоприона была найдена в Красноуфимске.', en: 'The famous tooth whorl of the Helicoprion shark was found here.' } },
    { difficulty: 'easy', q: { ru: 'Какое название изначально носил холм, где заложили крепость?', en: 'What was the original name of the hill where the fortress was built?' }, options: [{ t: { ru: 'Красный Яр', en: 'Krasny Yar' }, correct: true }, { t: { ru: 'Белый Камень', en: 'Bely Kamen' }, correct: false }, { t: { ru: 'Высокая Гора', en: 'Vysokaya Gora' }, correct: false }, { t: { ru: 'Черный Утес', en: 'Cherny Utes' }, correct: false }], explainer: { ru: 'Крепость была заложена на урочище Красный Яр.', en: 'The fortress was built on the Krasny Yar tract.' } },
    { difficulty: 'easy', q: { ru: 'Что означал сокол в историческом гербе Красноуфимска 1783 года?', en: 'What did the falcon mean in Krasnoufimsk’s historic 1783 coat of arms?' }, options: [{ t: { ru: 'Изобилие птиц в округе города', en: 'Abundance of birds around the town' }, correct: true }, { t: { ru: 'Богатые хлебные поля уезда', en: 'Rich grain fields of the district' }, correct: false }, { t: { ru: 'Торговлю по реке Уфе', en: 'Trade along the Ufa River' }, correct: false }, { t: { ru: 'Мирную жизнь казачьей крепости', en: 'Peaceful life of the Cossack fortress' }, correct: false }], explainer: { ru: 'Историческое описание герба 1783 года: серебряный сокол «означающий великое изобилие вокруг того города оных птиц».', en: 'The 1783 blazon says the silver falcon signified the great abundance of birds around the town.' } },
    { difficulty: 'easy', q: { ru: 'Какой статус имеет Красноуфимск сегодня?', en: 'What status does Krasnoufimsk hold today?' }, options: [{ t: { ru: 'Город областного подчинения', en: 'City of regional subordination' }, correct: true }, { t: { ru: 'Деревня в составе сельского поселения', en: 'A village within a rural settlement' }, correct: false }, { t: { ru: 'Поселок городского типа', en: 'Urban-type settlement' }, correct: false }, { t: { ru: 'Село в Красноуфимском районе', en: 'A village in Krasnoufimsk District' }, correct: false }], explainer: { ru: 'Это город областного подчинения в Свердловской области.', en: 'It is a city of regional subordination in the Sverdlovsk Region.' } },
    { difficulty: 'easy', q: { ru: 'В каком регионе России находится Красноуфимск?', en: 'In which region of Russia is Krasnoufimsk located?' }, options: [{ t: { ru: 'Свердловская область', en: 'Sverdlovsk Region' }, correct: true }, { t: { ru: 'Челябинская область', en: 'Chelyabinsk Region' }, correct: false }, { t: { ru: 'Пермский край', en: 'Perm Krai' }, correct: false }, { t: { ru: 'Республика Башкортостан', en: 'Republic of Bashkortostan' }, correct: false }], explainer: { ru: 'Город находится на юго-западе Свердловской области.', en: 'The city is in the south-west of the Sverdlovsk region.' } },
    { difficulty: 'easy', q: { ru: 'Чем знаменит Красноуфимский краеведческий музей?', en: 'What is the local museum famous for?' }, options: [{ t: { ru: 'Богатой палеонтологической коллекцией', en: 'Rich paleontological collection' }, correct: true }, { t: { ru: 'Коллекцией старинных автомобилей и мотоциклов', en: 'Collection of vintage cars and bikes' }, correct: false }, { t: { ru: 'Крупнейшей картинной галереей', en: 'Largest art gallery in the Urals' }, correct: false }, { t: { ru: 'Космическими экспонатами', en: 'Space and rocket exhibits' }, correct: false }], explainer: { ru: 'Музей славится находками пермского периода, включая спирали геликоприона.', en: 'The museum is famous for its Permian period fossils.' } },
    { difficulty: 'easy', q: { ru: 'Какой железной дорогой город соединен с остальным миром?', en: 'Which railway connects the city?' }, options: [{ t: { ru: 'Казанский ход Транссиба', en: 'Kazan route of the Trans-Siberian' }, correct: true }, { t: { ru: 'Байкало-Амурская магистраль', en: 'Baikal–Amur trunk railway' }, correct: false }, { t: { ru: 'Китайско-Восточная железная дорога', en: 'Chinese Eastern trunk line' }, correct: false }, { t: { ru: 'Северная железная дорога', en: 'Northern railway of Russia' }, correct: false }], explainer: { ru: 'Станция Красноуфимск расположена на казанском (историческом) ходу Транссиба Москва — Казань — Екатеринбург и относится к Ижевскому региону Горьковской железной дороги.', en: 'Krasnoufimsk station lies on the Kazan route of the Trans-Siberian Railway, Moscow — Kazan — Yekaterinburg, in the Izhevsk region of the Gorky Railway.' } },
    { difficulty: 'easy', q: { ru: 'Какой главный памятник архитектуры встречает прибывающих на поездах?', en: 'Which main architectural monument greets train arrivals?' }, options: [{ t: { ru: 'Исторический вокзал Красноуфимска', en: 'The historic Krasnoufimsk station' }, correct: true }, { t: { ru: 'Башня Сююмбике в Казанском кремле', en: 'Suyumbike Tower in Kazan Kremlin' }, correct: false }, { t: { ru: 'Нереализованный Дворец Советов', en: 'The unbuilt Palace of Soviets' }, correct: false }, { t: { ru: 'Московский Кремль в столице', en: 'The Moscow Kremlin in the capital' }, correct: false }], explainer: { ru: 'Вокзал Красноуфимска — архитектурный шедевр начала XX века.', en: 'The station is an architectural masterpiece of the early 20th century.' } },
    { difficulty: 'easy', q: { ru: 'Какое восстание поддержали казаки Красноуфимска в 1774 году?', en: 'Which rebellion did the Krasnoufimsk Cossacks support in 1774?' }, options: [{ t: { ru: 'Восстание Емельяна Пугачёва', en: 'Yemelyan Pugachev\'s rebellion' }, correct: true }, { t: { ru: 'Восстание Степана Разина', en: 'Stepan Razin\'s rebellion' }, correct: false }, { t: { ru: 'Восстание декабристов', en: 'The Decembrist revolt' }, correct: false }, { t: { ru: 'Медный бунт в Москве', en: 'The Copper Riot in Moscow' }, correct: false }], explainer: { ru: 'Красноуфимцы примкнули к армии Пугачева и участвовали в Крестьянской войне.', en: 'Krasnoufimsk people joined Pugachev\'s army.' } },
    { difficulty: 'easy', q: { ru: 'В каком году Красноуфимск отмечает 290-летие со дня основания?', en: 'In what year does Krasnoufimsk mark its 290th anniversary?' }, options: [{ t: { ru: '2026', en: '2026' }, correct: true }, { t: { ru: '2016', en: '2016' }, correct: false }, { t: { ru: '2006', en: '2006' }, correct: false }, { t: { ru: '1996', en: '1996' }, correct: false }], explainer: { ru: 'Город основан в 1736 году, поэтому 290-летие приходится на 2026 год — ему и посвящён этот проект.', en: 'The city was founded in 1736, so the 290th anniversary falls in 2026, the year this project is dedicated to.' } },
    { difficulty: 'easy', q: { ru: 'Какая гора в западной части города служит главной смотровой площадкой?', en: 'Which mountain in the western part of the city is its main viewpoint?' }, options: [{ t: { ru: 'Дивья гора', en: 'Divya Mountain' }, correct: true }, { t: { ru: 'Соколиный камень', en: 'Falcon Rock' }, correct: false }, { t: { ru: 'Красный Яр', en: 'Krasny Yar' }, correct: false }, { t: { ru: 'Саранинский Лог', en: 'Saraninsky Log' }, correct: false }], explainer: { ru: 'С открытых склонов Дивьей горы видны город и долина реки Уфы; здесь же находится комплекс земской больницы.', en: 'From the open slopes of Divya Mountain you can see the town and the Ufa valley; the zemstvo hospital stands here too.' } },
    { difficulty: 'easy', q: { ru: 'Какой паровоз-памятник установлен у локомотивного депо станции Красноуфимск?', en: 'Which steam locomotive monument stands by the Krasnoufimsk depot?' }, options: [{ t: { ru: 'Серия «Л» («Лебедянка»)', en: 'Class L ("Lebedyanka")' }, correct: true }, { t: { ru: 'Серия «Э» («Русский»)', en: 'Class E ("Russian")' }, correct: false }, { t: { ru: 'Серия «С» («Сормовский»)', en: 'Class S ("Sormovsky")' }, correct: false }, { t: { ru: 'Серия «О» («Основной»)', en: 'Class O ("Osnovnoy")' }, correct: false }], explainer: { ru: 'Подлинный магистральный паровоз Л-1699 построен на Коломенском заводе в 1951 году; прозвище дано в честь конструктора Л. С. Лебедянского.', en: 'The genuine mainline locomotive L-1699 was built at the Kolomna works in 1951; its nickname honours designer L. S. Lebedyansky.' } },
    { difficulty: 'easy', q: { ru: 'Как называется исторический парк при комплексе земской больницы?', en: 'What is the historic park at the zemstvo hospital complex called?' }, options: [{ t: { ru: 'Парк «Целитель»', en: 'Tselitel Park' }, correct: true }, { t: { ru: 'Парк «Уральский»', en: 'Uralsky Park' }, correct: false }, { t: { ru: 'Сад «Медикус»', en: 'Medicus Garden' }, correct: false }, { t: { ru: 'Сквер «Земский»', en: 'Zemsky Square' }, correct: false }], explainer: { ru: 'Парк «Целитель» заложил М. И. Мизеров в 1884 году как часть больничной среды; сегодня в нём стоят музейные павильоны.', en: 'M. I. Mizerov laid out Tselitel Park in 1884 as part of the hospital grounds; today the museum pavilions stand in it.' } },
    { difficulty: 'easy', q: { ru: 'Какая скульптура на набережной Уфы посвящена лётчице Ираиде Вертипраховой?', en: 'Which embankment sculpture is dedicated to the pilot Iraida Vertiprakhova?' }, options: [{ t: { ru: 'Девочка с самолётиком', en: 'Girl with a Paper Plane' }, correct: true }, { t: { ru: 'Бравый казак', en: 'Brave Cossack of the Fortress' }, correct: false }, { t: { ru: 'Акула Геликоприон', en: 'Helicoprion Shark of the Ufa' }, correct: false }, { t: { ru: 'Перекрёсток времён', en: 'Crossroads of Times' }, correct: false }], explainer: { ru: 'Бронзовую «Девочку с самолётиком» установили в 2019 году в честь уроженки города И. Ф. Вертипраховой — заслуженного пилота СССР.', en: 'The bronze "Girl with a Paper Plane" was installed in 2019 in honour of local-born I. F. Vertiprakhova, an Honoured Pilot of the USSR.' } },
    { difficulty: 'easy', q: { ru: 'Какой музей работает в комплексе бывшей земской больницы?', en: 'Which museum occupies the former zemstvo hospital complex?' }, options: [{ t: { ru: '«Красноуфимская земская больница»', en: '"Krasnoufimsk Zemstvo Hospital"' }, correct: true }, { t: { ru: '«Красноуфимская уездная управа»', en: '"Krasnoufimsk District Uprava"' }, correct: false }, { t: { ru: '«Красноуфимский купеческий дом»', en: '"Krasnoufimsk Merchant House"' }, correct: false }, { t: { ru: '«Красноуфимская казачья изба»', en: '"Krasnoufimsk Cossack Izba"' }, correct: false }], explainer: { ru: 'Музей «Красноуфимская земская больница» — филиал Свердловского областного музея истории медицины; он объединяет пять павильонов.', en: 'The Zemstvo Hospital Museum is a branch of the Sverdlovsk regional museum of the history of medicine and unites five pavilions.' } },
    { difficulty: 'easy', q: { ru: 'Сколько примерно километров от Екатеринбурга до Красноуфимска по дороге?', en: 'Roughly how many kilometres is it from Yekaterinburg to Krasnoufimsk by road?' }, options: [{ t: { ru: 'Около 200 км', en: 'About 200 km' }, correct: true }, { t: { ru: 'Около 90 км', en: 'About 90 km' }, correct: false }, { t: { ru: 'Около 350 км', en: 'About 350 km' }, correct: false }, { t: { ru: 'Около 500 км', en: 'About 500 km' }, correct: false }], explainer: { ru: 'Планировщик сайта считает расстояние Екатеринбург — Красноуфимск как примерно 200 км: по Р-242 до Ачита, далее по региональной дороге.', en: 'The site\'s planner estimates Yekaterinburg to Krasnoufimsk at about 200 km: along the R-242 to Achit, then a regional road.' } },
    { difficulty: 'easy', q: { ru: 'Какого цвета поле на историческом гербе Красноуфимска 1783 года?', en: 'What colour is the field of Krasnoufimsk\'s historic 1783 coat of arms?' }, options: [{ t: { ru: 'Зелёное', en: 'Green' }, correct: true }, { t: { ru: 'Голубое', en: 'Blue' }, correct: false }, { t: { ru: 'Червлёное', en: 'Gules' }, correct: false }, { t: { ru: 'Золотое', en: 'Gold' }, correct: false }], explainer: { ru: '17 июля 1783 года Екатерина II утвердила герб: серебряный сокол на зелёном поле — знак изобилия этих птиц в окрестных лесах.', en: 'On 17 July 1783 Catherine II approved the arms: a silver falcon on a green field, a sign of the abundance of these birds nearby.' } },
    { difficulty: 'easy', q: { ru: 'Как называется центральная площадь города с памятником Ленину?', en: 'What is the central square with the Lenin monument called?' }, options: [{ t: { ru: 'Площадь Ленина', en: 'Lenina Square' }, correct: true }, { t: { ru: 'Соборная площадь', en: 'Sobornaya Square' }, correct: false }, { t: { ru: 'Площадь Азина', en: 'Azina Square' }, correct: false }, { t: { ru: 'Торговая площадь', en: 'Torgovaya Square' }, correct: false }], explainer: { ru: 'Центральная площадь носит имя Ленина, а историческая Торговая площадь находилась отдельно — у Троицкого собора.', en: 'The central square is named after Lenin, while the historic Torgovaya Square stood separately, by the Trinity Cathedral.' } },

    { difficulty: 'easy', q: { ru: 'Какая деревянная церковь Красноуфимска продолжала работать в советские годы, ни разу не закрывшись?', en: 'Which wooden church of Krasnoufimsk stayed open through the entire Soviet era, never closing?' }, options: [{ t: { ru: 'Церковь Иннокентия Вологодского', en: 'St Innocent of Vologda Church' }, correct: true }, { t: { ru: 'Свято-Троицкий собор', en: 'Holy Trinity Cathedral' }, correct: false }, { t: { ru: 'Храм Александра Невского', en: 'Alexander Nevsky Church' }, correct: false }, { t: { ru: 'Часовня Иосифа Песнописца', en: 'Chapel of St Joseph the Hymnographer' }, correct: false }], explainer: { ru: 'Церковь Иннокентия Вологодского (1886 год, Транспортная ул., 1А) в советское время не закрывали, хотя в 1934 году запретили колокольный звон.', en: 'The wooden church of St Innocent (built 1886, 1A Transportnaya St.) was never closed in Soviet times, though bell ringing was banned in 1934.' } },
    { difficulty: 'easy', q: { ru: 'Какая деятельница революционного движения, соратница Ленина, жила в эвакуации в Красноуфимске в годы Великой Отечественной войны?', en: 'Which revolutionary activist, an associate of Lenin, lived in Krasnoufimsk in evacuation during the Great Patriotic War?' }, options: [{ t: { ru: 'Елена Стасова', en: 'Elena Stasova' }, correct: true }, { t: { ru: 'Надежда Крупская', en: 'Nadezhda Krupskaya' }, correct: false }, { t: { ru: 'Клара Цеткин', en: 'Clara Zetkin' }, correct: false }, { t: { ru: 'Александра Коллонтай', en: 'Alexandra Kollontai' }, correct: false }], explainer: { ru: 'В деревянном доме на Пролетарской, 101 в годы войны жила в эвакуации Елена Дмитриевна Стасова — деятель партии с 1898 года.', en: 'During the war, Elena D. Stasova, a party activist since 1898, lived in evacuation in the wooden house at 101 Proletarskaya St.' } },
    // --- MEDIUM (33 вопроса, в игру идёт 15) ---
    { difficulty: 'medium', q: { ru: 'Для защиты от чьих набегов была построена Красноуфимская крепость?', en: 'Whose raids was the fortress built to guard against?' }, options: [{ t: { ru: 'Восставших башкирских отрядов', en: 'Bashkir rebel detachments' }, correct: true }, { t: { ru: 'Шведских королевских войск', en: 'Swedish royal army corps' }, correct: false }, { t: { ru: 'Монгольских конных туменов', en: 'Mongol mounted tumens' }, correct: false }, { t: { ru: 'Казахских степных отрядов', en: 'Kazakh steppe detachments' }, correct: false }], explainer: { ru: 'Она защищала уральские заводы от набегов восставших племен.', en: 'It protected Ural plants from rebel tribes.' } },
    { difficulty: 'medium', q: { ru: 'Кем была основана Красноуфимская крепость в 1736 году по предписанию Оренбургской экспедиции?', en: 'Who founded the Krasnoufimsk fortress in 1736 under orders of the Orenburg Expedition?' }, options: [{ t: { ru: 'Полковником А. И. Тевкелевым', en: 'Colonel A. I. Tevkelev' }, correct: true }, { t: { ru: 'Атаманом Ермаком Тимофеевичем', en: 'Ataman Yermak Timofeyevich' }, correct: false }, { t: { ru: 'Никитой Демидовым', en: 'Nikita Demidov' }, correct: false }, { t: { ru: 'Емельяном Пугачевым', en: 'Yemelyan Pugachev' }, correct: false }], explainer: { ru: 'Именно полковник Алексей Иванович Тевкелев заложил крепость летом 1736 года.', en: 'Colonel Alexey Ivanovich Tevkelev founded the fortress in summer 1736.' } },
    { difficulty: 'medium', q: { ru: 'В каком году Красноуфимск получил статус уездного города Пермского наместничества?', en: 'In what year did Krasnoufimsk receive the status of a district town of the Perm Viceroyalty?' }, options: [{ t: { ru: '1781', en: '1781' }, correct: true }, { t: { ru: '1736', en: '1736' }, correct: false }, { t: { ru: '1812', en: '1812' }, correct: false }, { t: { ru: '1905', en: '1905' }, correct: false }], explainer: { ru: 'По указу Екатерины II в 1781 году крепость стала городом.', en: 'By Catherine II decree in 1781, it became a city.' } },
    { difficulty: 'medium', q: { ru: 'К какому геологическому периоду относятся знаменитые красноуфимские ископаемые?', en: 'To which geological period do the famous Krasnoufimsk fossils belong?' }, options: [{ t: { ru: 'Пермский', en: 'Permian' }, correct: true }, { t: { ru: 'Юрский', en: 'Jurassic' }, correct: false }, { t: { ru: 'Меловой', en: 'Cretaceous' }, correct: false }, { t: { ru: 'Кембрийский', en: 'Cambrian' }, correct: false }], explainer: { ru: 'Эти отложения сформировались около 290 млн лет назад в пермском периоде.', en: 'Formed about 290 million years ago in the Permian period.' } },
    { difficulty: 'medium', q: { ru: 'Где краевед А. Г. Бессонов нашёл зубные спирали геликоприона?', en: 'Where did the local historian A. G. Bessonov find the Helicoprion tooth whorls?' }, options: [{ t: { ru: 'В карьере на Дивьей горе', en: 'In a quarry on Divya Mountain' }, correct: true }, { t: { ru: 'В скалах Соколиного камня', en: 'In the Falcon Rock cliffs' }, correct: false }, { t: { ru: 'На берегу реки Сараны', en: 'On the bank of the Sarana River' }, correct: false }, { t: { ru: 'В шахте под Пудлинговым', en: 'In a mine near Pudlingovy' }, correct: false }], explainer: { ru: 'Спирали найдены в карьере на склоне Дивьей горы: в 1898 году Бессонов передал их академику А. П. Карпинскому.', en: 'The whorls were found in a quarry on Divya Mountain; in 1898 Bessonov passed them to academician A. P. Karpinsky.' } },
    { difficulty: 'medium', q: { ru: 'Какое училище Красноуфимска в 1889 году было преобразовано в промышленное?', en: 'Which Krasnoufimsk school was reorganized into an industrial school in 1889?' }, options: [{ t: { ru: 'Красноуфимское реальное училище', en: 'Krasnoufimsk Real School' }, correct: true }, { t: { ru: 'Уральский государственный университет', en: 'Ural State University' }, correct: false }, { t: { ru: 'Морская академия дальнего плавания', en: 'Maritime Academy of Long Voyages' }, correct: false }, { t: { ru: 'Государственная консерватория', en: 'State Conservatory' }, correct: false }], explainer: { ru: 'Реальное училище открыто в 1875 году, а 27 августа 1889 года преобразовано в промышленное.', en: 'The Real School opened in 1875 and was reorganized into an Industrial School on 27 August 1889.' } },
    { difficulty: 'medium', q: { ru: 'Чем преимущественно занимался Красноуфимский уезд до революции?', en: 'What was the main economic activity in the Krasnoufimsk district before the revolution?' }, options: [{ t: { ru: 'Сельское хозяйство и ремёсла', en: 'Farming and crafts' }, correct: true }, { t: { ru: 'Крупная чёрная металлургия', en: 'Large-scale iron smelting' }, correct: false }, { t: { ru: 'Добыча нефти и газа', en: 'Oil and gas extraction' }, correct: false }, { t: { ru: 'Машиностроение и металлообработка', en: 'Machine building and metalworking' }, correct: false }], explainer: { ru: 'Уезд был преимущественно сельскохозяйственным.', en: 'The district was mainly agricultural.' } },
    { difficulty: 'medium', q: { ru: 'Сколько длилось строительство железной дороги Казань — Екатеринбург, которая прошла через Красноуфимск?', en: 'How long did it take to build the Kazan–Yekaterinburg railway through Krasnoufimsk?' }, options: [{ t: { ru: 'С 1914 по 1920 год', en: 'From 1914 to 1920' }, correct: true }, { t: { ru: 'С 1890 по 1895 год', en: 'From 1890 to 1895' }, correct: false }, { t: { ru: 'С 1930 по 1935 год', en: 'From 1930 to 1935' }, correct: false }, { t: { ru: 'Менее года', en: 'Less than a year' }, correct: false }], explainer: { ru: 'Строительство началось в 1914 году; первый поезд встретили в 1919-м, а сквозное движение восстановлено в 1920 году.', en: 'Construction began in 1914; the first train was welcomed in 1919 and through traffic restored in 1920.' } },
    { difficulty: 'medium', q: { ru: 'Какой знаменитый земский врач добился строительства в Красноуфимске образцовой больницы?', en: 'Which famous zemstvo doctor secured the construction of an exemplary hospital in Krasnoufimsk?' }, options: [{ t: { ru: 'Матвей Иванович Мизеров', en: 'Matvey Ivanovich Mizerov' }, correct: true }, { t: { ru: 'Николай Васильевич Склифосовский', en: 'Nikolay Sklifosovsky' }, correct: false }, { t: { ru: 'Николай Иванович Пирогов', en: 'Nikolay Ivanovich Pirogov' }, correct: false }, { t: { ru: 'Владимир Михайлович Бехтерев', en: 'Vladimir Mikhailovich Bekhterev' }, correct: false }], explainer: { ru: 'По проекту М. И. Мизерова в 1886 году построили больницу с хирургическим и терапевтическим корпусами. Глазных больных лечила его ученица, врач-офтальмолог Е. Д. Садовникова.', en: 'The hospital, with surgical and therapeutic wings, was built to Dr. Mizerov’s design in 1886. Eye patients were treated by his student, the ophthalmologist E. D. Sadovnikova.' } },
    { difficulty: 'medium', q: { ru: 'Что изображено на гербе Красноуфимского округа (утверждён в 2002 году)?', en: 'What is depicted on the coat of arms of the Krasnoufimsk district (adopted in 2002)?' }, options: [{ t: { ru: 'Летящий сокол и волнистая перевязь', en: 'A flying falcon and a wavy bend' }, correct: true }, { t: { ru: 'Семь серебряных звёзд по числу волостей', en: 'Seven silver stars for seven volosts' }, correct: false }, { t: { ru: 'Золотой сноп пшеницы и шестерня', en: 'A golden wheat sheaf and a cogwheel' }, correct: false }, { t: { ru: 'Бегущий лось на голубом поле', en: 'A running elk on a blue field' }, correct: false }], explainer: { ru: 'Герб района повторяет исторический символ города — сокола, но летящего, и дополнен серебряной волнообразной перевязью — рекой Уфой. Утверждён решением районной Думы от 29.08.2002 № 201, внесён в Государственный геральдический регистр под № 1029.', en: 'The district arms repeat the historic falcon of the town, but in flight, plus a silver wavy bend for the Ufa River. Adopted by District Duma decision No. 201 of 29 August 2002; State Heraldic Register No. 1029.' } },
    { difficulty: 'medium', q: { ru: 'Какие виадуки находятся недалеко от Красноуфимска?', en: 'Which viaducts are located near Krasnoufimsk?' }, options: [{ t: { ru: 'Рябиновский и Пудлинговский виадуки', en: 'Ryabinovsky and Pudlingovsky viaducts' }, correct: true }, { t: { ru: 'Виадук Мийо во Франции', en: 'Millau Viaduct in France' }, correct: false }, { t: { ru: 'Виадук Гленфиннан в Шотландском нагорье', en: 'Glenfinnan Viaduct in the Scottish Highlands' }, correct: false }, { t: { ru: 'Босфорский мост в Турции', en: 'Bosphorus Bridge in Türkiye' }, correct: false }], explainer: { ru: 'В окрестностях города есть живописные старинные виадуки 1910-х годов.', en: 'There are picturesque viaducts from the 1910s nearby.' } },
    { difficulty: 'medium', q: { ru: 'В каком стиле построено здание Свято-Троицкого собора?', en: 'In what style is the Holy Trinity Cathedral built?' }, options: [{ t: { ru: 'Классицизм с чертами барокко', en: 'Classicism with Baroque features' }, correct: true }, { t: { ru: 'Русское узорочье XVII века', en: '17th-century Russian uzorochye' }, correct: false }, { t: { ru: 'Северный модерн начала XX века', en: 'Early 20th-century Northern Art Nouveau' }, correct: false }, { t: { ru: 'Неоготика XIX века', en: '19th-century Neo-Gothic' }, correct: false }], explainer: { ru: 'Собор построен к 1804 году в переходном стиле: классицизм с барочными чертами.', en: 'The cathedral was built by 1804 in a transitional style: Classicism with Baroque features.' } },
    { difficulty: 'medium', q: { ru: 'Какой выдающийся геолог и академик впервые научно описал зубную спираль красноуфимского геликоприона?', en: 'Which prominent geologist scientifically described the Krasnoufimsk Helicoprion tooth whorl?' }, options: [{ t: { ru: 'Александр Карпинский', en: 'Alexander Karpinsky' }, correct: true }, { t: { ru: 'Владимир Афанасьевич Обручев', en: 'Vladimir Obruchev' }, correct: false }, { t: { ru: 'Александр Евгеньевич Ферсман', en: 'Alexander Fersman' }, correct: false }, { t: { ru: 'Владимир Иванович Вернадский', en: 'Vladimir Vernadsky' }, correct: false }], explainer: { ru: 'В 1899 году академик А. П. Карпинский исследовал находку краеведа А. Г. Бессонова и дал научное описание Helicoprion bessonowi.', en: 'In 1899, Academician Karpinsky studied the fossil found by Bessonov and published the first scientific description of Helicoprion bessonowi.' } },
    { difficulty: 'medium', q: { ru: 'Какое учебное заведение Красноуфимска стало одним из первых центров сельскохозяйственного образования на Урале?', en: 'Which Krasnoufimsk institution became one of the first centres of agricultural education in the Urals?' }, options: [{ t: { ru: 'Реальное, затем промышленное училище', en: 'The real, later industrial, school' }, correct: true }, { t: { ru: 'Уральский государственный университет', en: 'Ural State University' }, correct: false }, { t: { ru: 'Горный институт Екатеринбурга', en: 'Mining Institute of Yekaterinburg' }, correct: false }, { t: { ru: 'Духовная семинария Перми', en: 'Theological seminary of Perm' }, correct: false }], explainer: { ru: 'В 1875 году открылось реальное училище с сельскохозяйственным направлением; в 1889 году оно стало промышленным.', en: 'The Real School with an agricultural focus opened in 1875; in 1889 it became an Industrial School.' } },
    { difficulty: 'medium', q: { ru: 'Что разместили в школах и больнице Красноуфимска в годы Великой Отечественной войны?', en: 'What was housed in Krasnoufimsk schools and hospital during the Great Patriotic War?' }, options: [{ t: { ru: 'Эвакогоспитали для раненых бойцов', en: 'Evacuation hospitals for wounded soldiers' }, correct: true }, { t: { ru: 'Штабы крупных танковых соединений', en: 'Headquarters of large tank formations' }, correct: false }, { t: { ru: 'Склады трофейной бронетехники', en: 'Warehouses of captured armoured vehicles' }, correct: false }, { t: { ru: 'Курсы военных лётчиков', en: 'Training courses for military pilots' }, correct: false }], explainer: { ru: 'Красноуфимск стал тыловым центром: сюда эвакуировали предприятия, а госпитали размещали в школах и больнице Мизерова.', en: 'Krasnoufimsk became a rear centre: enterprises were evacuated here and hospitals were placed in schools and the Mizerov hospital.' } },
    { difficulty: 'medium', q: { ru: 'Какой московский вокзал построил академик А. В. Щусев?', en: 'Which Moscow station did academician A. V. Shchusev build?' }, options: [{ t: { ru: 'Казанский', en: 'Kazansky' }, correct: true }, { t: { ru: 'Ярославский', en: 'Yaroslavsky' }, correct: false }, { t: { ru: 'Курский', en: 'Kursky' }, correct: false }, { t: { ru: 'Белорусский', en: 'Belorussky' }, correct: false }], explainer: { ru: 'Мастерская Щусева разрабатывала ансамбль станций Казанбургской дороги, а сам он известен как автор Казанского вокзала в Москве.', en: 'Shchusev\'s workshop designed the ensemble of stations on the Kazanburg line, and he is known as the author of Kazansky station in Moscow.' } },
    { difficulty: 'medium', q: { ru: 'На какой улице находится Красноуфимский краеведческий музей?', en: 'On which street is the Krasnoufimsk museum of local history?' }, options: [{ t: { ru: 'Советская', en: 'Sovetskaya' }, correct: true }, { t: { ru: 'Куйбышева', en: 'Kuibysheva' }, correct: false }, { t: { ru: 'Мизерова', en: 'Mizerova' }, correct: false }, { t: { ru: 'Пролетарская', en: 'Proletarskaya' }, correct: false }], explainer: { ru: 'Музей занимает здание по ул. Советской, 42 — бывший Дом быта «Урал»; переезд туда состоялся в 1998 году.', en: 'The museum occupies 42 Sovetskaya Street, the former "Ural" consumer-services house; it moved there in 1998.' } },
    { difficulty: 'medium', q: { ru: 'Как называлась улица Советская в уездном Красноуфимске?', en: 'What was Sovetskaya Street called in the district town?' }, options: [{ t: { ru: 'Соболевская', en: 'Sobolevskaya' }, correct: true }, { t: { ru: 'Криулинская', en: 'Kriulinskaya' }, correct: false }, { t: { ru: 'Торговая', en: 'Torgovaya' }, correct: false }, { t: { ru: 'Вокзальная', en: 'Vokzalnaya' }, correct: false }], explainer: { ru: 'Улица Советская (бывшая Соболевская) сложилась как торговый центр уездного города в конце XIX века.', en: 'Sovetskaya Street, formerly Sobolevskaya, became the trading centre of the district town in the late 19th century.' } },
    { difficulty: 'medium', q: { ru: 'Кто заложил парк «Целитель» при земской больнице?', en: 'Who laid out the Tselitel park by the zemstvo hospital?' }, options: [{ t: { ru: 'М. И. Мизеров', en: 'M. I. Mizerov' }, correct: true }, { t: { ru: 'И. И. Барсуков', en: 'I. I. Barsukov' }, correct: false }, { t: { ru: 'А. Г. Бессонов', en: 'A. G. Bessonov' }, correct: false }, { t: { ru: 'Н. А. Соковнин', en: 'N. A. Sokovnin' }, correct: false }], explainer: { ru: 'Парк заложил земский врач Матвей Иванович Мизеров в 1884 году — за два года до открытия больничного комплекса.', en: 'The park was laid out by zemstvo doctor Matvey Mizerov in 1884, two years before the hospital complex opened.' } },
    { difficulty: 'medium', q: { ru: 'По проекту какого архитектора построена церковь Александра Невского?', en: 'Which architect designed the Church of St Alexander Nevsky?' }, options: [{ t: { ru: 'Д. П. Рябов', en: 'D. P. Ryabov' }, correct: true }, { t: { ru: 'А. В. Щусев', en: 'A. V. Shchusev' }, correct: false }, { t: { ru: 'К. А. Бернацкий', en: 'K. A. Bernatsky' }, correct: false }, { t: { ru: 'И. И. Зелязе', en: 'I. I. Zelyaze' }, correct: false }], explainer: { ru: 'Проект выполнил архитектор Д. П. Рябов безвозмездно: храм заложили в 1903 году, а освятили в 1914-м.', en: 'Architect D. P. Ryabov produced the design free of charge; the church was founded in 1903 and consecrated in 1914.' } },
    { difficulty: 'medium', q: { ru: 'В каком году освятили церковь святого Александра Невского?', en: 'In what year was the Church of St Alexander Nevsky consecrated?' }, options: [{ t: { ru: '1914', en: '1914' }, correct: true }, { t: { ru: '1881', en: '1881' }, correct: false }, { t: { ru: '1903', en: '1903' }, correct: false }, { t: { ru: '1930', en: '1930' }, correct: false }], explainer: { ru: 'Храм заложили в 1903 году, а освятили в 1914-м — накануне Первой мировой войны.', en: 'The church was founded in 1903 and consecrated in 1914, on the eve of the First World War.' } },
    { difficulty: 'medium', q: { ru: 'Что установлено рядом со скульптурой «Бравый казак» на набережной?', en: 'What stands next to the Brave Cossack sculpture on the embankment?' }, options: [{ t: { ru: 'Пушка по историческим эскизам', en: 'A cannon from historic drawings' }, correct: true }, { t: { ru: 'Макет крепостной башни', en: 'A model of a fortress tower' }, correct: false }, { t: { ru: 'Колокол из старой часовни', en: 'A bell from the old chapel' }, correct: false }, { t: { ru: 'Якорь с речной пристани', en: 'An anchor from the river wharf' }, correct: false }], explainer: { ru: 'Рядом со скульптурой казака Красноуфимской крепости стоит пушка, изготовленная по историческим эскизам.', en: 'A cannon made from historic drawings stands next to the sculpture of the Krasnoufimsk fortress Cossack.' } },
    { difficulty: 'medium', q: { ru: 'Как называют городские часы на центральной площади?', en: 'What are the town clock on the central square known as?' }, options: [{ t: { ru: '«Перекрёсток времён»', en: '"Crossroads of Times"' }, correct: true }, { t: { ru: '«Красноуфимский Арбат»', en: '"Krasnoufimsk Arbat"' }, correct: false }, { t: { ru: '«Часовая башня Уфы»', en: '"Ufa Clock Tower"' }, correct: false }, { t: { ru: '«Ворота Красного Яра»', en: '"Gates of Krasny Yar"' }, correct: false }], explainer: { ru: 'Часы на перекрёстке двух дорог символизируют переплетение времён и известны как «Красноуфимский Биг-Бен».', en: 'The clock at the crossing of two roads symbolises the intertwining of times and is nicknamed the Krasnoufimsk Big Ben.' } },
    { difficulty: 'medium', q: { ru: 'В каком году земство основало Красноуфимский краеведческий музей?', en: 'In what year did the zemstvo found the local history museum?' }, options: [{ t: { ru: '1912', en: '1912' }, correct: true }, { t: { ru: '1875', en: '1875' }, correct: false }, { t: { ru: '1898', en: '1898' }, correct: false }, { t: { ru: '1930', en: '1930' }, correct: false }], explainer: { ru: 'Музей основан земством в 1912 году; с 1998 года он работает в здании на ул. Советской, 42.', en: 'The zemstvo founded the museum in 1912; since 1998 it has worked at 42 Sovetskaya Street.' } },
    { difficulty: 'medium', q: { ru: 'Что находилось в здании, где с 1998 года работает краеведческий музей?', en: 'What was in the building the museum has occupied since 1998?' }, options: [{ t: { ru: 'Дом быта «Урал»', en: 'The Ural service house' }, correct: true }, { t: { ru: 'Земская управа', en: 'The district zemstvo uprava' }, correct: false }, { t: { ru: 'Реальное училище', en: 'The Krasnoufimsk real school' }, correct: false }, { t: { ru: 'Городская дума', en: 'The Krasnoufimsk town duma' }, correct: false }], explainer: { ru: 'Музей переехал в трёхэтажное кирпичное здание бывшего Дома быта «Урал» на ул. Советской, 42.', en: 'The museum moved into the three-storey brick building of the former "Ural" services house at 42 Sovetskaya Street.' } },
    { difficulty: 'medium', q: { ru: 'Сколько павильонов объединяет музей «Красноуфимская земская больница»?', en: 'How many pavilions does the Zemstvo Hospital Museum unite?' }, options: [{ t: { ru: 'Пять', en: 'Five' }, correct: true }, { t: { ru: 'Два', en: 'Two' }, correct: false }, { t: { ru: 'Три', en: 'Three' }, correct: false }, { t: { ru: 'Семь', en: 'Seven' }, correct: false }], explainer: { ru: 'Комплекс объединяет пять павильонов: рождения, земской медицины, народной медицины, советского периода и современной сельской медицины.', en: 'The complex unites five pavilions: birth, zemstvo medicine, folk medicine, the Soviet period and modern rural medicine.' } },
    { difficulty: 'medium', q: { ru: 'С какого года ведутся наблюдения на государственной метеостанции Красноуфимск?', en: 'Since when has the state weather station in Krasnoufimsk kept records?' }, options: [{ t: { ru: 'С 1924 года', en: 'Since 1924' }, correct: true }, { t: { ru: 'С 1877 года', en: 'Since 1877' }, correct: false }, { t: { ru: 'С 1912 года', en: 'Since 1912' }, correct: false }, { t: { ru: 'С 1946 года', en: 'Since 1946' }, correct: false }], explainer: { ru: 'Метеостанция при реальном училище появилась в 1877 году, а государственная станция с индексом ВМО 28434 основана 1 июня 1924 года.', en: 'A station at the real school appeared in 1877, while the state station with WMO index 28434 was founded on 1 June 1924.' } },
    { difficulty: 'medium', q: { ru: 'На базе какого хозяйства создали Красноуфимскую селекционную станцию?', en: 'On the base of which farm was the Krasnoufimsk breeding station created?' }, options: [{ t: { ru: 'Учебного хозяйства училища', en: 'The school\'s training farm' }, correct: true }, { t: { ru: 'Имения купцов Шевелиных', en: 'The Shevelin merchants\' estate' }, correct: false }, { t: { ru: 'Фермы земской больницы', en: 'The zemstvo hospital farm' }, correct: false }, { t: { ru: 'Сада Земской управы', en: 'The zemstvo uprava garden' }, correct: false }], explainer: { ru: 'Станцию создали в 1933 году на базе учебного хозяйства реального училища; с 1956 года она входила в Уральский НИИ сельского хозяйства.', en: 'It was created in 1933 on the base of the real school\'s training farm and from 1956 belonged to the Ural agricultural research institute.' } },
    { difficulty: 'medium', q: { ru: 'Кто из будущих маршалов учился в Красноуфимском реальном училище?', en: 'Which future marshal studied at the Krasnoufimsk real school?' }, options: [{ t: { ru: 'Б. М. Шапошников', en: 'B. M. Shaposhnikov' }, correct: true }, { t: { ru: 'Г. К. Жуков', en: 'G. K. Zhukov' }, correct: false }, { t: { ru: 'К. К. Рокоссовский', en: 'K. K. Rokossovsky' }, correct: false }, { t: { ru: 'А. М. Василевский', en: 'A. M. Vasilevsky' }, correct: false }], explainer: { ru: 'В 1893–1899 годах здесь учился Борис Михайлович Шапошников — будущий маршал и начальник Генерального штаба.', en: 'Boris Shaposhnikov, later a marshal and Chief of the General Staff, studied here in 1893–1899.' } },
    { difficulty: 'medium', q: { ru: 'Сколько Героев Советского Союза связано с Красноуфимском?', en: 'How many Heroes of the Soviet Union are linked to Krasnoufimsk?' }, options: [{ t: { ru: 'Шесть', en: 'Six' }, correct: true }, { t: { ru: 'Два', en: 'Two' }, correct: false }, { t: { ru: 'Четыре', en: 'Four' }, correct: false }, { t: { ru: 'Девять', en: 'Nine' }, correct: false }], explainer: { ru: 'С городом связывают имена шести Героев Советского Союза, среди них В. И. Винокуров, Н. Ф. Сухобский и С. И. Шершавин.', en: 'Six Heroes of the Soviet Union are linked with the town, among them V. I. Vinokurov, N. F. Sukhobsky and S. I. Shershavin.' } },

    { difficulty: 'medium', q: { ru: 'Чем прославился врач Э. М. Сенкевич, чей дом сохранился на углу улиц Октября и Мизерова?', en: 'What made Dr E. M. Senkevich, whose house survives at the corner of Oktyabrya and Mizerova streets, famous?' }, options: [{ t: { ru: 'Держал здесь частную клинику со стационаром', en: 'He ran a private clinic with inpatient beds here' }, correct: true }, { t: { ru: 'Основал первую земскую больницу уезда', en: 'He founded the district zemstvo hospital' }, correct: false }, { t: { ru: 'Нашёл черепа геликоприонов в карьере', en: 'He found Helicoprion skulls in a quarry' }, correct: false }, { t: { ru: 'Руководил постройкой ж/д виадуков', en: 'He supervised the building of the railway viaducts' }, correct: false }], explainer: { ru: 'До 1918 года в доме врача Сенкевича работала частная клиника со стационаром; летом 1918-го здесь размещался штаб красногвардейского отряда Я. С. Анфалова.', en: 'Until 1918 Dr Senkevich ran a private clinic with inpatient beds in this house; in summer 1918 it hosted the HQ of the Anfalov Red Guard detachment.' } },
    { difficulty: 'medium', q: { ru: 'Сколько холмов в природном комплексе Александровские сопки?', en: 'How many hills make up the Alexandrovskiye Sopki natural complex?' }, options: [{ t: { ru: 'Три', en: 'Three' }, correct: true }, { t: { ru: 'Два', en: 'Two' }, correct: false }, { t: { ru: 'Четыре', en: 'Four' }, correct: false }, { t: { ru: 'Пять', en: 'Five' }, correct: false }], explainer: { ru: 'Сопок три: Титечная (368 м), Остренькая (320 м) и Известная (302 м); на крутых южных склонах сохранилась каменистая степь.', en: 'There are three: Titichnaya (368 m), Ostrenkaya (320 m) and Izvestnaya (302 m); rocky steppe survives on their steep southern slopes.' } },
    { difficulty: 'medium', q: { ru: 'Как в открытом списке наследия названо кирпичное здание на ул. Мизерова, 66?', en: 'How is the brick building at 66 Mizerova St. listed in the open heritage register?' }, options: [{ t: { ru: 'Корпус винокуренного завода', en: 'A distillery building' }, correct: true }, { t: { ru: 'Дом купца Шевелина', en: 'Merchant Shevelin\'s house' }, correct: false }, { t: { ru: 'Пожарное депо', en: 'A fire depot' }, correct: false }, { t: { ru: 'Дом врача Сенкевича', en: 'Dr Senkevich\'s house' }, correct: false }], explainer: { ru: 'Здание начала XX века названо корпусом винокуренного завода; в публикациях встречается и версия о винном погребе — историческое назначение уточняется.', en: 'The early-20th-century building is listed as a distillery; publications also call it a wine cellar, so its historic purpose is still being clarified.' } },
    // --- HARD (43 вопроса, в игру идёт 20) ---
    { difficulty: 'hard', q: { ru: 'Что утратил Свято-Троицкий собор в советские годы?', en: 'What did the Holy Trinity Cathedral lose in Soviet times?' }, options: [{ t: { ru: 'Колокольню и купол', en: 'The bell tower and dome' }, correct: true }, { t: { ru: 'Трапезную и притвор', en: 'The refectory and porch' }, correct: false }, { t: { ru: 'Фрески и иконостас', en: 'The frescoes and iconostasis' }, correct: false }, { t: { ru: 'Ограду и ворота', en: 'The fence and gates' }, correct: false }], explainer: { ru: 'Храм перестроили: высокая ярусная колокольня и купол были утрачены, а приход вновь зарегистрировали только в 2001 году.', en: 'The church was rebuilt: its tall tiered bell tower and dome were lost, and the parish was registered again only in 2001.' } },
    { difficulty: 'hard', q: { ru: 'Что изначально означало название урочища «Красный Яр», давшее имя крепости?', en: 'What did the original name of the site "Krasny Yar" mean?' }, options: [{ t: { ru: 'Красивый крутой берег Уфы', en: 'A beautiful steep bank of the Ufa' }, correct: true }, { t: { ru: 'Цвет местной кирпичной глины', en: 'The color of local red clay' }, correct: false }, { t: { ru: 'Революционное знамя казаков', en: 'A revolutionary flag of Cossacks' }, correct: false }, { t: { ru: 'Обилие ягод шиповника на скалах', en: 'Abundance of rosehips on the rocks' }, correct: false }], explainer: { ru: 'Слово «яр» в славянских говорах означает высокий крутой берег или обрыв над рекой, а «красный» — красивый и статный.', en: 'The word "yar" in old Slavic dialects denotes a high steep river bluff, while "krasny" traditionally meant beautiful.' } },
    { difficulty: 'hard', q: { ru: 'Отряд какого сподвижника Емельяна Пугачёва вошёл в Красноуфимск в январе 1774 года?', en: 'Which Pugachev associate led the detachment that entered Krasnoufimsk in January 1774?' }, options: [{ t: { ru: 'Салават Юлаев', en: 'Salavat Yulaev' }, correct: true }, { t: { ru: 'Степан Разин', en: 'Stepan Razin' }, correct: false }, { t: { ru: 'Ермак Тимофеевич', en: 'Yermak Timofeyevich' }, correct: false }, { t: { ru: 'Кондратий Булавин', en: 'Kondraty Bulavin' }, correct: false }], explainer: { ru: '12 января 1774 года отряд Салавата Юлаева вошёл в Красноуфимск без боя: гарнизон и казаки присягнули Пугачёву. Салават пробыл в городе около трёх дней, назначил атаманом М. Попова, а 15 января выступил на Кунгур. В феврале и марте 1774 года под крепостью шли бои с правительственными войсками.', en: 'On 12 January 1774 Salavat Yulaev\'s detachment entered Krasnoufimsk without a fight: the garrison and local Cossacks swore loyalty to Pugachev. Salavat stayed about three days, appointed M. Popov ataman and marched on Kungur on 15 January; battles near the fortress followed in February and March 1774.' } },
    { difficulty: 'hard', q: { ru: 'Сколько жителей было в Красноуфимске по переписи 1979 года?', en: 'What was the population of Krasnoufimsk in the 1979 census?' }, options: [{ t: { ru: '41,2 тыс.', en: '41.2 thousand' }, correct: true }, { t: { ru: '14,2 тыс.', en: '14.2 thousand' }, correct: false }, { t: { ru: '84,2 тыс.', en: '84.2 thousand' }, correct: false }, { t: { ru: '21,2 тыс.', en: '21.2 thousand' }, correct: false }], explainer: { ru: 'В 1970-е годы население города приблизилось к 40 000 и достигло 41,2 тыс. человек по переписи 1979 года.', en: 'In the 1970s the population approached 40,000 and reached 41.2 thousand in the 1979 census.' } },
    { difficulty: 'hard', q: { ru: 'Чем уникально Красноуфимское реальное училище, открытое земством в 1875 году?', en: 'Why is the Krasnoufimsk Real School (1875) historically notable?' }, options: [{ t: { ru: 'Ранним сельскохозяйственным образованием', en: 'Early agricultural education' }, correct: true }, { t: { ru: 'Первая астрономическая обсерватория Урала', en: 'The first astronomical observatory in the Urals' }, correct: false }, { t: { ru: 'Единственное горнозаводское училище в империи', en: 'The only mining school in the Empire' }, correct: false }, { t: { ru: 'Там учился писатель Лев Толстой', en: 'Writer Leo Tolstoy studied there' }, correct: false }], explainer: { ru: 'Красноуфимское реальное училище (официально открыто 12 августа 1875 года) имело горнозаводское и сельскохозяйственное отделения и стало одним из первых центров аграрного образования на Урале. С 1893 по 1899 год здесь учился будущий Маршал Советского Союза Б. М. Шапошников.', en: 'The Krasnoufimsk Real School (opened 12 August 1875) had mining and agricultural departments and became one of the first centres of agrarian education in the Urals. Future Marshal of the Soviet Union B. M. Shaposhnikov studied here from 1893 to 1899.' } },
    { difficulty: 'hard', q: { ru: 'Какую сенсационную палеонтологическую находку краевед А. Г. Бессонов передал академику А. П. Карпинскому в 1898 году?', en: 'What sensational paleontological find did local historian A. G. Bessonov pass to Academician A. P. Karpinsky in 1898?' }, options: [{ t: { ru: 'Зубную спираль геликоприона', en: 'A Helicoprion tooth whorl' }, correct: true }, { t: { ru: 'Полный скелет шерстистого мамонта', en: 'A complete skeleton of a woolly mammoth' }, correct: false }, { t: { ru: 'Клад золотых монет сарматов', en: 'Sarmatian gold coin hoard' }, correct: false }, { t: { ru: 'Череп шерстистого носорога', en: 'A skull of a woolly rhinoceros' }, correct: false }], explainer: { ru: 'В 1898 году А. Г. Бессонов прислал фотографию и доставил в Геологический комитет шесть зубных спиралей, найденных в карьере на склоне Дивьей горы; академик А. П. Карпинский научно описал их в 1899 году. Типовая коллекция № 1865 хранится в Центральном научно-исследовательском геологическом музее им. Ф. Н. Чернышёва (ЦНИГР) в Санкт-Петербурге, а в фондах Красноуфимского краеведческого музея — пять подлинных зубных спиралей геликоприона.', en: 'In 1898 A. G. Bessonov sent a photograph and delivered six tooth whorls, found in a quarry on the slope of Divya Mountain, to the Geological Committee; Academician A. P. Karpinsky scientifically described them in 1899. The type collection No. 1865 is kept at the Chernyshev Central Geological Research Museum in St Petersburg, while the Krasnoufimsk museum holds five authentic Helicoprion tooth whorls.' } },
    { difficulty: 'hard', q: { ru: 'В каком году в Красноуфимске открылось городское мужское двухклассное училище?', en: 'In what year did the town\'s two-class men\'s school open in Krasnoufimsk?' }, options: [{ t: { ru: '1842', en: '1842' }, correct: true }, { t: { ru: '1867', en: '1867' }, correct: false }, { t: { ru: '1875', en: '1875' }, correct: false }, { t: { ru: '1889', en: '1889' }, correct: false }], explainer: { ru: 'Училище открылось в 1842 году; по архивным сведениям, в 1867 году оно было преобразовано.', en: 'The school opened in 1842 and, according to archival records, was reorganised in 1867.' } },
    { difficulty: 'hard', q: { ru: 'Кто из великих русских зодчих (его архитектурная мастерская) спроектировал ансамбль железнодорожного вокзала Красноуфимска в стиле петровского барокко?', en: 'Which prominent Russian architect (whose workshop) designed the Krasnoufimsk train station ensemble in Petrine Baroque?' }, options: [{ t: { ru: 'Алексей Викторович Щусев', en: 'Alexey Viktorovich Shchusev' }, correct: true }, { t: { ru: 'Константин Андреевич Тон', en: 'Konstantin Andreevich Thon' }, correct: false }, { t: { ru: 'Фёдор Осипович Шехтель', en: 'Fyodor Osipovich Schechtel' }, correct: false }, { t: { ru: 'Карл Иванович Росси', en: 'Carlo Rossi' }, correct: false }], explainer: { ru: 'Архитектурная мастерская академика А. В. Щусева (создателя Мавзолея и Казанского вокзала в Москве) разработала проекты станционных комплексов Казанбургской магистрали, включая Красноуфимский вокзал.', en: 'The architectural workshop of academician Alexey Shchusev designed station ensembles along the Kazanburg railway, including the Krasnoufimsk station.' } },
    { difficulty: 'hard', q: { ru: 'Какую уникальную конструктивную особенность имеет памятник «Первая казачья изба» (XVIII в.) на улице Риммы Горбуновой?', en: 'What unique architectural feature does the historic "First Cossack Hut" (18th c.) on Rimma Gorbunova St. possess?' }, options: [{ t: { ru: 'Лиственничный сруб с бойницей', en: 'A larch log frame with a loophole' }, correct: true }, { t: { ru: 'Двухэтажный кирпичный цоколь с бойницами', en: 'Two-story brick basement with loopholes' }, correct: false }, { t: { ru: 'Купольную крышу из листового чугуна', en: 'A dome roof made of cast iron' }, correct: false }, { t: { ru: 'Подземный ход к реке Уфе', en: 'An underground passage leading to the Ufa River' }, correct: false }], explainer: { ru: '«Первая казачья изба» (ул. Р. Горбуновой, 35) — одна из старейших сохранившихся построек Красноуфимска, сруб середины XVIII века из лиственницы (брёвна диаметром 35–40 см, рубка «в обло»). В стене сохранилась бойница, было и смотровое окно; по преданию, в погребе держали порох. В открытом списке наследия для объекта указан реестровый № 661710757830005; актуальность записи и границы территории следует проверять в ЕГРОКН.', en: 'The First Cossack Hut (35 R. Gorbunova St.) is one of the oldest surviving buildings in Krasnoufimsk: a mid-18th-century larch log house (logs 35–40 cm thick, notched corner joints). A loophole survives in the wall and there was a lookout window; by tradition gunpowder was kept in the cellar. The open heritage list gives registry no. 661710757830005; verify the current record and boundaries in the state register.' } },
    { difficulty: 'hard', q: { ru: 'Какие промышленные предприятия были эвакуированы в Красноуфимск в годы Великой Отечественной войны и какую продукцию поставляли фронту?', en: 'Which industrial enterprises were evacuated to Krasnoufimsk during WWII and what did they supply to the front?' }, options: [{ t: { ru: 'Завод ВЭИ: прожекторы и электротехника', en: 'VEI plant: searchlights and electrical gear' }, correct: true }, { t: { ru: 'Танковый завод тяжелого машиностроения: башни танков КВ-1', en: 'Heavy tank machinery plant: KV-1 tank turrets' }, correct: false }, { t: { ru: 'Авиационный завод: крылья и фюзеляжи самолётов Як-3', en: 'Aviation plant: Yak-3 wings and fuselages' }, correct: false }, { t: { ru: 'Пороховой комбинат синтетического каучука', en: 'Synthetic rubber gunpowder combine' }, correct: false }], explainer: { ru: 'По постановлению СНК от 16 августа 1941 года в Красноуфимск, в здание сельхозтехникума, подлежали эвакуации Всесоюзный электротехнический институт (ВЭИ) и его опытный завод; в ноябре 1941 года в город прибыла часть опытного завода ВЭИ. Здесь также работали эвакуированные ВИР, часть Московского вагоноремонтного завода и Харьковского механико-машиностроительного института, а на базе эвакуированного оборудования возник механический завод — будущий опытно-экспериментальный.', en: 'By a decree of 16 August 1941 the All-Union Electrotechnical Institute (VEI) and its experimental plant were to be evacuated to Krasnoufimsk, into the agricultural technical school building; part of the VEI plant arrived in November 1941. VIR, part of the Moscow Railway Car Repair Plant and the Kharkov Mechanical Engineering Institute also operated here.' } },
    { difficulty: 'hard', q: { ru: 'Чем знаменита Красноуфимская селекционная станция, основанная учеными-агрономами в 1933 году?', en: 'What made the Krasnoufimsk Crop Breeding Station (founded 1933) renowned nationwide?' }, options: [{ t: { ru: 'Сортами зерновых для Урала', en: 'Grain cultivars for the Urals' }, correct: true }, { t: { ru: 'Выращиванием винограда на Урале', en: 'Cultivating wine grapes in the Urals' }, correct: false }, { t: { ru: 'Первой в стране фабрикой минеральных удобрений', en: 'The country’s first mineral fertilizer plant' }, correct: false }, { t: { ru: 'Селекцией тропических цитрусовых культур', en: 'Breeding tropical citrus fruits' }, correct: false }], explainer: { ru: 'Сорта зерновых культур красноуфимской селекции создавали для земледелия Урала и Западной Сибири с учётом короткого лета и заморозков.', en: 'Krasnoufimsk-bred grain varieties were developed for farming in the Urals and Western Siberia, taking account of short summers and frosts.' } },
    { difficulty: 'hard', q: { ru: 'Каков геологический возраст знаменитого природного памятника «Соколиный камень» на реке Уфе?', en: 'What is the geological age of the "Falcon Rock" (Sokoliny Kamen) natural monument on the Ufa River?' }, options: [{ t: { ru: '280–290 млн лет', en: '280–290 million years' }, correct: true }, { t: { ru: '10 тысяч лет (морена)', en: '10,000 years (glacial moraine)' }, correct: false }, { t: { ru: '2 млн лет (базальт)', en: '2 million years (volcanic basalt)' }, correct: false }, { t: { ru: '500 лет (наносы)', en: '500 years (sand deposits)' }, correct: false }], explainer: { ru: 'Соколиный камень — обнажение рифовых известняков Пермского моря возрастом ~280–290 млн лет: три скальных выхода высотой до 80 м на правом берегу Уфы, в окрестностях посёлка Сарана, ниже Красноуфимска по течению. Памятник природы и популярная точка сплавов Красноуфимск — Сарана — Марийские Ключики.', en: 'Falcon Rock exposes Permian reef limestones about 280–290 million years old: three outcrops up to 80 m high on the right bank of the Ufa near the settlement of Sarana, downstream of Krasnoufimsk. It is a nature monument and a popular stop on rafting routes.' } },
    { difficulty: 'hard', q: { ru: 'Где в Красноуфимске установлен памятный знак Салавату Юлаеву?', en: 'Where is the memorial marker to Salavat Yulaev in Krasnoufimsk?' }, options: [{ t: { ru: 'На улице Салавата Юлаева', en: 'On Salavat Yulaev Street' }, correct: true }, { t: { ru: 'На вершине Дивьей горы', en: 'On the summit of Divya Mountain' }, correct: false }, { t: { ru: 'На центральной площади', en: 'On the central square' }, correct: false }, { t: { ru: 'У железнодорожного вокзала', en: 'By the railway station' }, correct: false }], explainer: { ru: 'Памятный знак открыт 28 июня 2008 года на улице Салавата Юлаева. По местному преданию, именно там 12 января 1774 года стояла юрта Салавата; на вершине Дивьей горы такого знака нет.', en: 'The marker was unveiled on 28 June 2008 on Salavat Yulaev Street. Local tradition says Salavat’s yurt stood there on 12 January 1774; there is no such marker on the summit of Divya Mountain.' } },
    { difficulty: 'hard', q: { ru: 'Что говорит официальная историческая справка города о числе памятников истории и архитектуры в Красноуфимске?', en: 'What does the city’s official historical note say about the number of historical and architectural monuments in Krasnoufimsk?' }, options: [{ t: { ru: '15 региональных и 15 местных памятников', en: '15 regional and 15 local monuments' }, correct: true }, { t: { ru: 'Только 3 памятника регионального значения', en: 'Only 3 monuments of regional significance' }, correct: false }, { t: { ru: 'Более 100 объектов федерального значения', en: 'More than 100 sites of federal significance' }, correct: false }, { t: { ru: 'Памятники официально не учитываются', en: 'Monuments are not officially recorded' }, correct: false }], explainer: { ru: 'Официальная историческая справка городского округа называет 15 памятников истории и архитектуры регионального значения и 15 памятников и обелисков местного значения. Это датированный подсчёт по указанной методике, а не актуальная выписка из ЕГРОКН.', en: 'The city’s official historical note lists 15 historical and architectural monuments of regional significance and 15 monuments/obelisks of local significance. This is a dated count by that methodology, not a current registry extract.' } },
    { difficulty: 'hard', q: { ru: 'К какому юбилею со дня основания Красноуфимской крепости приурочен проект «Красноуфимск: Сквозь эпохи»?', en: 'To which anniversary of the Krasnoufimsk fortress is this project dedicated in 2026?' }, options: [{ t: { ru: '290-летию крепости', en: '290th anniversary of the fortress' }, correct: true }, { t: { ru: '200-летию статуса города', en: '200th anniversary of town status' }, correct: false }, { t: { ru: '350-летию первого поселения', en: '350th anniversary of the first settlement' }, correct: false }, { t: { ru: '150-летию реального училища', en: '150th anniversary of the Real School' }, correct: false }], explainer: { ru: 'В 2026 году исполняется ровно 290 лет с 1736 года, когда в урочище Красный Яр по распоряжению Оренбургской экспедиции построили крепость — точку отсчёта истории города.', en: 'In 2026 Krasnoufimsk marks exactly 290 years since 1736, when the fortress was built at the Krasny Yar site by order of the Orenburg expedition — the starting point of the town\'s history.' } },
    { difficulty: 'hard', q: { ru: 'Как называется скала высотой до 80 м на правом берегу Уфы, в окрестностях посёлка Сарана?', en: 'What is the name of the cliff up to 80 m high on the right bank of the Ufa, near the settlement of Sarana?' }, options: [{ t: { ru: 'Соколиный камень', en: 'Falcon Rock' }, correct: true }, { t: { ru: 'Дивья гора над Уфой', en: 'Divya Mountain above the Ufa' }, correct: false }, { t: { ru: 'Красный Яр у старой крепости', en: 'Krasny Yar by the old fortress' }, correct: false }, { t: { ru: 'Владиславлева гора у реки', en: 'Vladislavleva Mountain by the river' }, correct: false }], explainer: { ru: 'Соколиный камень, он же Соколовский, — рифовые известняки пермского периода возрастом ~280–290 млн лет ниже Красноуфимска по течению. Одно из красивейших природных мест округи.', en: 'Falcon Rock, also known as Sokolovsky Rock, consists of Permian reef limestones about 280–290 million years old, downstream of the town. One of the most beautiful natural spots in the district.' } },
    { difficulty: 'hard', q: { ru: 'В каком году построили здание железнодорожного вокзала Красноуфимска?', en: 'In what year was the Krasnoufimsk railway station building completed?' }, options: [{ t: { ru: 'В 1915 году', en: '1915' }, correct: true }, { t: { ru: 'В 1890 году', en: '1890' }, correct: false }, { t: { ru: 'В 1930 году', en: '1930' }, correct: false }, { t: { ru: 'В 1905 году', en: '1905' }, correct: false }], explainer: { ru: 'Здание вокзала построили в 1915 году по проекту архитектурной мастерской А. В. Щусева — автора Казанского вокзала в Москве и Мавзолея Ленина. Первый паровоз пришёл в Красноуфимск в 1916-м, а станцию открыли для движения в 1919-м.', en: 'The station building was completed in 1915 to a design by the workshop of Alexey Shchusev, architect of Kazansky Railway Station in Moscow and Lenin’s Mausoleum. The first locomotive reached Krasnoufimsk in 1916, and the station opened to traffic in 1919.' } },
    { difficulty: 'hard', q: { ru: 'В каком году в Красноуфимске построили земскую больницу по проекту М. И. Мизерова?', en: 'In what year was the zemstvo hospital in Krasnoufimsk built to M. I. Mizerov’s design?' }, options: [{ t: { ru: 'В 1886 году', en: 'In 1886' }, correct: true }, { t: { ru: 'В 1875 году', en: 'In 1875' }, correct: false }, { t: { ru: 'В 1905 году', en: 'In 1905' }, correct: false }, { t: { ru: 'В 1915 году', en: 'In 1915' }, correct: false }], explainer: { ru: 'Матвей Иванович Мизеров работал в Красноуфимске с 1880 года; в 1886 году была построена земская больница по его проекту.', en: 'Matvey Ivanovich Mizerov worked in Krasnoufimsk from 1880; the zemstvo hospital was built to his design in 1886.' } },
    { difficulty: 'hard', q: { ru: 'Как называется мемориальный комплекс с Вечным огнём у площади Свято-Троицкого собора?', en: 'What is the memorial complex with the Eternal Flame near Holy Trinity Cathedral Square called?' }, options: [{ t: { ru: 'Аллея Памяти', en: 'Alley of Memory' }, correct: true }, { t: { ru: 'Аллея Победы', en: 'Victory Alley' }, correct: false }, { t: { ru: 'Парк Героев', en: 'Heroes Park' }, correct: false }, { t: { ru: 'Сад Истории', en: 'History Garden' }, correct: false }], explainer: { ru: 'Мемориальный комплекс «Аллея Памяти» с Вечным огнём открыт у площади Свято-Троицкого собора 22 июня 2010 года, к 65-летию Победы. Рядом — стела воинам локальных войн «Время выбрало нас…» (2014 год).', en: 'The Alley of Memory complex with the Eternal Flame was opened near Holy Trinity Cathedral Square on 22 June 2010, for the 65th anniversary of Victory. Beside it stands the 2014 stele to soldiers of local wars.' } },
    { difficulty: 'hard', q: { ru: 'Из чего построен Рябиновский виадук?', en: 'What was the Ryabinovsky viaduct built of?' }, options: [{ t: { ru: 'Железобетонные арки', en: 'Reinforced-concrete arches' }, correct: true }, { t: { ru: 'Металлические фермы на опорах', en: 'Steel trusses on supports' }, correct: false }, { t: { ru: 'Кирпичная кладка', en: 'Brick masonry walls' }, correct: false }, { t: { ru: 'Деревянные сваи', en: 'Timber pile supports' }, correct: false }], explainer: { ru: 'Рябиновский виадук (1915–1919 гг.) — железобетонный арочный мост длиной 283,454 м. С октября 2008 года он законсервирован: поезда идут по новому мосту рядом, а старый стал памятником инженерной архитектуры и точкой туристических маршрутов.', en: 'The Ryabinovsky Viaduct (1915–1919) is a reinforced-concrete arch bridge 283.454 m long. Since October 2008 it has been mothballed: trains run over the new bridge nearby, while the old one has become an engineering monument and tourist attraction.' } },
    { difficulty: 'hard', q: { ru: 'Какова длина Рябиновского виадука?', en: 'What is the length of the Ryabinovsky viaduct?' }, options: [{ t: { ru: '283,454 м', en: '283.454 m' }, correct: true }, { t: { ru: '183,454 м', en: '183.454 m' }, correct: false }, { t: { ru: '383,454 м', en: '383.454 m' }, correct: false }, { t: { ru: '483,454 м', en: '483.454 m' }, correct: false }], explainer: { ru: 'Железобетонная многоарочная конструкция длиной 283,454 м построена в 1915–1919 годах при прокладке магистрали Казань — Екатеринбург.', en: 'The 283.454 m reinforced-concrete multi-arch structure was built in 1915–1919 for the Kazan–Yekaterinburg line.' } },
    { difficulty: 'hard', q: { ru: 'С какого года Рябиновский виадук законсервирован?', en: 'Since when has the Ryabinovsky viaduct been mothballed?' }, options: [{ t: { ru: 'С 2008 года', en: 'Since 2008' }, correct: true }, { t: { ru: 'С 1995 года', en: 'Since 1995' }, correct: false }, { t: { ru: 'С 2014 года', en: 'Since 2014' }, correct: false }, { t: { ru: 'С 2001 года', en: 'Since 2001' }, correct: false }], explainer: { ru: 'С октября 2008 года виадук законсервирован: поезда идут по новому мосту рядом.', en: 'Since October 2008 the viaduct has been mothballed: trains now use a new bridge nearby.' } },
    { difficulty: 'hard', q: { ru: 'Сколько скальных выходов включает памятник природы «Соколиный камень»?', en: 'How many rock outcrops does the Falcon Rock nature monument include?' }, options: [{ t: { ru: 'Три', en: 'Three' }, correct: true }, { t: { ru: 'Два', en: 'Two' }, correct: false }, { t: { ru: 'Пять', en: 'Five' }, correct: false }, { t: { ru: 'Семь', en: 'Seven' }, correct: false }], explainer: { ru: 'Три скальных выхода высотой до 80 м — обнажение древнего кораллового рифа Пермского моря возрастом около 280–290 млн лет.', en: 'Three outcrops up to 80 m high expose an ancient coral reef of the Permian sea, roughly 280–290 million years old.' } },
    { difficulty: 'hard', q: { ru: 'Какова площадь памятника природы «Соколиный камень»?', en: 'What is the area of the Falcon Rock nature monument?' }, options: [{ t: { ru: '200 га', en: '200 ha' }, correct: true }, { t: { ru: '20 га', en: '20 ha' }, correct: false }, { t: { ru: '2000 га', en: '2000 ha' }, correct: false }, { t: { ru: '500 га', en: '500 ha' }, correct: false }], explainer: { ru: 'Памятник природы регионального значения площадью 200 га включает скальные выходы и окружающие леса.', en: 'The regional nature monument covers 200 ha of rock outcrops and the surrounding forest.' } },
    { difficulty: 'hard', q: { ru: 'Какой международный индекс ВМО у метеостанции Красноуфимск?', en: 'What is the WMO index of the Krasnoufimsk weather station?' }, options: [{ t: { ru: '28434', en: '28434' }, correct: true }, { t: { ru: '28344', en: '28344' }, correct: false }, { t: { ru: '28443', en: '28443' }, correct: false }, { t: { ru: '23844', en: '23844' }, correct: false }], explainer: { ru: 'Государственная станция Красноуфимск носит индекс ВМО 28434 и ведёт наблюдения с 1 июня 1924 года.', en: 'The state station Krasnoufimsk has WMO index 28434 and has kept records since 1 June 1924.' } },
    { difficulty: 'hard', q: { ru: 'Какой сорт яровой пшеницы передали на испытания в 1968 году?', en: 'Which spring wheat variety was submitted for trials in 1968?' }, options: [{ t: { ru: '«Красноуфимская 68»', en: '"Krasnoufimskaya 68"' }, correct: true }, { t: { ru: '«Уральская 68»', en: '"Uralskaya 68"' }, correct: false }, { t: { ru: '«Красноуфимская 33»', en: '"Krasnoufimskaya 33"' }, correct: false }, { t: { ru: '«Предуральская 68»', en: '"Preduralskaya 68"' }, correct: false }], explainer: { ru: 'На станции работали с зерновыми, горохом и клевером; в 1968 году на испытания передали «Красноуфимскую 68».', en: 'The station worked with cereals, peas and clover; in 1968 the variety Krasnoufimskaya 68 was submitted for trials.' } },
    { difficulty: 'hard', q: { ru: 'В каком году первый паровоз пришёл в Красноуфимск?', en: 'In what year did the first locomotive reach Krasnoufimsk?' }, options: [{ t: { ru: '1916', en: '1916' }, correct: true }, { t: { ru: '1915', en: '1915' }, correct: false }, { t: { ru: '1919', en: '1919' }, correct: false }, { t: { ru: '1920', en: '1920' }, correct: false }], explainer: { ru: 'Линию строили с 1914 года, первый паровоз пришёл в 1916-м, а станцию открыли для движения в 1919-м.', en: 'Construction began in 1914, the first locomotive arrived in 1916, and the station opened for traffic in 1919.' } },
    { difficulty: 'hard', q: { ru: 'Какого числа торжественно встретили первый поезд на станции Красноуфимск?', en: 'On what date was the first train welcomed at Krasnoufimsk station?' }, options: [{ t: { ru: '14 марта 1919', en: '14 March 1919' }, correct: true }, { t: { ru: '1 июля 1920', en: '1 July 1920' }, correct: false }, { t: { ru: '14 марта 1916', en: '14 March 1916' }, correct: false }, { t: { ru: '1 октября 1920', en: '1 October 1920' }, correct: false }], explainer: { ru: '14 марта 1919 года станцию открыли для движения; сквозное движение по линии восстановили 1 июля 1920 года.', en: 'On 14 March 1919 the station opened for traffic; through services on the line resumed on 1 July 1920.' } },
    { difficulty: 'hard', q: { ru: 'Когда по линии Казань — Екатеринбург восстановили сквозное движение?', en: 'When was through traffic restored on the Kazan–Yekaterinburg line?' }, options: [{ t: { ru: '1 июля 1920', en: '1 July 1920' }, correct: true }, { t: { ru: '14 марта 1919', en: '14 March 1919' }, correct: false }, { t: { ru: '1 октября 1920', en: '1 October 1920' }, correct: false }, { t: { ru: '1 июля 1921', en: '1 July 1921' }, correct: false }], explainer: { ru: 'Сквозное движение восстановили 1 июля 1920 года, регулярное — в октябре 1920 года.', en: 'Through traffic resumed on 1 July 1920, with regular services from October 1920.' } },
    { difficulty: 'hard', q: { ru: 'На каком заводе построен паровоз-памятник Л-1699?', en: 'Which works built the L-1699 steam locomotive?' }, options: [{ t: { ru: 'Коломенский', en: 'Kolomna' }, correct: true }, { t: { ru: 'Сормовский', en: 'Sormovo' }, correct: false }, { t: { ru: 'Невский', en: 'Nevsky' }, correct: false }, { t: { ru: 'Путиловский', en: 'Putilov' }, correct: false }], explainer: { ru: 'Паровоз серии «Л» построен на Коломенском заводе в 1951 году и установлен у депо в 1995-м, к 50-летию Победы.', en: 'The class L locomotive was built at the Kolomna works in 1951 and placed by the depot in 1995, for the 50th Victory anniversary.' } },
    { difficulty: 'hard', q: { ru: 'В каком году у локомотивного депо установили паровоз-памятник?', en: 'In what year was the locomotive monument installed by the depot?' }, options: [{ t: { ru: '1995', en: '1995' }, correct: true }, { t: { ru: '1985', en: '1985' }, correct: false }, { t: { ru: '1951', en: '1951' }, correct: false }, { t: { ru: '2000', en: '2000' }, correct: false }], explainer: { ru: 'По данным краеведов, паровоз Л-1699 установили как памятник в 1995 году — к 50-летию Великой Победы.', en: 'According to local historians, locomotive L-1699 was installed as a monument in 1995 for the 50th anniversary of Victory.' } },
    { difficulty: 'hard', q: { ru: 'Какая стела дополнила мемориал «Аллея Памяти» 15 февраля 2014 года?', en: 'Which stele was added to the memorial on 15 February 2014?' }, options: [{ t: { ru: 'Воинам локальных войн', en: 'To soldiers of local conflicts' }, correct: true }, { t: { ru: 'Труженикам тыла', en: 'To home-front workers' }, correct: false }, { t: { ru: 'Героям-железнодорожникам', en: 'To railway heroes' }, correct: false }, { t: { ru: 'Казакам-первопоселенцам', en: 'To the first Cossack settlers' }, correct: false }], explainer: { ru: 'Стела «Время выбрало нас...» посвящена воинам локальных войн; сам мемориал с Вечным огнём открыли 22 июня 2010 года.', en: 'The stele "Time Chose Us..." honours soldiers of local conflicts; the memorial with the Eternal Flame opened on 22 June 2010.' } },
    { difficulty: 'hard', q: { ru: 'В каком году освятили главный Троицкий престол Свято-Троицкого собора?', en: 'In what year was the main Trinity altar of the Holy Trinity Cathedral consecrated?' }, options: [{ t: { ru: '1837', en: '1837' }, correct: true }, { t: { ru: '1781', en: '1781' }, correct: false }, { t: { ru: '1804', en: '1804' }, correct: false }, { t: { ru: '1912', en: '1912' }, correct: false }], explainer: { ru: 'Собор построили к 1804 году, тогда же освятили Никольский престол; главный Троицкий освятили в 1837 году.', en: 'The cathedral was completed by 1804, when the St Nicholas altar was consecrated; the main Trinity altar followed in 1837.' } },
    { difficulty: 'hard', q: { ru: 'Какого числа церковь Александра Невского закрыли в советские годы?', en: 'On what date was the Church of St Alexander Nevsky closed in Soviet times?' }, options: [{ t: { ru: '6 января 1930', en: '6 January 1930' }, correct: true }, { t: { ru: '8 сентября 1999', en: '8 September 1999' }, correct: false }, { t: { ru: '12 марта 1881', en: '12 March 1881' }, correct: false }, { t: { ru: '1 мая 1924', en: '1 May 1924' }, correct: false }], explainer: { ru: 'Храм закрыли 6 января 1930 года; здание спасло от сноса размещение краеведческого музея, повторно освятили 8 сентября 1999 года.', en: 'The church was closed on 6 January 1930; housing the museum saved it from demolition, and it was reconsecrated on 8 September 1999.' } },
    { difficulty: 'hard', q: { ru: 'Кто был подрядчиком строительства церкви Александра Невского и Земской управы?', en: 'Who was the contractor for both the church and the zemstvo uprava building?' }, options: [{ t: { ru: 'Ф. Н. Мальков', en: 'F. N. Malkov' }, correct: true }, { t: { ru: 'И. И. Барсуков', en: 'I. I. Barsukov' }, correct: false }, { t: { ru: 'А. Г. Бессонов', en: 'A. G. Bessonov' }, correct: false }, { t: { ru: 'Н. Л. Скалозубов', en: 'N. L. Skalozubov' }, correct: false }], explainer: { ru: 'Подрядчиком обоих объектов был Ф. Н. Мальков; церковь построена по проекту Д. П. Рябова.', en: 'F. N. Malkov was the contractor for both buildings; the church followed D. P. Ryabov\'s design.' } },
    { difficulty: 'hard', q: { ru: 'Какой съезд проходил в здании Земской управы в январе 1918 года?', en: 'Which congress met in the zemstvo uprava building in January 1918?' }, options: [{ t: { ru: 'I уездный съезд Советов', en: 'The 1st district Soviet congress' }, correct: true }, { t: { ru: 'Съезд земских врачей', en: 'A congress of zemstvo doctors' }, correct: false }, { t: { ru: 'Съезд казачьих станиц', en: 'A congress of Cossack stanitsas' }, correct: false }, { t: { ru: 'Съезд агрономов Урала', en: 'A congress of Ural agronomists' }, correct: false }], explainer: { ru: 'В январе 1918 года здесь прошёл I уездный съезд Советов рабочих, солдатских и крестьянских депутатов; сегодня это Дворец творчества.', en: 'In January 1918 the 1st district congress of workers\', soldiers\' and peasants\' deputies met here; today it is the Palace of Creativity.' } },
    { difficulty: 'hard', q: { ru: 'Когда был отведён участок под историческое пожарное депо на ул. Ленина, 100?', en: 'When was the plot for the historic fire depot at 100 Lenina Street allocated?' }, options: [{ t: { ru: '23 сентября 1949', en: '23 September 1949' }, correct: true }, { t: { ru: '1 июня 1924', en: '1 June 1924' }, correct: false }, { t: { ru: '15 февраля 1953', en: '15 February 1953' }, correct: false }, { t: { ru: '8 сентября 1930', en: '8 September 1930' }, correct: false }], explainer: { ru: 'Участок отвели 23 сентября 1949 года, а депо сдали в эксплуатацию в 1953 году; здание венчает деревянная каланча.', en: 'The plot was allocated on 23 September 1949, and the depot opened in 1953; a wooden watchtower crowns the building.' } },
    { difficulty: 'hard', q: { ru: 'Какова протяжённость автомобильного маршрута «Рябиновский виадук — виадук Саранинский Лог»?', en: 'How long is the drive between the Ryabinovsky and Saraninsky Log viaducts?' }, options: [{ t: { ru: 'Около 48 км', en: 'About 48 km' }, correct: true }, { t: { ru: 'Около 18 км', en: 'About 18 km' }, correct: false }, { t: { ru: 'Около 96 км', en: 'About 96 km' }, correct: false }, { t: { ru: 'Около 120 км', en: 'About 120 km' }, correct: false }], explainer: { ru: 'Маршрут «Железнодорожные виадуки» рассчитан для автомобиля: около 48 км и примерно 1 час 10 минут в пути без осмотра.', en: 'The "Railway Viaducts" route is calculated for a car: about 48 km and roughly 1 hour 10 minutes without stops.' } },
    { difficulty: 'hard', q: { ru: 'Сколько подлинных зубных спиралей геликоприона хранит краеведческий музей?', en: 'How many genuine Helicoprion tooth whorls does the museum keep?' }, options: [{ t: { ru: 'Пять спиралей', en: 'Five whorls' }, correct: true }, { t: { ru: 'Одну спираль', en: 'One whorl' }, correct: false }, { t: { ru: 'Три спирали', en: 'Three whorls' }, correct: false }, { t: { ru: 'Двенадцать спиралей', en: 'Twelve whorls' }, correct: false }], explainer: { ru: 'В коллекции музея — череп шерстистого носорога, бивни мамонта и пять подлинных спиралей возрастом около 290 млн лет.', en: 'The museum holds a woolly rhinoceros skull, mammoth tusks and five genuine whorls about 290 million years old.' } },
    { difficulty: 'hard', q: { ru: 'Кто проектировал Рябиновский и Пудлинговский виадуки?', en: 'Who designed the Ryabinovsky and Pudlingovsky viaducts?' }, options: [{ t: { ru: 'Инженеры-мостовики', en: 'Bridge engineers' }, correct: true }, { t: { ru: 'Мастерская А. В. Щусева', en: 'A. V. Shchusev\'s workshop' }, correct: false }, { t: { ru: 'Архитектор Д. П. Рябов', en: 'Architect D. P. Ryabov' }, correct: false }, { t: { ru: 'Техники Земской управы', en: 'Zemstvo uprava technicians' }, correct: false }], explainer: { ru: 'Виадуки — железобетонные арочные мосты; их проектировали инженеры-мостовики, а не мастерская Щусева, создававшая вокзал.', en: 'The viaducts are reinforced-concrete arch bridges designed by bridge engineers, not by Shchusev\'s workshop that built the station.' } },

    { difficulty: 'hard', q: { ru: 'Какой земский врач Красноуфимска похоронен на кладбище у церкви Иннокентия?', en: 'Which zemstvo doctor of Krasnoufimsk is buried in the churchyard of St Innocent\'s church?' }, options: [{ t: { ru: 'М. И. Мизеров', en: 'M. I. Mizerov' }, correct: true }, { t: { ru: 'Э. М. Сенкевич', en: 'E. M. Senkevich' }, correct: false }, { t: { ru: 'А. Г. Бессонов', en: 'A. G. Bessonov' }, correct: false }, { t: { ru: 'П. Н. Крылов', en: 'P. N. Krylov' }, correct: false }], explainer: { ru: 'У храма Иннокентия Вологодского погребён М. И. Мизеров — врач, заложивший в 1884 году парк «Целитель».', en: 'M. I. Mizerov, the doctor who laid out Tselitel Park in 1884, is buried by the church of St Innocent of Vologda.' } },
    { difficulty: 'hard', q: { ru: 'Почему Александровские сопки называют также Пугачёвскими?', en: 'Why are the Alexandrovskiye Sopki also called the Pugachev Hills?' }, options: [{ t: { ru: '11 июня 1774 года у сопок шёл бой отрядов Пугачёва с правительственными войсками', en: 'On 11 June 1774 Pugachev\'s detachments fought government troops by the hills' }, correct: true }, { t: { ru: 'Пугачёв скрывался в пещерах сопок зимой 1774 года', en: 'Pugachev hid in the caves of the hills in the winter of 1774' }, correct: false }, { t: { ru: 'Казаки сопок присягнули Пугачёву в 1773 году', en: 'The Cossacks of the hills swore allegiance to Pugachev in 1773' }, correct: false }, { t: { ru: 'В 1774 году на Титечной стоял лагерь Пугачёва', en: 'In 1774 Pugachev kept his camp on Titichnaya Hill' }, correct: false }], explainer: { ru: 'Бой у сопок произошёл 11 июня 1774 года; каменистую степь на склонах в 1874–1875 годах описал ботаник П. Н. Крылов.', en: 'The battle by the hills took place on 11 June 1774; the rocky steppe on the slopes was described by the botanist P. N. Krylov in 1874-1875.' } },
    { difficulty: 'hard', q: { ru: 'Кто был подрядчиком строительства деревянной церкви Иннокентия в 1886 году?', en: 'Who was the contractor for building the wooden church of St Innocent in 1886?' }, options: [{ t: { ru: 'Ф. Н. Мальков', en: 'F. N. Malkov' }, correct: true }, { t: { ru: 'А. В. Щусев', en: 'A. V. Shchusev' }, correct: false }, { t: { ru: 'М. И. Мизеров', en: 'M. I. Mizerov' }, correct: false }, { t: { ru: 'Я. С. Анфалов', en: 'Ya. S. Anfalov' }, correct: false }], explainer: { ru: 'Церковь построили в 1886 году, главный придел освятили в 1893-м; рядом сохранились ограда 1902 года и две кирпичные часовни.', en: 'The church was built in 1886 and its main chapel consecrated in 1893; the 1902 fence and two brick chapels survive nearby.' } },
{ difficulty: 'hard', q: { ru: 'Какая научная станция начала работу при Красноуфимском реальном училище в 1877 году?', en: 'Which scientific station began operating at the Krasnoufimsk Real School in 1877?' }, options: [{ t: { ru: 'Метеорологическая — наблюдения за погодой', en: 'Meteorological — weather observations' }, correct: true }, { t: { ru: 'Астрономическая — наблюдения за звёздами', en: 'Astronomical — observations of the stars' }, correct: false }, { t: { ru: 'Сейсмологическая — регистрация землетрясений', en: 'Seismological — recording earthquakes' }, correct: false }, { t: { ru: 'Химическая — анализ воды реки Уфы', en: 'Chemical — analysis of the Ufa river water' }, correct: false }], explainer: { ru: 'Метеорологические наблюдения при реальном училище велись с 1877 года. Городская станция Красноуфимск (№ 28434) ведёт непрерывные наблюдения с 1 июня 1924 года.', en: 'The Real School kept weather observations from 1877. The Krasnoufimsk weather station (No. 28434) has recorded continuous observations since 1 June 1924.' } },
];

let quizData = [];
let currentQuizIndex = 0;
let quizAnswers = {};
let quizSelected = {};
let quizFinished = false;

// Restore focus only after an in-quiz interaction; never steal it during background renders.
function focusQuizElement(element) {
    if (!element || typeof element.focus !== 'function') return;
    try { element.focus({ preventScroll: true }); } catch (e) {
        try { element.focus(); } catch (e2) {}
    }
}

function renderQuiz() {
    const quizContainer = document.getElementById('quiz-container');
    if (!quizContainer) return;
    const hadFocusInside = quizContainer.contains(document.activeElement);
    quizContainer.style.display = '';

    if (quizData.length === 0) {
        const isEn = (currentLang === 'en');
        const title = isEn ? 'Choose Difficulty' : 'Выберите уровень сложности';
        const subtitle = isEn
            ? 'Every run picks a random set of questions from a larger pool — no repeats'
            : 'Каждое прохождение — случайный набор вопросов из большого банка, без повторов';
        const startLabel = isEn ? 'Start' : 'Начать';

        // v214: в игру идёт случайная выборка из банка 20 / 30 / 40 вопросов,
        // поэтому в бейдже показываем и размер выборки, и размер банка.
        const easyTitle = isEn ? 'Easy' : 'Лёгкий';
        const easyBadge = isEn ? '10 of 22 questions' : '10 из 22 вопросов';
        const easyDesc = isEn ? 'Fast & friendly introduction' : 'Для первого знакомства';

        const medTitle = isEn ? 'Medium' : 'Средний';
        const medBadge = isEn ? '15 of 33 questions' : '15 из 33 вопросов';
        const medDesc = isEn ? 'Test your local knowledge' : 'Проверьте свою эрудицию';

        const hardTitle = isEn ? 'Hard' : 'Сложный';
        const hardBadge = isEn ? '20 of 44 questions' : '20 из 44 вопросов';
        const hardDesc = isEn ? 'For true Krasnoufimsk experts' : 'Для знатоков истории';

        quizContainer.innerHTML = `
            <div class="quiz-start-screen">
                <h3 class="quiz-diff-title">${title}</h3>
                <p class="quiz-diff-subtitle">${subtitle}</p>
                <div class="quiz-diff-grid">
                    <button type="button" class="quiz-diff-card quiz-diff-card--easy" data-quiz-diff="easy" title="${easyTitle}: ${easyBadge}">
                        <div class="quiz-diff-icon-wrap">
                            <span class="quiz-diff-icon">🌱</span>
                        </div>
                        <div class="quiz-diff-name">${easyTitle}</div>
                        <div class="quiz-diff-badge">${easyBadge}</div>
                        <div class="quiz-diff-desc">${easyDesc}</div>
                        <div class="quiz-diff-btn-action">${startLabel} →</div>
                    </button>
                    <button type="button" class="quiz-diff-card quiz-diff-card--medium" data-quiz-diff="medium" title="${medTitle}: ${medBadge}">
                        <div class="quiz-diff-icon-wrap">
                            <span class="quiz-diff-icon">🧭</span>
                        </div>
                        <div class="quiz-diff-name">${medTitle}</div>
                        <div class="quiz-diff-badge">${medBadge}</div>
                        <div class="quiz-diff-desc">${medDesc}</div>
                        <div class="quiz-diff-btn-action">${startLabel} →</div>
                    </button>
                    <button type="button" class="quiz-diff-card quiz-diff-card--hard" data-quiz-diff="hard" title="${hardTitle}: ${hardBadge}">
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
        if (hadFocusInside) focusQuizElement(quizContainer.querySelector('.quiz-diff-card'));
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

/* Публичный хук для автотестов и отладки: банк вопросов, текущая выборка,
   распределение по уровням. Ничего не отдаёт наружу, кроме ссылок на данные. */
window.kufQuiz = {
    pool: () => quizDataMaster,
    current: () => quizData,
    stats: () => quizDataMaster.reduce((acc, q) => {
        acc[q.difficulty] = (acc[q.difficulty] || 0) + 1;
        return acc;
    }, {}),
    start: (diff) => window.startQuizWithDifficulty(diff)
};

window.restartQuiz = function () {
    const quizBody = document.getElementById('quiz-body');
    const hadFocusInsideQuiz = !!(quizBody && quizBody.contains(document.activeElement));
    quizData = [];
    currentQuizIndex = 0;
    quizAnswers = {};
    quizSelected = {};
    quizFinished = false;
    window.currentQuizDifficulty = null;
    const banner = document.getElementById('quiz-results');
    if (banner) banner.style.display = 'none';
    renderQuiz();
    if (hadFocusInsideQuiz) {
        const firstCard = document.querySelector('#quiz-container .quiz-diff-card');
        focusQuizElement(firstCard);
    }
};

/* ТОЧКИ ПРОГРЕССА — ИНТЕРАКТИВНЫЕ КНОПКИ (v216)
   Цветовая логика прежняя: зелёная — верный ответ, красная — неверный,
   увеличенная активная — текущий вопрос, серая — без ответа.
   Разметка собирается в одном месте, чтобы полный рендер вопроса и точечное
   обновление после ответа не расходились. */
function quizDotsHtml() {
    const dict = i18n[currentLang] || i18n.ru;
    const tipPrefix = dict.quizDotTip || 'Вопрос';
    return quizData.map((_, i) => {
        const ans = quizAnswers[i + 1];
        const stateCls = ans !== undefined ? (ans ? 'answered-correct' : 'answered-wrong') : '';
        const isActive = i === currentQuizIndex;
        const label = `${tipPrefix} №${i + 1}`;
        const cls = ['quiz-dot', isActive ? 'active' : '', stateCls].filter(Boolean).join(' ');
        return `<button type="button" class="${cls}"`
            + ` data-quiz-jump="${i}" title="${label}" aria-label="${label}"`
            + `${isActive ? ' aria-current="true"' : ''}></button>`;
    }).join('');
}

function quizJumpTo(index) {
    if (!Number.isInteger(index) || index < 0 || index >= quizData.length) return;
    if (index === currentQuizIndex) return;
    currentQuizIndex = index;
    renderQuizQuestion();
}

/* Возврат к экрану выбора уровня: текущая попытка сбрасывается (restartQuiz).
   Если человек уже ответил хотя бы на один вопрос — сначала спрашиваем,
   чтобы случайное нажатие не стёрло прогресс. */
function quizBackToLevels() {
    const answeredCount = Object.keys(quizAnswers).length;
    const dict = i18n[currentLang] || i18n.ru;
    if (answeredCount > 0) {
        const template = dict.quizBackConfirm
            || 'Вы уже ответили на {n} вопрос(ов). Вернуться к выбору уровня? Текущая попытка будет сброшена.';
        const msg = template.replace('{n}', String(answeredCount));
        let confirmed = true;
        try { confirmed = window.confirm(msg); } catch (e) { confirmed = true; }
        if (!confirmed) return;
    }
    if (typeof window.restartQuiz === 'function') window.restartQuiz();
    const quizSection = document.getElementById('quiz');
    if (quizSection && quizSection.scrollIntoView) {
        try { quizSection.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {}
    }
    const firstCard = document.querySelector('#quiz-container .quiz-diff-card');
    if (firstCard && firstCard.focus) {
        try { firstCard.focus({ preventScroll: true }); } catch (e) {}
    }
}

function renderQuizQuestion() {
    const quizContainer = document.getElementById('quiz-container');
    if (!quizContainer) return;
    const hadFocusInside = quizContainer.contains(document.activeElement);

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
            <button type="button" class="quiz-levels-btn" id="quiz-back-to-levels"
                    title="${dict.quizBackToLevelsHint || 'Вернуться к выбору уровня сложности'}">
                <span class="quiz-levels-btn-arrow" aria-hidden="true">←</span>
                <span class="quiz-levels-btn-text">${dict.quizBackToLevels || 'К выбору уровня'}</span>
                <span class="quiz-levels-btn-short" aria-hidden="true">${dict.quizBackToLevelsShort || 'Уровни'}</span>
            </button>
        </div>
        <div class="quiz-progress-bar-wrap">
            <div class="quiz-progress-bar" style="width: ${progressPct}%">
                <div class="quiz-progress-bar-glow"></div>
            </div>
        </div>
        <div class="question-box" data-q="${qNum}" tabindex="-1" ${answered ? 'data-answered="true"' : ''}>
            <div class="question-title">
                <span class="question-num">${qNum}</span>
                <span>${qItem.q[currentLang]}</span>
            </div>
            <div class="options-list">
                ${(qItem.shuffledOptions || qItem.options).map((opt, optIdx) => `
                    <button type="button" class="option-btn ${answered && opt.correct ? 'correct' : ''} ${answered && quizSelected[qNum] === optIdx && !opt.correct ? 'wrong' : ''}"
                            data-quiz-opt="${optIdx}"
                            data-quiz-num="${qNum}"
                            ${answered ? 'disabled' : ''}>
                        ${opt.t[currentLang]}
                    </button>
                `).join('')}
            </div>
            <div class="question-feedback" id="feedback-${qNum}" tabindex="-1" style="${answered ? 'display: block;' : ''}">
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
            <button type="button" class="quiz-nav-btn quiz-nav-prev" ${idx === 0 ? 'disabled' : ''}>
                ${dict.quizPrev || '← Назад'}
            </button>
            <span class="quiz-nav-dots" role="group" aria-label="${dict.quizDotsGroup || 'Навигация по вопросам викторины'}">
                ${quizDotsHtml()}
            </span>
            ${isLast ? `
                <button type="button" class="quiz-nav-btn quiz-nav-finish">
                    ${dict.quizFinish || '🏆 Показать результат'}
                </button>
            ` : `
                <button type="button" class="quiz-nav-btn quiz-nav-next">
                    ${dict.quizNext || 'Далее →'}
                </button>
            `}
        </div>
    `;
    if (hadFocusInside) focusQuizElement(quizContainer.querySelector('.question-box'));
}

function isQuizKeyboardReady() {
    const body = document.getElementById('quiz-body');
    const results = document.getElementById('quiz-results');
    return !!(body && body.style.display !== 'none' && (!results || results.style.display === 'none') && !quizFinished && quizData.length > 0);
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
    const restoreFocus = parent.contains(document.activeElement);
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
        dotsSpan.innerHTML = quizDotsHtml();
    }

    // Прогресс-бар и процент
    const answeredCount = Object.keys(quizAnswers).length;
    const pct = Math.round((answeredCount / quizData.length) * 100);
    const bar = document.querySelector('.quiz-progress-bar');
    if (bar) bar.style.width = pct + '%';
    const pctText = document.getElementById('quiz-percent-text');
    if (pctText) pctText.textContent = pct + '%';
    if (restoreFocus && feedback) focusQuizElement(feedback);
}

function finishQuiz(preserveView = false) {
    const quizBody = document.getElementById('quiz-body');
    const hadFocusInsideQuiz = !!(quizBody && quizBody.contains(document.activeElement));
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
        // Подсказка-пример прямо в поле: понятнее, в каком виде вводить имя.
        nameInp.placeholder = dict.certNamePlaceholder || ((currentLang === 'en') ? 'e.g. Ivan Ivanov' : 'Например: Иван Иванов');
        if (!nameInp.value && typeof passportState !== 'undefined' && passportState.name && passportState.name !== 'Исследователь' && passportState.name !== 'Explorer') {
            nameInp.value = passportState.name;
        }
    }

    const certBox = document.getElementById('cert-box');
    if (certBox) {
        if (pct >= 0.7) {
            certBox.style.display = 'block';
            updateDiplomaPreview(true);
            // Крестик очистки и подсветка пустой строки должны совпадать с полем имени.
            if (typeof certSyncNameField === 'function') certSyncNameField();
            if (!preserveView && typeof launchConfetti === 'function') {
                launchConfetti({ count: 110 });
            }
        } else {
            certBox.style.display = 'none';
        }
    }

    // Достижение «Абсолютный эрудит» (идеальный результат: все вопросы решены верно, минимум 10)
    // При смене языка итог только перерисовывается: сброшенная награда не должна вернуться.
    if (!preserveView && correct === total && total >= 10 && typeof unlockAchievement === 'function') {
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
    if (!preserveView && hadFocusInsideQuiz && scoreText) {
        scoreText.setAttribute('tabindex', '-1');
        focusQuizElement(scoreText);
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



let cachedDiplomaAsset = null;
let certPreviewTimer = null;
let certFontsListenerAttached = false;
const pendingDiplomaCallbacks = [];

function clearDiplomaPrintMode() {
    document.body.classList.remove('printing-diploma');
}

function updateDiplomaPreview(immediate = false) {
    const certBox = document.getElementById('cert-box');
    const previewImg = document.getElementById('cert-preview-img');
    if (!certBox || !previewImg || certBox.style.display === 'none' || !quizFinished) return;

    const runPreview = () => {
        if (!quizFinished || certBox.style.display === 'none') return;
        const asset = renderDiplomaAsset(() => updateDiplomaPreview(true));
        if (!asset) return;
        previewImg.src = asset.dataUrl;
        previewImg.alt = currentLang === 'en'
            ? `Commemorative Diploma: ${asset.finalName}`
            : `Памятный диплом: ${asset.finalName}`;
        previewImg.hidden = false;
        // Если открыт полноэкранный просмотр — держим его картинку в актуальном виде.
        const zoomModal = document.getElementById('cert-zoom-modal');
        const zoomImg = document.getElementById('cert-zoom-img');
        if (zoomModal && zoomImg && !zoomModal.hidden) zoomImg.src = asset.dataUrl;
        const printImg = document.getElementById('diploma-print-img');
        if (printImg) {
            if (printImg.src !== asset.dataUrl) printImg.src = asset.dataUrl;
            printImg.alt = previewImg.alt;
        }
    };

    if (immediate) {
        if (certPreviewTimer) {
            clearTimeout(certPreviewTimer);
            certPreviewTimer = null;
        }
        runPreview();
    } else {
        if (certPreviewTimer) clearTimeout(certPreviewTimer);
        certPreviewTimer = setTimeout(runPreview, 180);
    }

    if (!certFontsListenerAttached && document.fonts && document.fonts.ready) {
        certFontsListenerAttached = true;
        document.fonts.ready.then(() => updateDiplomaPreview(true)).catch(() => {});
    }

    // Единая точка синхронизации состояния поля имени (подсветка пустой строки,
    // крестик очистки). Сюда приходят и ручной ввод, и смена имени паспорта,
    // и любые другие места, где значение поля меняется программно.
    if (typeof certSyncNameField === 'function') certSyncNameField();
}

// Номер диплома условный: он считается из имени, результата, уровня и даты и не
// хранится ни в каком реестре. Одинаковые данные дают один и тот же номер.
function getDiplomaSerialCode(parts) {
    const text = parts.join('|');
    let hash = 2166136261;
    for (let i = 0; i < text.length; i++) {
        hash ^= text.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
    }
    return String((hash >>> 0) % 9000 + 1000);
}

function renderDiplomaAsset(onReady) {
    const coatImgEl = document.getElementById('cert-coat-of-arms');
    if (coatImgEl && !coatImgEl.complete) {
        if (typeof onReady === 'function') pendingDiplomaCallbacks.push(onReady);
        if (!coatImgEl.dataset.certWait) {
            coatImgEl.dataset.certWait = '1';
            const flushCallbacks = () => {
                delete coatImgEl.dataset.certWait;
                while (pendingDiplomaCallbacks.length) {
                    const cb = pendingDiplomaCallbacks.shift();
                    try { cb(); } catch (e) {}
                }
            };
            coatImgEl.addEventListener('load', flushCallbacks, { once: true });
            coatImgEl.addEventListener('error', flushCallbacks, { once: true });
        }
        return null;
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
    const fontStatus = (document.fonts && document.fonts.status) ? document.fonts.status : 'na';
    const sig = `${currentLang}|${finalName}|${score}|${total}|${diff}|${coatImg ? coatImg.naturalWidth : 0}|${fontStatus}`;

    if (cachedDiplomaAsset && cachedDiplomaAsset.sig === sig) {
        return cachedDiplomaAsset;
    }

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
        ctx.strokeStyle = 'rgba(142, 97, 24, 0.55)';
        ctx.fillStyle = 'rgba(160, 112, 28, 0.30)';
        // основной стебель с лёгким изгибом
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(275, 2);
        ctx.bezierCurveTo(400, -14, 580, -14, 762, -2);
        ctx.stroke();
        // тонкая эхо-линия придаёт гравюрность
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(302, 9);
        ctx.bezierCurveTo(420, -4, 580, -4, 748, 6);
        ctx.stroke();
        // парные листья уменьшаются к внешнему концу ветви
        for (let i = 0; i < 10; i++) {
            const tt = i / 9;
            const x = 318 + tt * 434;
            const y = -Math.sin(tt * Math.PI) * 7;
            const s = 17 - tt * 7;
            ctx.beginPath();
            ctx.ellipse(x, y - s * 0.72, s, s * 0.36, -0.42, 0, Math.PI * 2);
            ctx.fill(); ctx.stroke();
            ctx.beginPath();
            ctx.ellipse(x + 21, y + s * 0.62, s * 0.92, s * 0.33, 0.40, 0, Math.PI * 2);
            ctx.fill(); ctx.stroke();
        }
        // ягоды у основания
        ctx.fillStyle = 'rgba(150, 102, 20, 0.5)';
        [[340, 8], [364, 14], [354, -12], [388, 4]].forEach(pt => {
            ctx.beginPath();
            ctx.arc(pt[0], pt[1], 3.2, 0, Math.PI * 2);
            ctx.fill();
        });
        // завиток у внутреннего конца
        ctx.strokeStyle = 'rgba(142, 97, 24, 0.55)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(266, 5, 9, Math.PI * 0.15, Math.PI * 1.55);
        ctx.stroke();
        // точка на внешнем конце
        ctx.fillStyle = 'rgba(160, 112, 28, 0.45)';
        ctx.beginPath();
        ctx.arc(778, -2, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
    drawTopBranch(true);
    drawTopBranch(false);

    // 4. Герб Красноуфимска — присланное владельцем изображение
    // (серебряный сокол в профиль на золотой ветви в зелёном поле).
    const crestX = W / 2;
    drawCoatOfArmsImage(crestX, 98, 154, 1);

    // Лента-основание под гербом: боковые хвостовики с вырезом и центральный бант
    ctx.save();
    [-1, 1].forEach(side => {
        const innerX = crestX + side * 150;
        const outerX = crestX + side * 196;
        ctx.fillStyle = '#5d250b';
        ctx.beginPath();
        ctx.moveTo(innerX, 303);
        ctx.lineTo(outerX, 303);
        ctx.lineTo(outerX - side * 12, 319);
        ctx.lineTo(outerX, 335);
        ctx.lineTo(innerX, 335);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#d4af37';
        ctx.lineWidth = 1.4;
        ctx.stroke();
    });
    const bandGrad = ctx.createLinearGradient(crestX, 294, crestX, 330);
    bandGrad.addColorStop(0, '#92400e');
    bandGrad.addColorStop(0.55, '#78350f');
    bandGrad.addColorStop(1, '#5d250b');
    ctx.fillStyle = bandGrad;
    ctx.beginPath();
    ctx.roundRect(crestX - 158, 294, 316, 36, 9);
    ctx.fill();
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.font = 'bold 17px "Segoe UI", Arial, sans-serif';
    ctx.fillStyle = '#fff8d5';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const ribbonText = currentLang === 'en' ? '★ 1736 • KRASNOUFIMSK ★' : '★ 1736 • КРАСНОУФИМСК ★';
    ctx.fillText(ribbonText, crestX, 313);
    ctx.textBaseline = 'alphabetic';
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

    // Золотой каллиграфический росчерк: двойная дуга, завитки и центральный ромб
    ctx.save();
    ctx.strokeStyle = '#c59b27';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 360, 716);
    ctx.quadraticCurveTo(W / 2, 734, W / 2 + 360, 716);
    ctx.stroke();
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 336, 722);
    ctx.quadraticCurveTo(W / 2, 742, W / 2 + 336, 722);
    ctx.stroke();
    ctx.lineWidth = 2.2;
    [-1, 1].forEach(side => {
        ctx.beginPath();
        ctx.arc(W / 2 + side * 368, 714, 11, 0, Math.PI * 1.5, side === -1);
        ctx.stroke();
    });
    ctx.fillStyle = '#b48608';
    ctx.beginPath();
    ctx.moveTo(W / 2, 724);
    ctx.lineTo(W / 2 + 8, 732);
    ctx.lineTo(W / 2, 740);
    ctx.lineTo(W / 2 - 8, 732);
    ctx.closePath();
    ctx.fill();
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

    const issuedAt = new Date();
    const serialCode = getDiplomaSerialCode([rawName.toLowerCase(), score, total, diff, issuedAt.toDateString()]);
    const serialNum = (currentLang === 'en' ? 'KF-' : 'КФ-') + issuedAt.getFullYear() + '-' + serialCode;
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

    const diplomaDataUrl = canvas.toDataURL('image/jpeg', 0.92);

    cachedDiplomaAsset = { sig, dataUrl: diplomaDataUrl, fileName: diplomaFileName, finalName };
    return cachedDiplomaAsset;
}

function downloadCertificate(btn) {
    const asset = renderDiplomaAsset(() => downloadCertificate(btn));
    if (!asset) return;
    updateDiplomaPreview(true);

    const triggerDiplomaDownload = (href, isObjectUrl) => {
        const link = document.createElement('a');
        link.href = href;
        link.download = asset.fileName;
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
    const diplomaDataUrl = asset.dataUrl;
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
    certFlashDownload(btn);
}

function printCertificate() {
    const asset = renderDiplomaAsset(() => printCertificate());
    if (!asset) return;
    updateDiplomaPreview(true);
    const printImg = document.getElementById('diploma-print-img');
    const startPrint = () => {
        document.body.classList.add('printing-diploma');
        try {
            window.print();
        } catch (e) {
            clearDiplomaPrintMode();
        }
    };
    // Имя только что изменили: картинка ещё не декодирована, и лист мог выйти пустым.
    if (printImg && !printImg.complete && typeof printImg.decode === 'function') {
        printImg.decode().then(startPrint, startPrint);
    } else {
        startPrint();
    }
}

/* ==========================================================================
   ОФОРМЛЕНИЕ БЛОКА ДИПЛОМА (18.12.2026)

   Что добавлено к прежней версии:
   • очистка поля имени (крестик) и подсказка «Например: Иван Иванов»;
   • мягкая подсветка строки с именем на самом дипломе, пока поле пустое
     (это не рисунок на canvas, а оверлей над превью: генерация A4 не менялась);
   • полноэкранный просмотр с масштабом «−» / «+» и закрытием по Esc;
   • панель действий с состояниями: «Готовим файл…», «Скачано ✓» и кнопка PDF.
   ========================================================================== */
/* Полноэкранный просмотр диплома построен на общем модуле KufViewer из shared.js
   (он же обслуживает карту): шаг 25 %, колесо мыши, перетаскивание, сброс на 100 %,
   закрытие по ✕ / Esc / клику по фону. Здесь — только экземпляр. */
let certViewer = null;
const CERT_ZOOM_MIN = 0.5;
const CERT_ZOOM_MAX = 3;
const CERT_ZOOM_STEP = 0.25;

function ensureCertViewer() {
    if (certViewer) return certViewer;
    if (!window.KufViewer) return null;
    certViewer = window.KufViewer.create({
        modal: 'cert-zoom-modal',
        stage: 'cert-zoom-viewport',
        img: 'cert-zoom-img',
        level: 'cert-zoom-level',
        mode: 'image',
        min: CERT_ZOOM_MIN,
        max: CERT_ZOOM_MAX,
        step: CERT_ZOOM_STEP,
        // Перед показом окна подставляем актуальное превью диплома.
        beforeOpen: (img) => {
            const preview = document.getElementById('cert-preview-img');
            if (preview && preview.src) img.src = preview.src;
            img.alt = (preview && preview.alt) || img.alt;
        },
        onOpen: () => {
            const closeBtn = document.querySelector('#cert-zoom-modal [data-viewer-close].kuf-viewer-close');
            if (closeBtn) closeBtn.setAttribute('aria-label', certTr('certZoomClose', 'Закрыть'));
        }
    });
    return certViewer;
}

function certTr(key, fallback) {
    const pack = (typeof i18n !== 'undefined' && i18n && i18n[currentLang]) ? i18n[currentLang] : null;
    return (pack && pack[key]) || fallback;
}

function certSetStatus(text, kind) {
    const el = document.getElementById('cert-preview-status');
    if (!el) return;
    el.textContent = text;
    el.classList.remove('cert-preview-status--ok', 'cert-preview-status--error');
    if (kind === 'ok') el.classList.add('cert-preview-status--ok');
    if (kind === 'error') el.classList.add('cert-preview-status--error');
    clearTimeout(certSetStatus._timer);
    certSetStatus._timer = setTimeout(() => {
        el.textContent = certTr('certPreviewReady', 'Обновляется сразу при вводе имени');
        el.classList.remove('cert-preview-status--ok', 'cert-preview-status--error');
    }, 3000);
}

/* Крестик виден только когда есть что очищать. Рамка-подсветка строки получателя
   на самом дипломе включается ТОЛЬКО пока в поле имени стоит курсор: диплом
   должен выглядеть чистым листом, как только человек ушёл из поля.
   Вызывается на ввод, на focus/blur и при показе результатов. */
/* Позиция «живого» курсора на самом дипломе.
   Лист рисуется на канве 2480 × 1754, имя печатается по центру строки как
   `❦  Имя  ❦` шрифтом Playfair Display (кегль уменьшается для длинных имён).
   Чтобы курсор шёл сразу за последней буквой, повторяем тот же расчёт ширины
   и переводим его в пиксели превью. */
const CERT_CANVAS_W = 2480;
let certCaretCtx = null;

function certCaretOffsetPx(value, frameWidth) {
    if (!value) return 0;
    if (!certCaretCtx) {
        const canvas = document.createElement('canvas');
        certCaretCtx = canvas.getContext('2d');
    }
    if (!certCaretCtx) return 0;
    let nameSize = 70;
    certCaretCtx.font = `bold italic ${nameSize}px "Playfair Display", Georgia, serif`;
    const full = `❦  ${value}  ❦`;
    while (certCaretCtx.measureText(full).width > 1650 && nameSize > 34) {
        nameSize -= 2;
        certCaretCtx.font = `bold italic ${nameSize}px "Playfair Display", Georgia, serif`;
    }
    const widthFull = certCaretCtx.measureText(full).width;
    const widthWithName = certCaretCtx.measureText(`❦  ${value}`).width;
    // Левый край строки в координатах канвы + ширина «❦  Имя» — это и есть
    // точка сразу после последней введённой буквы.
    const xCanvas = (CERT_CANVAS_W / 2 - widthFull / 2) + widthWithName;
    const scale = (frameWidth || 0) / CERT_CANVAS_W;
    return (xCanvas - CERT_CANVAS_W / 2) * scale;
}

function certSyncNameField() {
    const input = document.getElementById('cert-name-input');
    const clearBtn = document.getElementById('cert-name-clear');
    const overlay = document.getElementById('cert-empty-name');
    const hint = document.getElementById('cert-name-hint');
    if (!input) return;
    const empty = input.value.trim() === '';
    // Подсветка нужна только при активном поле — она показывает, куда попадёт
    // введённый текст. Убрали курсор из поля — подсветка гаснет полностью,
    // даже если имя ещё не введено. Подсказка под полем при этом остаётся
    // активной и для пустого поля, чтобы человек понимал, что делать.
    const focused = document.activeElement === input;
    const showOverlay = focused;

    // Курсор на дипломе: не по центру блока, а сразу за последней буквой имени.
    const caret = overlay ? overlay.querySelector('.cert-empty-name-caret') : null;
    if (caret) {
        const frame = document.getElementById('cert-preview-frame');
        const typed = input.value.trim();
        const offset = (typed && frame) ? certCaretOffsetPx(typed, frame.clientWidth) : 0;
        caret.style.left = `calc(50% + ${Math.round(offset)}px)`;
    }
    if (clearBtn) {
        clearBtn.hidden = empty;
        // Подпись для скринридеров меняется вместе с языком страницы.
        const clearLabel = certTr('certNameClear', 'Очистить имя');
        clearBtn.setAttribute('aria-label', clearLabel);
        clearBtn.setAttribute('title', clearLabel);
    }
    if (overlay) overlay.hidden = !showOverlay;
    if (hint) hint.classList.toggle('is-active', empty || focused);
}

/* Короткая обратная связь на кнопке скачивания: «Скачано ✓» на пару секунд. */
function certFlashDownload(btn) {
    const label = btn ? btn.querySelector('.cert-btn-text') : null;
    if (!btn || !label) {
        certSetStatus(certTr('certDownloaded', 'Скачано ✓'), 'ok');
        return;
    }
    btn.classList.add('is-success');
    label.textContent = certTr('certDownloaded', 'Скачано ✓');
    certSetStatus(certTr('certDownloaded', 'Скачано ✓'), 'ok');
    clearTimeout(btn._certFlashTimer);
    btn._certFlashTimer = setTimeout(() => {
        btn.classList.remove('is-success');
        // Подпись берём из словаря: за это время могли сменить язык.
        label.textContent = certTr(label.dataset.i18n, 'Скачать JPG (А4)');
    }, 2600);
}

/* Просмотр диплома: окно и масштаб ведёт KufViewer. */
function openCertZoom(returnFocus) {
    const viewer = ensureCertViewer();
    if (!viewer) return;
    // Фокус возвращаем на тот элемент, с которого открыли просмотр
    // (кнопка «Увеличить» или сам лист диплома).
    viewer.open(returnFocus);
}

/* Навешиваем обработчики один раз. Кнопки «Скачать JPG» и «Распечатать / PDF»
   в карточке уже привязаны в initQuiz-части, поэтому здесь — крестик, просмотр
   и кнопки внутри полноэкранного окна. */
function wireCertPreviewUi() {
    const clearBtn = document.getElementById('cert-name-clear');
    if (clearBtn && !clearBtn.dataset.certBound) {
        clearBtn.dataset.certBound = '1';
        clearBtn.addEventListener('click', () => {
            const input = document.getElementById('cert-name-input');
            if (!input) return;
            input.value = '';
            certSyncNameField();
            updateDiplomaPreview(false);
            input.focus();
        });
    }

    if (!wireCertPreviewUi._caretResize && typeof window !== 'undefined') {
        wireCertPreviewUi._caretResize = true;
        window.addEventListener('resize', () => {
            const field = document.getElementById('cert-name-input');
            if (field && document.activeElement === field) certSyncNameField();
        });
    }

    const nameInput = document.getElementById('cert-name-input');
    if (nameInput && !nameInput.dataset.certFocusBound) {
        nameInput.dataset.certFocusBound = '1';
        // Фокус/расфокус меняют подсветку строки имени на самом дипломе.
        nameInput.addEventListener('focus', certSyncNameField);
        nameInput.addEventListener('blur', certSyncNameField);
    }

    const zoomOpen = document.getElementById('cert-zoom-open');
    if (zoomOpen && !zoomOpen.dataset.certBound) {
        zoomOpen.dataset.certBound = '1';
        zoomOpen.addEventListener('click', () => openCertZoom(zoomOpen));
    }

    // Клик по самому листу открывает тот же полноэкранный просмотр.
    const frame = document.getElementById('cert-preview-frame');
    if (frame && !frame.dataset.certBound) {
        frame.dataset.certBound = '1';
        frame.addEventListener('click', () => openCertZoom(frame));
    }

    // Оболочку окна (кнопки «−» / «+», сброс, колесо, перетаскивание, Esc,
    // клик по фону) полностью обслуживает общий модуль KufViewer из shared.js.
    // Здесь остаются только кнопки действий, специфичные для диплома.
    ensureCertViewer();
    const modal = document.getElementById('cert-zoom-modal');
    if (modal && !modal.dataset.certBound) {
        modal.dataset.certBound = '1';
        const modalDownload = modal.querySelector('[data-cert-zoom-download]');
        if (modalDownload) modalDownload.addEventListener('click', () => downloadCertificate(modalDownload));
        const modalPrint = modal.querySelector('[data-cert-zoom-print]');
        if (modalPrint) modalPrint.addEventListener('click', printCertificate);
    }

    certSyncNameField();
}

/* ==========================================================================
   САЛЮТ КОНФЕТТИ (NATIVE CANVAS CONFETTI ENGINE)
   Легковесный, автономный салют с 3D-вращением и благородной уральской палитрой.
   ========================================================================== */
let activeConfetti = null;
function launchConfetti(opts = {}) {
    if (activeConfetti) {
        activeConfetti();
        activeConfetti = null;
    }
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
    let stopped = false;
    const stop = () => {
        if (stopped) return;
        stopped = true;
        if (animationId !== null) cancelAnimationFrame(animationId);
        animationId = null;
        if (canvas && canvas.parentNode) canvas.parentNode.removeChild(canvas);
        if (activeConfetti === stop) activeConfetti = null;
    };
    const startTime = performance.now();

    function frame(now) {
        if (stopped) return;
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

        if (!stopped && alive > 0 && (now - startTime) < 4000) {
            animationId = requestAnimationFrame(frame);
        } else {
            stop();
        }
    }

    activeConfetti = stop;
    animationId = requestAnimationFrame(frame);
}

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
            if (typeof lockPageScroll === 'function') lockPageScroll();
            else document.body.classList.add('modal-open');
        } else {
            if (typeof unlockPageScroll === 'function') unlockPageScroll();
            else {
                document.body.classList.remove('modal-open');
                document.body.style.overflow = '';
            }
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
function getGuideSeasonMeta(isRu) {
    const cls = document.body ? document.body.classList : null;
    const season = cls && cls.contains('season-winter')
        ? 'winter'
        : cls && cls.contains('season-spring')
            ? 'spring'
            : cls && cls.contains('season-summer')
                ? 'summer'
                : 'autumn';
    const palettes = {
        winter: {
            accent: '#0284c7',
            accentDark: '#0369a1',
            accentSoft: '#f0f9ff',
            border: '#bae6fd',
            badgeRu: 'ЗИМА',
            badgeEn: 'WINTER',
            tipTitleRu: 'Зимний совет:',
            tipTitleEn: 'Winter tip:',
            tipRu: 'выбирайте обувь с протектором для Дивьей горы и Красного Яра; в мороз загляните в музей (ул. Советская, 42) и кафе у центра.',
            tipEn: 'wear slip-resistant soles for Divya Mt and Krasny Yar; warm up at the museum (42 Sovetskaya St.) or downtown cafes.'
        },
        spring: {
            accent: '#059669',
            accentDark: '#047857',
            accentSoft: '#ecfdf5',
            border: '#a7f3d0',
            badgeRu: 'ВЕСНА',
            badgeEn: 'SPRING',
            tipTitleRu: 'Весенний совет:',
            tipTitleEn: 'Spring tip:',
            tipRu: 'возьмите непромокаемую обувь и ветровку; лучший вид на вскрытие Уфы — с верхних террас Красного Яра и Камешка.',
            tipEn: 'bring waterproof footwear and a light jacket; enjoy river views from upper Krasny Yar terraces and Kameshek.'
        },
        summer: {
            accent: '#0d9488',
            accentDark: '#0f766e',
            accentSoft: '#f0fdfa',
            border: '#99f6e4',
            badgeRu: 'ЛЕТО',
            badgeEn: 'SUMMER',
            tipTitleRu: 'Летний совет:',
            tipTitleEn: 'Summer tip:',
            tipRu: 'возьмите воду и головной убор к Рябиновскому виадуку; на закате поднимитесь на Дивью гору или набережную Уфы.',
            tipEn: 'pack water and sun protection for Ryabinovsky Viaduct; catch sunset views over the Ufa from Divya Mt or embankment.'
        },
        autumn: {
            accent: '#d97706',
            accentDark: '#b45309',
            accentSoft: '#fffbeb',
            border: '#fde68a',
            badgeRu: 'ОСЕНЬ',
            badgeEn: 'AUTUMN',
            tipTitleRu: 'Осенний совет:',
            tipTitleEn: 'Autumn tip:',
            tipRu: 'пригодится ветровка на видовых холмах; золотые аллеи парка «Целитель» и купеческие особняки красивее всего утром.',
            tipEn: 'bring a windbreaker for ridge viewpoints; autumn leaves in Tselitel Park and historic downtown shine best in morning light.'
        }
    };
    const p = palettes[season];
    return {
        season,
        palette: {
            accent: p.accent,
            accentDark: p.accentDark,
            accentSoft: p.accentSoft,
            border: p.border
        },
        seasonBadge: isRu ? p.badgeRu : p.badgeEn,
        seasonTipTitle: isRu ? p.tipTitleRu : p.tipTitleEn,
        seasonTip: isRu ? p.tipRu : p.tipEn
    };
}

function getUnifiedMemoData(isRu) {
    const langKey = isRu ? 'ru' : 'en';
    const dict = i18n[langKey] || i18n.ru;
    const seasonMeta = getGuideSeasonMeta(isRu);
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
        meta: `${n === 3 ? dict.rModeCar : dict.rModeWalk}: ${dict['r' + n + 'TimeVal']} ${dict.rNonstop}   |   ${dict.rDist} ${dict['r' + n + 'DistVal']}`,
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
    const transitList = isRu ? [
        { label: 'Ж/д сообщение:', text: 'магистраль Москва — Казань — Екб (ст. Красноуфимск; от Екб — ~3 ч 22 мин)' },
        { label: 'Авто и автобусы:', text: 'съезд через Ачит с Р-242 и М-12 «Восток»; рейсы из Перми, Екб и Уфы' },
        { label: 'В городе:', text: 'компактный исторический центр (пешком 1,5–2 ч)' },
        { label: 'Сувениры и вкус:', text: 'музейная лавка, уральские шаньги, мёд и иван-чай' }
    ] : [
        { label: 'Railways:', text: 'Moscow–Kazan–Yekaterinburg mainline (~3h 22m from Yekaterinburg)' },
        { label: 'Car & buses:', text: 'via Achit off R-242 / M-12 Vostok; coaches from Perm, Ufa & Ekb' },
        { label: 'Downtown:', text: 'compact historic core (1.5–2 hrs on foot)' },
        { label: 'Souvenirs & food:', text: 'museum shop, Ural shangi bakery, honey & herbal tea' }
    ];
    const photoSpots = isRu ? [
        { label: '1. Дивья гора:', text: 'панорама излучины реки Уфы и холмов города' },
        { label: '2. Красный Яр:', text: 'видовой амфитеатр и скульптуры на набережной' },
        { label: '3. Рябиновский виадук:', text: 'железобетонный арочный мост 1915–1919 гг.' },
        { label: '4. Улица Советская:', text: 'узорная кирпичная кладка купеческих особняков' }
    ] : [
        { label: '1. Divya Mountain:', text: 'panoramic overlook of the Ufa River bend' },
        { label: '2. Krasny Yar:', text: 'embankment amphitheater & riverside sculptures' },
        { label: '3. Ryabinovsky Viaduct:', text: 'reinforced-concrete railway arches (1915–1919)' },
        { label: '4. Sovetskaya Street:', text: 'ornate 19th-century merchant brick mansions' }
    ];
    return {
        season: seasonMeta.season,
        palette: seasonMeta.palette,
        seasonBadge: seasonMeta.seasonBadge,
        seasonTipTitle: seasonMeta.seasonTipTitle,
        seasonTip: seasonMeta.seasonTip,
        brandTitle: isRu ? 'КРАСНОУФИМСК' : 'KRASNOUFIMSK',
        brandSubtitle: isRu
            ? `СКВОЗЬ ЭПОХИ • ЕДИНАЯ ПАМЯТКА ТУРИСТА • ${seasonMeta.seasonBadge}`
            : `THROUGH THE AGES • TOURIST POCKET GUIDE • ${seasonMeta.seasonBadge}`,
        brandTag: isRu ? '290 ЛЕТ ИСТОРИИ (1736–2026) • СВЕРДЛОВСКАЯ ОБЛАСТЬ' : '290 YEARS OF HISTORY (1736–2026) • SVERDLOVSK REGION',
        brandCoords: isRu ? 'Координаты: 56,6167° с.ш., 57,7667° в.д. | Живописный берег реки Уфы' : 'Coordinates: 56.6167° N, 57.7667° E | Scenic banks of the Ufa River',
        qrDomain: 'krasnoufimsk-history.site',
        qrHint: isRu ? 'Наведите камеру' : 'Scan with camera',
        chronicleTitle: isRu ? 'ХРОНИКА И ВЕХИ ГОРОДА' : 'CHRONICLE & HISTORICAL MILESTONES',
        chronicle,
        routesTitle: isRu ? '3 МАРШРУТА ИЗ 6 НА САЙТЕ' : '3 OF THE 6 SITE ROUTES',
        routes,
        sightsTitle: isRu ? 'ТОП-5 МЕСТ ДЛЯ ПОСЕЩЕНИЯ' : 'TOP 5 MUST-VISIT CHECKLIST',
        topSights,
        practicalTitle: isRu ? 'ПРАКТИЧЕСКАЯ СПРАВКА И СВЯЗЬ' : 'PRACTICAL INFO & CONTACTS',
        practical,
        transitTitle: isRu ? 'КАК ДОБРАТЬСЯ И ОРИЕНТИРЫ' : 'GETTING THERE & ORIENTATION',
        transitList,
        photoSpotsTitle: isRu ? '4 ЛУЧШИЕ ФОТОЛОКАЦИИ' : 'TOP 4 PHOTO LOCATIONS',
        photoSpots,
        onlineTitle: isRu ? 'ИССЛЕДУЙТЕ КРАСНОУФИМСК ОНЛАЙН' : 'EXPLORE KRASNOUFIMSK ONLINE',
        onlineDesc: isRu
            ? 'Интерактивная лента времени (23 эпохи), 30 объектов на карте, викторина, паспорт и планировщик:'
            : 'Interactive timeline (23 epochs), 30 sights on the map, quiz, explorer passport and planner:',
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
    container.className = `guide-print-sheet print-only memo-season-${memo.season}`;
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
        `<li class="memo-check-item"><span class="memo-check-box" aria-hidden="true"></span><span><strong>${esc(s.title)}:</strong> ${esc(s.addr)}</span></li>`
    ).join('');

    const practicalHtml = memo.practical.map(p =>
        `<li><strong>${esc(p.label)}</strong> ${esc(p.text)}</li>`
    ).join('');

    const transitHtml = memo.transitList.map(item =>
        `<li><strong>${esc(item.label)}</strong> ${esc(item.text)}</li>`
    ).join('');

    const photoSpotsHtml = memo.photoSpots.map(item =>
        `<li><strong>${esc(item.label)}</strong> ${esc(item.text)}</li>`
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
                <ul class="memo-list memo-checklist">${sightsHtml}</ul>
            </div>
            <div>
                <div class="memo-sub-title">${esc(memo.practicalTitle)}</div>
                <ul class="memo-list">${practicalHtml}</ul>
            </div>
        </div>
        <div class="memo-two-cols memo-extra-cols">
            <div class="memo-info-box">
                <div class="memo-sub-title">${esc(memo.transitTitle)}</div>
                <ul class="memo-list">${transitHtml}</ul>
            </div>
            <div class="memo-info-box">
                <div class="memo-sub-title">${esc(memo.photoSpotsTitle)}</div>
                <ul class="memo-list">${photoSpotsHtml}</ul>
            </div>
        </div>
        <div class="memo-season-tip">
            <strong>${esc(memo.seasonTipTitle)}</strong> ${esc(memo.seasonTip)}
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
    if (btnText) btnText.innerText = currentLang === 'en' ? 'Generating PDF...' : 'Генерация PDF...';

    ensurePdfMakeLoaded().then(() => executePdfMake(btnText)).catch(() => {
        alert((typeof currentLang !== 'undefined' && currentLang === 'en')
            ? 'Failed to load the PDF library from local files or CDN. Please check your connection.'
            : 'Ошибка загрузки библиотеки PDF из локальных файлов и CDN. Проверьте соединение.');
        if (btnText) btnText.innerText = (i18n[currentLang] || i18n.ru).btnPrint;
    });
}

function executePdfMake(btnText) {
    try {
        if (typeof unlockAchievement === 'function') {
            unlockAchievement('guide_reader');
        }
        const isRu = typeof currentLang !== 'undefined' ? currentLang === 'ru' : true;
        const memo = getUnifiedMemoData(isRu);
        const pal = memo.palette;
        const routeRows = memo.routes.map(route => ([{
            fillColor: route.num % 2 ? '#f8fafc' : '#ffffff',
            margin: [4, 2.8, 4, 2.8],
            stack: [
                { text: `${route.num}. ${route.title}`, bold: true, fontSize: 9, color: '#0f172a' },
                { text: route.meta, fontSize: 7.5, color: route.num === 1 ? pal.accentDark : (route.num === 2 ? '#0284c7' : '#059669'), bold: true, margin: [0, 0.8, 0, 0.8] },
                { text: route.points, fontSize: 7.5, color: '#334155' },
                { text: route.desc, fontSize: 7, color: '#64748b', italics: true, margin: [0, 0.8, 0, 0] }
            ]
        }]));
        const chronicleRows = memo.chronicle.map(item => [
            { text: item.year, bold: true, color: pal.accentDark, fontSize: 8 },
            { text: item.text, fontSize: 8, color: '#1e293b' }
        ]);
        const pdfSightDirectory = memo.topSights.map((s, idx) => ({
            columns: [
                {
                    width: 10,
                    canvas: [{
                        type: 'rect',
                        x: 0,
                        y: 1.5,
                        w: 7,
                        h: 7,
                        r: 1.5,
                        lineWidth: 0.9,
                        lineColor: pal.accentDark
                    }]
                },
                {
                    width: '*',
                    text: [{ text: `${s.title}: `, bold: true, color: '#0f172a' }, s.addr],
                    fontSize: 7.2,
                    color: '#334155',
                    lineHeight: 1.18
                }
            ],
            columnGap: 4,
            margin: [0, 0, 0, idx === memo.topSights.length - 1 ? 0 : 2.5]
        }));
        const pdfPracticalList = memo.practical.map(p => ({
            text: [{ text: `${p.label} `, bold: true }, p.text]
        }));
        const pdfTransitList = memo.transitList.map(item => ({
            text: [{ text: `${item.label} `, bold: true }, item.text]
        }));
        const pdfPhotoList = memo.photoSpots.map(item => ({
            text: [{ text: `${item.label} `, bold: true }, item.text]
        }));

        const docDefinition = {
            pageSize: 'A4',
            pageMargins: [ 30, 20, 30, 24 ],
            footer: function(currentPage, pageCount) {
                return {
                    columns: [
                        {
                            text: memo.credit,
                            fontSize: 7.5,
                            color: '#94a3b8',
                            margin: [30, 0, 0, 0]
                        },
                        {
                            text: `${currentPage} / ${pageCount}`,
                            alignment: 'right',
                            fontSize: 7.5,
                            color: '#94a3b8',
                            margin: [0, 0, 30, 0]
                        }
                    ]
                };
            },
            content: [
                // Верхний фирменный блок (Шапка + Увеличенный QR-код)
                {
                    columns: [
                        {
                            width: '*',
                            margin: [0, 6, 0, 0],
                            stack: [
                                { text: memo.brandTitle, style: 'brandTitle' },
                                { text: memo.brandSubtitle, style: 'brandSubtitle' },
                                { text: memo.brandTag, style: 'brandTag' },
                                { text: memo.brandCoords, style: 'brandCoords' }
                            ]
                        },
                        {
                            width: 105,
                            alignment: 'right',
                            stack: [
                                { qr: memo.onlineUrl, fit: 78, alignment: 'right' },
                                { text: memo.qrDomain, fontSize: 6.8, color: '#475569', alignment: 'right', margin: [0, 2.5, 0, 0] },
                                { text: memo.qrHint, fontSize: 6.8, color: pal.accentDark, bold: true, alignment: 'right' }
                            ]
                        }
                    ],
                    margin: [0, 0, 0, 6]
                },

                // Сезонная акцентная линия
                {
                    table: {
                        widths: ['*'],
                        body: [[{ text: '', fillColor: pal.accent, height: 2 }]]
                    },
                    layout: 'noBorders',
                    margin: [0, 0, 0, 6]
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
                        paddingTop: () => 2.2,
                        paddingBottom: () => 2.2
                    },
                    margin: [0, 0, 0, 6]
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

                // Блок 3: 2 Колонки: Чек-лист ТОП-5 мест + Памятка и связь
                {
                    columns: [
                        {
                            width: '52%',
                            stack: [
                                { text: memo.sightsTitle, style: 'sectionSubTitle' },
                                { stack: pdfSightDirectory }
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
                    margin: [0, 0, 0, 7]
                },

                // Блок 4: Как добраться + 4 лучшие фотолокации (заполняет нижнюю треть листа)
                {
                    columns: [
                        {
                            width: '50%',
                            table: {
                                widths: ['*'],
                                body: [[{
                                    fillColor: '#f8fafc',
                                    margin: [6, 5, 6, 5],
                                    stack: [
                                        { text: memo.transitTitle, style: 'sectionSubTitle' },
                                        { ul: pdfTransitList, fontSize: 7.2, color: '#334155', lineHeight: 1.22 }
                                    ]
                                }]]
                            },
                            layout: { hLineWidth: () => 0.5, vLineWidth: () => 0.5, hLineColor: () => '#cbd5e1', vLineColor: () => '#cbd5e1' }
                        },
                        {
                            width: '50%',
                            table: {
                                widths: ['*'],
                                body: [[{
                                    fillColor: '#f8fafc',
                                    margin: [6, 5, 6, 5],
                                    stack: [
                                        { text: memo.photoSpotsTitle, style: 'sectionSubTitle' },
                                        { ul: pdfPhotoList, fontSize: 7.2, color: '#334155', lineHeight: 1.22 }
                                    ]
                                }]]
                            },
                            layout: { hLineWidth: () => 0.5, vLineWidth: () => 0.5, hLineColor: () => '#cbd5e1', vLineColor: () => '#cbd5e1' }
                        }
                    ],
                    columnGap: 8,
                    margin: [0, 0, 0, 7]
                },

                // Сезонная подсказка для путешественника
                {
                    table: {
                        widths: ['*'],
                        body: [[{
                            fillColor: pal.accentSoft,
                            margin: [8, 5, 8, 5],
                            text: [
                                { text: `${memo.seasonTipTitle} `, bold: true, color: pal.accentDark, fontSize: 7.5 },
                                { text: memo.seasonTip, color: '#1e293b', fontSize: 7.4 }
                            ],
                            lineHeight: 1.22
                        }]]
                    },
                    layout: {
                        hLineWidth: () => 0.5,
                        vLineWidth: (i) => (i === 0 ? 2.5 : 0.5),
                        hLineColor: () => pal.border,
                        vLineColor: (i) => (i === 0 ? pal.accent : pal.border)
                    },
                    margin: [0, 0, 0, 7]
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
                                        { text: memo.onlineTitle, bold: true, fontSize: 8.6, color: '#0f172a' },
                                        { text: memo.onlineDesc, fontSize: 7.2, color: '#334155', margin: [0, 1.2, 0, 1.2] },
                                        { text: memo.onlineUrl, link: memo.onlineUrl, fontSize: 8.2, bold: true, color: pal.accentDark }
                                    ]
                                }
                            ]
                        ]
                    },
                    layout: {
                        hLineWidth: () => 1,
                        vLineWidth: () => 1,
                        hLineColor: () => pal.accentDark,
                        vLineColor: () => pal.accentDark
                    }
                }
            ],
            styles: {
                brandTitle: { fontSize: 19, bold: true, color: '#0f172a', letterSpacing: 0.4 },
                brandSubtitle: { fontSize: 8.8, bold: true, color: pal.accent, margin: [0, 1.5, 0, 1.5] },
                brandTag: { fontSize: 7.2, bold: true, color: '#475569' },
                brandCoords: { fontSize: 6.7, color: '#64748b', margin: [0, 1.2, 0, 0] },
                sectionTitle: { fontSize: 9.5, bold: true, color: '#0f172a', margin: [0, 2, 0, 3] },
                sectionSubTitle: { fontSize: 8.3, bold: true, color: '#0f172a', margin: [0, 1, 0, 3] }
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

/* =========================================================================
   [13. ПАСПОРТ ИССЛЕДОВАТЕЛЯ И ХАРДКОРНЫЕ ДОСТИЖЕНИЯ — 2026]
   ========================================================================= */
const PASSPORT_STORAGE_KEY = 'krasnoufimsk_passport_v3';

const PASSPORT_BADGES = [
    {
        id: 'all_sights_master',
        icon: '🏛️',
        title: { ru: '«Главный краевед Урала»', en: 'Master Ural Historian' },
        desc: { ru: 'Изучить все 30 достопримечательностей города в каталоге (30 из 30)', en: 'Explore all 30 city sights and monuments in the catalogue (30/30)' },
        target: sightsData.length
    },
    {
        id: 'chrono_master',
        icon: '📜',
        title: { ru: '«Повелитель всех эпох»', en: 'Master of All Epochs' },
        desc: { ru: 'Изучить все 23 эпохи на ленте времени от 1736 до 2026 года (23 из 23)', en: 'Explore all 23 historical epochs on timeline from 1736 to 2026 (23/23)' },
        target: eventsData.length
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
        desc: { ru: 'Изучить 3 ж/д объекта: вокзал (мастерская Щусева), паровоз Л-1699 и Рябиновский виадук (3 из 3)', en: 'Explore 3 railway landmarks: Shchusev workshop station, L-1699 train & Ryabinovsky Viaduct (3/3)' },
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
        desc: { ru: 'Изучить 5 природных мест: набережную Уфы, Дивью гору, Соколиный камень, парк «Целитель» и Александровские сопки (5 из 5)', en: 'Explore 5 nature sites: Ufa embankment, Divya Mountain, Falcon Rock, Tselitel Park & the Alexandrovskiye Sopki (5/5)' },
        target: 5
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
        desc: { ru: 'Изучить комплекс земской медицины: музей больницы, парк «Целитель» и дом врача Сенкевича (3 из 3)', en: 'Explore the zemstvo medicine complex: the Zemstvo Hospital Museum, Tselitel Park and Dr Senkevich\'s house (3/3)' },
        target: 3
    },
    {
        id: 'temples_trio',
        icon: '⛪',
        title: { ru: '«Три храма Красноуфимска»', en: 'Three Churches of Krasnoufimsk' },
        desc: { ru: 'Изучить три действующих храма: Свято-Троицкий собор, храм Александра Невского и церковь Иннокентия (3 из 3)', en: 'Explore three active churches: Trinity Cathedral, Alexander Nevsky Church and St Innocent\'s Church (3/3)' },
        target: 3
    },
    {
        id: 'town_stories',
        icon: '📖',
        title: { ru: '«Здания с судьбами»', en: 'Buildings with Stories' },
        desc: { ru: 'Изучить дом Е. Д. Стасовой, корпус винокуренного завода и штаб 28-й дивизии Азина (3 из 3)', en: 'Explore Elena Stasova\'s house, the distillery building and Azin\'s 28th Division HQ (3/3)' },
        target: 3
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
        desc: { ru: 'Завоевать все 13 основных достижений Красноуфимска (13 из 13)', en: 'Complete all 13 core achievements of Krasnoufimsk (13/13)' },
        target: 13
    }
];

// Номера эпох сменились вместе с составом ленты: отметки прежней ленты из 21 эпохи
// переносятся один раз. 1755 год (event2) из ленты убран, поэтому его здесь нет.
const TIMELINE_VERSION = 2;
const TIMELINE_V1_TO_V2 = {
    event1: 'event1', event3: 'event2', event4: 'event3', event5: 'event4', event6: 'event5',
    event7: 'event7', event8: 'event8', event9: 'event9', event10: 'event10', event11: 'event13',
    event12: 'event14', event13: 'event15', event14: 'event16', event15: 'event18', event16: 'event17',
    event17: 'event19', event18: 'event20', event19: 'event21', event20: 'event22', event21: 'event23'
};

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
    if (passportState.progress.timeline_version !== TIMELINE_VERSION) {
        passportState.progress.timeline_viewed = passportState.progress.timeline_viewed.map(id => TIMELINE_V1_TO_V2[id]);
        passportState.progress.timeline_version = TIMELINE_VERSION;
    }
    const epochIds = new Set(eventsData.map((_, index) => `event${index + 1}`));
    passportState.progress.timeline_viewed = [...new Set(passportState.progress.timeline_viewed)].filter(id => epochIds.has(id));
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
        'alleya-geroev': 'alleya-pamyati',
        'ploschad': 'perekrestok-vremen'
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
    passportState.progress.timeline_version = TIMELINE_VERSION;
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
    // E2: видимый счётчик входит в доступное имя кнопки паспорта
    if (typeof window.syncAccessibleNames === 'function') window.syncAccessibleNames();
}

function checkAutoAchievements() {
    try {
        // Если был открыт планировщик
        if (safeStorageGet('kuf_planner_opened', null) === 'true') {
            if (!passportState.unlocked['route_planner_pro']) {
                unlockAchievement('route_planner_pro');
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
    if (passportState.progress.timeline_viewed.length >= eventsData.length && typeof unlockAchievement === 'function') {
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
        if (countOthers >= 13 && !passportState.unlocked['honorary_citizen']) {
            setTimeout(() => {
                const others = Object.keys(passportState.unlocked).filter(k => k !== 'honorary_citizen').length;
                if (others >= 13) unlockAchievement('honorary_citizen');
            }, 1200);
        }
    }

    savePassportState();
    showAchieveToast(badge);
    // E4: счётчик наград и строка прогресса должны обновляться сразу, а не после перезагрузки
    updatePassportBadgeCount();
    updatePassportProgressHeader();

    const modal = document.getElementById('passport-modal');
    if (modal && modal.classList.contains('active')) {
        renderPassportBadges();
    }
}

// Один объект может закрыть сразу две награды: показываем их по очереди.
let toastTimer = null;
let toastQueue = [];
function showAchieveToast(badge) {
    const toast = document.getElementById('achieve-toast');
    if (!toast) return;
    if (toastTimer) {
        toastQueue.push(badge);
        return;
    }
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
    toast.removeAttribute('aria-hidden');
    toastTimer = setTimeout(() => {
        const next = toastQueue.shift();
        const rest = toastQueue;
        hideAchieveToast();
        if (next) {
            toastQueue = rest;
            // Небольшая пауза, чтобы первая карточка успела уйти с экрана.
            toastTimer = setTimeout(() => { toastTimer = null; showAchieveToast(next); }, 500);
        }
    }, 4500);
}

function hideAchieveToast() {
    clearTimeout(toastTimer);
    toastTimer = null;
    toastQueue = [];
    const toast = document.getElementById('achieve-toast');
    if (!toast) return;
    toast.classList.remove('show');
    // E8: скрытый тост не должен оставаться в live-области со старым текстом —
    // иначе скринридер объявит достижение, которого уже нет (сброс прогресса).
    toast.setAttribute('aria-hidden', 'true');
    ['achieve-toast-icon', 'achieve-toast-title', 'achieve-toast-desc'].forEach(function (id) {
        const el = document.getElementById(id);
        if (el) el.textContent = '';
    });
}

/* E4: единая функция обновления верхнего блока паспорта (прогресс, полоса, ранг) —
   вызывается и при отрисовке, и сразу после выдачи/сброса достижений. */
function updatePassportProgressHeader() {
    if (!passportState) return;
    const lang = (typeof currentLang !== 'undefined' && currentLang === 'en') ? 'en' : 'ru';
    const unlockedCount = getUnlockedCount();
    const totalBadges = PASSPORT_BADGES.length;
    const pct = Math.round((unlockedCount / totalBadges) * 100);
    const ratioEl = document.getElementById('passport-progress-ratio');
    if (ratioEl) ratioEl.textContent = `${unlockedCount}/${totalBadges}`;
    const fillEl = document.getElementById('passport-bar-fill');
    if (fillEl) fillEl.style.width = `${pct}%`;
    const rankBadge = document.getElementById('passport-rank-val');
    if (rankBadge) rankBadge.textContent = getPassportRank(unlockedCount, lang);
}

function getPassportRank(unlockedCount, lang) {
    if (lang === 'en') {
        if (unlockedCount >= 14) return '👑 Honorary Citizen';
        if (unlockedCount >= 13) return '⚔️ Master Historian';
        if (unlockedCount >= 10) return '🏅 Krasnoufimsk Connoisseur';
        if (unlockedCount >= 7) return '🧭 Experienced Explorer';
        if (unlockedCount >= 3) return '🎒 Curious Tourist';
        return '🏛️ City Guest';
    }
    if (unlockedCount >= 14) return '👑 Почётный гражданин';
    if (unlockedCount >= 13) return '⚔️ Мастер краеведения';
    if (unlockedCount >= 10) return '🏅 Знаток Красноуфимска';
    if (unlockedCount >= 7) return '🧭 Опытный исследователь';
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
                const cur = ['mizerov', 'sosnovye-bory', 'dom-senkevicha'].filter(id => sViewed.includes(id)).length;
                progressText = `[${cur}/${b.target}] ${lockedTag}`;
            } else if (b.id === 'temples_trio') {
                const cur = ['sobor', 'alexnevsky', 'innokentiy'].filter(id => sViewed.includes(id)).length;
                progressText = `[${cur}/${b.target}] ${lockedTag}`;
            } else if (b.id === 'town_stories') {
                const cur = ['dom-stasovoy', 'gorupra', 'shtab-azina'].filter(id => sViewed.includes(id)).length;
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
    if (typeof lockPageScroll === 'function') lockPageScroll();
    else {
        document.body.style.overflow = 'hidden';
        document.body.classList.add('modal-open');
    }
    focusDialog(modal);
};

window.closePassportModal = function() {
    const modal = document.getElementById('passport-modal');
    if (!modal) return;
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    if (typeof unlockPageScroll === 'function') unlockPageScroll();
    else {
        document.body.style.overflow = '';
        document.body.classList.remove('modal-open');
    }
    setAvatarDropdown(false);
    restoreDialogFocus();
};

window.handlePassportBackdropClick = function(e) {
    if (e.target && e.target.id === 'passport-modal') {
        closePassportModal();
    }
};

function setAvatarDropdown(open) {
    const drop = document.getElementById('passport-avatar-dropdown');
    if (drop) drop.style.display = open ? 'flex' : 'none';
    const btn = document.getElementById('passport-avatar-current');
    if (btn) btn.setAttribute('aria-expanded', String(!!open));
}

function isAvatarDropdownOpen() {
    const drop = document.getElementById('passport-avatar-dropdown');
    return !!drop && drop.style.display !== 'none';
}

window.toggleAvatarDropdown = function(e) {
    if (e && e.stopPropagation) e.stopPropagation();
    setAvatarDropdown(!isAvatarDropdownOpen());
};

window.setPassportAvatar = function(emoji) {
    passportState.avatar = emoji;
    savePassportState();
    const btn = document.getElementById('passport-avatar-current');
    if (btn) btn.textContent = emoji;
    const hadFocus = document.activeElement && document.activeElement.closest('#passport-avatar-dropdown');
    setAvatarDropdown(false);
    if (hadFocus && btn) btn.focus({ preventScroll: true });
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
        updateDiplomaPreview(false);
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
        hideAchieveToast();
        renderPassportBadges();
        if (typeof updatePassportBadgeCount === 'function') {
            updatePassportBadgeCount();
        }
        updatePassportProgressHeader();
        showWeatherToast(lang === 'en' ? '✅ Achievement progress has been reset' : '✅ Прогресс достижений сброшен');
    }
};

window.trackSightExplored = function(sightId) {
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

    // 4. Заповедный Красноуфимск (набережная, Дивья гора, Соколиный камень, парк «Целитель», сопки)
    const natureIds = ['naberezhnaya', 'divizionnaya', 'sokoliy-kamen', 'sosnovye-bory', 'sopki'];
    if (natureIds.every(id => sViewed.includes(id))) {
        unlockAchievement('nature_wonders');
    }

    // 5. Комплекс медицины Мизерова (музей больницы, парк «Целитель», дом врача Сенкевича)
    const mizerovIds = ['mizerov', 'sosnovye-bory', 'dom-senkevicha'];
    if (mizerovIds.every(id => sViewed.includes(id))) {
        unlockAchievement('zemstvo_healer');
    }

    // 6. Три храма Красноуфимска (собор, храм Невского, церковь Иннокентия)
    const templeIds = ['sobor', 'alexnevsky', 'innokentiy'];
    if (templeIds.every(id => sViewed.includes(id))) {
        unlockAchievement('temples_trio');
    }

    // 7. Здания с судьбами (дом Стасовой, винокуренный завод, штаб Азина)
    const storiesIds = ['dom-stasovoy', 'gorupra', 'shtab-azina'];
    if (storiesIds.every(id => sViewed.includes(id))) {
        unlockAchievement('town_stories');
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
        trackSightExplored(sightId);
    }
};

// Экспорт глобальных функций
window.renderPassportBadges = renderPassportBadges;

function bindQuizAndPassportEvents() {
    if (window.__kufQuizPassportBound) return;
    window.__kufQuizPassportBound = true;

    const guideDownloadBtn = document.querySelector('.guide-download-btn');
    if (guideDownloadBtn) guideDownloadBtn.addEventListener('click', downloadGuidePDF);

    const toggleQuizBtn = document.getElementById('btn-toggle-quiz');
    if (toggleQuizBtn) toggleQuizBtn.addEventListener('click', toggleQuiz);

    const quizContainer = document.getElementById('quiz-container');
    if (quizContainer) {
        quizContainer.addEventListener('click', (e) => {
            const diffBtn = e.target.closest('.quiz-diff-card[data-quiz-diff]');
            if (diffBtn) {
                startQuizWithDifficulty(diffBtn.dataset.quizDiff);
                return;
            }
            const optBtn = e.target.closest('.option-btn[data-quiz-opt][data-quiz-num]');
            if (optBtn && !optBtn.disabled) {
                checkAnswer(optBtn, parseInt(optBtn.dataset.quizOpt, 10), parseInt(optBtn.dataset.quizNum, 10));
                return;
            }
            const backBtn = e.target.closest('#quiz-back-to-levels, .quiz-levels-btn');
            if (backBtn) {
                quizBackToLevels();
                return;
            }
            const jumpDot = e.target.closest('.quiz-dot[data-quiz-jump]');
            if (jumpDot) {
                quizJumpTo(parseInt(jumpDot.dataset.quizJump, 10));
                return;
            }
            const prevBtn = e.target.closest('.quiz-nav-prev');
            if (prevBtn && !prevBtn.disabled) {
                quizStep(-1);
                return;
            }
            if (e.target.closest('.quiz-nav-finish')) {
                finishQuiz();
                return;
            }
            if (e.target.closest('.quiz-nav-next')) {
                quizStep(1);
            }
        });
    }

    // Именно кнопки карточки: в полноэкранном окне есть такие же по классу кнопки,
    // а document.querySelector без уточнения вернул бы первую попавшуюся в документе.
    const certBtn = document.querySelector('#cert-box .btn-download-cert');
    if (certBtn) certBtn.addEventListener('click', () => downloadCertificate(certBtn));
    const certPrintBtn = document.querySelector('#cert-box .btn-print-cert');
    if (certPrintBtn) certPrintBtn.addEventListener('click', printCertificate);
    const certNameInp = document.getElementById('cert-name-input');
    if (certNameInp) {
        certNameInp.addEventListener('input', () => {
            // Крестик и подсветка строки имени синхронизируются с содержимым поля.
            if (typeof certSyncNameField === 'function') certSyncNameField();
            updateDiplomaPreview(false);
        });
    }
    // Крестик очистки, полноэкранный просмотр, кнопка PDF и состояния кнопок.
    if (typeof wireCertPreviewUi === 'function') wireCertPreviewUi();
    window.addEventListener('afterprint', clearDiplomaPrintMode);
    const restartBtn = document.querySelector('.btn-restart-quiz');
    if (restartBtn) restartBtn.addEventListener('click', restartQuiz);

    const achieveBtn = document.getElementById('achieve-btn');
    if (achieveBtn) achieveBtn.addEventListener('click', openPassportModal);

    const passportModal = document.getElementById('passport-modal');
    if (passportModal) {
        passportModal.addEventListener('click', (e) => {
            if (e.target === passportModal) {
                handlePassportBackdropClick(e);
                return;
            }
            if (e.target.closest('.passport-close-btn') || e.target.closest('.passport-done-btn')) {
                closePassportModal();
                return;
            }
            if (e.target.closest('.passport-reset-btn')) {
                resetPassportProgress();
                return;
            }
            if (e.target.closest('#passport-avatar-current')) {
                toggleAvatarDropdown(e);
                return;
            }
            const avatarOpt = e.target.closest('.avatar-opt[data-avatar]');
            if (avatarOpt) {
                setPassportAvatar(avatarOpt.dataset.avatar);
                return;
            }
            setAvatarDropdown(false);
        });
        // Esc закрывает верхнее: сначала список аватаров, потом паспорт. Карта на весь
        // экран, поверх которой паспорт открыли из награды, остаётся.
        passportModal.addEventListener('keydown', (e) => {
            if (e.key !== 'Escape') return;
            e.stopPropagation();
            if (!isAvatarDropdownOpen()) {
                closePassportModal();
                return;
            }
            setAvatarDropdown(false);
            const btn = document.getElementById('passport-avatar-current');
            if (btn) btn.focus({ preventScroll: true });
        });
    }

    const passportNameInput = document.getElementById('passport-user-name');
    if (passportNameInput) {
        passportNameInput.addEventListener('input', (e) => savePassportName(e.target.value));
    }

    const toastBtn = document.querySelector('#achieve-toast .achieve-toast-btn');
    if (toastBtn) {
        toastBtn.addEventListener('click', () => {
            // Кнопка сейчас исчезнет, поэтому фокус после закрытия паспорта вернётся
            // на просмотр карты, если он открыт, или на кнопку паспорта в шапке.
            const returnTo = Array.from(document.querySelectorAll('.kuf-viewer-close, #achieve-btn'))
                .filter(el => el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden')
                .pop();
            toastBtn.blur();
            if (returnTo) returnTo.focus({ preventScroll: true });
            // Награда могла появиться поверх прогноза: два окна сразу путают Tab и Esc.
            if (document.querySelector('.weather-modal-backdrop.active')) closeWeatherModal();
            openPassportModal();
            hideAchieveToast();
        });
    }
    if (typeof renderPrintMemo === 'function') {
        renderPrintMemo(typeof currentLang !== 'undefined' ? currentLang : 'ru');
    }
}
loadPassportState();

// Загрузка состояния и привязка обработчиков при DOMContentLoaded / pageshow
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        loadPassportState();
        bindQuizAndPassportEvents();
    });
} else {
    bindQuizAndPassportEvents();
}
window.addEventListener('pageshow', loadPassportState);
window.addEventListener('focus', loadPassportState);
