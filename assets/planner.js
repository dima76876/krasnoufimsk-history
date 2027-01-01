/* =========================================================================
   СПРАВОЧНИКИ АЭРОПОРТОВ И Ж/Д СТАНЦИЙ (РАЗДЕЛ БАНДЛА ПЛАНИРОВЩИКА)
   Открытые ориентиры координат; не подключает API РЖД или авиакомпаний.
   ========================================================================= */

// Расчёт расстояния по прямой (формула гаверсинуса)
function calculateHaversineKm(lat1, lon1, lat2 = 56.6160, lon2 = 57.7660) {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.max(1, Math.round(R * c));
}

// Аэропорты — справка о наличии и близости авиаузлов (не гарантия прямого рейса).
const AIRPORTS = {
    ekb: ['Кольцово (SVX)', 'Koltsovo (SVX)', 56.7431, 60.8027],
    moscow: ['Шереметьево, Домодедово, Внуково (SVO/DME/VKO)', 'Sheremetyevo, Domodedovo, Vnukovo (SVO/DME/VKO)', 55.9726, 37.4146],
    spb: ['Пулково (LED)', 'Pulkovo (LED)', 59.8003, 30.2625],
    perm: ['Большое Савино (PEE)', 'Bolshoye Savino (PEE)', 57.9145, 56.0212],
    ufa: ['Уфа (UFA)', 'Ufa (UFA)', 54.5575, 55.8744],
    kazan: ['Казань (KZN)', 'Kazan (KZN)', 55.6062, 49.2787],
    chelyabinsk: ['Челябинск, Баландино (CEK)', 'Chelyabinsk, Balandino (CEK)', 55.3058, 61.5033],
    samara: ['Курумоч (KUF)', 'Kurumoch (KUF)', 53.5050, 50.1643],
    novosibirsk: ['Толмачёво (OVB)', 'Tolmachevo (OVB)', 55.0126, 82.6507],
    nizhny: ['Стригино (GOJ)', 'Strigino (GOJ)', 56.2301, 43.7840],
    omsk: ['Омск-Центральный (OMS)', 'Omsk Tsentralny (OMS)', 54.9670, 73.3105],
    krasnoyarsk: ['Красноярск, Емельяново (KJA)', 'Krasnoyarsk, Yemelyanovo (KJA)', 56.1729, 92.4933],
    rostov: ['Платов (ROV)', 'Platov (ROV)', 47.4939, 39.9247],
    krasnodar: ['Пашковский (KRR)', 'Pashkovsky (KRR)', 45.0347, 39.1705],
    voronezh: ['Воронеж (VOZ)', 'Voronezh (VOZ)', 51.8142, 39.2296],
    volgograd: ['Гумрак (VOG)', 'Gumrak (VOG)', 48.7825, 44.3455]
};

// Офлайн-база коммерческих пассажирских аэропортов (РФ, СНГ и мировые авиаузлы) для быстрой и точной проверки близости к любому городу.
// Формат: [IATA, название RU, название EN, lat, lon]
const AIRPORT_HUBS = [
    ['SVX', 'Екатеринбург (Кольцово)', 'Yekaterinburg (Koltsovo)', 56.7431, 60.8027],
    ['PEE', 'Пермь (Большое Савино)', 'Perm (Bolshoye Savino)', 57.9145, 56.0212],
    ['CEK', 'Челябинск (Баландино)', 'Chelyabinsk (Balandino)', 55.3058, 61.5033],
    ['TJM', 'Тюмень (Рощино)', 'Tyumen (Roshchino)', 57.1896, 65.3243],
    ['UFA', 'Уфа', 'Ufa', 54.5575, 55.8744],
    ['KZN', 'Казань', 'Kazan', 55.6062, 49.2787],
    ['NBC', 'Нижнекамск / Наб. Челны (Бегишево)', 'Begishevo (Nizhnekamsk)', 55.5647, 52.0925],
    ['IJK', 'Ижевск', 'Izhevsk', 56.8281, 53.4575],
    ['KVX', 'Киров (Победилово)', 'Kirov (Pobedilovo)', 58.5033, 49.3483],
    ['KRO', 'Курган', 'Kurgan', 55.4753, 65.4156],
    ['RMZ', 'Тобольск (Ремезов)', 'Tobolsk (Remezov)', 58.0510, 68.3270],
    ['MQF', 'Магнитогорск', 'Magnitogorsk', 53.3931, 58.7556],
    ['REN', 'Оренбург', 'Orenburg', 51.7958, 55.4567],
    ['OSW', 'Орск', 'Orsk', 51.0725, 58.5956],
    ['KUF', 'Самара (Курумоч)', 'Samara (Kurumoch)', 53.5050, 50.1643],
    ['ULV', 'Ульяновск (Баратаевка)', 'Ulyanovsk (Baratayevka)', 54.2683, 48.2267],
    ['GSV', 'Саратов (Гагарин)', 'Saratov (Gagarin)', 51.7128, 46.1711],
    ['PEZ', 'Пенза', 'Penza', 53.1106, 45.0211],
    ['SKX', 'Саранск', 'Saransk', 54.1253, 45.2122],
    ['CSY', 'Чебоксары', 'Cheboksary', 56.0903, 47.3472],
    ['JOK', 'Йошкар-Ола', 'Yoshkar-Ola', 56.7006, 47.9047],
    ['GOJ', 'Нижний Новгород (Стригино)', 'Nizhny Novgorod (Strigino)', 56.2301, 43.7840],
    ['SVO', 'Москва (Шереметьево)', 'Moscow (Sheremetyevo)', 55.9726, 37.4146],
    ['DME', 'Москва (Домодедово)', 'Moscow (Domodedovo)', 55.4088, 37.9063],
    ['VKO', 'Москва (Внуково)', 'Moscow (Vnukovo)', 55.5915, 37.2615],
    ['ZIA', 'Жуковский (Москва)', 'Zhukovsky (Moscow)', 55.5533, 38.1500],
    ['LED', 'Санкт-Петербург (Пулково)', 'Saint Petersburg (Pulkovo)', 59.8003, 30.2625],
    ['KGD', 'Калининград (Храброво)', 'Kaliningrad (Khrabrovo)', 54.8900, 20.5926],
    ['PKV', 'Псков', 'Pskov', 57.7839, 28.3956],
    ['PES', 'Петрозаводск (Бесовец)', 'Petrozavodsk', 61.8852, 34.1547],
    ['CEE', 'Череповец', 'Cherepovets', 59.2736, 38.0158],
    ['IAR', 'Ярославль (Туношна)', 'Yaroslavl', 57.5606, 40.1575],
    ['KLF', 'Калуга (Грабцево)', 'Kaluga', 54.5467, 36.3689],
    ['MMK', 'Мурманск', 'Murmansk', 68.7817, 32.7508],
    ['KVK', 'Апатиты / Кировск (Хибины)', 'Apatity / Kirovsk', 67.4633, 33.5889],
    ['ARH', 'Архангельск (Талаги)', 'Arkhangelsk', 64.6003, 40.7167],
    ['NNM', 'Нарьян-Мар', 'Naryan-Mar', 67.6400, 53.1219],
    ['SCW', 'Сыктывкар', 'Syktyvkar', 61.6470, 50.8451],
    ['UCT', 'Ухта', 'Ukhta', 63.5669, 53.8047],
    ['USK', 'Усинск', 'Usinsk', 66.0006, 57.3650],
    ['PEX', 'Печора', 'Pechora', 65.1211, 57.1308],
    ['VKT', 'Воркута', 'Vorkuta', 67.4886, 63.9931],
    ['SLY', 'Салехард', 'Salekhard', 66.5908, 66.6111],
    ['HMA', 'Ханты-Мансийск', 'Khanty-Mansiysk', 61.0285, 69.0861],
    ['SGC', 'Сургут', 'Surgut', 61.3437, 73.4018],
    ['NJC', 'Нижневартовск', 'Nizhnevartovsk', 60.9493, 76.4836],
    ['NOJ', 'Ноябрьск', 'Noyabrsk', 63.1833, 75.2700],
    ['NUX', 'Новый Уренгой', 'Novy Urengoy', 66.0694, 76.5203],
    ['NYM', 'Надым', 'Nadym', 65.4808, 72.6989],
    ['OVS', 'Советский / Югорск', 'Sovetsky', 61.3267, 63.6019],
    ['URJ', 'Урай', 'Uray', 60.1033, 64.8267],
    ['EYK', 'Белоярский', 'Beloyarsky', 63.6869, 66.6986],
    ['VOZ', 'Воронеж', 'Voronezh', 51.8142, 39.2296],
    ['TBW', 'Тамбов', 'Tambov', 52.8061, 41.4828],
    ['VOG', 'Волгоград (Гумрак)', 'Volgograd', 48.7825, 44.3455],
    ['ASF', 'Астрахань', 'Astrakhan', 46.2833, 48.0063],
    ['ROV', 'Ростов-на-Дону (Платов)', 'Rostov-on-Don (Platov)', 47.4939, 39.9247],
    ['KRR', 'Краснодар (Пашковский)', 'Krasnodar (Pashkovsky)', 45.0347, 39.1705],
    ['AER', 'Сочи (Адлер)', 'Sochi (Adler)', 43.4499, 39.9566],
    ['GDZ', 'Геленджик', 'Gelendzhik', 44.5821, 38.0125],
    ['AAQ', 'Анапа', 'Anapa', 45.0021, 37.3473],
    ['STW', 'Ставрополь', 'Stavropol', 45.1092, 42.1128],
    ['MRV', 'Минеральные Воды', 'Mineralnye Vody', 44.2251, 43.0819],
    ['ESL', 'Элиста', 'Elista', 46.3739, 44.3308],
    ['MCX', 'Махачкала (Уйташ)', 'Makhachkala', 42.8168, 47.6523],
    ['GRV', 'Грозный', 'Grozny', 43.3883, 45.6989],
    ['OGZ', 'Владикавказ (Беслан)', 'Vladikavkaz', 43.2051, 44.6066],
    ['NAL', 'Нальчик', 'Nalchik', 43.5129, 43.6366],
    ['IGT', 'Магас', 'Magas', 43.3222, 45.0125],
    ['OMS', 'Омск-Центральный', 'Omsk Tsentralny', 54.9670, 73.3105],
    ['OVB', 'Новосибирск (Толмачёво)', 'Novosibirsk (Tolmachevo)', 55.0126, 82.6507],
    ['TOF', 'Томск (Богашёво)', 'Tomsk', 56.3803, 85.2083],
    ['KEJ', 'Кемерово', 'Kemerovo', 55.2701, 86.1072],
    ['NOZ', 'Новокузнецк (Спиченково)', 'Novokuznetsk', 53.8114, 86.8772],
    ['BAX', 'Барнаул', 'Barnaul', 53.3638, 83.5385],
    ['RGK', 'Горно-Алтайск', 'Gorno-Altaysk', 51.9692, 85.8364],
    ['ABA', 'Абакан', 'Abakan', 53.7400, 91.3850],
    ['KYZ', 'Кызыл', 'Kyzyl', 51.6694, 94.4006],
    ['KJA', 'Красноярск (Емельяново)', 'Krasnoyarsk (Yemelyanovo)', 56.1729, 92.4933],
    ['NSK', 'Норильск (Алыкель)', 'Norilsk (Alykel)', 69.3111, 87.3322],
    ['IAA', 'Игарка', 'Igarka', 67.4372, 86.6219],
    ['HTG', 'Хатанга', 'Khatanga', 71.9781, 102.4910],
    ['BTK', 'Братск', 'Bratsk', 56.3706, 101.6980],
    ['UKX', 'Усть-Кут', 'Ust-Kut', 56.8567, 105.7300],
    ['IKT', 'Иркутск', 'Irkutsk', 52.2680, 104.3890],
    ['ODO', 'Бодайбо', 'Bodaybo', 57.8664, 114.2420],
    ['UUD', 'Улан-Удэ (Байкал)', 'Ulan-Ude (Baikal)', 51.8078, 107.4380],
    ['HTA', 'Чита (Кадала)', 'Chita', 52.0263, 113.3060],
    ['YKS', 'Якутск', 'Yakutsk', 62.0932, 129.7710],
    ['NER', 'Нерюнгри (Чульман)', 'Neryungri', 56.9139, 124.9140],
    ['MJZ', 'Мирный', 'Mirny', 62.5347, 114.0390],
    ['PYJ', 'Удачный (Полярный)', 'Udachny (Polyarny)', 66.4006, 112.0300],
    ['ULK', 'Ленск', 'Lensk', 60.7225, 114.8280],
    ['BQS', 'Благовещенск (Игнатьево)', 'Blagoveshchensk', 50.4254, 127.4120],
    ['KHV', 'Хабаровск (Новый)', 'Khabarovsk', 48.5280, 135.1880],
    ['KXK', 'Комсомольск-на-Амуре', 'Komsomolsk-on-Amur', 50.4090, 136.9340],
    ['VVO', 'Владивосток (Кневичи)', 'Vladivostok (Knevichi)', 43.3990, 132.1480],
    ['UUS', 'Южно-Сахалинск (Хомутово)', 'Yuzhno-Sakhalinsk (Khomutovo)', 46.8887, 142.7180],
    ['ITU', 'Курильск (Итуруп, Ясный)', 'Iturup (Yasny)', 45.2561, 147.9560],
    ['OHH', 'Оха', 'Okha', 53.5161, 142.8850],
    ['GDX', 'Магадан (Сокол)', 'Magadan (Sokol)', 59.9110, 150.7200],
    ['PKC', 'Петропавловск-Камчатский (Елизово)', 'Petropavlovsk-Kamchatsky (Yelizovo)', 53.1679, 158.4540],
    ['DYR', 'Анадырь (Угольный)', 'Anadyr (Ugolny)', 64.7350, 177.7410],
    ['MSQ', 'Минск', 'Minsk', 53.8825, 28.0307],
    ['GML', 'Гомель', 'Gomel', 52.5270, 31.0167],
    ['BQT', 'Брест', 'Brest', 52.1083, 23.8981],
    ['NQZ', 'Астана', 'Astana', 51.0222, 71.4669],
    ['ALA', 'Алматы', 'Almaty', 43.3521, 77.0405],
    ['SCO', 'Актау', 'Aktau', 43.8601, 51.0920],
    ['AKX', 'Актобе', 'Aktobe', 50.2458, 57.2067],
    ['KGF', 'Караганда', 'Karaganda', 49.6708, 73.3344],
    ['CIT', 'Шымкент', 'Shymkent', 42.3642, 69.4789],
    ['UKK', 'Усть-Каменогорск', 'Oskemen', 50.0366, 82.4942],
    ['PLX', 'Семей', 'Semey', 50.3513, 80.2344],
    ['TAS', 'Ташкент', 'Tashkent', 41.2579, 69.2812],
    ['SKD', 'Самарканд', 'Samarkand', 39.7005, 66.9838],
    ['BHK', 'Бухара', 'Bukhara', 39.7750, 64.4833],
    ['FRU', 'Бишкек (Манас)', 'Bishkek (Manas)', 43.0613, 74.4776],
    ['OSS', 'Ош', 'Osh', 40.6090, 72.7933],
    ['DYU', 'Душанбе', 'Dushanbe', 38.5433, 68.8250],
    ['ASB', 'Ашхабад', 'Ashgabat', 37.9868, 58.3610],
    ['TBS', 'Тбилиси', 'Tbilisi', 41.6692, 44.9547],
    ['BUS', 'Батуми', 'Batumi', 41.6103, 41.5997],
    ['EVN', 'Ереван (Звартноц)', 'Yerevan (Zvartnots)', 40.1473, 44.3959],
    ['GYD', 'Баку (Гейдар Алиев)', 'Baku', 40.4675, 50.0467],
    ['VNO', 'Вильнюс', 'Vilnius', 54.6341, 25.2858],
    ['RIX', 'Рига', 'Riga', 56.9236, 23.9711],
    ['TLL', 'Таллин', 'Tallinn', 59.4133, 24.8328],
    ['HEL', 'Хельсинки (Вантаа)', 'Helsinki (Vantaa)', 60.3172, 24.9633],
    ['OUL', 'Оулу', 'Oulu', 64.9301, 25.3546],
    ['OSL', 'Осло (Гардермуэн)', 'Oslo (Gardermoen)', 60.1939, 11.1004],
    ['BGO', 'Берген', 'Bergen', 60.2934, 5.2181],
    ['TOS', 'Тромсё', 'Tromsø', 69.6833, 18.9189],
    ['ARN', 'Стокгольм (Арланда)', 'Stockholm (Arlanda)', 59.6519, 17.9186],
    ['CPH', 'Копенгаген', 'Copenhagen', 55.6180, 12.6560],
    ['KEF', 'Рейкьявик (Кеблавик)', 'Reykjavik (Keflavík)', 63.9850, -22.6056],
    ['LHR', 'Лондон (Хитроу)', 'London (Heathrow)', 51.4700, -0.4543],
    ['MAN', 'Манчестер', 'Manchester', 53.3537, -2.2750],
    ['EDI', 'Эдинбург', 'Edinburgh', 55.9500, -3.3725],
    ['DUB', 'Дублин', 'Dublin', 53.4213, -6.2701],
    ['CDG', 'Париж (Шарль-де-Голль)', 'Paris (Charles de Gaulle)', 49.0097, 2.5479],
    ['NCE', 'Ницца', 'Nice', 43.6584, 7.2159],
    ['LYS', 'Лион', 'Lyon', 45.7256, 5.0811],
    ['AMS', 'Амстердам (Схипхол)', 'Amsterdam (Schiphol)', 52.3086, 4.7639],
    ['BRU', 'Брюссель', 'Brussels', 50.9014, 4.4844],
    ['FRA', 'Франкфурт', 'Frankfurt', 50.0333, 8.5706],
    ['MUC', 'Мюнхен', 'Munich', 48.3538, 11.7861],
    ['BER', 'Берлин (Бранденбург)', 'Berlin (Brandenburg)', 52.3667, 13.5033],
    ['HAM', 'Гамбург', 'Hamburg', 53.6304, 9.9882],
    ['ZRH', 'Цюрих', 'Zurich', 47.4647, 8.5492],
    ['GVA', 'Женева', 'Geneva', 46.2381, 6.1090],
    ['VIE', 'Вена', 'Vienna', 48.1103, 16.5697],
    ['PRG', 'Прага', 'Prague', 50.1008, 14.2600],
    ['WAW', 'Варшава (Шопен)', 'Warsaw', 52.1657, 20.9671],
    ['BUD', 'Будапешт', 'Budapest', 47.4369, 19.2556],
    ['OTP', 'Бухарест', 'Bucharest', 44.5711, 26.0850],
    ['SOF', 'София', 'Sofia', 42.6952, 23.4062],
    ['BEG', 'Белград', 'Belgrade', 44.8184, 20.3091],
    ['MAD', 'Мадрид (Барахас)', 'Madrid', 40.4719, -3.5626],
    ['BCN', 'Барселона', 'Barcelona', 41.2971, 2.0785],
    ['LIS', 'Лиссабон', 'Lisbon', 38.7813, -9.1359],
    ['FCO', 'Рим (Фьюмичино)', 'Rome (Fiumicino)', 41.8003, 12.2389],
    ['MXP', 'Милан (Мальпенса)', 'Milan (Malpensa)', 45.6306, 8.7281],
    ['ATH', 'Афины', 'Athens', 37.9364, 23.9445],
    ['LCA', 'Ларнака', 'Larnaca', 34.8751, 33.6249],
    ['IST', 'Стамбул', 'Istanbul', 41.2753, 28.7519],
    ['AYT', 'Анталья', 'Antalya', 36.8987, 30.8005],
    ['ESB', 'Анкара (Эсенбога)', 'Ankara', 40.1281, 32.9951],
    ['TLV', 'Тель-Авив (Бен-Гурион)', 'Tel Aviv', 32.0114, 34.8867],
    ['CAI', 'Каир', 'Cairo', 30.1219, 31.4056],
    ['HRG', 'Хургада', 'Hurghada', 27.1783, 33.7994],
    ['SSH', 'Шарм-эш-Шейх', 'Sharm El Sheikh', 27.9773, 34.3950],
    ['CMN', 'Касабланка', 'Casablanca', 33.3675, -7.5899],
    ['DXB', 'Дубай', 'Dubai', 25.2528, 55.3644],
    ['AUH', 'Абу-Даби', 'Abu Dhabi', 24.4330, 54.6511],
    ['DOH', 'Доха (Хамад)', 'Doha (Hamad)', 25.2731, 51.6081],
    ['RUH', 'Эр-Рияд', 'Riyadh', 24.9576, 46.6988],
    ['JED', 'Джидда', 'Jeddah', 21.6796, 39.1565],
    ['MCT', 'Маскат', 'Muscat', 23.5933, 58.2844],
    ['IKA', 'Тегеран (Имам Хомейни)', 'Tehran', 35.4161, 51.1522],
    ['DEL', 'Дели (Индира Ганди)', 'Delhi', 28.5665, 77.1031],
    ['BOM', 'Мумбаи', 'Mumbai', 19.0887, 72.8679],
    ['BLR', 'Бангалор', 'Bengaluru', 13.1979, 77.7063],
    ['KTM', 'Катманду', 'Kathmandu', 27.6966, 85.3591],
    ['CMB', 'Коломбо', 'Colombo', 7.1808, 79.8841],
    ['BKK', 'Бангкок (Суварнабхуми)', 'Bangkok (Suvarnabhumi)', 13.6811, 100.7470],
    ['HKT', 'Пхукет', 'Phuket', 8.1132, 98.3169],
    ['HAN', 'Ханой', 'Hanoi', 21.2212, 105.8070],
    ['SGN', 'Хошимин', 'Ho Chi Minh City', 10.8188, 106.6520],
    ['KUL', 'Куала-Лумпур', 'Kuala Lumpur', 2.7456, 101.7100],
    ['SIN', 'Сингапур (Чанги)', 'Singapore (Changi)', 1.3502, 103.9940],
    ['CGK', 'Джакарта', 'Jakarta', -6.1256, 106.6560],
    ['DPS', 'Денпасар (Бали)', 'Bali (Denpasar)', -8.7482, 115.1670],
    ['MNL', 'Манила', 'Manila', 14.5086, 121.0190],
    ['PEK', 'Пекин (Шоуду)', 'Beijing (Capital)', 40.0799, 116.6031],
    ['PVG', 'Шанхай (Пудун)', 'Shanghai (Pudong)', 31.1434, 121.8050],
    ['CAN', 'Гуанчжоу', 'Guangzhou', 23.3924, 113.2990],
    ['CTU', 'Чэнду', 'Chengdu', 30.5785, 103.9470],
    ['HRB', 'Харбин', 'Harbin', 45.6234, 126.2500],
    ['URC', 'Урумчи', 'Ürümqi', 43.9071, 87.4742],
    ['HKG', 'Гонконг', 'Hong Kong', 22.3089, 113.9150],
    ['TPE', 'Тайбэй (Таоюань)', 'Taipei', 25.0777, 121.2330],
    ['ICN', 'Сеул (Инчхон)', 'Seoul (Incheon)', 37.4602, 126.4407],
    ['HND', 'Токио (Ханэда)', 'Tokyo (Haneda)', 35.5494, 139.7798],
    ['NRT', 'Токио (Нарита)', 'Tokyo (Narita)', 35.7647, 140.3864],
    ['KIX', 'Осака (Кансай)', 'Osaka (Kansai)', 34.4273, 135.2440],
    ['CTS', 'Саппоро (Титосэ)', 'Sapporo', 42.7752, 141.6920],
    ['SYD', 'Сидней', 'Sydney', -33.9461, 151.1772],
    ['MEL', 'Мельбурн', 'Melbourne', -37.6733, 144.8433],
    ['AKL', 'Окленд', 'Auckland', -37.0082, 174.7850],
    ['JNB', 'Йоханнесбург', 'Johannesburg', -26.1392, 28.2460],
    ['CPT', 'Кейптаун', 'Cape Town', -33.9648, 18.6017],
    ['NBO', 'Найроби', 'Nairobi', -1.3192, 36.9278],
    ['ADD', 'Аддис-Абеба', 'Addis Ababa', 8.9779, 38.7993],
    ['MIA', 'Майами', 'Miami (MIA)', 25.7959, -80.2870],
    ['FLL', 'Форт-Лодердейл', 'Fort Lauderdale (FLL)', 26.0726, -80.1527],
    ['MCO', 'Орландо', 'Orlando', 28.4294, -81.3090],
    ['TPA', 'Тампа', 'Tampa', 27.9755, -82.5332],
    ['JFK', 'Нью-Йорк (JFK)', 'New York (JFK)', 40.6413, -73.7781],
    ['BOS', 'Бостон', 'Boston', 42.3656, -71.0096],
    ['IAD', 'Вашингтон (Даллес)', 'Washington (Dulles)', 38.9445, -77.4558],
    ['ATL', 'Атланта', 'Atlanta', 33.6407, -84.4277],
    ['ORD', 'Чикаго (О’Хара)', 'Chicago (O’Hare)', 41.9742, -87.9073],
    ['DFW', 'Даллас / Форт-Уэрт', 'Dallas / Fort Worth', 32.8998, -97.0403],
    ['IAH', 'Хьюстон', 'Houston', 29.9902, -95.3368],
    ['DEN', 'Денвер', 'Denver', 39.8561, -104.6737],
    ['SEA', 'Сиэтл', 'Seattle', 47.4502, -122.3088],
    ['SFO', 'Сан-Франциско', 'San Francisco', 37.6213, -122.3790],
    ['LAX', 'Лос-Анджелес', 'Los Angeles', 33.9416, -118.4085],
    ['HNL', 'Гонолулу', 'Honolulu', 21.3187, -157.9225],
    ['ANC', 'Анкоридж', 'Anchorage', 61.1743, -149.9964],
    ['YYZ', 'Торонто (Пирсон)', 'Toronto (Pearson)', 43.6777, -79.6248],
    ['YUL', 'Монреаль', 'Montreal', 45.4706, -73.7408],
    ['YVR', 'Ванкувер', 'Vancouver', 49.1967, -123.1815],
    ['MEX', 'Мехико', 'Mexico City', 19.4363, -99.0721],
    ['CUN', 'Канкун', 'Cancun', 21.0365, -86.8771],
    ['BOG', 'Богота', 'Bogota', 4.7016, -74.1469],
    ['LIM', 'Лима', 'Lima', -12.0219, -77.1143],
    ['GRU', 'Сан-Паулу (Гуарульос)', 'Sao Paulo (GRU)', -23.4356, -46.4731],
    ['GIG', 'Рио-де-Жанейро', 'Rio de Janeiro', -22.8099, -43.2506],
    ['EZE', 'Буэнос-Айрес (Эсейса)', 'Buenos Aires (EZE)', -34.8222, -58.5358],
    ['SCL', 'Сантьяго', 'Santiago', -33.3930, -70.7858]
];

function findNearestAirport(city) {
    if (!city) return null;
    if (!city.isDynamic && AIRPORTS[city.id]) {
        const entry = AIRPORTS[city.id];
        const distKm = calculateHaversineKm(city.lat, city.lon, entry[2], entry[3]);
        return {
            nameRu: entry[0],
            nameEn: entry[1],
            distKm,
            tier: city.id === 'ekb' ? 'destination' : (distKm <= 55 ? 'in_city' : 'nearby'),
            restricted: (city.id === 'rostov' || city.id === 'voronezh'),
            caution: (city.id === 'krasnodar')
        };
    }
    const lat = Number(city.lat);
    const lon = Number(city.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
    let best = null;
    for (let i = 0; i < AIRPORT_HUBS.length; i++) {
        const h = AIRPORT_HUBS[i];
        const d = calculateHaversineKm(lat, lon, h[3], h[4]);
        if (!best || d < best.distKm) {
            best = {
                nameRu: `${h[1]} (${h[0]})`,
                nameEn: `${h[2]} (${h[0]})`,
                distKm: d
            };
        }
    }
    if (!best) return null;
    best.tier = best.distKm <= 55 ? 'in_city' : (best.distKm <= 180 ? 'nearby' : 'far');
    best.restricted = false;
    best.caution = false;
    return best;
}

// Офлайн-база пассажирских ж/д вокзалов и станций РФ и СНГ для проверки близости к любому городу.
// Формат: [название RU, название EN, lat, lon, network ('main'|'exclave'|'island'|'ferry_river')]
const RAIL_STATIONS = [
    ['Красноуфимск', 'Krasnoufimsk', 56.5983, 57.7579, 'main'],
    ['Дружинино', 'Druzhinino', 56.7875, 59.5142, 'main'],
    ['Екатеринбург-Пассажирский', 'Yekaterinburg-Passazhirsky', 56.8587, 60.6068, 'main'],
    ['Первоуральск', 'Pervouralsk', 56.8906, 59.9272, 'main'],
    ['Каменск-Уральский', 'Kamensk-Uralsky', 56.4044, 61.9333, 'main'],
    ['Нижний Тагил', 'Nizhny Tagil', 57.9056, 59.9850, 'main'],
    ['Серов', 'Serov', 59.6075, 60.5625, 'main'],
    ['Ивдель-1', 'Ivdel-1', 60.6808, 60.4367, 'main'],
    ['Шаля', 'Shalya', 57.2481, 58.7425, 'main'],
    ['Янаул', 'Yanaul', 56.2714, 54.9383, 'main'],
    ['Чернушка', 'Chernushka', 56.5067, 56.0822, 'main'],
    ['Сарапул', 'Sarapul', 56.4714, 53.7689, 'main'],
    ['Агрыз', 'Agryz', 56.5169, 52.9906, 'main'],
    ['Ижевск', 'Izhevsk', 56.8172, 53.1992, 'main'],
    ['Пермь-2', 'Perm-2', 58.0050, 56.1836, 'main'],
    ['Кунгур', 'Kungur', 57.4281, 56.9297, 'main'],
    ['Чусовская', 'Chusovskaya', 58.2950, 57.8267, 'main'],
    ['Березники', 'Berezniki', 59.4061, 56.7744, 'main'],
    ['Челябинск-Главный', 'Chelyabinsk-Glavny', 55.1408, 61.4150, 'main'],
    ['Златоуст', 'Zlatoust', 55.1972, 59.6872, 'main'],
    ['Миасс-1', 'Miass-1', 55.0258, 60.1231, 'main'],
    ['Магнитогорск-Пасс.', 'Magnitogorsk', 53.4422, 58.9694, 'main'],
    ['Уфа', 'Ufa', 54.7497, 55.9344, 'main'],
    ['Стерлитамак', 'Sterlitamak', 53.6311, 55.9417, 'main'],
    ['Тюмень', 'Tyumen', 57.1444, 65.5297, 'main'],
    ['Тобольск', 'Tobolsk', 58.2347, 68.4200, 'main'],
    ['Ишим', 'Ishim', 56.1056, 69.4767, 'main'],
    ['Сургут', 'Surgut', 61.2647, 73.3211, 'main'],
    ['Пыть-Ях', 'Pyt-Yakh', 60.7525, 72.7908, 'main'],
    ['Нягань', 'Nyagan', 62.1389, 65.4158, 'main'],
    ['Нижневартовск-1', 'Nizhnevartovsk-1', 60.9553, 76.5442, 'main'],
    ['Ноябрьск-2', 'Noyabrsk-2', 63.1783, 75.4836, 'main'],
    ['Новый Уренгой', 'Novy Urengoy', 66.0825, 76.6789, 'main'],
    ['Лабытнанги', 'Labytnangi', 66.6636, 66.3842, 'main'],
    ['Курган', 'Kurgan', 55.4414, 65.3186, 'main'],
    ['Шадринск', 'Shadrinsk', 56.0933, 63.6431, 'main'],
    ['Киров', 'Kirov', 58.5872, 49.6486, 'main'],
    ['Котельнич-1', 'Kotelnich-1', 58.3136, 48.3489, 'main'],
    ['Сыктывкар', 'Syktyvkar', 61.6744, 50.8069, 'main'],
    ['Котлас-Южный', 'Kotlas-Yuzhny', 61.2533, 46.6314, 'main'],
    ['Ухта', 'Ukhta', 63.5533, 53.6669, 'main'],
    ['Печора', 'Pechora', 65.1464, 57.2117, 'main'],
    ['Воркута', 'Vorkuta', 67.4981, 63.9942, 'main'],
    ['Казань-Пассажирская', 'Kazan-Passazhirskaya', 55.7883, 49.1011, 'main'],
    ['Набережные Челны', 'Naberezhnye Chelny', 55.6611, 52.3450, 'main'],
    ['Нижний Новгород (Московский)', 'Nizhny Novgorod (Moskovsky)', 56.3222, 43.9461, 'main'],
    ['Самара', 'Samara', 53.1869, 50.0989, 'main'],
    ['Сызрань-1', 'Syzran-1', 53.1456, 48.4581, 'main'],
    ['Саратов-1', 'Saratov-1', 51.5425, 45.9978, 'main'],
    ['Волгоград-1', 'Volgograd-1', 48.7125, 44.5133, 'main'],
    ['Астрахань-1', 'Astrakhan-1', 46.3653, 48.0558, 'main'],
    ['Оренбург', 'Orenburg', 51.7736, 55.0758, 'main'],
    ['Орск', 'Orsk', 51.2094, 58.6131, 'main'],
    ['Пенза-1', 'Penza-1', 53.2044, 45.0044, 'main'],
    ['Ульяновск-Центральный', 'Ulyanovsk-Tsentralny', 54.2939, 48.3661, 'main'],
    ['Саранск-1', 'Saransk-1', 54.1872, 45.1972, 'main'],
    ['Чебоксары', 'Cheboksary', 56.1158, 47.2564, 'main'],
    ['Йошкар-Ола', 'Yoshkar-Ola', 56.6258, 47.8783, 'main'],
    ['Москва (Казанский / др.)', 'Moscow (Kazansky / main)', 55.7744, 37.6561, 'main'],
    ['Санкт-Петербург (Московский / Ладожский)', 'Saint Petersburg (Moskovsky / Ladozhsky)', 59.9297, 30.3622, 'main'],
    ['Калининград-Южный', 'Kaliningrad-Yuzhny', 54.6947, 20.4986, 'exclave'],
    ['Мурманск', 'Murmansk', 68.9722, 33.0636, 'main'],
    ['Апатиты-1', 'Apatity-1', 67.5719, 33.3683, 'main'],
    ['Архангельск-Город', 'Arkhangelsk', 64.5397, 40.5778, 'main'],
    ['Петрозаводск', 'Petrozavodsk', 61.7847, 34.3469, 'main'],
    ['Вологда-1', 'Vologda-1', 59.2108, 39.8789, 'main'],
    ['Череповец-1', 'Cherepovets-1', 59.1394, 37.9125, 'main'],
    ['Ярославль-Главный', 'Yaroslavl-Glavny', 57.6247, 39.8325, 'main'],
    ['Владимир', 'Vladimir', 56.1272, 40.4158, 'main'],
    ['Иваново', 'Ivanovo', 57.0119, 40.9708, 'main'],
    ['Воронеж-1', 'Voronezh-1', 51.6789, 39.2089, 'main'],
    ['Липецк', 'Lipetsk', 52.6186, 39.5692, 'main'],
    ['Тамбов-1', 'Tambov-1', 52.7308, 41.4408, 'main'],
    ['Тула-1', 'Tula-1', 54.2014, 37.5764, 'main'],
    ['Калуга-1', 'Kaluga-1', 54.5244, 36.2833, 'main'],
    ['Рязань-1', 'Ryazan-1', 54.6231, 39.7086, 'main'],
    ['Курск', 'Kursk', 51.7492, 36.2300, 'main'],
    ['Белгород', 'Belgorod', 50.5944, 36.6050, 'main'],
    ['Брянск-Орловский', 'Bryansk-Orlovsky', 53.2683, 34.4150, 'main'],
    ['Смоленск', 'Smolensk', 54.7964, 32.0472, 'main'],
    ['Тверь', 'Tver', 56.8350, 35.8936, 'main'],
    ['Псков', 'Pskov', 57.8058, 28.3614, 'main'],
    ['Великий Новгород', 'Veliky Novgorod', 58.5269, 31.2589, 'main'],
    ['Ростов-Главный', 'Rostov-Glavny', 47.2189, 39.6908, 'main'],
    ['Краснодар-1', 'Krasnodar-1', 45.0197, 38.9889, 'main'],
    ['Сочи', 'Sochi', 43.5917, 39.7289, 'main'],
    ['Адлер', 'Adler', 43.4422, 39.9044, 'main'],
    ['Новороссийск', 'Novorossiysk', 44.7483, 37.7689, 'main'],
    ['Ставрополь', 'Stavropol', 45.0528, 41.9767, 'main'],
    ['Минеральные Воды', 'Mineralnye Vody', 44.2103, 43.1333, 'main'],
    ['Махачкала', 'Makhachkala', 42.9875, 47.5042, 'main'],
    ['Грозный', 'Grozny', 43.3114, 45.6939, 'main'],
    ['Владикавказ', 'Vladikavkaz', 43.0350, 44.6828, 'main'],
    ['Нальчик', 'Nalchik', 43.4883, 43.6214, 'main'],
    ['Омск-Пассажирский', 'Omsk-Passazhirsky', 54.9389, 73.3778, 'main'],
    ['Новосибирск-Главный', 'Novosibirsk-Glavny', 55.0358, 82.8981, 'main'],
    ['Томск-1', 'Tomsk-1', 56.4631, 84.9839, 'main'],
    ['Кемерово', 'Kemerovo', 55.3447, 86.0772, 'main'],
    ['Новокузнецк', 'Novokuznetsk', 53.7497, 87.1072, 'main'],
    ['Барнаул', 'Barnaul', 53.3500, 83.7589, 'main'],
    ['Бийск', 'Biysk', 52.5489, 85.1714, 'main'],
    ['Абакан', 'Abakan', 53.7192, 91.4258, 'main'],
    ['Красноярск-Пассажирский', 'Krasnoyarsk-Passazhirsky', 56.0086, 92.8286, 'main'],
    ['Братск', 'Bratsk', 56.1100, 101.5889, 'main'],
    ['Усть-Кут (Лена)', 'Ust-Kut (Lena)', 56.7833, 105.7833, 'main'],
    ['Северобайкальск', 'Severobaykalsk', 55.6378, 109.3389, 'main'],
    ['Иркутск-Пассажирский', 'Irkutsk-Passazhirsky', 52.2839, 104.2625, 'main'],
    ['Улан-Удэ', 'Ulan-Ude', 51.8350, 107.5844, 'main'],
    ['Чита-2', 'Chita-2', 52.0253, 113.4958, 'main'],
    ['Тында', 'Tynda', 55.1467, 124.7258, 'main'],
    ['Нерюнгри-Пасс.', 'Neryungri-Pass.', 56.6789, 124.7578, 'main'],
    ['Томмот', 'Tommot', 58.9589, 126.2714, 'main'],
    ['Нижний Бестях (у Якутска)', 'Nizhny Bestyakh (Yakutsk)', 61.9647, 129.9358, 'ferry_river'],
    ['Благовещенск', 'Blagoveshchensk', 50.2817, 127.5425, 'main'],
    ['Белогорск', 'Belogorsk', 50.9169, 128.4728, 'main'],
    ['Хабаровск-1', 'Khabarovsk-1', 48.4944, 135.0739, 'main'],
    ['Комсомольск-на-Амуре', 'Komsomolsk-on-Amur', 50.5622, 137.0014, 'main'],
    ['Владивосток', 'Vladivostok', 43.1122, 131.8814, 'main'],
    ['Уссурийск', 'Ussuriysk', 43.7994, 131.9261, 'main'],
    ['Находка (Тихоокеанская)', 'Nakhodka', 42.8153, 132.8936, 'main'],
    ['Южно-Сахалинск', 'Yuzhno-Sakhalinsk', 46.9600, 142.7250, 'island'],
    ['Минск-Пасс.', 'Minsk-Pass.', 53.8906, 27.5511, 'main'],
    ['Брест-Центр.', 'Brest-Tsentralny', 52.1008, 23.6811, 'main'],
    ['Астана-1', 'Astana-1', 51.1961, 71.4094, 'main'],
    ['Алматы-2', 'Almaty-2', 43.2739, 76.9394, 'main'],
    ['Ташкент-Пасс.', 'Tashkent-Pass.', 41.2925, 69.2869, 'main'],
    ['Бишкек-2', 'Bishkek-2', 42.8647, 74.6064, 'main'],
    ['Тбилиси-Пасс.', 'Tbilisi-Pass.', 41.7219, 44.7989, 'main'],
    ['Ереван', 'Yerevan', 40.1553, 44.5081, 'main'],
    ['Баку-Пасс.', 'Baku-Pass.', 40.3794, 49.8489, 'main']
];

function findNearestRailStation(city) {
    if (!city) return null;
    const lat = Number(city.lat);
    const lon = Number(city.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;

    const cc = String(city.country_code || '').toUpperCase();
    if (city.isDynamic && city.roadCheckStatus === 'no_road' && city.roadReason !== 'isolated_region') {
        return {
            status: 'no_rail_network',
            nameRu: 'Сквозной ж/д связи с РФ нет',
            nameEn: 'No direct rail link to Russia',
            distKm: city.straightKm || 0,
            warn: true
        };
    }

    let best = null;
    let bestMainland = null;
    for (let i = 0; i < RAIL_STATIONS.length; i++) {
        const st = RAIL_STATIONS[i];
        const d = calculateHaversineKm(lat, lon, st[2], st[3]);
        const cand = { nameRu: st[0], nameEn: st[1], distKm: d, network: st[4] };
        if (!best || d < best.distKm) best = cand;
        if (st[4] === 'main' || st[4] === 'ferry_river') {
            if (!bestMainland || d < bestMainland.distKm) bestMainland = cand;
        }
    }
    if (!best) return null;

    if (best.network === 'island' || city.roadReason === 'sakhalin_ferry') {
        return {
            status: 'island',
            nameRu: best.nameRu,
            nameEn: best.nameEn,
            distKm: best.distKm,
            warn: true
        };
    }
    if (best.network === 'exclave' || city.roadAdvisory === 'border_transit') {
        return {
            status: 'exclave',
            nameRu: best.nameRu,
            nameEn: best.nameEn,
            distKm: best.distKm,
            warn: true
        };
    }
    if (city.roadReason === 'isolated_region') {
        const target = bestMainland || best;
        return {
            status: 'isolated',
            nameRu: target.nameRu,
            nameEn: target.nameEn,
            distKm: target.distKm,
            warn: true
        };
    }
    if (cc && !['RU', 'BY', 'KZ', 'UZ', 'KG', 'TJ', 'AM', 'AZ', 'GE'].includes(cc) && best.distKm > 450) {
        return {
            status: 'foreign_distant',
            nameRu: best.nameRu,
            nameEn: best.nameEn,
            distKm: best.distKm,
            warn: true
        };
    }
    const tier = best.distKm <= 25 ? 'in_city' : (best.distKm <= 120 ? 'nearby' : 'far');
    return {
        status: tier,
        nameRu: best.nameRu,
        nameEn: best.nameEn,
        distKm: best.distKm,
        network: best.network,
        warn: tier !== 'in_city' || best.network === 'ferry_river'
    };
}

/* Combined trip-planner bundle: routes, hubs, map, print and export (v226, 2026-12-19). */
// Общие утилиты, тема и погода подключаются из assets/shared.js

        /* =========================================================================
           1. БАЗА ГОРОДОВ РОССИИ И ДАННЫЕ МАРШРУТОВ ДО КРАСНОУФИМСКА
           ========================================================================= */
        const CITIES_DATA = [
            {
                id: 'ekb', name: { ru: 'Екатеринбург', en: 'Yekaterinburg' },
                distKm: 200, lat: 56.8389, lon: 60.6057, isPopular: true,
                options: [
                    {
                        type: 'train_fast', icon: '🚆',
                        title: { ru: 'Скорый электропоезд «Финист» / экспресс', en: 'Fast Finist / Express Train' },
                        badge: { ru: 'Рекомендуем • Быстро и удобно', en: 'Recommended • Fast & Comfy' },
                        time: { ru: '~3 ч 22 мин', en: '~3 h 22 min' },
                        priceOneWay: 650,
                        priceMin: 500, priceMax: 800,
                        desc: { ru: 'Прямой комфортный рейс с ж/д вокзала Екатеринбург-Пасс. (время в пути ~3 ч 22 мин; отправления и тип поезда проверяйте на выбранную дату). Прибытие на исторический вокзал Красноуфимска (мастерская А. В. Щусева). Стоимость уточняйте у перевозчика.', en: 'Direct train from Yekaterinburg Main Station (journey time ~3 h 22 min; check departures and train type for your date) to Krasnoufimsk historic station (Shchusev workshop). Check current fares with the carrier.' }
                    },
                    {
                        type: 'bus', icon: '🚌',
                        title: { ru: 'Рейсовый автобус / маршрутка', en: 'Scheduled Intercity Bus' },
                        badge: { ru: 'Несколько рейсов в день', en: 'Multiple daily trips' },
                        time: { ru: '4 ч 10 мин', en: '4 h 10 min' },
                        priceOneWay: 750,
                        priceMin: 600, priceMax: 950,
                        desc: { ru: 'Отправление от Северного и Южного автовокзалов Екатеринбурга. Прибытие на автостанцию Красноуфимска.', en: 'Departs from North and South bus stations, arrives at Krasnoufimsk bus terminal.' }
                    },
                    {
                        type: 'car', icon: '🚗',
                        title: { ru: 'Личный автомобиль (Р-242)', en: 'Personal Car (R-242)' },
                        badge: { ru: 'Полная свобода передвижения', en: 'Maximum flexibility' },
                        time: { ru: '~2 ч 44 мин', en: '~2 h 44 min' },
                        priceOneWay: 1050,
                        priceMin: 850, priceMax: 1300,
                        desc: { ru: 'По Московскому тракту (Р-242) до Ачита, далее по региональной дороге в Красноуфимск. Расход ~17 л бензина АИ-95.', en: 'Via the Moskovsky Highway (R-242) to Achit, then the regional road to Krasnoufimsk. About 17 litres of petrol.' }
                    },
                    {
                        type: 'carpool', icon: '🤝',
                        title: { ru: 'Карпулинг / попутчики (BlaBlaCar)', en: 'Carpooling (BlaBlaCar)' },
                        badge: { ru: 'Экономно', en: 'Budget-friendly' },
                        time: { ru: '2 ч 40 мин', en: '2 h 40 min' },
                        priceOneWay: 500,
                        priceMin: 400, priceMax: 600,
                        desc: { ru: 'Регулярные попутные поездки с водителями каждый день в удобное время.', en: 'Frequent daily shared rides with local drivers.' }
                    }
                ]
            },
            {
                id: 'moscow', name: { ru: 'Москва', en: 'Moscow' },
                distKm: 1488, lat: 55.7558, lon: 37.6173, isPopular: true,
                options: [
                    { type: 'plane_train' },
                    {
                        type: 'train_direct', icon: '🚆',
                        title: { ru: 'Прямой поезд (Казанский вокзал)', en: 'Direct Train (Kazan Station)' },
                        badge: { ru: 'Без пересадок • Прямо в центр', en: 'Direct • No transfers' },
                        time: { ru: '20 ч 44 мин – 22 ч 06 мин', en: '20 h 44 min – 22 h 06 min' },
                        priceOneWay: 2800,
                        priceMin: 2250, priceMax: 3500,
                        desc: { ru: 'Прямые поезда Москва — Екатеринбург/Тюмень делают остановку на ст. Красноуфимск. Романтика железной дороги и вид на Урал.', en: 'Direct long-distance trains from Moscow Kazansky terminal stop at Krasnoufimsk station.' }
                    },
                    {
                        type: 'plane_bus', icon: '✈️+🚌',
                        title: { ru: 'Самолёт в Екатеринбург (Кольцово) + автобус/такси', en: 'Flight to Yekaterinburg (Koltsovo) + Bus / Taxi' }
                    },
                    {
                        type: 'car', icon: '🚗',
                        title: { ru: 'Авто по скоростной трассе М-12 «Восток»', en: 'Car via M-12 Vostok Highway' },
                        badge: { ru: 'Новая скоростная трасса', en: 'New Expressway' },
                        time: { ru: '~20 часов', en: '~20 hours' },
                        priceOneWay: 7850,
                        priceMin: 6300, priceMax: 9800,
                        desc: { ru: 'По скоростной трассе М-12 «Восток» до примыкания Дюртюли—Ачит, далее по Р-242 до Красноуфимска. Расход ~126 л топлива без учёта остановок и платных участков.', en: 'Via modern M-12 Vostok expressway to the Dyurtyuli–Achit junction, then via R-242 to Krasnoufimsk. ~126 litres of fuel before stops and tolls.' }
                    }
                ]
            },
            {
                id: 'spb', name: { ru: 'Санкт-Петербург', en: 'Saint Petersburg' },
                distKm: 2187, lat: 59.9343, lon: 30.3351, isPopular: true,
                options: [
                    { type: 'plane_train' },
                    {
                        type: 'train_transfer', icon: '🚆',
                        title: { ru: 'Поезд с пересадкой (Москва или Екатеринбург)', en: 'Train with a transfer (Moscow or Yekaterinburg)' },
                        badge: { ru: 'Требуется пересадка', en: 'Transfer required' },
                        time: { ru: 'зависит от стыковки', en: 'depends on the connection' },
                        priceOneWay: 3400,
                        priceMin: 2700, priceMax: 4250,
                        desc: { ru: 'Беспересадочный поезд до Красноуфимска в проверенных расписаниях не заявлен: стройте маршрут с пересадкой в Москве или Екатеринбурге и проверяйте дату.', en: 'Checked timetables do not show a direct train to Krasnoufimsk: plan a transfer in Moscow or Yekaterinburg and verify your date.' }
                    },
                    {
                        type: 'car', icon: '🚗',
                        title: { ru: 'Автомобиль по трассам М-11 «Нева» и М-12 «Восток»', en: 'Car via M-11 Neva & M-12 Vostok Highways' },
                        badge: { ru: 'Магистральный маршрут', en: 'Expressway route' },
                        time: { ru: '~27 ч 50 мин', en: '~27 h 50 min' },
                        priceOneWay: 11550,
                        priceMin: 9250, priceMax: 14450,
                        desc: { ru: 'По платным скоростным трассам М-11 «Нева» и М-12 «Восток» до примыкания Дюртюли—Ачит, далее по Р-242 до Красноуфимска. Расход ~186 л топлива без учёта платных участков и ночёвок.', en: 'Via M-11 Neva and M-12 Vostok expressways to the Dyurtyuli–Achit junction, then via R-242 to Krasnoufimsk. ~186 litres of fuel excluding tolls and overnight stops.' }
                    }
                ]
            },
            {
                id: 'perm', name: { ru: 'Пермь', en: 'Perm' },
                distKm: 205, lat: 58.0105, lon: 56.2502, isPopular: false,
                options: [
                    {
                        type: 'car', icon: '🚗',
                        title: { ru: 'На автомобиле (через Кунгур / Суксун)', en: 'By Car (via Kungur / Suksun)' },
                        badge: { ru: 'Быстро и живописно', en: 'Fast & Scenic' },
                        time: { ru: '~2 ч 40 мин', en: '~2 h 40 min' },
                        priceOneWay: 1100,
                        priceMin: 900, priceMax: 1400,
                        desc: { ru: 'По трассе Р-242 через старинный Кунгур и Суксун прямо в Красноуфимск. Расход ~18 л топлива.', en: 'Scenic route along R-242 highway via historic Kungur and Suksun. ~18 litres of fuel.' }
                    },
                    {
                        type: 'bus', icon: '🚌',
                        title: { ru: 'Прямой автобус Пермь — Красноуфимск', en: 'Direct Bus Perm — Krasnoufimsk' },
                        badge: { ru: 'Регулярный рейс', en: 'Daily service' },
                        time: { ru: '4 ч 33 мин – 5 ч 05 мин', en: '4 h 33 min – 5 h 05 min' },
                        priceOneWay: 800,
                        priceMin: 650, priceMax: 1000,
                        desc: { ru: 'Ежедневный рейс с Центрального автовокзала Перми до автостанции Красноуфимска.', en: 'Daily bus from Perm Central Bus Station to Krasnoufimsk.' }
                    },
                    {
                        type: 'train_transfer', icon: '🚆+🚌',
                        title: { ru: 'Поезд до Кунгура + автобус/такси', en: 'Train to Kungur + Bus' },
                        badge: { ru: 'С визитом в ледяную пещеру', en: 'Via Kungur Ice Cave' },
                        time: { ru: 'зависит от стыковки', en: 'depends on the connection' },
                        priceOneWay: 950,
                        priceMin: 750, priceMax: 1200,
                        desc: { ru: 'Удобно совместить поездку с осмотром знаменитой Кунгурской ледяной пещеры.', en: 'Great combo to visit Kungur Ice Cave on the way.' }
                    }
                ]
            },
            {
                id: 'ufa', name: { ru: 'Уфа', en: 'Ufa' },
                distKm: 358, lat: 54.7388, lon: 55.9721, isPopular: false,
                options: [
                    {
                        type: 'car', icon: '🚗',
                        title: { ru: 'Автомобиль (через Месягутово)', en: 'By Car (via Mesyagutovo)' },
                        badge: { ru: 'Красивые уральские хребты', en: 'Scenic Ural hills' },
                        time: { ru: '~4 ч 47 мин', en: '~4 h 47 min' },
                        priceOneWay: 1900,
                        priceMin: 1500, priceMax: 2400,
                        desc: { ru: 'Живописная региональная трасса через Башкирию и долину реки Ай. Расход ~30 л топлива.', en: 'Scenic regional road through northern Bashkortostan and the Ay River valley. ~30 litres of fuel.' }
                    },
                    {
                        type: 'bus', icon: '🚌',
                        title: { ru: 'Междугородний автобус Уфа — Красноуфимск', en: 'Intercity Bus Ufa — Krasnoufimsk' },
                        badge: { ru: 'Прямое сообщение', en: 'Direct connection' },
                        time: { ru: '6 ч 55 мин – 8 ч 42 мин', en: '6 h 55 min – 8 h 42 min' },
                        priceOneWay: 950,
                        priceMin: 750, priceMax: 1200,
                        desc: { ru: 'Отправление от Южного автовокзала Уфы.', en: 'Departs from Ufa South Bus Station.' }
                    }
                ]
            },
            {
                id: 'kazan', name: { ru: 'Казань', en: 'Kazan' },
                distKm: 693, lat: 55.8304, lon: 49.0661, isPopular: true,
                options: [
                    {
                        type: 'train_direct', icon: '🚆',
                        title: { ru: 'Прямой поезд (Казанбургская магистраль)', en: 'Direct Train (Historic Line)' },
                        badge: { ru: 'Комфортно за ночь', en: 'Overnight comfort' },
                        time: { ru: 'уточняйте на дату', en: 'check for your date' },
                        priceOneWay: 1450,
                        priceMin: 1150, priceMax: 1800,
                        desc: { ru: 'Историческая линия Казань — Екатеринбург. Вечером садитесь в Казани — утром выходите на историческом вокзале в Красноуфимске (мастерская А. В. Щусева); поезд и дату проверяйте в актуальном расписании.', en: 'Historic Kazan–Yekaterinburg line. Board in the evening in Kazan and arrive at the historic Krasnoufimsk station (Shchusev workshop); check the train and date in the current timetable.' }
                    },
                    {
                        type: 'car', icon: '🚗',
                        title: { ru: 'Автомобиль по скоростной М-12 «Восток»', en: 'Car via M-12 Vostok' },
                        badge: { ru: 'Скоростное шоссе', en: 'Expressway' },
                        time: { ru: '~9 часов', en: '~9 hours' },
                        priceOneWay: 3650,
                        priceMin: 2900, priceMax: 4550,
                        desc: { ru: 'По скоростной трассе М-12 «Восток» через Набережные Челны до примыкания Дюртюли—Ачит, далее по Р-242 до Красноуфимска. Расход ~59 л топлива без учёта платных участков и остановок.', en: 'Via M-12 Vostok expressway through Naberezhnye Chelny to the Dyurtyuli–Achit junction, then via R-242 to Krasnoufimsk. ~59 litres of fuel excluding tolls and stops.' }
                    }
                ]
            },
            {
                id: 'chelyabinsk', name: { ru: 'Челябинск', en: 'Chelyabinsk' },
                distKm: 408, lat: 55.1644, lon: 61.4368, isPopular: false,
                options: [
                    {
                        type: 'car', icon: '🚗',
                        title: { ru: 'Автомобиль (через Касли / Михайловск)', en: 'Car (via Kasli / Mikhaylovsk)' },
                        badge: { ru: 'Озёрный край и горы', en: 'Lake district & hills' },
                        time: { ru: '~5 ч 45 мин', en: '~5 h 45 min' },
                        priceOneWay: 2150,
                        priceMin: 1700, priceMax: 2700,
                        desc: { ru: 'Красивейшая дорога мимо уральских озёр и перевалов Среднего Урала. Расход ~35 л топлива.', en: 'Scenic route past Ural lakes and mountain passes. ~35 litres of fuel.' }
                    },
                    {
                        type: 'bus_train', icon: '🚌+🚆',
                        title: { ru: 'Автобус до Екатеринбурга + экспресс «Финист»', en: 'Bus to Yekaterinburg + Finist express' },
                        badge: { ru: 'Надёжный маршрут', en: 'Reliable route' },
                        time: { ru: 'зависит от стыковки', en: 'depends on the connection' },
                        priceOneWay: 1200,
                        priceMin: 950, priceMax: 1500,
                        desc: { ru: 'Автобус или поезд до Екатеринбурга и стыковка на скорый электропоезд; общее время зависит от расписания.', en: 'Bus or train to Yekaterinburg, then a fast train connection; total time depends on the timetable.' }
                    }
                ]
            },
            {
                id: 'samara', name: { ru: 'Самара', en: 'Samara' },
                distKm: 715, lat: 53.1959, lon: 50.1002, isPopular: false,
                options: [
                    {
                        type: 'car', icon: '🚗',
                        title: { ru: 'На автомобиле через Уфу', en: 'Car via Ufa' },
                        badge: { ru: 'Трасса М-5 + Башкирия', en: 'M-5 highway' },
                        time: { ru: '~9 ч 40 мин', en: '~9 h 40 min' },
                        priceOneWay: 3800,
                        priceMin: 3050, priceMax: 4750,
                        desc: { ru: 'По трассе М-5 «Урал» до Уфы и далее живописной дорогой в Красноуфимск. Расход ~61 л топлива.', en: 'Via M-5 Ural highway to Ufa and northward to Krasnoufimsk. ~61 litres of fuel.' }
                    },
                    {
                        type: 'train_transfer', icon: '🚆',
                        title: { ru: 'Поезд с пересадкой в Екатеринбурге', en: 'Train via Yekaterinburg' },
                        badge: { ru: 'Железная дорога', en: 'Rail connection' },
                        time: { ru: 'зависит от стыковки', en: 'depends on the connection' },
                        priceOneWay: 2300,
                        priceMin: 1850, priceMax: 2900,
                        desc: { ru: 'Удобное железнодорожное сообщение через Екатеринбург.', en: 'Rail connection via Yekaterinburg hub.' }
                    }
                ]
            },
            {
                id: 'novosibirsk', name: { ru: 'Новосибирск', en: 'Novosibirsk' },
                distKm: 1760, lat: 55.0084, lon: 82.9357, isPopular: true,
                options: [
                    { type: 'plane_train' },
                    {
                        type: 'train_direct', icon: '🚆',
                        title: { ru: 'Прямой транзитный поезд (проверяйте дату)', en: 'Direct transit train (check your date)' },
                        badge: { ru: 'Транссиб / Казанбургская ветка', en: 'Trans-Siberian / Kazanburg route' },
                        time: { ru: '~27 ч 30 мин', en: '~27 h 30 min' },
                        priceOneWay: 3200,
                        priceMin: 2550, priceMax: 4000,
                        desc: { ru: 'Поезда, следующие в Москву южным ходом через Красноуфимск.', en: 'Through trains heading toward Moscow via the southern route through Krasnoufimsk.' }
                    },
                    {
                        type: 'car', icon: '🚗',
                        title: { ru: 'Автомобиль по Р-254 «Иртыш» и Р-351 через Тюмень', en: 'Car via R-254 Irtysh & Tyumen' },
                        badge: { ru: 'Сибирь и Урал', en: 'Siberia & Urals highway' },
                        time: { ru: '~24 ч 50 мин', en: '~24 h 50 min' },
                        priceOneWay: 9300,
                        priceMin: 7450, priceMax: 11650,
                        desc: { ru: 'По трассе Р-254 «Иртыш» через Омск, далее через Тюмень и Екатеринбург по Р-242 в Красноуфимск. Расход ~150 л топлива без учёта ночёвок.', en: 'Along R-254 Irtysh via Omsk, Tyumen and Yekaterinburg onto R-242 to Krasnoufimsk. ~150 litres of fuel before overnight stops.' }
                    }
                ]
            },
            {
                id: 'nizhny', name: { ru: 'Нижний Новгород', en: 'Nizhny Novgorod' },
                distKm: 1089, lat: 56.3269, lon: 44.0059, isPopular: false,
                options: [
                    {
                        type: 'train_transfer', icon: '🚆',
                        title: { ru: 'Поезд с пересадкой (Москва или Екатеринбург)', en: 'Train with a transfer (Moscow or Yekaterinburg)' },
                        badge: { ru: 'Требуется пересадка', en: 'Transfer required' },
                        time: { ru: 'зависит от стыковки', en: 'depends on the connection' },
                        priceOneWay: 2200,
                        priceMin: 1750, priceMax: 2750,
                        desc: { ru: 'Проверяйте маршрут с пересадкой в Москве или Екатеринбурге: прямого поезда в актуальных расписаниях не заявлено.', en: 'Plan a transfer in Moscow or Yekaterinburg: current timetables do not show a direct train.' }
                    },
                    {
                        type: 'car', icon: '🚗',
                        title: { ru: 'Автомобиль по скоростной М-12 «Восток»', en: 'Car via M-12 Vostok' },
                        badge: { ru: 'Скоростное шоссе', en: 'Expressway' },
                        time: { ru: '~14 ч 50 мин', en: '~14 h 50 min' },
                        priceOneWay: 5750,
                        priceMin: 4600, priceMax: 7200,
                        desc: { ru: 'Скоростной маршрут по М-12 «Восток» до примыкания Дюртюли—Ачит, далее по Р-242 до Красноуфимска. Расход ~93 л топлива без учёта платных участков.', en: 'Expressway route via M-12 Vostok to the Dyurtyuli–Achit junction, then via R-242 to Krasnoufimsk. ~93 litres of fuel excluding tolls.' }
                    },
                    { type: 'plane_train' }
                ]
            },
            {
                id: 'omsk', name: { ru: 'Омск', en: 'Omsk' },
                distKm: 1111, lat: 54.9885, lon: 73.3242, isPopular: false,
                options: [
                    {
                        type: 'train_direct', icon: '🚆',
                        title: { ru: 'Прямой поезд Транссиба', en: 'Direct Trans-Siberian Train' },
                        badge: { ru: 'Без пересадок • Прямо в центр', en: 'Direct • No transfers' },
                        time: { ru: '~17 ч 20 мин', en: '~17 h 20 min' },
                        priceOneWay: 2500,
                        priceMin: 2000, priceMax: 3100,
                        desc: { ru: 'Прямой поезд Омск — Москва с остановкой на станции Красноуфимск.', en: 'Direct train from Omsk to Krasnoufimsk.' }
                    },
                    { type: 'plane_train' },
                    {
                        type: 'car', icon: '🚗',
                        title: { ru: 'Автомобиль через Тюмень и Екатеринбург', en: 'Car via Tyumen & Yekaterinburg' },
                        badge: { ru: 'Трасса Р-402 и Р-351', en: 'R-402 & R-351 highways' },
                        time: { ru: '~15 ч 40 мин', en: '~15 h 40 min' },
                        priceOneWay: 5850,
                        priceMin: 4700, priceMax: 7300,
                        desc: { ru: 'По трассе Р-402 через Ишим до Тюмени, далее по Р-351 и Р-242 через Екатеринбург до Красноуфимска. Расход ~94 л топлива.', en: 'Via R-402 through Ishim to Tyumen, then R-351 and R-242 past Yekaterinburg to Krasnoufimsk. ~94 litres of fuel.' }
                    }
                ]
            },
            {
                id: 'krasnoyarsk', name: { ru: 'Красноярск', en: 'Krasnoyarsk' },
                distKm: 2535, lat: 56.0153, lon: 92.8932, isPopular: false,
                options: [
                    { type: 'plane_train' },
                    {
                        type: 'train_direct', icon: '🚆',
                        title: { ru: 'Прямой поезд Транссибирской магистрали', en: 'Trans-Siberian Direct Train' },
                        badge: { ru: 'Через всю Сибирь', en: 'Across Siberia' },
                        time: { ru: '~40 ч 38 мин', en: '~40 h 38 min' },
                        priceOneWay: 4200,
                        priceMin: 3350, priceMax: 5250,
                        desc: { ru: 'Прямой поезд Красноярск — Москва через Красноуфимск.', en: 'Trans-Siberian train stopping at Krasnoufimsk station.' }
                    },
                    {
                        type: 'car', icon: '🚗',
                        title: { ru: 'Автомобиль по Р-255 «Сибирь» через Новосибирск и Тюмень', en: 'Car via R-255 Siberia, Novosibirsk & Tyumen' },
                        badge: { ru: 'Дальний автопробег', en: 'Long-haul highway route' },
                        time: { ru: '~35 ч 40 мин', en: '~35 h 40 min' },
                        priceOneWay: 13350,
                        priceMin: 10700, priceMax: 16700,
                        desc: { ru: 'Федеральные трассы Р-255 «Сибирь», Р-254 и Р-351 через Кемерово, Новосибирск, Омск, Тюмень и Екатеринбург. Расход ~215 л топлива без учёта ночёвок.', en: 'Via R-255 Siberia, R-254 and R-351 through Kemerovo, Novosibirsk, Omsk, Tyumen and Yekaterinburg. ~215 litres of fuel excluding overnight stops.' }
                    }
                ]
            },
            {
                id: 'rostov', name: { ru: 'Ростов-на-Дону', en: 'Rostov-on-Don' },
                distKm: 1970, lat: 47.2357, lon: 39.7015, isPopular: false,
                options: [
                    {
                        type: 'train_direct', icon: '🚆',
                        title: { ru: 'Транзитный поезд или пересадка', en: 'Through train or transfer' },
                        badge: { ru: 'Есть прямой № 116С (проверьте дату)', en: 'Direct #116C (check dates)' },
                        time: { ru: 'зависит от маршрута и даты', en: 'depends on route and date' },
                        priceOneWay: 3600,
                        priceMin: 2900, priceMax: 4500,
                        desc: { ru: 'Через Ростов-Главный в сторону Красноуфимска ходит прямой поезд № 116С «Адлер — Томск» и сезонные составы; в даты без прямого рейса планируйте пересадку в Москве или Екатеринбурге.', en: 'Direct through train #116C Adler–Tomsk and seasonal trains serve Rostov-Glavny to Krasnoufimsk; on other dates plan a transfer via Moscow or Yekaterinburg.' }
                    },
                    {
                        type: 'car', icon: '🚗',
                        title: { ru: 'Автомобиль через Поволжье и Башкирию', en: 'Car via Volga & Bashkortostan' },
                        badge: { ru: 'Маршрут через Самару', en: 'Via Samara highway' },
                        time: { ru: '~27 ч 50 мин', en: '~27 h 50 min' },
                        priceOneWay: 10350,
                        priceMin: 8300, priceMax: 12950,
                        desc: { ru: 'Маршрут по федеральным трассам через Саратов, Самару и Уфу прямо в Красноуфимск. Расход ~167 л бензина без учёта ночёвок.', en: 'Via federal highways through Saratov, Samara, and Ufa to Krasnoufimsk. ~167 litres of fuel excluding overnight stays.' }
                    }
                ]
            },
            {
                id: 'krasnodar', name: { ru: 'Краснодар', en: 'Krasnodar' },
                distKm: 2238, lat: 45.0355, lon: 38.9753, isPopular: false,
                options: [
                    {
                        type: 'train_transfer', icon: '🚆',
                        title: { ru: 'Сезонный транзитный поезд или пересадка', en: 'Seasonal through train or transfer' },
                        badge: { ru: 'По сезону / пересадка', en: 'Seasonal / transfer' },
                        time: { ru: 'зависит от рейса и стыковки', en: 'depends on train and connection' },
                        priceOneWay: 3900,
                        priceMin: 3100, priceMax: 4900,
                        desc: { ru: 'От станции Краснодар-1 до Красноуфимска курсируют сезонные транзитные поезда (напр., № 522С, № 336С), а часть южных рейсов идёт через узловые станции края; вне сезона планируйте пересадку в Москве или Екатеринбурге.', en: 'Seasonal through trains (such as #522C, #336C) connect Krasnodar-1 to Krasnoufimsk, while other southern trains pass regional junctions; outside peak season plan a transfer via Moscow or Yekaterinburg.' }
                    },
                    {
                        type: 'car', icon: '🚗',
                        title: { ru: 'Автомобиль по М-4 «Дон» и М-5 «Урал»', en: 'Car via M-4 Don & M-5 Ural' },
                        badge: { ru: 'Через всю Россию', en: 'Trans-regional route' },
                        time: { ru: '~31 ч 37 мин', en: '~31 h 37 min' },
                        priceOneWay: 11800,
                        priceMin: 9450, priceMax: 14750,
                        desc: { ru: 'Путешествие из столицы Кубани через Поволжье и башкирские холмы прямо в Красноуфимск. Расход ~190 л топлива без учёта ночёвок и платных участков.', en: 'Scenic route from Kuban across the Volga and Urals to Krasnoufimsk. ~190 litres of fuel excluding tolls and overnight stops.' }
                    }
                ]
            },
            {
                id: 'voronezh', name: { ru: 'Воронеж', en: 'Voronezh' },
                distKm: 1589, lat: 51.6608, lon: 39.2003, isPopular: false,
                options: [
                    {
                        type: 'train_transfer', icon: '🚆',
                        title: { ru: 'Поезд с пересадкой в Москве или Екатеринбурге', en: 'Train with a transfer in Moscow or Yekaterinburg' },
                        badge: { ru: 'Требуется пересадка', en: 'Transfer required' },
                        time: { ru: 'зависит от стыковки', en: 'depends on the connection' },
                        priceOneWay: 2900,
                        priceMin: 2300, priceMax: 3600,
                        desc: { ru: 'Проверяйте маршрут с пересадкой в Москве или Екатеринбурге: прямого поезда в актуальных расписаниях не заявлено.', en: 'Plan a transfer in Moscow or Yekaterinburg: current timetables do not show a direct train.' }
                    },
                    {
                        type: 'train_transfer', icon: '🚆+🚆',
                        title: { ru: 'Поезд через Москву + экспресс на Урал', en: 'Express Train via Moscow' },
                        badge: { ru: 'Удобные стыковки', en: 'Fast connections' },
                        time: { ru: 'зависит от стыковки', en: 'depends on the connection' },
                        priceOneWay: 3800,
                        priceMin: 3050, priceMax: 4750,
                        desc: { ru: 'Двухэтажный экспресс до Москвы и ночной поезд Казанского направления прямо в Красноуфимск.', en: 'Double-decker train to Moscow + direct overnight train to Krasnoufimsk.' }
                    },
                    {
                        type: 'car', icon: '🚗',
                        title: { ru: 'Автомобиль через Пензу и Самару', en: 'Car via Penza & Samara' },
                        badge: { ru: 'Через Черноземье и Урал', en: 'Central route' },
                        time: { ru: '~21 ч 42 мин', en: '~21 h 42 min' },
                        priceOneWay: 8350,
                        priceMin: 6700, priceMax: 10450,
                        desc: { ru: 'Маршрут через Тамбов, Пензу, Самару и башкирские долины в Красноуфимск. Расход ~135 л бензина без учёта ночёвок.', en: 'Route across Black Soil region, Volga and Urals to Krasnoufimsk. ~135 litres of fuel excluding overnight stops.' }
                    }
                ]
            },
            {
                id: 'volgograd', name: { ru: 'Волгоград', en: 'Volgograd' },
                distKm: 1501, lat: 48.7080, lon: 44.5133, isPopular: false,
                options: [
                    {
                        type: 'train_direct', icon: '🚆',
                        title: { ru: 'Прямой поезд (Приволжская ж/д)', en: 'Direct Train (Volga Railway)' },
                        badge: { ru: 'Без пересадок • Прямо в центр', en: 'Direct • No transfers' },
                        time: { ru: '~34 ч 37 мин', en: '~34 h 37 min' },
                        priceOneWay: 2700,
                        priceMin: 2150, priceMax: 3400,
                        desc: { ru: 'Прямое ж/д сообщение с вокзала Волгоград-1 до исторического вокзала в Красноуфимске (мастерская А. В. Щусева).', en: 'Direct train from Volgograd-1 terminal to the historic station in Krasnoufimsk (Shchusev workshop).' }
                    },
                    { type: 'plane_train' },
                    {
                        type: 'car', icon: '🚗',
                        title: { ru: 'Автомобиль вдоль Волги через Самару', en: 'Car along Volga via Samara' },
                        badge: { ru: 'Живописный волжский маршрут', en: 'Scenic Volga route' },
                        time: { ru: '~21 ч 06 мин', en: '~21 h 06 min' },
                        priceOneWay: 7950,
                        priceMin: 6350, priceMax: 9950,
                        desc: { ru: 'По трассе Р-228 вдоль Волги через Саратов, Самару и башкирские холмы в Красноуфимск. Расход ~128 л топлива без учёта ночёвок.', en: 'Along Volga River via Saratov, Samara and Bashkiria to Krasnoufimsk. ~128 litres of fuel excluding overnight stops.' }
                    }
                ]
            }
        ];

        // Базы AIRPORT_HUBS и RAIL_STATIONS, а также calculateHaversineKm подключены в начале этого общего бандла

        // Карточка показывает возможную схему, а не гарантированный рейс или стыковку.
        function makeFlightOption(city, hubMode = 'koltsovo') {
            const ap = city ? findNearestAirport(city) : null;
            const restricted = !!(ap && ap.restricted);
            let ru, en;
            if (hubMode === 'alt_hub') {
                const fromRu = ap
                    ? (ap.tier === 'in_city'
                        ? `Ближайший аэропорт: ${ap.nameRu} (~${ap.distKm} км). `
                        : ap.tier === 'nearby'
                            ? `Аэропорт в окрестностях: ${ap.nameRu} (~${ap.distKm} км). `
                            : `Крупный узел: ${ap.nameRu} (~${ap.distKm} км). `)
                    : '';
                const fromEn = ap
                    ? (ap.tier === 'in_city'
                        ? `Nearest airport: ${ap.nameEn} (~${ap.distKm} km). `
                        : ap.tier === 'nearby'
                            ? `Nearby airport: ${ap.nameEn} (~${ap.distKm} km). `
                            : `Nearest major hub: ${ap.nameEn} (~${ap.distKm} km). `)
                    : '';
                ru = fromRu + 'Альтернативная схема: перелёт в Москву или Казань (если туда удобнее стыковка из вашего региона), а далее — прямой поезд Казанбургской магистрали до исторического вокзала Красноуфимска. Перелёт и ж/д билет оформляются раздельно.';
                en = fromEn + 'Alternative route: fly to Moscow or Kazan (when connections from your region are easier), then take a direct train along the Kazan–Yekaterinburg line to Krasnoufimsk historic station. Flights and rail tickets are booked separately.';
                return {
                    type: 'plane_hub', icon: '✈️+🚆',
                    title: { ru: 'Перелёт через Москву / Казань + прямой поезд', en: 'Flight via Moscow / Kazan + direct train' },
                    badge: { ru: 'Альтернатива со стыковкой', en: 'Alternative connection' },
                    time: { ru: 'зависит от рейсов и стыковки', en: 'depends on flights and transfer' },
                    priceOneWay: null, priceMin: null, priceMax: null,
                    desc: { ru, en }, priceUnit: 'perPerson'
                };
            }
            if (restricted) {
                const otherRu = city.id === 'rostov' ? 'Краснодара / Сочи / Минвод' : 'Москвы';
                const otherEn = city.id === 'rostov' ? 'Krasnodar / Sochi / Mineralnye Vody' : 'Moscow';
                ru = `В аэропорту «${ap.nameRu}» действовали длительные ограничения. Проверьте его текущий статус или наземную дорогу до аэропорта ${otherRu} и возможный перелёт в Екатеринбург (Кольцово, SVX). Далее от Екатеринбурга — трансфер до вокзала и поезд/автобус до Красноуфимска. Все этапы и стоимость проверяйте на дату.`;
                en = `${ap.nameEn} has faced long-term restrictions. Check its current status or ground transport to ${otherEn} and possible flights to Yekaterinburg (Koltsovo, SVX). Then transfer to Yekaterinburg station or bus terminal for the leg to Krasnoufimsk. Verify each leg and fare for your date.`;
            } else if (ap && ap.caution) {
                ru = `Аэропорт отправления: ${ap.nameRu}. Проверьте действующее расписание рейсов до Екатеринбурга (Кольцово, SVX) или резервный вылет из Сочи / Минеральных Вод. Далее от Екатеринбурга — поезд «Финист»/экспресс или автобус до Красноуфимска. Этапы оплачиваются отдельно.`;
                en = `Departure airport: ${ap.nameEn}. Check current flight schedules to Yekaterinburg (Koltsovo, SVX) or alternative departures from Sochi / Mineralnye Vody. From Yekaterinburg, continue by Finist/express train or bus to Krasnoufimsk.`;
            } else if (ap) {
                let apIntroRu, apIntroEn;
                if (ap.tier === 'in_city') {
                    apIntroRu = `Аэропорт в городе / рядом: ${ap.nameRu} (~${ap.distKm} км). Проверьте`;
                    apIntroEn = `Airport in/near city: ${ap.nameEn} (~${ap.distKm} km). Check`;
                } else if (ap.tier === 'nearby') {
                    apIntroRu = `В самом городе аэропорта нет — ближайший крупный узел: ${ap.nameRu} (~${ap.distKm} км). Доберитесь до него и проверьте`;
                    apIntroEn = `No commercial airport in the city itself — nearest major hub: ${ap.nameEn} (~${ap.distKm} km). Transfer there and check`;
                } else {
                    apIntroRu = `Крупного аэропорта рядом нет (ближайший узел из базы — ${ap.nameRu}, ~${ap.distKm} км; проверьте также местные аэродромы). Далее проверьте`;
                    apIntroEn = `No major commercial airport nearby (nearest hub in database: ${ap.nameEn}, ~${ap.distKm} km; also check regional airfields). Then check`;
                }
                ru = `${apIntroRu} авиарейсы до Екатеринбурга (Кольцово, SVX), при необходимости с пересадкой. Наземный участок начинается только в Екатеринбурге: из Кольцово доберитесь до ж/д вокзала или автовокзала, далее — поезд «Финист» / другой поезд (~3,5 ч) либо автобус (~4 ч) до Красноуфимска.`;
                en = `${apIntroEn} flights to Yekaterinburg (Koltsovo, SVX), with a connection if needed. The ground leg begins only in Yekaterinburg: transfer from Koltsovo to the railway or bus terminal for a Finist/express train (~3.5 h) or bus (~4 h) to Krasnoufimsk.`;
            } else {
                ru = 'Если рядом есть аэропорт, проверьте рейсы до Екатеринбурга (Кольцово, SVX), при необходимости с пересадкой. От Екатеринбурга до Красноуфимска — поезд «Финист» / экспресс или автобус. Перелёт, трансфер и наземный билет оплачиваются отдельно.';
                en = 'If a commercial airport is nearby, check flights to Yekaterinburg (Koltsovo, SVX), with a connection if needed. From Yekaterinburg to Krasnoufimsk, take a Finist / express train or bus. Flight, transfer and ground leg are booked separately.';
            }
            return {
                type: 'plane_train', icon: '✈️+🚆',
                title: { ru: restricted ? 'Возможный перелёт из соседнего аэропорта + поезд' : 'Перелёт до Екатеринбурга (Кольцово) + поезд / автобус от Екб', en: restricted ? 'Possible flight from another airport + train' : 'Flight to Yekaterinburg (Koltsovo) + train / bus from Ekb' },
                badge: { ru: 'Возможность нужно проверить', en: 'Availability must be checked' },
                time: { ru: 'зависит от рейсов и пересадок', en: 'depends on flights and connections' },
                priceOneWay: null, priceMin: null, priceMax: null,
                desc: { ru, en }, priceUnit: 'perPerson'
            };
        }

        // Средняя цена АИ-95 в Свердловской области: 74,83 ₽/л (Росстат, 8–14 декабря 2026 г.).
        const FUEL_PRICE_RUB = 75;

        // Расход 8,5 л на 100 км; разброс −20 % / +25 %, округление до 50 ₽.
        function estimateFuelFares(km) {
            const cost = Math.round(km * 0.085 * FUEL_PRICE_RUB / 50) * 50;
            return {
                priceOneWay: cost,
                priceMin: Math.round(cost * .8 / 50) * 50,
                priceMax: Math.round(cost * 1.25 / 50) * 50
            };
        }

        function makeEstimatedCarOption(city) {
            const km = city.distKm;
            return {
                type: 'car', icon: '🚗',
                title: { ru: 'На автомобиле', en: 'By car' },
                badge: { ru: 'Предварительная оценка', en: 'Preliminary estimate' },
                time: { ru: 'проверьте маршрут в навигаторе', en: 'check the route in a navigator' },
                ...estimateFuelFares(km),
                priceUnit: 'perVehicle', vehicleCapacity: 5,
                desc: {
                    ru: `Примерное расстояние по дороге: ${km} км. Топливо рассчитано для одного автомобиля из 8,5 л на 100 км и ${FUEL_PRICE_RUB} ₽ за литр; платные дороги, ночёвки и остановки не учтены. Фактический путь и расходы проверьте перед поездкой.`,
                    en: `Approximate road distance: ${km} km. Fuel estimate for one car uses 8.5 L per 100 km and ${FUEL_PRICE_RUB} RUB per litre; tolls, overnight stays and stops are excluded. Check the actual route and expenses before travelling.`
                }
            };
        }

        // Расстояния до городов: OSRM, по дорогам между центрами, проверено 2026-12-07.
        CITIES_DATA.forEach(city => {
            if (city.id === 'rostov' || city.id === 'voronezh') city.options = city.options.filter(opt => !opt.type.startsWith('plane'));
            if (!city.options.some(opt => opt.type === 'car')) city.options.push(makeEstimatedCarOption(city));
            // Для близких уральских соседей (< 420 км) перелёт через Екатеринбург не имеет смысла — оставляем наземный транспорт.
            if (city.distKm >= 420 && !city.options.some(opt => opt.type === 'plane_train')) city.options.push(makeFlightOption(city));
            city.options.forEach(opt => {
                if (opt.type === 'plane_train') {
                    const candidate = makeFlightOption(city);
                    Object.assign(opt, candidate);
                } else if (opt.type === 'plane_bus') {
                    opt.priceOneWay = null; opt.priceMin = null; opt.priceMax = null;
                    opt.badge = { ru: 'Проверьте рейсы и пересадки', en: 'Check flights and connections' };
                    opt.time = { ru: 'уточняйте на дату', en: 'check your travel date' };
                    opt.desc = { ru: 'Проверьте перелёт до Екатеринбурга (Кольцово), трансфер до автовокзала Екатеринбурга и автобус до Красноуфимска. Наличие и стоимость уточняйте на дату.', en: 'Check flights to Yekaterinburg (Koltsovo), the transfer to Yekaterinburg bus terminal and the bus to Krasnoufimsk. Verify availability and fares for your date.' };
                }
                opt.priceUnit = opt.priceUnit || (opt.type === 'car' ? 'perVehicle' : 'perPerson');
                if (opt.type === 'car' && !opt.vehicleCapacity) opt.vehicleCapacity = 5;
                // Стоимость топлива всех городов считается от одной цены за литр.
                if (opt.type === 'car') Object.assign(opt, estimateFuelFares(city.distKm));
            });
        });
        const ITINERARY_PROGRAMS = {
    "1": [
        {
            "dayNum": 1,
            "title": {
                "ru": "Знакомство с историческим центром",
                "en": "Discover the historic centre"
            },
            "places": [
                {
                    "ru": "10:00 — Краеведческий музей, ул. Советская, 42; часы работы и экскурсии уточните заранее.",
                    "en": "10:00 — Local History Museum, 42 Sovetskaya St.; check hours and tours in advance."
                },
                {
                    "ru": "12:00 — Прогулка по Советской улице и осмотр здания земской управы, Советская, 17.",
                    "en": "12:00 — Walk along Sovetskaya Street and view the former zemstvo board at 17 Sovetskaya St."
                },
                {
                    "ru": "13:30 — Перерыв на обед; заведение выберите самостоятельно.",
                    "en": "13:30 — Lunch break; choose a café yourself."
                },
                {
                    "ru": "14:45 — Свято-Троицкий собор и Аллея Памяти; соблюдайте правила посещения храма.",
                    "en": "14:45 — Holy Trinity Cathedral and the Alley of Memory; observe the cathedral’s visitor rules."
                },
                {
                    "ru": "16:00 — Набережная Уфы и скульптуры: «Девочка с самолётиком», «Акула Геликоприон», «Бравый казак»; открытие нижнего уровня уточните перед визитом.",
                    "en": "16:00 — The Ufa embankment and its sculptures: Girl with a Plane, Helicoprion Shark and Brave Cossack; check lower-level access before visiting."
                },
                {
                    "ru": "18:00 — Свободное время; при однодневной поездке — отъезд.",
                    "en": "18:00 — Free time; departure for a one-day trip."
                }
            ]
        }
    ],
    "2": [
        {
            "dayNum": 1,
            "title": {
                "ru": "Знакомство с историческим центром",
                "en": "Discover the historic centre"
            },
            "places": [
                {
                    "ru": "10:00 — Краеведческий музей, ул. Советская, 42; часы работы и экскурсии уточните заранее.",
                    "en": "10:00 — Local History Museum, 42 Sovetskaya St.; check hours and tours in advance."
                },
                {
                    "ru": "12:00 — Прогулка по Советской улице и осмотр здания земской управы, Советская, 17.",
                    "en": "12:00 — Walk along Sovetskaya Street and view the former zemstvo board at 17 Sovetskaya St."
                },
                {
                    "ru": "13:30 — Перерыв на обед; заведение выберите самостоятельно.",
                    "en": "13:30 — Lunch break; choose a café yourself."
                },
                {
                    "ru": "14:45 — Свято-Троицкий собор и Аллея Памяти; соблюдайте правила посещения храма.",
                    "en": "14:45 — Holy Trinity Cathedral and the Alley of Memory; observe the cathedral’s visitor rules."
                },
                {
                    "ru": "16:00 — Набережная Уфы и скульптуры: «Девочка с самолётиком», «Акула Геликоприон», «Бравый казак»; открытие нижнего уровня уточните перед визитом.",
                    "en": "16:00 — The Ufa embankment and its sculptures: Girl with a Plane, Helicoprion Shark and Brave Cossack; check lower-level access before visiting."
                },
                {
                    "ru": "18:00 — Свободное время и отдых.",
                    "en": "18:00 — Free time and rest."
                }
            ]
        },
        {
            "dayNum": 2,
            "title": {
                "ru": "Железная дорога и старинные здания",
                "en": "Railway heritage and historic buildings"
            },
            "places": [
                {
                    "ru": "10:00 — Завтрак и проверка времени работы объектов.",
                    "en": "10:00 — Breakfast and a check of opening hours."
                },
                {
                    "ru": "11:00 — Историческое здание железнодорожного вокзала; паровоз Л-1699 у локомотивного депо осматривайте только с доступной территории.",
                    "en": "11:00 — Historic railway station; view locomotive L-1699 near the depot only from publicly accessible areas."
                },
                {
                    "ru": "12:10 — Церковь Иннокентия Вологодского, Транспортная, 1А: деревянный храм у вокзала, который не закрывался в советские годы; осмотр снаружи.",
                    "en": "12:10 — St Innocent Church, 1A Transportnaya St.: a wooden church by the station that stayed open through the Soviet years; view from outside."
                },
                {
                    "ru": "12:50 — Дом Е. Д. Стасовой, Пролетарская, 101: в этом доме в годы войны жила в эвакуации соратница Ленина; осмотр снаружи.",
                    "en": "12:50 — Elena Stasova’s house, 101 Proletarskaya St.: Lenin’s associate lived here in evacuation during the war; view from outside."
                },
                {
                    "ru": "13:30 — Обед и переезд к центру города.",
                    "en": "1:30 PM — Lunch and return to the town centre."
                },
                {
                    "ru": "14:30 — Бывшее реальное и промышленное училище, ул. Ленина, 79: осмотр здания снаружи.",
                    "en": "14:30 — Former Real and Industrial School, 79 Lenina St.: view the building from outside."
                },
                {
                    "ru": "16:00 — Доходный дом К. А. Шевелина, ул. Рогозинниковых, 35, и корпус винокуренного завода на ул. Мизерова: осмотр снаружи.",
                    "en": "4:00 PM — Shevelin’s revenue house at 35 Rogozinnikovykh St. and the distillery building on Mizerova St.: view from outside."
                },
                {
                    "ru": "17:30 — Свободное время и отъезд либо отдых.",
                    "en": "17:30 — Free time and departure or rest."
                }
            ]
        }
    ],
    "3": [
        {
            "dayNum": 1,
            "title": {
                "ru": "Знакомство с историческим центром",
                "en": "Discover the historic centre"
            },
            "places": [
                {
                    "ru": "10:00 — Краеведческий музей, ул. Советская, 42; часы работы и экскурсии уточните заранее.",
                    "en": "10:00 — Local History Museum, 42 Sovetskaya St.; check hours and tours in advance."
                },
                {
                    "ru": "12:00 — Прогулка по Советской улице и осмотр здания земской управы, Советская, 17.",
                    "en": "12:00 — Walk along Sovetskaya Street and view the former zemstvo board at 17 Sovetskaya St."
                },
                {
                    "ru": "13:30 — Перерыв на обед; заведение выберите самостоятельно.",
                    "en": "13:30 — Lunch break; choose a café yourself."
                },
                {
                    "ru": "14:45 — Свято-Троицкий собор и Аллея Памяти; соблюдайте правила посещения храма.",
                    "en": "14:45 — Holy Trinity Cathedral and the Alley of Memory; observe the cathedral’s visitor rules."
                },
                {
                    "ru": "16:00 — Набережная Уфы и скульптуры: «Девочка с самолётиком», «Акула Геликоприон», «Бравый казак»; открытие нижнего уровня уточните перед визитом.",
                    "en": "16:00 — The Ufa embankment and its sculptures: Girl with a Plane, Helicoprion Shark and Brave Cossack; check lower-level access before visiting."
                },
                {
                    "ru": "18:00 — Свободное время и отдых.",
                    "en": "18:00 — Free time and rest."
                }
            ]
        },
        {
            "dayNum": 2,
            "title": {
                "ru": "Железная дорога и старинные здания",
                "en": "Railway heritage and historic buildings"
            },
            "places": [
                {
                    "ru": "10:00 — Завтрак и проверка времени работы объектов.",
                    "en": "10:00 — Breakfast and a check of opening hours."
                },
                {
                    "ru": "11:00 — Историческое здание железнодорожного вокзала; паровоз Л-1699 у локомотивного депо осматривайте только с доступной территории.",
                    "en": "11:00 — Historic railway station; view locomotive L-1699 near the depot only from publicly accessible areas."
                },
                {
                    "ru": "12:10 — Церковь Иннокентия Вологодского, Транспортная, 1А: деревянный храм у вокзала, который не закрывался в советские годы; осмотр снаружи.",
                    "en": "12:10 — St Innocent Church, 1A Transportnaya St.: a wooden church by the station that stayed open through the Soviet years; view from outside."
                },
                {
                    "ru": "12:50 — Дом Е. Д. Стасовой, Пролетарская, 101: в этом доме в годы войны жила в эвакуации соратница Ленина; осмотр снаружи.",
                    "en": "12:50 — Elena Stasova’s house, 101 Proletarskaya St.: Lenin’s associate lived here in evacuation during the war; view from outside."
                },
                {
                    "ru": "13:30 — Обед и переезд к центру города.",
                    "en": "1:30 PM — Lunch and return to the town centre."
                },
                {
                    "ru": "14:30 — Бывшее реальное и промышленное училище, ул. Ленина, 79: осмотр здания снаружи.",
                    "en": "14:30 — Former Real and Industrial School, 79 Lenina St.: view the building from outside."
                },
                {
                    "ru": "16:00 — Доходный дом К. А. Шевелина, ул. Рогозинниковых, 35, и корпус винокуренного завода на ул. Мизерова: осмотр снаружи.",
                    "en": "4:00 PM — Shevelin’s revenue house at 35 Rogozinnikovykh St. and the distillery building on Mizerova St.: view from outside."
                },
                {
                    "ru": "17:30 — Свободное время и отъезд либо отдых.",
                    "en": "17:30 — Free time and departure or rest."
                }
            ]
        },
        {
            "dayNum": 3,
            "title": {
                "ru": "Земская медицина и городская природа",
                "en": "Zemstvo medicine and urban nature"
            },
            "places": [
                {
                    "ru": "10:30 — Музей «Красноуфимская земская больница», ул. Свободы, 16; режим работы и доступность павильонов уточните заранее.",
                    "en": "10:30 — Zemstvo Hospital Museum, 16 Svobody St.; check opening hours and pavilion availability in advance."
                },
                {
                    "ru": "11:45 — Дом врача Э. М. Сенкевича, ул. Мизерова, 50: дом земского врача; осмотр снаружи.",
                    "en": "11:45 — Dr Senkevich’s house, 50 Mizerova St.: the zemstvo doctor’s home; view from outside."
                },
                {
                    "ru": "12:30 — Прогулка по парку «Целитель» у больницы с соблюдением правил музея.",
                    "en": "12:30 — Walk through Tselitel Park by the hospital, observing museum rules."
                },
                {
                    "ru": "14:00 — Перерыв на обед.",
                    "en": "14:00 — Lunch break."
                },
                {
                    "ru": "15:30 — Дивья гора: подъём только по безопасному маршруту при подходящей погоде; при дожде или гололёде выберите набережную.",
                    "en": "15:30 — Divya Mountain: use a safe path only in suitable weather; choose the embankment in rain or ice."
                },
                {
                    "ru": "17:00 — Свободное время и отъезд либо отдых.",
                    "en": "17:00 — Free time and departure or rest."
                }
            ]
        }
    ],
    "4": [
        {
            "dayNum": 1,
            "title": {
                "ru": "Знакомство с историческим центром",
                "en": "Discover the historic centre"
            },
            "places": [
                {
                    "ru": "10:00 — Краеведческий музей, ул. Советская, 42; часы работы и экскурсии уточните заранее.",
                    "en": "10:00 — Local History Museum, 42 Sovetskaya St.; check hours and tours in advance."
                },
                {
                    "ru": "12:00 — Прогулка по Советской улице и осмотр здания земской управы, Советская, 17.",
                    "en": "12:00 — Walk along Sovetskaya Street and view the former zemstvo board at 17 Sovetskaya St."
                },
                {
                    "ru": "13:30 — Перерыв на обед; заведение выберите самостоятельно.",
                    "en": "13:30 — Lunch break; choose a café yourself."
                },
                {
                    "ru": "14:45 — Свято-Троицкий собор и Аллея Памяти; соблюдайте правила посещения храма.",
                    "en": "14:45 — Holy Trinity Cathedral and the Alley of Memory; observe the cathedral’s visitor rules."
                },
                {
                    "ru": "16:00 — Набережная Уфы и скульптуры: «Девочка с самолётиком», «Акула Геликоприон», «Бравый казак»; открытие нижнего уровня уточните перед визитом.",
                    "en": "16:00 — The Ufa embankment and its sculptures: Girl with a Plane, Helicoprion Shark and Brave Cossack; check lower-level access before visiting."
                },
                {
                    "ru": "18:00 — Свободное время и отдых.",
                    "en": "18:00 — Free time and rest."
                }
            ]
        },
        {
            "dayNum": 2,
            "title": {
                "ru": "Железная дорога и старинные здания",
                "en": "Railway heritage and historic buildings"
            },
            "places": [
                {
                    "ru": "10:00 — Завтрак и проверка времени работы объектов.",
                    "en": "10:00 — Breakfast and a check of opening hours."
                },
                {
                    "ru": "11:00 — Историческое здание железнодорожного вокзала; паровоз Л-1699 у локомотивного депо осматривайте только с доступной территории.",
                    "en": "11:00 — Historic railway station; view locomotive L-1699 near the depot only from publicly accessible areas."
                },
                {
                    "ru": "12:10 — Церковь Иннокентия Вологодского, Транспортная, 1А: деревянный храм у вокзала, который не закрывался в советские годы; осмотр снаружи.",
                    "en": "12:10 — St Innocent Church, 1A Transportnaya St.: a wooden church by the station that stayed open through the Soviet years; view from outside."
                },
                {
                    "ru": "12:50 — Дом Е. Д. Стасовой, Пролетарская, 101: в этом доме в годы войны жила в эвакуации соратница Ленина; осмотр снаружи.",
                    "en": "12:50 — Elena Stasova’s house, 101 Proletarskaya St.: Lenin’s associate lived here in evacuation during the war; view from outside."
                },
                {
                    "ru": "13:30 — Обед и переезд к центру города.",
                    "en": "1:30 PM — Lunch and return to the town centre."
                },
                {
                    "ru": "14:30 — Бывшее реальное и промышленное училище, ул. Ленина, 79: осмотр здания снаружи.",
                    "en": "14:30 — Former Real and Industrial School, 79 Lenina St.: view the building from outside."
                },
                {
                    "ru": "16:00 — Доходный дом К. А. Шевелина, ул. Рогозинниковых, 35, и корпус винокуренного завода на ул. Мизерова: осмотр снаружи.",
                    "en": "4:00 PM — Shevelin’s revenue house at 35 Rogozinnikovykh St. and the distillery building on Mizerova St.: view from outside."
                },
                {
                    "ru": "17:30 — Свободное время и отъезд либо отдых.",
                    "en": "17:30 — Free time and departure or rest."
                }
            ]
        },
        {
            "dayNum": 3,
            "title": {
                "ru": "Земская медицина и городская природа",
                "en": "Zemstvo medicine and urban nature"
            },
            "places": [
                {
                    "ru": "10:30 — Музей «Красноуфимская земская больница», ул. Свободы, 16; режим работы и доступность павильонов уточните заранее.",
                    "en": "10:30 — Zemstvo Hospital Museum, 16 Svobody St.; check opening hours and pavilion availability in advance."
                },
                {
                    "ru": "11:45 — Дом врача Э. М. Сенкевича, ул. Мизерова, 50: дом земского врача; осмотр снаружи.",
                    "en": "11:45 — Dr Senkevich’s house, 50 Mizerova St.: the zemstvo doctor’s home; view from outside."
                },
                {
                    "ru": "12:30 — Прогулка по парку «Целитель» у больницы с соблюдением правил музея.",
                    "en": "12:30 — Walk through Tselitel Park by the hospital, observing museum rules."
                },
                {
                    "ru": "14:00 — Перерыв на обед.",
                    "en": "14:00 — Lunch break."
                },
                {
                    "ru": "15:30 — Дивья гора: подъём только по безопасному маршруту при подходящей погоде; при дожде или гололёде выберите набережную.",
                    "en": "15:30 — Divya Mountain: use a safe path only in suitable weather; choose the embankment in rain or ice."
                },
                {
                    "ru": "17:00 — Свободное время и отъезд либо отдых.",
                    "en": "17:00 — Free time and departure or rest."
                }
            ]
        },
        {
            "dayNum": 4,
            "title": {
                "ru": "Памятные места и свободная прогулка",
                "en": "Memorials and a flexible town walk"
            },
            "places": [
                {
                    "ru": "10:30 — Памятный знак Салавату Юлаеву на улице Салавата Юлаева.",
                    "en": "10:30 — Salavat Yulayev memorial marker on Salavat Yulayev Street."
                },
                {
                    "ru": "12:00 — Казачья изба на ул. Риммы Горбуновой, 35: осмотр снаружи; доступ внутрь уточните заранее.",
                    "en": "12:00 — Cossack hut at 35 Rimmy Gorbunovoy St.: view from outside; confirm interior access in advance."
                },
                {
                    "ru": "13:30 — Обед и переезд в центр.",
                    "en": "13:30 — Lunch and travel to the centre."
                },
                {
                    "ru": "15:00 — Часовня Иосифа Песнописца на Камешке; по дороге посмотрите краснокирпичный храм Александра Невского на ул. Мизерова. Режим посещения часовни уточните у прихода.",
                    "en": "3:00 PM — Chapel of St Joseph the Hymnographer on Kameshek; on the way, see the red-brick Alexander Nevsky Church on Mizerova St. Check chapel visiting hours with the parish."
                },
                {
                    "ru": "16:30 — Прогулка по набережной: скульптура «Бравый казак» и виды на реку Уфу; доступность нижнего уровня уточните заранее.",
                    "en": "4:30 PM — A walk along the embankment: the Brave Cossack sculpture and views of the Ufa River; check lower-level access in advance."
                },
                {
                    "ru": "18:00 — Свободное время; при четырёхдневной поездке — отъезд.",
                    "en": "18:00 — Free time; departure for a four-day trip."
                }
            ]
        }
    ]
};;

        /* =========================================================================
           2. СОСТОЯНИЕ ПРИЛОЖЕНИЯ (STATE)
           ========================================================================= */
        let currentCityId = 'ekb';
        let selectedTransportIndex = 0;
        let tripDays = 2;
        let tripPersons = 2;
        let tripDate = '';
        let hotelCostPerNight = 2800;
        let foodCostPerDayPerPerson = 950;
        let currentLang = 'ru';

        /* =========================================================================
           2.1. ПОЛНЫЙ ДВУЯЗЫЧНЫЙ СЛОВАРЬ И ПЕРЕВОД (РУССКИЙ / ENGLISH)
           ========================================================================= */
        const i18nPlanner = {
            ru: {
                headerLogoTitle: 'Красноуфимск',
                headerLogoSub: 'Калькулятор и гид',
                navHome: 'На главную',
                navHomeFull: 'На главную страницу',
                mobileNavSectionsTitle: '📍 Быстрый переход по шагам:',
                mobileNavStep1: '1. Город отправления',
                mobileNavStep2: '2. Транспорт и билеты',
                mobileNavStep3: '3. Отель и параметры',
                mobileNavStep4: '4. Смета и программа тура',
                mobileNavWeather: 'Погода в Красноуфимске на 7 дней',
                weatherCityLabel: 'Красноуфимск',
                mobileSeasonTitle: '🎨 ВЫБОР ДИЗАЙНА (СЕЗОН):',
                seasonOptAuto: '🔄 Авто',
                seasonOptAutumn: '🍂 Осень',
                seasonOptWinter: '❄️ Зима',
                seasonOptSpring: '🌱 Весна',
                seasonOptSummer: '☀️ Лето',
                mobileSeasonAuto: '🔄 Авто',
                mobileSeasonAutumn: '🍂 Осень',
                mobileSeasonWinter: '❄️ Зима',
                mobileSeasonSpring: '🌱 Весна',
                mobileSeasonSummer: '☀️ Лето',
                heroBadge: 'Умный калькулятор путешествия • 2026',
                pageHeroTitle: 'Как добраться и спланировать поездку в Красноуфимск',
                pageHeroDesc: 'Выберите город отправления, транспортную связку и длительность поездки. Система покажет ориентировочное время в пути, примерную смету на дорогу, проживание и питание, а также составит рекомендуемую программу тура.',
                citySectionTitle: 'Шаг 1. Откуда вы отправляетесь?',
                transSectionTitle: 'Шаг 2. Выберите способ передвижения',
                transHint: '💡 Нажмите на подходящий вариант, чтобы применить его к смете',
                settingsSectionTitle: 'Шаг 3. Детали вашей поездки',
                labelDays: '📅 На сколько дней едете?',
                labelPersons: '👥 Количество человек?',
                labelHotel: '🏨 Проживание (в сутки):',
                hotelLocationNote: '«Центральная» — ближе к центру (ул. Рогозинниковых, 14); «Ковчег» — на ул. Спартака, 10, дальше от центра. Проверьте условия и цену каждого варианта.',
                labelFood: '🍽️ Питание в день на человека:',
                budgetTitle: 'Примерная смета поездки',
                budgetTotalLabel: 'Итоговый бюджет:',
                rowTransport: 'Дорога (туда-обратно):',
                rowHotel: 'Проживание (отель):',
                rowFood: 'Питание и кафе:',
                rowMuseums: 'Музеи и выставки:',
                rowSouvenirs: 'Сувениры и гостинцы:',
                btnNavigator: 'Построить маршрут в Яндекс.Картах',
                btnSchedules: 'Проверить расписание в Яндекс Расписаниях',
                programTitle: 'Рекомендуемая программа в Красноуфимске',
                weatherModalTitle: 'Погода в Красноуфимске',
                weatherCoords: 'Свердловская область • 56,6° с.ш., 57,8° в.д.',
                weatherOnlineBadge: '● Онлайн',
                weatherForecastTitle: 'Прогноз на 7 дней:',
                weatherBtnRefresh: 'Обновить',
                footerLinkHome: 'Главная страница',
                footerLinkTimeline: 'Лента времени',
                footerLinkSights: '30 объектов',
                footerLinkRoutes: 'Пешие гиды',
                footerLinkGuide: 'Памятка туриста',
                footerLinkQuiz: 'Викторина',
                footerCopy: '© 2026 «Красноуфимск: Сквозь эпохи». Выполнен в ходе индивидуального проекта.',
                footerLinkPrivacy: '🔒 Политика конфиденциальности и 152-ФЗ',
                footerLinkSources: '📚 Источники',
                daysOpt1: '1 день',
                daysOpt2: '2 дня',
                daysOpt3: '3 дня',
                daysOpt4: '4 дня',
                persOpt1: '1 чел.',
                persOpt2: '2 чел.',
                persOpt3: '3 чел.',
                persOpt4: '4 чел.',
                hotelZero: '🏠 У родных / без затрат (0 ₽)',
                hotelGuest: '🏡 Гостевой дом / Квартира (~1 600 ₽)',
                hotelStandard: '🏨 Гостиница «Центральная» / «Ковчег» (~2 800 ₽)',
                hotelComfort: '⭐ Комфорт / Отель с завтраком (~4 200 ₽)',
                foodSelf: '🛒 Готовим сами: продукты из магазина (~350 ₽)',
                foodEconomy: '☕ Эконом: выпечка, столовые (~500 ₽)',
                foodStandard: '🍽️ Стандарт: уютные кафе на Советской (~950 ₽)',
                foodGourmet: '🍷 Рестораны и уральская кухня (~1 600 ₽)',
                citySearchPlaceholder: 'Поиск города отправления (например: Москва, Новосибирск, Казань...)',
                cityNotFoundMsg: 'Город не найден. Выберите город из списка ниже или очистите поиск:',
                btnShareTrip: 'Поделиться сметой и ссылкой',
                btnShareTripFallback: 'Скопировать краткую смету и ссылку',
                btnDownloadPlannerPdf: 'Скачать план и смету (PDF)',
                legendTransport: 'Дорога',
                legendHotel: 'Жильё',
                legendFood: 'Еда',
                legendCulture: 'Досуг',
                transportDisclaimer: '⚠️ Время в пути и цены — предварительные оценки. Перед покупкой проверяйте тариф и расписание на вашу дату у перевозчика.',
                ariaOpenMobileMenu: 'Открыть мобильное меню',
                cookieNotice: 'Сайт сохраняет настройки и достижения в памяти браузера и обращается к внешним сервисам. Кнопка «Понятно» только скрывает уведомление. Подробнее — в политике конфиденциальности.',
                cookieAccept: 'Понятно',
                cookieInfo: 'Подробнее',
                checklistTitle: 'Чек-лист сборов в дорогу',
                checklistSubtitle: 'Список необходимых вещей с учётом сезона и транспорта в Красноуфимск:',
                geoSearchDivider: '🌍 Найденные города и населённые пункты:',
                searchingCities: 'Поиск по городам России и мира...',
                citySearchLabel: 'Город отправления',
                labelPersonsExact: 'Точное количество (1–20):',
                labelDaysExact: 'Точное количество (1–14):',
                skipLink: 'Перейти к выбору города',
                labelTripDate: '📆 Дата поездки:',
                tripDateNote: 'Без даты показаны базовые ориентиры. Выберите дату для расчёта сезонной поправки (транспорт ±3–10% и отель −5%…+10%). Реальные тарифы уточняйте при бронировании.',
                shareCopiedToast: 'Смета и план поездки скопированы в буфер обмена!',
                shareSuccessToast: 'Системное «Поделиться» завершено.',
                popularCitiesHeader: 'Города-миллионники России (быстрый выбор):',
                otherCitiesHintTitle: 'Другие города можно найти через поиск',
                otherCitiesHintDesc: 'Введите название города или посёлка в поле выше — поиск предложит найденные варианты. Для произвольного пункта калькулятор покажет оценку автомобильной дороги и не будет выдумывать рейсы.',
                otherCitiesRefineHint: '💡 Не нашли нужный пункт? Уточните написание города в строке поиска',
                plannerTzNote: '🕒 Местное время в Красноуфимске: Екатеринбург (МСК+2 / UTC+5)',
                btnCopySummary: 'Скопировать полную смету',
                btnPrintPlanner: 'Печать памятки',
                btnResetPlanner: '↺ Сбросить расчёт',
                summaryCopiedToast: 'Полная смета и программа скопированы!',
                resetPlannerToast: 'Параметры поездки сброшены по умолчанию',
                hubAirLabel: 'По воздуху',
                hubRailLabel: 'По железной дороге'
            },
            en: {
                headerLogoTitle: 'Krasnoufimsk',
                headerLogoSub: 'Calculator & Guide',
                navHome: 'Home',
                navHomeFull: 'To main portal',
                mobileNavSectionsTitle: '📍 Quick step navigation:',
                mobileNavStep1: '1. Departure city',
                mobileNavStep2: '2. Transport & tickets',
                mobileNavStep3: '3. Hotel & parameters',
                mobileNavStep4: '4. Budget & itinerary',
                mobileNavWeather: 'Krasnoufimsk 7-day weather',
                weatherCityLabel: 'Krasnoufimsk',
                mobileSeasonTitle: '🎨 DESIGN THEME (SEASON):',
                seasonOptAuto: '🔄 Auto',
                seasonOptAutumn: '🍂 Autumn',
                seasonOptWinter: '❄️ Winter',
                seasonOptSpring: '🌱 Spring',
                seasonOptSummer: '☀️ Summer',
                mobileSeasonAuto: '🔄 Auto',
                mobileSeasonAutumn: '🍂 Autumn',
                mobileSeasonWinter: '❄️ Winter',
                mobileSeasonSpring: '🌱 Spring',
                mobileSeasonSummer: '☀️ Summer',
                heroBadge: 'Smart Travel Calculator • 2026',
                pageHeroTitle: 'How to get to & plan your trip to Krasnoufimsk',
                pageHeroDesc: 'Select your departure city, transport mode, and length of stay. The system estimates travel time, approximate transport, accommodation and meal costs, and builds a recommended itinerary.',
                citySectionTitle: 'Step 1. Where are you departing from?',
                transSectionTitle: 'Step 2. Choose your transport mode',
                transHint: '💡 Click any option below to apply it to your trip estimate',
                settingsSectionTitle: 'Step 3. Your trip parameters',
                labelDays: '📅 Trip duration in days?',
                labelPersons: '👥 Number of travelers?',
                labelHotel: '🏨 Hotel stay (per night):',
                hotelLocationNote: 'Tsentralnaya is closer to the centre (14 Rogozinnikovykh St.); Kovcheg is farther away (10 Spartaka St.). Check each hotel’s conditions and price.',
                labelFood: '🍽️ Food & meals (day/pers):',
                budgetTitle: 'Estimated trip budget',
                budgetTotalLabel: 'Total estimated budget:',
                rowTransport: 'Transport (round-trip):',
                rowHotel: 'Accommodation (hotel):',
                rowFood: 'Food & dining:',
                rowMuseums: 'Museums & exhibitions:',
                rowSouvenirs: 'Souvenirs & treats:',
                btnNavigator: 'Build route in Yandex Maps',
                btnSchedules: 'Check the timetable in Yandex Schedules',
                programTitle: 'Recommended itinerary in Krasnoufimsk',
                weatherModalTitle: 'Weather in Krasnoufimsk',
                weatherCoords: 'Sverdlovsk Oblast • 56.6° N, 57.8° E',
                weatherOnlineBadge: '● Live',
                weatherForecastTitle: '7-day forecast:',
                weatherBtnRefresh: 'Refresh',
                footerLinkHome: 'Main page',
                footerLinkTimeline: 'Timeline',
                footerLinkSights: '30 places',
                footerLinkRoutes: 'Walking guides',
                footerLinkGuide: 'Tourist memo',
                footerLinkQuiz: 'Historical quiz',
                footerCopy: '© 2026 "Krasnoufimsk: Through the Ages". Completed as part of an individual project.',
                footerLinkPrivacy: '🔒 Privacy Policy & 152-FZ',
                footerLinkSources: '📚 Sources',
                daysOpt1: '1 day',
                daysOpt2: '2 days',
                daysOpt3: '3 days',
                daysOpt4: '4 days',
                persOpt1: '1 pers.',
                persOpt2: '2 pers.',
                persOpt3: '3 pers.',
                persOpt4: '4 pers.',
                hotelZero: '🏠 Staying with friends / no fee (0 ₽)',
                hotelGuest: '🏡 Guesthouse / Apartment (~1,600 ₽)',
                hotelStandard: '🏨 Hotel "Tsentralnaya" / "Kovcheg" (~2,800 ₽)',
                hotelComfort: '⭐ Comfort / Hotel with breakfast (~4,200 ₽)',
                foodSelf: '🛒 Self-catering: groceries from the shop (~350 ₽)',
                foodEconomy: '☕ Economy: bakeries, canteens (~500 ₽)',
                foodStandard: '🍽️ Standard: cozy cafes on Sovetskaya (~950 ₽)',
                foodGourmet: '🍷 Restaurants & Ural cuisine (~1,600 ₽)',
                citySearchPlaceholder: 'Search departure city (e.g. Moscow, Novosibirsk, Kazan...)',
                cityNotFoundMsg: 'City not found. Choose a city from suggestions below or clear search:',
                btnShareTrip: 'Share Budget & Link',
                btnShareTripFallback: 'Copy short estimate & link',
                btnDownloadPlannerPdf: 'Download Plan & Budget (PDF)',
                legendTransport: 'Travel',
                legendHotel: 'Stay',
                legendFood: 'Food',
                legendCulture: 'Culture',
                transportDisclaimer: '⚠️ Travel times and prices are preliminary estimates. Before buying, verify the fare and timetable for your date with the carrier.',
                ariaOpenMobileMenu: 'Open mobile menu',
                cookieNotice: 'This site stores settings and achievements in your browser and uses external services. The button only dismisses this notice. See the privacy policy for details.',
                cookieAccept: 'Got it',
                cookieInfo: 'Learn more',
                checklistTitle: 'Travel Packing Checklist',
                checklistSubtitle: 'Essential packing list tailored to season & travel mode:',
                geoSearchDivider: '🌍 Found cities & locations:',
                searchingCities: 'Searching cities worldwide...',
                citySearchLabel: 'Departure city',
                labelPersonsExact: 'Exact number (1–20):',
                labelDaysExact: 'Exact number (1–14):',
                skipLink: 'Skip to city selection',
                labelTripDate: '📆 Trip date:',
                tripDateNote: 'Without a date, base estimates are shown. Select a date for a seasonal estimate (±3–10% on fares and −5% to +10% on hotels). Check actual rates before booking.',
                shareCopiedToast: 'Trip itinerary and budget copied to clipboard!',
                shareSuccessToast: 'System share completed.',
                popularCitiesHeader: 'Russian million-plus cities (quick select):',
                otherCitiesHintTitle: 'Other cities can be found via search',
                otherCitiesHintDesc: 'Type a city or town name into the search bar above to see matching places. For an arbitrary place, the calculator shows a road-distance estimate only and does not invent services.',
                otherCitiesRefineHint: '💡 Looking for another location? Try refining the city name above',
                plannerTzNote: '🕒 Local time in Krasnoufimsk: Yekaterinburg (MSK+2 / UTC+5)',
                btnCopySummary: 'Copy full estimate',
                btnPrintPlanner: 'Print guide',
                btnResetPlanner: '↺ Reset estimate',
                summaryCopiedToast: 'Full estimate and itinerary copied!',
                resetPlannerToast: 'Trip settings reset to defaults',
                hubAirLabel: 'By air',
                hubRailLabel: 'By rail'
            }
        };

        function applyLanguage(lang, options = {}) {
            currentLang = (lang === 'en') ? 'en' : 'ru';
            document.documentElement.lang = currentLang;
            window.dispatchEvent(new CustomEvent('kuf:language-change', { detail: { lang: currentLang } }));
            document.title = (currentLang === 'en')
                ? 'Trip Planner — Krasnoufimsk: Through the Ages'
                : 'Планировщик поездки — Красноуфимск: Сквозь эпохи';
            safeStorageSet('krasnoufimsk_lang', currentLang);
            // SEO: не превращаем чистый /planner.html в /planner.html?lang=... при загрузке.
            if (options && options.updateUrl) {
                try { const u = new URL(window.location.href); u.searchParams.set('lang', currentLang); history.replaceState(null, '', u); } catch (e) {}
            }
            const localizedMeta = currentLang === 'en'
                ? { title: 'Trip Planner — Krasnoufimsk: Through the Ages', description: 'Trip planner for Krasnoufimsk: estimated car, train and bus routes, budget, hotels, meals and a day-by-day programme. Check timetables and fares for your travel date.', ogDescription: 'Estimate the journey to Krasnoufimsk, the budget and a tour programme; verify timetables and fares for your date.', locale: 'en_US', url: 'https://krasnoufimsk-history.site/planner.html' }
                : { title: 'Планировщик поездки — Красноуфимск: Сквозь эпохи', description: 'Планировщик поездки в Красноуфимск: ориентировочные маршруты на авто, поезде и автобусе, оценка бюджета, гостиниц, питания и программа тура. Расписания и тарифы проверяйте на дату поездки.', ogDescription: 'Оцените дорогу до Красноуфимска, бюджет и программу поездки; расписания и тарифы проверяйте на дату.', locale: 'ru_RU', url: 'https://krasnoufimsk-history.site/planner.html' };
            const setMeta = (selector, value) => { const el = document.querySelector(selector); if (el) el.setAttribute('content', value); };
            setMeta('meta[name="description"]', localizedMeta.description);
            setMeta('meta[property="og:title"]', localizedMeta.title);
            setMeta('meta[property="og:description"]', localizedMeta.ogDescription);
            setMeta('meta[property="og:url"]', localizedMeta.url);
            setMeta('meta[property="og:locale"]', localizedMeta.locale);
            setMeta('meta[name="twitter:title"]', localizedMeta.title);
            setMeta('meta[name="twitter:description"]', localizedMeta.ogDescription);
            const canonical = document.getElementById('canonical-url'); if (canonical) canonical.href = localizedMeta.url;
            const dict = i18nPlanner[currentLang] || i18nPlanner.ru;

            // Поле поиска городов
            const searchInput = document.getElementById('city-search-input');
            if (searchInput) {
                searchInput.placeholder = dict.citySearchPlaceholder;
            }

            // Кнопка переключения языка
            const langBtnLabel = document.getElementById('lang-btn-label');
            if (langBtnLabel) langBtnLabel.textContent = (currentLang === 'ru') ? 'EN' : 'RU';
            const langBtn = document.getElementById('btn-lang-toggle');
            if (langBtn) {
                langBtn.setAttribute('aria-label', (currentLang === 'ru') ? 'Переключить на английский' : 'Switch to Russian');
                langBtn.setAttribute('title', (currentLang === 'ru') ? 'Переключить на английский' : 'Switch to Russian');
            }

            // Web Share is not available in every browser or on file://. Never label
            // its clipboard fallback as a completed native share; distinguish the
            // short share payload from the full estimate copied by the next button.
            const shareLabel = document.querySelector('#btn-share-trip [data-lang]');
            if (shareLabel) shareLabel.setAttribute('data-lang', typeof navigator.share === 'function' ? 'btnShareTrip' : 'btnShareTripFallback');

            // Переводим все элементы с data-lang
            document.querySelectorAll('[data-lang]').forEach(el => {
                const key = el.getAttribute('data-lang');
                if (dict[key]) {
                    if (dict[key].includes('<span')) {
                        el.innerHTML = dict[key];
                    } else {
                        el.textContent = dict[key];
                    }
                }
            });

            // Переводим атрибуты aria-label с data-lang-aria
            document.querySelectorAll('[data-lang-aria]').forEach(el => {
                const k = el.getAttribute('data-lang-aria');
                if (dict[k]) el.setAttribute('aria-label', dict[k]);
            });

            const setPlannerAria = (selector, ruText, enText) => document.querySelectorAll(selector).forEach(el => { el.setAttribute('aria-label', currentLang === 'en' ? enText : ruText); if (el.hasAttribute('title')) el.setAttribute('title', currentLang === 'en' ? enText : ruText); });
            setPlannerAria('#weather-pill', 'Открыть прогноз погоды в Красноуфимске на 7 дней', 'Open the 7-day weather forecast for Krasnoufimsk');
            setPlannerAria('.logo-group', 'Перейти на главную страницу', 'Go to the main page');
            setPlannerAria('.btn-home-pill', 'Вернуться на главный портал города', 'Return to the main city guide');
            setPlannerAria('#btn-season-toggle', 'Выбрать сезонное оформление (дизайн)', 'Choose a seasonal theme');
            setPlannerAria('#btn-back-to-top', 'Вернуться к началу страницы', 'Back to top');
            // У weather row accessible name формируется из актуальных видимых текста
            // и температуры; title сохраняет дополнительное пояснение.
            setPlannerAria('#btn-theme-toggle', 'Сменить тему оформления', 'Toggle colour theme');
            setPlannerAria('#mobile-nav-panel', 'Мобильная навигация', 'Mobile navigation');
            const mobileWeatherRow = document.querySelector('.mobile-weather-row');
            if (mobileWeatherRow) mobileWeatherRow.setAttribute('title', currentLang === 'en' ? 'Open the detailed 7-day forecast' : 'Открыть подробный прогноз на 7 дней');
            setPlannerAria('#city-search-dropdown', 'Города отправления', 'Departure cities');
            setPlannerAria('#hotel-select', 'Проживание', 'Accommodation');
            setPlannerAria('#food-select', 'Питание', 'Meals');
            setPlannerAria('#city-search-clear-btn', 'Очистить поиск', 'Clear search');
            setPlannerAria('#btn-close-weather', 'Закрыть окно погоды', 'Close weather dialog');
            // E2 (WCAG 2.5.3): доступное имя должно содержать видимый текст (логотип, «EN», температура)
            if (typeof window.syncAccessibleNames === 'function') window.syncAccessibleNames();

            // Кнопка даты поездки и открытый календарь следуют за языком интерфейса
            if (typeof updateTripDateButtonText === 'function') updateTripDateButtonText();
            const tripCalEl = document.getElementById('trip-calendar');
            if (tripCalEl && !tripCalEl.hidden && typeof renderTripCalendar === 'function') renderTripCalendar();

            // Если в строке поиска указано имя выбранного города, обновляем его под язык
            const curSelectedCity = CITIES_DATA.find(c => c.id === currentCityId);
            const prevCityNames = curSelectedCity ? [curSelectedCity.name.ru, curSelectedCity.name.en] : [];
            if (curSelectedCity && curSelectedCity.isDynamic) {
                if (curSelectedCity.regionByLang && curSelectedCity.regionByLang[currentLang]) {
                    curSelectedCity.region = curSelectedCity.regionByLang[currentLang];
                }
                resolveDynamicCityTranslation(curSelectedCity, currentLang);
            }
            if (searchInput && searchInput.value && curSelectedCity) {
                if (prevCityNames.includes(searchInput.value.trim())) {
                    searchInput.value = curSelectedCity.name[currentLang] || curSelectedCity.name.ru;
                }
            }

            // Кнопки дней
            const dayBtns = document.querySelectorAll('.setting-btn[data-type="days"]');
            if (dayBtns.length >= 4) {
                dayBtns[0].textContent = dict.daysOpt1;
                dayBtns[1].textContent = dict.daysOpt2;
                dayBtns[2].textContent = dict.daysOpt3;
                dayBtns[3].textContent = dict.daysOpt4;
            }

            // Кнопки количества человек
            const persBtns = document.querySelectorAll('.setting-btn[data-type="persons"]');
            if (persBtns.length >= 4) {
                persBtns[0].textContent = dict.persOpt1;
                persBtns[1].textContent = dict.persOpt2;
                persBtns[2].textContent = dict.persOpt3;
                persBtns[3].textContent = dict.persOpt4;
            }

            // Опции отелей
            const hotelSelect = document.getElementById('hotel-select');
            if (hotelSelect && hotelSelect.options.length >= 4) {
                hotelSelect.options[0].textContent = dict.hotelZero;
                hotelSelect.options[1].textContent = dict.hotelGuest;
                hotelSelect.options[2].textContent = dict.hotelStandard;
                hotelSelect.options[3].textContent = dict.hotelComfort;
            } else if (hotelSelect && hotelSelect.options.length >= 3) {
                hotelSelect.options[0].textContent = dict.hotelGuest;
                hotelSelect.options[1].textContent = dict.hotelStandard;
                hotelSelect.options[2].textContent = dict.hotelComfort;
            }

            // Опции питания
            const foodSelect = document.getElementById('food-select');
            if (foodSelect && foodSelect.options.length >= 3) {
                foodSelect.options[0].textContent = dict.foodSelf;
                foodSelect.options[1].textContent = dict.foodEconomy;
                foodSelect.options[2].textContent = dict.foodStandard;
                foodSelect.options[3].textContent = dict.foodGourmet;
            }

            // Обновляем кастомные выпадающие списки (отель и питание)
            if (typeof updateCustomSelectLabels === 'function') {
                updateCustomSelectLabels();
            }

            // Метки погоды
            const feelsLbl = document.getElementById('weather-hero-feels-label');
            if (feelsLbl) feelsLbl.textContent = (currentLang === 'en') ? 'Feels like' : 'Ощущается как';
            const lblWind = document.getElementById('lbl-wind');
            if (lblWind) lblWind.textContent = (currentLang === 'en') ? '💨 Wind' : '💨 Ветер';
            const lblHum = document.getElementById('lbl-humidity');
            if (lblHum) lblHum.textContent = (currentLang === 'en') ? '💧 Humidity' : '💧 Влажность';
            const lblPrecip = document.getElementById('lbl-precip');
            if (lblPrecip) lblPrecip.textContent = (currentLang === 'en') ? '🌧️ Precipitation' : '🌧️ Осадки';
            const lblPress = document.getElementById('lbl-pressure');
            if (lblPress) lblPress.textContent = (currentLang === 'en') ? '⏱️ Pressure' : '⏱️ Давление';

            // Названия в меню сезона
            const savedSeason = safeStorageGet('krasnoufimsk_season', 'auto');
            applySeason(savedSeason, false);

            // Обновляем отображение погоды под текущий язык
            if (typeof updateWeatherDisplay === 'function') {
                updateWeatherDisplay(currentLang);
            }

            // Перерендериваем города и смету под текущий язык
            renderCitySelectors();
            updateCityView(currentCityId);
            updateTripDateNote();
            if (plannerInitComplete && typeof renderPlannerPrintSheet === 'function') {
                renderPlannerPrintSheet();
            }
        }

        /* =========================================================================
           3. ИНИЦИАЛИЗАЦИЯ ПРИЛОЖЕНИЯ
           ========================================================================= */
        function acceptPlannerNotice() {
            safeStorageSet('kuf_cookie_consent', 'accepted');
            const banner = document.getElementById('cookie-banner');
            if (banner) banner.style.display = 'none';
            document.body.classList.remove('planner-notice-visible');
        }

        function initPlannerNotice() {
            const banner = document.getElementById('cookie-banner');
            if (banner && !safeStorageGet('kuf_cookie_consent', null)) {
                banner.style.display = 'flex';
                document.body.classList.add('planner-notice-visible');
            }
        }

        const PLANNER_DRAFT_KEY = 'kuf_planner_state_v1';
        let plannerInitComplete = false;

        function savePlannerDraft() {
            if (!plannerInitComplete) return;
            const city = CITIES_DATA.find(c => c.id === currentCityId);
            const payload = {
                cityId: currentCityId,
                tr: selectedTransportIndex,
                days: tripDays,
                pers: tripPersons,
                date: tripDate || '',
                hotel: hotelCostPerNight,
                food: foodCostPerDayPerPerson,
                dynamicCity: (city && city.isDynamic) ? {
                    id: city.geoId,
                    name: city.name[currentLang] || city.name.ru,
                    nameRu: city.name.ru,
                    nameEn: city.name.en,
                    latitude: city.lat,
                    longitude: city.lon,
                    country: city.country || '',
                    country_code: city.country_code || '',
                    admin1: city.region || ''
                } : null
            };
            safeStorageSet(PLANNER_DRAFT_KEY, JSON.stringify(payload));
        }

        // Страховка: перед перезагрузкой/закрытием страницы (в том числе автообновлением
        // при выходе новой версии) сохраняем черновик, чтобы выбор городов, дат и настроек не пропал.
        window.addEventListener('pagehide', function () { try { savePlannerDraft(); } catch (e) {} });
        document.addEventListener('visibilitychange', function () {
            if (document.visibilityState === 'hidden') { try { savePlannerDraft(); } catch (e) {} }
        });

        function syncControlSelectionsUI() {
            document.querySelectorAll('.setting-btn[data-type="days"]').forEach(btn => {
                btn.classList.toggle('active', parseInt(btn.getAttribute('data-val'), 10) === tripDays);
            });
            document.querySelectorAll('.setting-btn[data-type="persons"]').forEach(btn => {
                btn.classList.toggle('active', parseInt(btn.getAttribute('data-val'), 10) === tripPersons);
            });
            const exactDays = document.getElementById('days-exact-input');
            if (exactDays) exactDays.value = String(tripDays);
            const exactPersons = document.getElementById('persons-exact-input');
            if (exactPersons) exactPersons.value = String(tripPersons);
            const hiddenDate = document.getElementById('trip-date-input');
            if (hiddenDate) hiddenDate.value = tripDate || '';
            updateTripDateButtonText();
            updateTripDateNote();

            [['hotel', hotelCostPerNight], ['food', foodCostPerDayPerPerson]].forEach(([type, val]) => {
                const sel = document.getElementById(type + '-select');
                if (sel) sel.value = String(val);
                const menu = document.getElementById(type + '-menu');
                if (menu) {
                    menu.querySelectorAll('.custom-select-option').forEach(opt => {
                        const match = parseInt(opt.getAttribute('data-val'), 10) === val;
                        opt.classList.toggle('selected', match);
                        opt.setAttribute('aria-selected', match ? 'true' : 'false');
                    });
                }
            });
            updateCustomSelectLabels();
        }

        function restorePlannerState() {
            let appliedFromUrl = false;
            try {
                const sp = new URLSearchParams(window.location.search);
                const hasUrlPreset = ['city', 'days', 'pers', 'hotel', 'food', 'date', 'tr'].some(k => sp.has(k));
                if (hasUrlPreset) {
                    const qDays = parseInt(sp.get('days'), 10);
                    if (Number.isFinite(qDays)) tripDays = Math.max(1, Math.min(14, qDays));

                    const qPers = parseInt(sp.get('pers'), 10);
                    if (Number.isFinite(qPers)) tripPersons = Math.max(1, Math.min(20, qPers));

                    const qHotel = parseInt(sp.get('hotel'), 10);
                    if ([0, 1600, 2800, 4200].includes(qHotel)) hotelCostPerNight = qHotel;

                    const qFood = parseInt(sp.get('food'), 10);
                    if ([500, 950, 1600].includes(qFood)) foodCostPerDayPerPerson = qFood;

                    const qDate = sp.get('date') || '';
                    if (/^\d{4}-\d{2}-\d{2}$/.test(qDate)) {
                        const parsedDate = parseIsoLocal(qDate);
                        if (parsedDate && toIsoLocal(parsedDate) === qDate) tripDate = qDate;
                    }

                    const qCity = sp.get('city') || '';
                    if (CITIES_DATA.some(c => c.id === qCity)) {
                        currentCityId = qCity;
                        appliedFromUrl = true;
                    } else if (/^geo_[0-9]{1,15}$/.test(qCity)) {
                        const lat = Number(sp.get('clat'));
                        const lon = Number(sp.get('clon'));
                        const cname = String(sp.get('cname') || '').trim().slice(0, 80);
                        if (cname && Number.isFinite(lat) && Math.abs(lat) <= 90 && Number.isFinite(lon) && Math.abs(lon) <= 180) {
                            const geoId = Number(qCity.slice(4));
                            const geoObj = {
                                id: geoId,
                                name: cname,
                                latitude: lat,
                                longitude: lon,
                                country: '',
                                country_code: String(sp.get('cc') || '').replace(/[^a-zA-Z]/g, '').toUpperCase().slice(0, 2),
                                admin1: String(sp.get('creg') || '').trim().slice(0, 80)
                            };
                            const dynCity = createDynamicCity(geoObj, currentLang === 'en' ? 'en' : 'ru');
                            const idx = CITIES_DATA.findIndex(c => c.id === dynCity.id);
                            if (idx === -1) CITIES_DATA.unshift(dynCity);
                            else CITIES_DATA[idx] = dynCity;
                            resolveDynamicCityTranslation(dynCity, currentLang === 'en' ? 'ru' : 'en');
                            currentCityId = dynCity.id;
                            appliedFromUrl = true;
                        }
                    }

                    const qTr = parseInt(sp.get('tr'), 10);
                    if (Number.isFinite(qTr) && qTr >= 0) selectedTransportIndex = qTr;
                    appliedFromUrl = true;
                }
            } catch (e) {}

            if (!appliedFromUrl) {
                try {
                    const raw = safeStorageGet(PLANNER_DRAFT_KEY, null);
                    if (raw) {
                        const saved = JSON.parse(raw);
                        if (saved && typeof saved === 'object') {
                            if (Number.isFinite(Number(saved.days))) tripDays = Math.max(1, Math.min(14, Math.trunc(Number(saved.days))));
                            if (Number.isFinite(Number(saved.pers))) tripPersons = Math.max(1, Math.min(20, Math.trunc(Number(saved.pers))));
                            if ([0, 1600, 2800, 4200].includes(Number(saved.hotel))) hotelCostPerNight = Number(saved.hotel);
                            if ([500, 950, 1600].includes(Number(saved.food))) foodCostPerDayPerPerson = Number(saved.food);
                            if (typeof saved.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(saved.date)) {
                                const pd = parseIsoLocal(saved.date);
                                if (pd && toIsoLocal(pd) === saved.date) tripDate = saved.date;
                            }
                            if (saved.cityId && CITIES_DATA.some(c => c.id === saved.cityId)) {
                                currentCityId = saved.cityId;
                            } else if (saved.dynamicCity && /^[0-9]{1,15}$/.test(String(saved.dynamicCity.id)) && saved.dynamicCity.name) {
                                const dc = saved.dynamicCity;
                                const geoObj = {
                                    id: Number(dc.id),
                                    name: String(dc.name).slice(0, 160),
                                    latitude: Number(dc.latitude),
                                    longitude: Number(dc.longitude),
                                    country: String(dc.country || '').slice(0, 160),
                                    country_code: String(dc.country_code || '').toUpperCase().slice(0, 4),
                                    admin1: String(dc.admin1 || '').slice(0, 160)
                                };
                                if (Number.isFinite(geoObj.latitude) && Number.isFinite(geoObj.longitude)) {
                                    const dynCity = createDynamicCity(geoObj, currentLang === 'en' ? 'en' : 'ru');
                                    if (dc.nameRu) dynCity.name.ru = String(dc.nameRu).slice(0, 160);
                                    if (dc.nameEn) dynCity.name.en = String(dc.nameEn).slice(0, 160);
                                    const idx = CITIES_DATA.findIndex(c => c.id === dynCity.id);
                                    if (idx === -1) CITIES_DATA.unshift(dynCity);
                                    else CITIES_DATA[idx] = dynCity;
                                    currentCityId = dynCity.id;
                                }
                            }
                            if (Number.isFinite(Number(saved.tr)) && Number(saved.tr) >= 0) {
                                selectedTransportIndex = Math.trunc(Number(saved.tr));
                            }
                        }
                    }
                } catch (e) {}
            }

            syncControlSelectionsUI();
        }

        function initApp() {
            // Тема (светлая / тёмная) через общий shared.js
            initSharedTheme({
                darkClass: 'dark-mode',
                btnElId: 'btn-theme-toggle',
                iconElId: 'theme-btn-icon',
                defaultTheme: 'light',
                respectMobilePrefersDark: true
            });

            // Дизайн (сезон года)
            const savedSeason = safeStorageGet('krasnoufimsk_season', 'auto');
            applySeason(savedSeason, false);

            // Язык: ?lang=ru|en имеет приоритет над сохранённым выбором.
            let queryLang = null;
            try { queryLang = new URLSearchParams(window.location.search).get('lang'); } catch (e) {}
            const savedLang = (queryLang === 'ru' || queryLang === 'en') ? queryLang : safeStorageGet('krasnoufimsk_lang', 'ru');
            currentLang = (savedLang === 'en') ? 'en' : 'ru';
            restorePlannerState();
            const restoredTransportIdx = selectedTransportIndex;
            applyLanguage(currentLang);
            initPlannerNotice();

            // Загрузка живой погоды для Красноуфимска
            fetchKrasnoufimskWeather();

            // Инициализация выбранного города (или восстановленного из URL/localStorage)
            selectCity(currentCityId || 'ekb', restoredTransportIdx);
            plannerInitComplete = true;
            savePlannerDraft();
            renderPlannerPrintSheet();
            window.addEventListener('beforeprint', renderPlannerPrintSheet);
            // Печать не должна уводить страницу к началу: как на главной,
            // возвращаем позицию прокрутки после закрытия диалога печати.
            window.addEventListener('beforeprint', function () {
                if (typeof window.__kufScrollY === 'undefined') window.__kufScrollY = window.scrollY;
            });
            window.addEventListener('afterprint', function () {
                if (typeof window.__kufScrollY === 'number') {
                    window.scrollTo(0, window.__kufScrollY);
                    window.__kufScrollY = undefined;
                }
            });

            // Плавное появление секций и карточек при скролле (Scroll Reveal)
            initScrollReveal();

            // Обработчики кнопок шапки (тема привязана через initSharedTheme)

            const langBtn = document.getElementById('btn-lang-toggle');
            if (langBtn) langBtn.addEventListener('click', toggleLanguage);

            const mobileBtn = document.getElementById('btn-mobile-menu');
            const mobilePanel = document.getElementById('mobile-nav-panel');
            if (mobileBtn && mobilePanel) {
                mobileBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const isOpen = mobilePanel.classList.toggle('show');
                    mobileBtn.setAttribute('aria-expanded', String(isOpen));
                });
            }

            bindPlannerEvents();

            // Закрытие выпадающего меню сезона, поиска, мобильной панели и кастомных списков при клике вне их
            document.addEventListener('click', (e) => {
                if (mobilePanel && mobilePanel.classList.contains('show')) {
                    if (!mobilePanel.contains(e.target) && !mobileBtn?.contains(e.target)) {
                        closeMobilePanel();
                    }
                }
                const wrap = document.getElementById('season-dropdown-wrap');
                if (wrap && !wrap.contains(e.target)) {
                    closeSeasonMenu(false);
                }
                const citySearchWrap = document.querySelector('.city-search-container');
                const cityDropdown = document.getElementById('city-search-dropdown');
                if (citySearchWrap && cityDropdown && !citySearchWrap.contains(e.target)) {
                    leaveCitySearch();
                }
                const hotelWrap = document.getElementById('hotel-custom-wrap');
                if (hotelWrap && !hotelWrap.contains(e.target) && closeCustomSelect('hotel', false)) {
                    syncCustomSelectAria();
                }
                const foodWrap = document.getElementById('food-custom-wrap');
                if (foodWrap && !foodWrap.contains(e.target) && closeCustomSelect('food', false)) {
                    syncCustomSelectAria();
                }
            });

            // Автоматическое закрытие мобильного меню при переходе на экран ПК
            window.addEventListener('resize', () => {
                if (window.innerWidth > 768 && mobilePanel) {
                    closeMobilePanel();
                }
            });
        }

        function closeMobilePanel(restoreFocus = false) {
            const panel = document.getElementById('mobile-nav-panel');
            const button = document.getElementById('btn-mobile-menu');
            if (panel) panel.classList.remove('show');
            if (button) {
                button.setAttribute('aria-expanded', 'false');
                if (restoreFocus) button.focus({ preventScroll: true });
            }
        }



        function toggleLanguage() {
            currentLang = (currentLang === 'ru') ? 'en' : 'ru';
            safeStorageSet('krasnoufimsk_lang', currentLang);
            applyLanguage(currentLang, { updateUrl: true });
            fetchKrasnoufimskWeather();
        }

        /* =========================================================================
           3.1. МОДУЛЬ ВЫБОРА ДИЗАЙНА (СЕЗОН ГОДА)
           ========================================================================= */

        function closeSeasonMenu(restoreFocus = false) {
            const menu = document.getElementById('season-dropdown-menu');
            const toggle = document.getElementById('btn-season-toggle');
            const wasOpen = !!(menu && menu.classList.contains('show'));
            const focusInside = !!(wasOpen && menu && document.activeElement && menu.contains(document.activeElement));
            if (menu) menu.classList.remove('show');
            if (toggle) {
                toggle.setAttribute('aria-expanded', 'false');
                if (restoreFocus && wasOpen && (focusInside || document.activeElement === toggle)) {
                    toggle.focus();
                }
            }
            return wasOpen;
        }

        function toggleSeasonMenu(e) {
            if (e) e.stopPropagation();
            const menu = document.getElementById('season-dropdown-menu');
            const toggle = document.getElementById('btn-season-toggle');
            if (!menu) return;
            const isOpen = menu.classList.toggle('show');
            if (toggle) toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        }

        function applySeason(season, save = true) {
            let actualSeason = season;
            if (season === 'auto') {
                actualSeason = getNaturalSeason();
            }
            const seasonChanged = !document.body.classList.contains('season-' + actualSeason);
            if (seasonChanged) {
                if (typeof window.kufBeginInstantVisualSwitch === 'function') {
                    window.kufBeginInstantVisualSwitch('season-switching');
                }
                document.body.classList.remove('season-winter', 'season-spring', 'season-summer', 'season-autumn');
                document.body.classList.add('season-' + actualSeason);
            }

            if (save) {
                safeStorageSet('krasnoufimsk_season', season);
            }

            const seasonLabels = {
                autumn: { ru: 'Осень', en: 'Autumn', icon: '🍂' },
                winter: { ru: 'Зима', en: 'Winter', icon: '❄️' },
                spring: { ru: 'Весна', en: 'Spring', icon: '🌱' },
                summer: { ru: 'Лето', en: 'Summer', icon: '☀️' }
            };
            const currentInfo = seasonLabels[actualSeason] || seasonLabels.autumn;
            const isAutoSeason = season === 'auto';
            const btnIcon = document.getElementById('season-btn-icon');
            const btnLabel = document.getElementById('season-btn-label');
            const btnToggle = document.getElementById('btn-season-toggle');
            if (btnIcon) btnIcon.textContent = isAutoSeason ? '🔄' : currentInfo.icon;
            if (btnLabel) btnLabel.textContent = isAutoSeason ? (currentLang === 'en' ? 'Auto' : 'Авто') : (currentInfo[currentLang] || currentInfo.ru);
            if (btnToggle) {
                const actualLabel = currentInfo[currentLang] || currentInfo.ru;
                btnToggle.title = isAutoSeason
                    ? (currentLang === 'en' ? `Seasonal theme: Auto (currently ${actualLabel})` : `Сезонная тема: Авто (сейчас применена «${actualLabel}»)`)
                    : (currentLang === 'en' ? `Seasonal theme: ${actualLabel}` : `Сезонная тема: «${actualLabel}»`);
            }

            // Активный пункт в меню шапки и кнопки в мобильном меню показывают именно выбранный режим,
            // а не календарный сезон, который режим «Авто» применил к оформлению.
            document.querySelectorAll('.season-menu-item, .season-chip-btn').forEach(btn => {
                const isSelected = btn.getAttribute('data-season') === season;
                btn.classList.toggle('active', isSelected);
                btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
            });

            // Закрываем меню в шапке
            closeSeasonMenu(false);

            // Обновляем чек-лист сборов в дорогу и лист для печати под новый сезон
            if (typeof renderChecklist === 'function') {
                renderChecklist();
            }
            if (plannerInitComplete && typeof renderPlannerPrintSheet === 'function') {
                renderPlannerPrintSheet();
            }
        }


        // Поддержка закрытия модальных окон и меню по клавише Escape
        document.addEventListener('keydown', function (e) {
            if (e.key !== 'Escape') return;
            closeWeatherModal();
            if (typeof closeMobilePanel === 'function') closeMobilePanel();
            closeSeasonMenu(true);
            const cityDropdown = document.getElementById('city-search-dropdown');
            if (cityDropdown && cityDropdown.classList.contains('show')) {
                const searchInput = document.getElementById('city-search-input');
                const insideSearch = !!(searchInput && (document.activeElement === searchInput || cityDropdown.contains(document.activeElement)));
                leaveCitySearch();
                if (insideSearch && document.activeElement !== searchInput) searchInput.focus();
                if (insideSearch) searchInput.select();
            }
            const hotelClosed = closeCustomSelect('hotel', true);
            const foodClosed = closeCustomSelect('food', true);
            if (hotelClosed || foodClosed) syncCustomSelectAria();
            closeTripCalendar(true);
        });

        /* =========================================================================
           4. РЕНДЕР СЕЛЕКТОРОВ ГОРОДОВ И ЖИВОЙ ПОИСК (ВКЛЮЧАЯ GEOCODING API)
           ========================================================================= */
        let geoSearchTimer = null;
        let geoAbortController = null;
        let geoSearchGeneration = 0;
        let externalGeoResults = [];
        let isGeoSearching = false;
        let geoSearchFailed = false;          // сервис поиска недоступен: это не «город не найден»
        let geoDestinationMatched = false;    // в запросе сам Красноуфимск, то есть пункт назначения
        let cityOptionCursor = -1;            // строка списка, выбранная стрелками

        // v2: в прежнем кэше ответы сохранены без городов-тёзок.
        const GEOCODING_CACHE_KEY = 'kuf_geocoding_cache_v2';
        try { localStorage.removeItem('kuf_geocoding_cache_v1'); } catch (err) { /* хранилище недоступно */ }
        const GEOCODING_CACHE_LIMIT = 40;
        const GEOCODING_CACHE_MAX_AGE = 90 * 24 * 60 * 60 * 1000;

        function normalizeGeoCacheKey(query, lang) {
            return `${lang === 'en' ? 'en' : 'ru'}:${String(query || '').trim().toLocaleLowerCase().replace(/\s+/g, ' ')}`;
        }

        function readGeocodingCache() {
            try {
                const parsed = JSON.parse(safeStorageGet(GEOCODING_CACHE_KEY, '{}'));
                return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
            } catch (err) {
                return {};
            }
        }

        function normalizeGeoResult(item) {
            if (!item || !/^[0-9]{1,15}$/.test(String(item.id)) || typeof item.name !== 'string' || !item.name.trim()) return null;
            const id = Number(item.id);
            const latitude = Number(item.latitude);
            const longitude = Number(item.longitude);
            if (!Number.isSafeInteger(id) || id <= 0 || !Number.isFinite(latitude) || Math.abs(latitude) > 90 || !Number.isFinite(longitude) || Math.abs(longitude) > 180) return null;
            return {
                id,
                name: item.name.trim().slice(0, 160),
                latitude,
                longitude,
                country: String(item.country || '').slice(0, 160),
                country_code: String(item.country_code || '').trim().toUpperCase().slice(0, 4),
                // Сервис пишет «Мурманская Область»; по-русски слово «область» со строчной.
                admin1: String(item.admin1 || '').slice(0, 160).replace(/ (Область|Край|Район)$/, word => word.toLowerCase())
            };
        }

        // Город уже есть в списке. Одного названия мало: Ревда есть в Свердловской и
        // Мурманской областях, поэтому тёзок сравниваем по номеру или по расстоянию.
        function isCityAlreadyListed(item) {
            const name = item.name.toLowerCase();
            return CITIES_DATA.some(c => {
                if (c.isDynamic) return c.id === 'geo_' + item.id;
                return ((c.name.ru || '').toLowerCase() === name || (c.name.en || '').toLowerCase() === name)
                    && calculateHaversineKm(item.latitude, item.longitude, c.lat, c.lon) <= 40;
            });
        }

        function getCachedGeoResults(query, lang) {
            const cache = readGeocodingCache();
            const entry = cache[normalizeGeoCacheKey(query, lang)];
            if (!entry || !Array.isArray(entry.results)) return null;
            const timestamp = Number(entry.timestamp);
            if (!Number.isFinite(timestamp) || timestamp > Date.now() + 5 * 60 * 1000 || timestamp < Date.now() - GEOCODING_CACHE_MAX_AGE) return null;
            return entry.results
                .map(normalizeGeoResult)
                .filter(item => item && !isCityAlreadyListed(item))
                .slice(0, 6);
        }

        function saveGeoResults(query, lang, results) {
            const normalizedResults = (Array.isArray(results) ? results : [])
                .map(normalizeGeoResult)
                .filter(Boolean)
                .slice(0, 6);
            const cache = readGeocodingCache();
            cache[normalizeGeoCacheKey(query, lang)] = {
                timestamp: Date.now(),
                results: normalizedResults
            };
            Object.keys(cache)
                .sort((a, b) => Number(cache[b].timestamp || 0) - Number(cache[a].timestamp || 0))
                .slice(GEOCODING_CACHE_LIMIT)
                .forEach(key => delete cache[key]);
            safeStorageSet(GEOCODING_CACHE_KEY, JSON.stringify(cache));
        }

        // Расчёт ориентировочной автодороги (~1.4× прямой, calculateHaversineKm определена в начале бандла)
        function estimateDynamicRoadKm(straightKm) {
            return Math.max(15, Math.round(straightKm * 1.4));
        }

        const geoTranslatedNamesCache = {};
        const geoTranslationInFlight = new Set();

        function transliterateRuToLat(text) {
            if (!text || !/[А-Яа-яЁё]/.test(text)) return text;
            const singleMap = {
                'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd', 'ж': 'zh', 'з': 'z',
                'и': 'i', 'й': 'y', 'к': 'k', 'л': 'l', 'м': 'm', 'н': 'n', 'о': 'o',
                'п': 'p', 'р': 'r', 'с': 's', 'т': 't', 'у': 'u', 'ф': 'f', 'х': 'kh',
                'ц': 'ts', 'ч': 'ch', 'ш': 'sh', 'щ': 'shch', 'ъ': '', 'ы': 'y', 'ь': '',
                'э': 'e', 'ю': 'yu', 'я': 'ya', 'ё': 'yo'
            };
            const vowelsAndSigns = /[аеёиоуыэюяьъ]/i;
            let out = '';
            for (let i = 0; i < text.length; i++) {
                const ch = text[i];
                const low = ch.toLowerCase();
                let mapped = null;
                if (low === 'е') {
                    const prev = i > 0 ? text[i - 1] : '';
                    const isSoftStart = i === 0 || !/[А-Яа-яЁё]/.test(prev) || vowelsAndSigns.test(prev);
                    mapped = isSoftStart ? 'ye' : 'e';
                } else if (Object.prototype.hasOwnProperty.call(singleMap, low)) {
                    mapped = singleMap[low];
                }
                if (mapped === null) {
                    out += ch;
                } else if (ch !== low && mapped.length > 0) {
                    out += mapped.charAt(0).toUpperCase() + mapped.slice(1);
                } else {
                    out += mapped;
                }
            }
            return out;
        }

        async function resolveDynamicCityTranslation(city, targetLang) {
            if (!city || !city.isDynamic || !city.geoId) return;
            const langParam = (targetLang === 'en') ? 'en' : 'ru';
            if (city.localizedLangs && city.localizedLangs[langParam]) return;

            const cacheKey = `${city.geoId}_${langParam}`;
            if (geoTranslatedNamesCache[cacheKey] && geoTranslatedNamesCache[cacheKey].name) {
                city.name[langParam] = geoTranslatedNamesCache[cacheKey].name;
                if (geoTranslatedNamesCache[cacheKey].region && city.regionByLang) {
                    city.regionByLang[langParam] = geoTranslatedNamesCache[cacheKey].region;
                }
                city.localizedLangs = city.localizedLangs || {};
                city.localizedLangs[langParam] = true;
                return;
            }

            if (navigator.onLine === false || geoTranslationInFlight.has(cacheKey)) return;
            geoTranslationInFlight.add(cacheKey);
            try {
                const url = `https://geocoding-api.open-meteo.com/v1/get?id=${encodeURIComponent(city.geoId)}&language=${langParam}&format=json`;
                const geoLangCtrl = new AbortController();
                const geoLangTimer = setTimeout(() => geoLangCtrl.abort(), 5000);
                let res;
                try {
                    res = await fetch(url, { signal: geoLangCtrl.signal, credentials: 'omit', referrerPolicy: 'no-referrer' });
                } finally {
                    clearTimeout(geoLangTimer);
                }
                if (!res.ok) return;
                const data = await res.json();
                if (!data || typeof data.name !== 'string' || !data.name.trim()) return;
                const localizedName = data.name.trim().slice(0, 160);
                const localizedRegion = String(data.admin1 || data.country || '').slice(0, 160);
                const prevName = city.name[langParam];
                city.name[langParam] = localizedName;
                city.localizedLangs = city.localizedLangs || {};
                city.localizedLangs[langParam] = true;
                if (localizedRegion && city.regionByLang) city.regionByLang[langParam] = localizedRegion;
                geoTranslatedNamesCache[cacheKey] = { name: localizedName, region: localizedRegion };

                if (currentCityId === city.id && currentLang === langParam) {
                    if (localizedRegion) city.region = localizedRegion;
                    const searchInput = document.getElementById('city-search-input');
                    if (searchInput) {
                        const v = searchInput.value.trim();
                        if (v === prevName || v === city.name.ru || v === city.name.en) {
                            searchInput.value = localizedName;
                        }
                    }
                    renderCitySelectors();
                    updateCityView(currentCityId);
                }
            } catch (_) {
                // Keep existing or transliterated fallback quietly when offline or unavailable.
            } finally {
                geoTranslationInFlight.delete(cacheKey);
            }
        }

        const OSRM_ROAD_CACHE_KEY = 'kuf_osrm_road_cache_v2';
        const OSRM_ROAD_CACHE_LIMIT = 60;
        const OSRM_ROAD_CACHE_MAX_AGE = 90 * 24 * 60 * 60 * 1000;
        const EURASIA_MAINLAND_CODES = new Set([
            'RU', 'BY', 'KZ', 'UZ', 'KG', 'TJ', 'TM', 'GE', 'AM', 'AZ',
            'CN', 'MN', 'VN', 'LA', 'TH', 'MM', 'KH', 'MY', 'SG', 'IN',
            'PK', 'AF', 'IR', 'TR', 'UA', 'MD', 'RO', 'BG', 'GR', 'MK',
            'AL', 'RS', 'ME', 'BA', 'HR', 'SI', 'HU', 'SK', 'CZ', 'PL',
            'LT', 'LV', 'EE', 'FI', 'SE', 'NO', 'DK', 'DE', 'NL', 'BE',
            'LU', 'FR', 'ES', 'PT', 'AD', 'MC', 'IT', 'SM', 'VA', 'AT',
            'CH', 'LI'
        ]);

        function readOsrmRoadCache() {
            try {
                const parsed = JSON.parse(safeStorageGet(OSRM_ROAD_CACHE_KEY, '{}'));
                return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
            } catch (e) {
                return {};
            }
        }

        function getCachedOsrmRoad(geoId) {
            if (!geoId) return null;
            const cache = readOsrmRoadCache();
            const entry = cache[String(geoId)];
            if (!entry || !entry.status) return null;
            const ts = Number(entry.timestamp);
            if (!Number.isFinite(ts) || ts > Date.now() + 5 * 60 * 1000 || ts < Date.now() - OSRM_ROAD_CACHE_MAX_AGE) return null;
            return entry;
        }

        function saveOsrmRoadCache(geoId, result) {
            if (!geoId || !result || !['ok', 'no_road', 'ferry', 'ferry_river'].includes(result.status)) return;
            const cache = readOsrmRoadCache();
            cache[String(geoId)] = {
                status: result.status,
                roadKm: Number.isFinite(result.roadKm) ? result.roadKm : null,
                durationMin: Number.isFinite(result.durationMin) ? result.durationMin : null,
                ferryMaxKm: Number.isFinite(result.ferryMaxKm) ? result.ferryMaxKm : null,
                advisory: String(result.advisory || ''),
                reason: String(result.reason || ''),
                timestamp: Date.now()
            };
            Object.keys(cache)
                .sort((a, b) => Number(cache[b].timestamp || 0) - Number(cache[a].timestamp || 0))
                .slice(OSRM_ROAD_CACHE_LIMIT)
                .forEach(key => delete cache[key]);
            safeStorageSet(OSRM_ROAD_CACHE_KEY, JSON.stringify(cache));
        }

        function formatOsrmDuration(durationMin) {
            const totalMin = Math.max(10, Math.round(Number(durationMin) || 60));
            const totalHours = Math.floor(totalMin / 60);
            const mins = totalMin % 60;
            if (totalHours >= 24) {
                const days = Math.floor(totalHours / 24);
                const remH = totalHours % 24;
                return {
                    ru: remH ? `~${days} дн. ${remH} ч` : `~${days} дн.`,
                    en: remH ? `~${days} d ${remH} h` : `~${days} d`
                };
            }
            return {
                ru: totalHours > 0 ? (mins >= 5 ? `~${totalHours} ч ${mins} мин` : `~${totalHours} ч`) : `~${mins} мин`,
                en: totalHours > 0 ? (mins >= 5 ? `~${totalHours} h ${mins} min` : `~${totalHours} h`) : `~${mins} min`
            };
        }

        function isKaliningradGeo(geoItem) {
            const lat = Number(geoItem && (geoItem.latitude ?? geoItem.lat));
            const lon = Number(geoItem && (geoItem.longitude ?? geoItem.lon));
            const cc = String((geoItem && geoItem.country_code) || '').toUpperCase();
            const textMeta = `${(geoItem && geoItem.name) || ''} ${(geoItem && (geoItem.admin1 || geoItem.region)) || ''}`;
            return (cc === 'RU' || !cc) && (
                /калининград|kaliningrad|светлогорск|зеленоградск|балтийск|черняховск|советск|гусев/i.test(textMeta)
                || (lat >= 54.2 && lat <= 55.35 && lon >= 19.6 && lon <= 22.95)
            );
        }

        function getOfflineRoadAssessment(geoItem) {
            const lat = Number(geoItem && geoItem.latitude);
            const lon = Number(geoItem && geoItem.longitude);
            const cc = String((geoItem && geoItem.country_code) || '').toUpperCase();
            const textMeta = `${(geoItem && geoItem.name) || ''} ${(geoItem && geoItem.admin1) || ''} ${(geoItem && geoItem.country) || ''}`;

            if (cc && !EURASIA_MAINLAND_CODES.has(cc)) {
                return { status: 'no_road', reason: 'sea_or_continent', definitive: true };
            }
            if (!cc && (lon < -25 || lat < -5 || (lat < 12 && lon > 105))) {
                return { status: 'no_road', reason: 'sea_or_continent', definitive: true };
            }
            if (/sakhalin|сахалин|южно-сахалинск|курил|kuril/i.test(textMeta) || (lat >= 43 && lat <= 55 && lon >= 141.4 && lon <= 157)) {
                return { status: 'ferry', reason: 'sakhalin_ferry', definitive: true };
            }
            if (/kamchat|камчат|петропавловск-камчат|chukot|чукот|анадыр|anadyr|певек|билибино|норильск|norilsk|дудинк|dudinka|талнах|кайеркан/i.test(textMeta)
                || (lat >= 50.5 && lat <= 62 && lon >= 155 && lon <= 170)
                || lon >= 165
                || (lat >= 68.5 && lat <= 78 && lon >= 82 && lon <= 105)) {
                return { status: 'no_road', reason: 'isolated_region', definitive: true };
            }
            return null;
        }

        function buildDynamicRoadCarOption(city, status, roadKm, durationMin) {
            const km = Math.max(15, Math.round(roadKm || estimateDynamicRoadKm(city.straightKm)));
            const fuelLiters = (km / 100) * 8.5;
            const fuelPrice = FUEL_PRICE_RUB;
            const carPrice = Math.round(fuelLiters * fuelPrice);
            const carPriceMin = Math.max(50, Math.round(carPrice * 0.8 / 50) * 50);
            const carPriceMax = Math.max(carPriceMin, Math.round(carPrice * 1.25 / 50) * 50);
            const durText = durationMin
                ? formatOsrmDuration(durationMin)
                : (() => {
                    const h = Math.max(1, Math.round(km / 70));
                    return {
                        ru: h >= 24 ? `~${Math.floor(h / 24)} дн. ${h % 24} ч` : `~${h} ч`,
                        en: h >= 24 ? `~${Math.floor(h / 24)} d ${h % 24} h` : `~${h} h`
                    };
                })();

            if (status === 'ferry') {
                return {
                    type: 'car', icon: '🚗',
                    title: { ru: `Авто + морской паром (~${km} км)`, en: `Car + sea ferry (~${km} km)` },
                    badge: { ru: 'Морская переправа • Без моста', en: 'Sea ferry crossing required' },
                    time: durText,
                    priceOneWay: carPrice, priceMin: carPriceMin, priceMax: carPriceMax,
                    priceUnit: 'perVehicle', vehicleCapacity: 5,
                    desc: {
                        ru: `Сквозной сухопутной дороги без моря нет — требуется морская паромная переправа (например, Ванино — Холмск). Топливо по дороге ≈${fuelLiters.toFixed(0)} л (8,5 л/100 км) без учёта стоимости парома и ночёвок. Для поездки удобнее перелёт до Екатеринбурга + поезд/автобус.`,
                        en: `No overland highway bridge exists — a sea ferry crossing (such as Vanino–Kholmsk) is required. Fuel estimate ≈${fuelLiters.toFixed(0)} L (8.5 L/100 km) excludes ferry tickets and stays. Flying via Yekaterinburg is usually more practical.`
                    }
                };
            }

            if (status === 'ferry_river') {
                const crossingKm = city.ferryMaxKm ? `до ~${Math.max(1, Math.round(city.ferryMaxKm))} км` : 'короткий участок';
                const crossingEn = city.ferryMaxKm ? `up to ~${Math.max(1, Math.round(city.ferryMaxKm))} km` : 'short crossing';
                return {
                    type: 'car', icon: '🚗',
                    title: { ru: `Авто + речная переправа (OSRM: ~${km} км)`, en: `Car + river crossing (OSRM: ~${km} km)` },
                    badge: { ru: 'Дорога есть • сезонная переправа', en: 'Road exists • seasonal river crossing' },
                    time: durText,
                    priceOneWay: carPrice, priceMin: carPriceMin, priceMax: carPriceMax,
                    priceUnit: 'perVehicle', vehicleCapacity: 5,
                    desc: {
                        ru: `Автодорога до Красноуфимска существует, однако в маршруте OSRM есть речная паромная переправа (${crossingKm}; в Сибири и Якутии летом это переправы через Лену/Алдан, зимой — ледовые переправы; в навигаторе по альтернативному объезду дистанция может составлять ~7 700–8 600 км). Топливо ≈${fuelLiters.toFixed(0)} л (8,5 л/100 км) без переправ и ночёвок.`,
                        en: `A road route to Krasnoufimsk exists, though OSRM includes a river ferry crossing (${crossingEn}; e.g., summer river ferries across Lena/Aldan in Yakutia or winter ice crossings). Fuel ≈${fuelLiters.toFixed(0)} L at 8.5 L/100 km excluding ferries and overnight stops.`
                    }
                };
            }

            if (status === 'ok') {
                const borderHintRu = city.roadAdvisory === 'border_transit'
                    ? ' Маршрут из Калининградской области пересекает границы Литвы и Беларуси (требуются виза/УТД и документы на авто) либо требует парома Усть-Луга — Балтийск.'
                    : ' Платные трассы, сезонные переправы и остановки уточняйте в навигаторе.';
                const borderHintEn = city.roadAdvisory === 'border_transit'
                    ? ' Route from Kaliningrad crosses Lithuania & Belarus borders (visas/transit permits required) or uses the Ust-Luga–Baltiysk sea ferry.'
                    : ' Check tolls, seasonal crossings and traffic in a navigator.';
                return {
                    type: 'car', icon: '🚗',
                    title: { ru: `На автомобиле (OSRM: ${km} км)`, en: `By car (OSRM: ${km} km)` },
                    badge: { ru: city.roadAdvisory === 'border_transit' ? 'Дорога OSRM • транзитные границы' : 'Дорога проверена • OSRM', en: city.roadAdvisory === 'border_transit' ? 'OSRM road • border transit' : 'Road checked • OSRM' },
                    time: durText,
                    priceOneWay: carPrice, priceMin: carPriceMin, priceMax: carPriceMax,
                    priceUnit: 'perVehicle', vehicleCapacity: 5,
                    desc: {
                        ru: `Дорожное расстояние проверено через OpenStreetMap/OSRM (~${km} км; по прямой ~${city.straightKm} км). Топливо ≈${fuelLiters.toFixed(0)} л при 8,5 л/100 км и 62 ₽/л.${borderHintRu}`,
                        en: `Driving distance verified via OpenStreetMap/OSRM (~${km} km; straight-line ~${city.straightKm} km). Fuel ≈${fuelLiters.toFixed(0)} L at 8.5 L/100 km and 62 RUB/L.${borderHintEn}`
                    }
                };
            }

            return {
                type: 'car', icon: '🚗',
                title: { ru: `На автомобиле (оценка ${km} км)`, en: `By car (estimated ${km} km)` },
                badge: { ru: status === 'checking' ? 'Проверяем дорогу...' : 'Оценка, а не готовый маршрут', en: status === 'checking' ? 'Checking road...' : 'Estimate, not a ready route' },
                time: durText,
                priceOneWay: carPrice, priceMin: carPriceMin, priceMax: carPriceMax,
                priceUnit: 'perVehicle', vehicleCapacity: 5,
                desc: {
                    ru: `Расчёт от расстояния по прямой (~${city.straightKm} км) с дорожным коэффициентом 1,4 и минимумом 15 км. Топливо ≈${fuelLiters.toFixed(0)} л при 8,5 л/100 км; платные участки, пробки и остановки не учтены. Постройте фактический маршрут в навигаторе.`,
                    en: `Estimated from the straight-line distance (~${city.straightKm} km) using a 1.4 road factor and a 15 km minimum. Fuel ≈${fuelLiters.toFixed(0)} L at 8.5 L/100 km; tolls, traffic and stops are excluded. Build the actual route in a navigator.`
                }
            };
        }

        function buildDynamicVerifyOption(mode = 'ground') {
            if (mode === 'sea_island') {
                return {
                    type: 'verify_transport', icon: '🔎',
                    title: { ru: 'Морской паром + поезд от материкового порта', en: 'Sea ferry + train from mainland port' },
                    badge: { ru: 'Комбинированный путь', en: 'Combined sea + rail' },
                    time: { ru: 'зависит от парома и стыковки', en: 'depends on ferry & train' },
                    priceOneWay: null, priceMin: null, priceMax: null,
                    priceUnit: 'perPerson',
                    desc: {
                        ru: 'Прямого автобуса или поезда с острова до Урала нет. При выборе наземного пути сначала потребуется морской паром до материкового порта (напр. Ванино / Владивосток), затем поезд по Транссибу до Екатеринбурга или Красноуфимска.',
                        en: 'No direct bus or train runs from the island to the Urals. Overland travel requires a sea ferry to a mainland port (e.g., Vanino / Vladivostok), followed by a Trans-Siberian train toward Yekaterinburg or Krasnoufimsk.'
                    }
                };
            }
            return {
                type: 'verify_transport', icon: '🔎',
                title: { ru: 'Общественный транспорт: проверить на дату', en: 'Public transport: check for your date' },
                badge: { ru: 'Прямой рейс не гарантируется', en: 'No direct service is implied' },
                time: { ru: 'зависит от маршрута и пересадок', en: 'depends on route and transfers' },
                priceOneWay: null, priceMin: null, priceMax: null,
                priceUnit: 'perPerson',
                desc: {
                    ru: 'Для произвольного города калькулятор не выдумывает поезд, автобус или авиарейс. Выберите дату и проверьте варианты у перевозчика (при отсутствии ж/д в городе — сначала до ближайшей станции или автовокзала); затем добавьте фактический тариф к смете.',
                    en: 'For an arbitrary city the calculator does not invent a train, bus or flight. Pick a date and check options with carriers (reaching the nearest rail/bus hub if needed), then add the real fare to the estimate.'
                }
            };
        }

        function applyDynamicRoadState(city, result) {
            if (!city || !result) return;
            const prevOpt = city.options && city.options[selectedTransportIndex];
            const prevType = prevOpt ? prevOpt.type : null;

            city.roadCheckStatus = result.status;
            city.roadReason = result.reason || '';
            city.ferryMaxKm = Number.isFinite(result.ferryMaxKm) ? result.ferryMaxKm : null;
            city.roadAdvisory = result.advisory || (isKaliningradGeo(city) ? 'border_transit' : '');

            if (result.status === 'no_road') {
                city.distKm = city.straightKm;
                city.roadDurationMin = null;
                city.options = [makeFlightOption(city, 'koltsovo'), makeFlightOption(city, 'alt_hub')];
            } else if (result.status === 'ferry') {
                city.distKm = result.roadKm || estimateDynamicRoadKm(city.straightKm);
                city.roadDurationMin = result.durationMin || null;
                city.options = [
                    makeFlightOption(city, 'koltsovo'),
                    buildDynamicVerifyOption('sea_island'),
                    buildDynamicRoadCarOption(city, 'ferry', city.distKm, city.roadDurationMin)
                ];
            } else if (result.status === 'ferry_river') {
                city.distKm = result.roadKm || estimateDynamicRoadKm(city.straightKm);
                city.roadDurationMin = result.durationMin || null;
                city.options = [
                    makeFlightOption(city, 'koltsovo'),
                    buildDynamicRoadCarOption(city, 'ferry_river', city.distKm, city.roadDurationMin),
                    buildDynamicVerifyOption('ground')
                ];
            } else if (result.status === 'ok') {
                city.distKm = result.roadKm || estimateDynamicRoadKm(city.straightKm);
                city.roadDurationMin = result.durationMin || null;
                const opts = [
                    buildDynamicRoadCarOption(city, 'ok', city.distKm, city.roadDurationMin),
                    buildDynamicVerifyOption('ground')
                ];
                if (city.distKm >= 420) opts.push(makeFlightOption(city, 'koltsovo'));
                city.options = opts;
            } else {
                city.distKm = estimateDynamicRoadKm(city.straightKm);
                city.roadDurationMin = null;
                const opts = [
                    buildDynamicRoadCarOption(city, result.status || 'unverified', city.distKm, null),
                    buildDynamicVerifyOption('ground')
                ];
                if (city.distKm >= 420) opts.push(makeFlightOption(city, 'koltsovo'));
                city.options = opts;
            }

            if (prevType) {
                const matchIdx = city.options.findIndex(o => o.type === prevType);
                if (matchIdx >= 0) selectedTransportIndex = matchIdx;
                else selectedTransportIndex = 0;
            }
            if (selectedTransportIndex >= city.options.length) selectedTransportIndex = 0;
        }

        const osrmRoadInFlight = new Map();
        async function verifyDynamicCityRoad(city) {
            if (!city || !city.isDynamic) return;
            if (['ok', 'no_road', 'ferry', 'ferry_river'].includes(city.roadCheckStatus) && city.roadDefinitive) return;

            const cached = getCachedOsrmRoad(city.geoId);
            if (cached) {
                applyDynamicRoadState(city, cached);
                city.roadDefinitive = true;
                if (currentCityId === city.id) updateCityView(city.id);
                return;
            }

            if (navigator.onLine === false) {
                if (city.roadCheckStatus === 'checking') {
                    applyDynamicRoadState(city, { status: 'unverified', reason: 'offline' });
                    if (currentCityId === city.id) updateCityView(city.id);
                }
                return;
            }

            if (osrmRoadInFlight.has(city.id)) return osrmRoadInFlight.get(city.id);

            const reqPromise = (async () => {
                const ctrl = new AbortController();
                const timer = setTimeout(() => ctrl.abort(), 5500);
                try {
                    const url = `https://router.project-osrm.org/route/v1/driving/${encodeURIComponent(city.lon)},${encodeURIComponent(city.lat)};57.7660,56.6160?overview=false&steps=true`;
                    const res = await fetch(url, { signal: ctrl.signal, credentials: 'omit', referrerPolicy: 'no-referrer' });
                    let data = null;
                    try { data = await res.json(); } catch (_) {}

                    let resolved = null;
                    if (res.status === 400 && data && ['NoRoute', 'NoSegment', 'InvalidValue'].includes(data.code)) {
                        resolved = { status: 'no_road', reason: 'no_route' };
                    } else if (res.ok && data && data.code === 'Ok' && Array.isArray(data.routes) && data.routes[0]) {
                        const snapDist = (data.waypoints && data.waypoints[0] && Number(data.waypoints[0].distance)) || 0;
                        if (!Number.isFinite(snapDist) || snapDist > 30000) {
                            resolved = { status: 'no_road', reason: 'ocean_snap' };
                        } else {
                            const route = data.routes[0];
                            const ferrySteps = [];
                            if (Array.isArray(route.legs)) {
                                route.legs.forEach(leg => {
                                    if (Array.isArray(leg.steps)) {
                                        leg.steps.forEach(st => { if (st && st.mode === 'ferry') ferrySteps.push(st); });
                                    }
                                });
                            }
                            let maxFerryKm = 0;
                            let totalFerryKm = 0;
                            ferrySteps.forEach(st => {
                                const kmPart = (Number(st.distance) || 0) / 1000;
                                totalFerryKm += kmPart;
                                if (kmPart > maxFerryKm) maxFerryKm = kmPart;
                            });
                            const roadKm = Math.max(1, Math.round(Number(route.distance) / 1000));
                            const durationMin = Math.max(5, Math.round(Number(route.duration) / 60));
                            let status = 'ok';
                            let reason = 'osrm_ok';
                            if (ferrySteps.length > 0) {
                                // Речные паромные переправы (Лена, Алдан, Вилюй и др. < 15 км) ≠ морская изоляция острова.
                                if (maxFerryKm >= 15 || totalFerryKm >= 30) {
                                    status = 'ferry';
                                    reason = 'sea_ferry';
                                } else {
                                    status = 'ferry_river';
                                    reason = 'river_ferry';
                                }
                            }
                            resolved = {
                                status,
                                roadKm,
                                durationMin,
                                ferryMaxKm: ferrySteps.length > 0 ? Math.round(maxFerryKm * 10) / 10 : null,
                                advisory: isKaliningradGeo(city) ? 'border_transit' : '',
                                reason
                            };
                        }
                    } else {
                        resolved = { status: 'unverified', reason: 'http_' + res.status };
                    }

                    applyDynamicRoadState(city, resolved);
                    if (['ok', 'no_road', 'ferry', 'ferry_river'].includes(resolved.status)) {
                        city.roadDefinitive = true;
                        saveOsrmRoadCache(city.geoId, resolved);
                    }
                } catch (err) {
                    applyDynamicRoadState(city, { status: 'unverified', reason: 'network_error' });
                } finally {
                    clearTimeout(timer);
                    osrmRoadInFlight.delete(city.id);
                    if (currentCityId === city.id) {
                        updateCityView(city.id);
                    }
                }
            })();

            osrmRoadInFlight.set(city.id, reqPromise);
            return reqPromise;
        }

        // Динамическое создание объекта города с логистикой, ценами и проверкой наличия дороги
        function createDynamicCity(geoItem, sourceLang = 'ru') {
            const lat = geoItem.latitude;
            const lon = geoItem.longitude;
            const straightKm = calculateHaversineKm(lat, lon);
            const roadKm = estimateDynamicRoadKm(straightKm);
            const cityName = geoItem.name;
            const regionName = geoItem.admin1 || geoItem.country || '';
            const langKey = (sourceLang === 'en') ? 'en' : 'ru';
            const nameRu = cityName;
            const nameEn = (langKey === 'en') ? cityName : transliterateRuToLat(cityName);
            const regionEn = (langKey === 'en') ? regionName : transliterateRuToLat(regionName);

            const city = {
                id: 'geo_' + geoItem.id,
                geoId: geoItem.id,
                name: { ru: nameRu, en: nameEn },
                localizedLangs: { [langKey]: true },
                regionByLang: { [langKey]: regionName, en: regionEn },
                region: regionName,
                country: geoItem.country || '',
                country_code: geoItem.country_code || '',
                distKm: roadKm,
                straightKm: straightKm,
                lat: lat,
                lon: lon,
                isPopular: false,
                isDynamic: true,
                roadCheckStatus: 'unverified',
                roadDefinitive: false,
                roadAdvisory: isKaliningradGeo(geoItem) ? 'border_transit' : '',
                options: []
            };

            const cached = getCachedOsrmRoad(geoItem.id);
            const offline = getOfflineRoadAssessment(geoItem);
            if (offline) {
                applyDynamicRoadState(city, offline);
                city.roadDefinitive = !!offline.definitive;
                if (cached && offline.status === 'ferry' && cached.status === 'ferry' && cached.roadKm) {
                    applyDynamicRoadState(city, cached);
                }
            } else if (cached) {
                applyDynamicRoadState(city, cached);
                city.roadDefinitive = true;
            } else {
                const initialStatus = navigator.onLine !== false ? 'checking' : 'unverified';
                applyDynamicRoadState(city, { status: initialStatus, reason: initialStatus });
            }
            return city;
        }

        function resetGeoSearchFlags() {
            geoSearchFailed = false;
            geoDestinationMatched = false;
        }

        // Красноуфимск является пунктом назначения: как город отправления он дал бы
        // смету «Красноуфимск → Красноуфимск». Порог 3 км от центра отсекает только сам город.
        function excludeDestination(list) {
            const items = Array.isArray(list) ? list : [];
            const others = items.filter(item => calculateHaversineKm(item.latitude, item.longitude) > 3);
            geoDestinationMatched = others.length < items.length;
            return others;
        }

        // Для уже проверенного маршрута показываем точное расстояние, иначе оценку с пометкой.
        function getGeoItemDistanceLabel(item) {
            const kmUnit = (currentLang === 'en') ? 'km' : 'км';
            const road = getCachedOsrmRoad(item.id);
            if (road && road.status === 'ok' && road.roadKm) return `~${Math.round(road.roadKm)} ${kmUnit}`;
            const dist = estimateDynamicRoadKm(calculateHaversineKm(item.latitude, item.longitude));
            return `~${dist} ${kmUnit} (${(currentLang === 'en') ? 'est.' : 'оценка'})`;
        }

        // Запрос к Open-Meteo Geocoding API (без ключей, бесплатный и надёжный)
        async function fetchExternalCities(query) {
            if (!query || query.trim().length < 2) {
                cancelPendingGeoSearch();
                externalGeoResults = [];
                isGeoSearching = false;
                resetGeoSearchFlags();
                renderCitySearchDropdown(query);
                return;
            }

            cancelPendingGeoSearch();
            const generation = geoSearchGeneration;
            const controller = new AbortController();
            geoAbortController = controller;
            const currentQuery = query.trim().slice(0, 80);
            resetGeoSearchFlags();

            // Без сети сразу показываем «нет подключения к сети», а не крутим спиннер
            // до бесконечности: запрос в любом случае не дойдёт до сервиса.
            if (navigator.onLine === false) {
                geoSearchFailed = true;
                externalGeoResults = [];
                isGeoSearching = false;
                renderCitySearchDropdown(currentQuery);
                return;
            }

            try {
                const langParam = (currentLang === 'en') ? 'en' : 'ru';
                if (navigator.onLine === false) {
                    const offlineCached = getCachedGeoResults(currentQuery, langParam);
                    if (offlineCached) {
                        externalGeoResults = excludeDestination(offlineCached);
                        return;
                    }
                    throw new Error('Offline and this geocoding query has not been cached');
                }
                const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(currentQuery)}&count=6&language=${langParam}&format=json`;
                // Таймаут: если сервис не отвечает, не крутим спиннер до бесконечности,
                // а сразу показываем, что поиск недоступен.
                const fetchPromise = fetch(url, { signal: controller.signal, credentials: 'omit', referrerPolicy: 'no-referrer' });
                const res = await Promise.race([
                    fetchPromise,
                    new Promise((_, reject) => setTimeout(() => {
                        controller.abort();
                        reject(new Error('Geocoding request timeout'));
                    }, 8000))
                ]);
                if (!res.ok) throw new Error('Geocoding status ' + res.status);
                const data = await res.json();
                if (generation !== geoSearchGeneration) return;

                // Игнорируем ответ, если пользователь уже изменил поисковый запрос
                const activeInput = document.getElementById('city-search-input');
                if (activeInput && activeInput.value.trim() !== currentQuery) {
                    return;
                }

                if (data && data.results && Array.isArray(data.results)) {
                    // Сервис находит и аэропорты; оставляем населённые пункты (коды PPL…).
                    const settlements = data.results.filter(r => r && /^PPL/.test(r.feature_code || 'PPL'));
                    saveGeoResults(currentQuery, langParam, settlements);
                    // Исключаем те, которые уже есть в CITIES_DATA
                    const foundCities = settlements
                        .map(normalizeGeoResult)
                        .filter(item => item && !isCityAlreadyListed(item))
                        .slice(0, 6);
                    externalGeoResults = excludeDestination(foundCities);
                } else {
                    externalGeoResults = [];
                    saveGeoResults(currentQuery, langParam, externalGeoResults);
                }
            } catch(err) {
                if (generation !== geoSearchGeneration || err.name === 'AbortError') return;
                console.warn('Geocoding search error:', err);
                const cachedCities = getCachedGeoResults(currentQuery, currentLang === 'en' ? 'en' : 'ru');
                geoSearchFailed = !cachedCities;
                externalGeoResults = excludeDestination(cachedCities || []);
            } finally {
                if (generation === geoSearchGeneration) {
                    if (geoAbortController === controller) geoAbortController = null;
                    const activeInput = document.getElementById('city-search-input');
                    if (!activeInput || activeInput.value.trim() === currentQuery) {
                        isGeoSearching = false;
                        renderCitySelectors(currentQuery);
                    }
                }
            }
        }

        function selectDynamicCity(cityId) {
            const geoItem = externalGeoResults.find(g => ('geo_' + g.id) === cityId);
            if (geoItem) {
                const sourceLang = (currentLang === 'en') ? 'en' : 'ru';
                const fullCity = createDynamicCity(geoItem, sourceLang);
                const existingIdx = CITIES_DATA.findIndex(c => c.id === fullCity.id);
                if (existingIdx === -1) {
                    CITIES_DATA.unshift(fullCity);
                } else {
                    CITIES_DATA[existingIdx] = fullCity;
                }
                resolveDynamicCityTranslation(fullCity, sourceLang === 'en' ? 'ru' : 'en');
            }
            selectCity(cityId);
        }

        function showCitySearchDropdown() {
            const dropdown = document.getElementById('city-search-dropdown');
            if (dropdown) {
                const input = document.getElementById('city-search-input');
                renderCitySearchDropdown(input ? input.value : '');
                setCityDropdownOpen(true);
            }
        }

        function renderCitySearchDropdown(searchQuery = '') {
            const dropdown = document.getElementById('city-search-dropdown');
            if (!dropdown) return;

            const query = (searchQuery || '').trim().toLowerCase();
            const kmUnit = (currentLang === 'en') ? 'km' : 'км';
            const dict = i18nPlanner[currentLang] || i18nPlanner.ru;
            let html = '';
            let count = 0;

            // Если поле пустое — выводим заголовок популярных направлений
            if (!query) {
                html += `
                    <div class="city-search-dropdown-header" role="presentation">
                        <span>📌</span>
                        <span>${dict.popularCitiesHeader || 'Популярные города отправления (быстрый выбор):'}</span>
                    </div>
                `;
            }

            // 1. Показываем совпадающие локальные города
            CITIES_DATA.forEach(city => {
                const nameRu = (city.name.ru || '').toLowerCase();
                const nameEn = (city.name.en || '').toLowerCase();
                const idLower = city.id.toLowerCase();
                const displayName = city.name[currentLang] || city.name.ru;
                const isSelected = (city.id === currentCityId);

                let matches = true;
                if (query) {
                    matches = nameRu.includes(query) || nameEn.includes(query) || idLower.includes(query);
                }

                if (matches) {
                    count++;
                    // У городов из поиска показываем и область: названия повторяются.
                    const region = city.isDynamic ? ((city.regionByLang && city.regionByLang[currentLang]) || city.region || '') : '';
                    const modesIcons = Array.from(new Set(city.options.map(o => o.icon.split('+')[0]))).join(' ');
                    html += `
                        <div class="city-search-dropdown-item ${isSelected ? 'active' : ''}" role="option" aria-selected="${isSelected}" data-city-id="${escapeHtml(city.id)}" data-city-action="select">
                            <div class="city-search-item-left">
                                <span>🏙️</span>
                                <div>
                                    <span>${escapeHtml(displayName)}</span>
                                    <span style="font-size:0.8rem; color:var(--text-main); margin-left:6px;">(${region ? escapeHtml(region) + ', ' : ''}~${city.distKm} ${kmUnit})</span>
                                </div>
                            </div>
                            <div class="city-search-item-right">
                                <span>${modesIcons}</span>
                            </div>
                        </div>
                    `;
                }
            });

            // 2. Если идет поиск по геокодеру — выводим индикатор
            if (isGeoSearching) {
                html += `
                    <div class="city-search-loading" role="presentation">
                        <span class="city-search-loading-spinner"></span>
                        <span>${dict.searchingCities || 'Поиск городов...'}</span>
                    </div>
                `;
            } else if (externalGeoResults.length > 0) {
                // 3. Выводим найденные города из Geocoding API
                html += `<div class="city-search-divider" role="presentation">${dict.geoSearchDivider || '🌍 Найденные города и населённые пункты:'}</div>`;
                externalGeoResults.forEach(item => {
                    count++;
                    const regionLabel = item.admin1 ? `${item.admin1}, ${item.country}` : item.country;
                    html += `
                        <div class="city-search-dropdown-item" role="option" aria-selected="false" data-city-id="geo_${item.id}" data-city-action="dynamic">
                            <div class="city-search-item-left">
                                <span>🌍</span>
                                <div>
                                    <span style="font-weight:600;">${escapeHtml(item.name)}</span>
                                    <span style="font-size:0.78rem; color:var(--text-main); margin-left:6px;">(${escapeHtml(regionLabel)})</span>
                                </div>
                            </div>
                            <div class="city-search-item-right">
                                <span>${getGeoItemDistanceLabel(item)}</span>
                            </div>
                        </div>
                    `;
                });
            }

            if (count === 0 && !isGeoSearching) {
                html = `<div role="presentation" style="padding:14px; text-align:center; color:var(--text-muted); font-size:0.88rem;">${escapeHtml(getCityNotFoundText())}</div>`;
            }

            // 4. Постоянная плашка-подсказка внизу выпадающего списка
            if (!query) {
                html += `
                    <div class="city-search-dropdown-footer" role="presentation">
                        <div class="city-search-footer-icon">🔍</div>
                        <div class="city-search-footer-text">
                            <div class="city-search-footer-title">${dict.otherCitiesHintTitle || 'Другие города можно найти через поиск:'}</div>
                            <div class="city-search-footer-desc">${dict.otherCitiesHintDesc || 'Введите название города или посёлка в поле выше — поиск предложит найденные варианты. Для произвольного пункта калькулятор покажет оценку автомобильной дороги и не будет выдумывать рейсы.'}</div>
                        </div>
                    </div>
                `;
            } else {
                html += `
                    <div class="city-search-dropdown-footer-small" role="presentation">
                        <span>${dict.otherCitiesRefineHint || '💡 Не нашли нужный пункт? Уточните написание города в строке поиска'}</span>
                    </div>
                `;
            }

            dropdown.innerHTML = html;
            dropdown.querySelectorAll('[data-city-action]').forEach((item, idx) => {
                item.id = `city-option-${idx}`;
                item.addEventListener('click', () => chooseCityOption(item));
            });
            setCityOptionCursor(-1);
        }

        function getCityNotFoundText() {
            const en = currentLang === 'en';
            if (navigator.onLine === false) {
                return en ? 'No internet connection. Connect to the network to search for cities, or choose a city from the list.' : 'Нет подключения к интернету. Подключитесь к сети для поиска городов или выберите город из списка.';
            }
            if (geoDestinationMatched) {
                return en ? 'Krasnoufimsk is your destination. Enter the town you are travelling from.' : 'Красноуфимск — пункт назначения. Введите город, из которого вы едете.';
            }
            if (geoSearchFailed) {
                return en ? 'City search is unavailable: no connection to the service. Choose a city from the list or try again later.' : 'Поиск городов недоступен: нет связи с сервисом. Выберите город из списка или повторите позже.';
            }
            return en ? 'No cities found. Try typing another city name.' : 'Город не найден. Попробуйте ввести другое название.';
        }

        function chooseCityOption(item) {
            const id = item.getAttribute('data-city-id');
            if (item.getAttribute('data-city-action') === 'dynamic') selectDynamicCity(id);
            else selectCity(id);
        }

        function setCityDropdownOpen(open) {
            const dropdown = document.getElementById('city-search-dropdown');
            const input = document.getElementById('city-search-input');
            if (dropdown) dropdown.classList.toggle('show', open);
            if (input) input.setAttribute('aria-expanded', String(open));
            if (!open) setCityOptionCursor(-1);
        }

        // Поиск закрыли без выбора. Возвращаем в поле город, для которого показан расчёт,
        // иначе там остаётся недописанный запрос («Рев»), а смета считается для другого города.
        function leaveCitySearch() {
            setCityDropdownOpen(false);
            const input = document.getElementById('city-search-input');
            const city = CITIES_DATA.find(c => c.id === currentCityId);
            if (!input || !city) return;
            const name = city.name[currentLang] || city.name.ru;
            if (input.value === name) return;
            cancelPendingGeoSearch();
            externalGeoResults = [];
            isGeoSearching = false;
            resetGeoSearchFlags();
            input.value = name;
            const clearBtn = document.getElementById('city-search-clear-btn');
            if (clearBtn) clearBtn.style.display = 'inline-flex';
            renderCitySelectors();
        }

        function setCityOptionCursor(idx) {
            const input = document.getElementById('city-search-input');
            const options = document.querySelectorAll('#city-search-dropdown [data-city-action]');
            cityOptionCursor = (idx >= 0 && idx < options.length) ? idx : -1;
            options.forEach((item, i) => item.classList.toggle('is-kbd', i === cityOptionCursor));
            if (cityOptionCursor < 0) {
                if (input) input.removeAttribute('aria-activedescendant');
                return;
            }
            if (input) input.setAttribute('aria-activedescendant', options[cityOptionCursor].id);
            options[cityOptionCursor].scrollIntoView({ block: 'nearest' });
        }

        // Стрелки выбирают строку списка, Enter подтверждает её. Без стрелок Enter
        // срабатывает, только когда выбор однозначен: в списке одна строка либо
        // введено полное название города из основного списка («Казань»).
        function onCitySearchKeydown(e) {
            const dropdown = document.getElementById('city-search-dropdown');
            if (!dropdown || e.isComposing) return;
            if (e.key === 'Tab') {
                leaveCitySearch();
                return;
            }
            const isOpen = dropdown.classList.contains('show');
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                e.preventDefault();
                if (!isOpen) {
                    showCitySearchDropdown();
                    return;
                }
                const total = dropdown.querySelectorAll('[data-city-action]').length;
                if (!total) return;
                const next = e.key === 'ArrowDown'
                    ? cityOptionCursor + 1
                    : (cityOptionCursor < 0 ? total - 1 : cityOptionCursor - 1);
                setCityOptionCursor((next + total) % total);
            } else if (e.key === 'Enter' && isOpen) {
                const options = dropdown.querySelectorAll('[data-city-action]');
                const target = cityOptionCursor >= 0
                    ? options[cityOptionCursor]
                    : ((options.length === 1 && !isGeoSearching) ? options[0] : findExactCityOption(options, e.target.value));
                if (!target) return;
                e.preventDefault();
                chooseCityOption(target);
            }
        }

        function findExactCityOption(options, value) {
            const query = String(value || '').trim().toLowerCase();
            const city = CITIES_DATA.find(c => !c.isDynamic
                && ((c.name.ru || '').toLowerCase() === query || (c.name.en || '').toLowerCase() === query));
            return (city && Array.from(options).find(item => item.getAttribute('data-city-id') === city.id)) || null;
        }

        // В поле уже стоит выбранный город или прежний запрос. Выделяем его, чтобы новый
        // текст заменил старый, а не приписался к нему («ЕкатеринбургРевда»).
        function onCitySearchFocus() {
            showCitySearchDropdown();
            const input = document.getElementById('city-search-input');
            if (input && input.value) input.select();
        }

        // Возвращает фокус на ту же кнопку после перерисовки её контейнера.
        function keepFocusOnRender(container, attr, render) {
            const active = document.activeElement;
            const holder = active && container.contains(active) ? active.closest(`[${attr}]`) : null;
            const key = holder ? holder.getAttribute(attr) : null;
            render();
            if (key === null) return;
            const next = Array.from(container.querySelectorAll(`[${attr}]`)).find(el => el.getAttribute(attr) === key);
            if (next) next.focus({ preventScroll: true });
        }

        function renderCitySelectors(searchQuery = '') {
            const chipsBox = document.getElementById('city-chips-container');
            const notFoundEl = document.getElementById('city-search-not-found');
            if (!chipsBox) return;

            let chipsHtml = '';
            const query = (searchQuery || '').trim().toLowerCase();
            let matchCount = 0;

            // Рендерим быстрые кнопки (только популярные хабы ИЛИ совпадения поиска + обязательно выбранный город)
            CITIES_DATA.forEach(city => {
                const nameRu = (city.name.ru || '').toLowerCase();
                const nameEn = (city.name.en || '').toLowerCase();
                const idLower = city.id.toLowerCase();
                const displayName = city.name[currentLang] || city.name.ru;
                const isSelected = (city.id === currentCityId);

                let showInChips = false;
                if (!query) {
                    showInChips = city.isPopular || isSelected;
                } else {
                    showInChips = nameRu.includes(query) || nameEn.includes(query) || idLower.includes(query);
                }

                if (showInChips) {
                    matchCount++;
                    chipsHtml += `
                        <button type="button" class="city-chip ${isSelected ? 'active' : ''}" data-city="${escapeHtml(city.id)}">
                            <span>🏙️</span> <span>${escapeHtml(displayName)}</span>
                        </button>
                    `;
                }
            });

            keepFocusOnRender(chipsBox, 'data-city', () => { chipsBox.innerHTML = chipsHtml; });
            chipsBox.querySelectorAll('[data-city]').forEach(chip => {
                chip.addEventListener('click', () => selectCity(chip.getAttribute('data-city')));
            });

            if (notFoundEl) {
                notFoundEl.style.display = (query && matchCount === 0 && externalGeoResults.length === 0 && !isGeoSearching) ? 'flex' : 'none';
                const notFoundText = notFoundEl.querySelector('[data-lang="cityNotFoundMsg"]');
                if (notFoundText) {
                    notFoundText.textContent = (geoSearchFailed || geoDestinationMatched)
                        ? getCityNotFoundText()
                        : (i18nPlanner[currentLang] || i18nPlanner.ru).cityNotFoundMsg;
                }
            }

            renderCitySearchDropdown(searchQuery);
        }

        function cancelPendingGeoSearch() {
            geoSearchGeneration += 1;
            clearTimeout(geoSearchTimer);
            geoSearchTimer = null;
            if (geoAbortController) {
                geoAbortController.abort();
                geoAbortController = null;
            }
        }

        function onCitySearchInput(val) {
            val = String(val || '').slice(0, 80);
            const input = document.getElementById('city-search-input');
            if (input && input.value !== val) input.value = val;
            const clearBtn = document.getElementById('city-search-clear-btn');
            if (clearBtn) {
                clearBtn.style.display = (val && val.trim().length > 0) ? 'inline-flex' : 'none';
            }
            setCityDropdownOpen(true);
            resetGeoSearchFlags();

            // Не показываем сообщение об отсутствии города, пока идёт новый поиск.
            const query = (val || '').trim();
            externalGeoResults = [];
            isGeoSearching = query.length >= 2;
            renderCitySelectors(val);

            // Обращение к геокодеру с задержкой 280мс
            cancelPendingGeoSearch();
            if (query.length >= 2) {
                isGeoSearching = true;
                renderCitySearchDropdown(query);
                geoSearchTimer = setTimeout(() => {
                    fetchExternalCities(query);
                }, 280);
            } else {
                externalGeoResults = [];
                isGeoSearching = false;
                renderCitySearchDropdown(query);
            }
        }

        function clearCitySearch() {
            cancelPendingGeoSearch();
            const input = document.getElementById('city-search-input');
            if (input) input.value = '';
            // Не переносим фокус из clear-кнопки в input: иначе на телефоне
            // клавиатура и dropdown открываются без нажатия именно в поле поиска.
            const clearBtn = document.getElementById('city-search-clear-btn');
            if (clearBtn) clearBtn.style.display = 'none';
            externalGeoResults = [];
            isGeoSearching = false;
            resetGeoSearchFlags();
            renderCitySelectors('');
        }

        function selectCity(cityId, preservedTransportIndex = null) {
            cancelPendingGeoSearch();
            currentCityId = cityId;
            const city = CITIES_DATA.find(c => c.id === cityId);
            if (preservedTransportIndex !== null && city && Array.isArray(city.options) && preservedTransportIndex >= 0 && preservedTransportIndex < city.options.length) {
                selectedTransportIndex = preservedTransportIndex;
            } else {
                selectedTransportIndex = 0; // сбрасываем на первый рекомендуемый транспорт
            }
            const input = document.getElementById('city-search-input');
            if (input && city) {
                input.value = city.name[currentLang] || city.name.ru;
            }
            const clearBtn = document.getElementById('city-search-clear-btn');
            if (clearBtn) clearBtn.style.display = input && input.value ? 'inline-flex' : 'none';

            setCityDropdownOpen(false);

            renderCitySelectors();
            updateCityView(cityId);
            savePlannerDraft();
        }

        /* =========================================================================
           5. ОБНОВЛЕНИЕ ПРЕДСТАВЛЕНИЯ ПОСЛЕ ВЫБОРА ГОРОДА
           ========================================================================= */
        function updateCityAirportBadge(city) {
            const badge = document.getElementById('city-airport-badge');
            const label = document.getElementById('city-airport-text');
            if (!badge || !label || !city) return;
            const ap = findNearestAirport(city);
            if (!ap) {
                badge.style.display = 'none';
                return;
            }
            badge.style.display = 'flex';
            badge.classList.toggle('is-warn', !!(ap.restricted || ap.caution || ap.tier === 'far'));
            const kmUnit = (currentLang === 'en') ? 'km' : 'км';
            const apName = (currentLang === 'en') ? ap.nameEn : ap.nameRu;
            if (ap.tier === 'destination') {
                label.textContent = currentLang === 'en'
                    ? `${apName} — arrival airport (~${ap.distKm} ${kmUnit})`
                    : `${apName} — аэропорт прилёта (~${ap.distKm} ${kmUnit})`;
            } else if (ap.restricted) {
                label.textContent = currentLang === 'en'
                    ? `${apName} — check airport restrictions`
                    : `${apName} — проверьте ограничения работы`;
            } else if (ap.caution) {
                label.textContent = currentLang === 'en'
                    ? `Airport: ${apName} (~${ap.distKm} ${kmUnit}) • check status`
                    : `Аэропорт: ${apName} (~${ap.distKm} ${kmUnit}) • проверьте статус`;
            } else if (ap.tier === 'in_city') {
                label.textContent = currentLang === 'en'
                    ? `Airport in city: ${apName} (~${ap.distKm} ${kmUnit})`
                    : `Аэропорт в городе: ${apName} (~${ap.distKm} ${kmUnit})`;
            } else if (ap.tier === 'nearby') {
                label.textContent = currentLang === 'en'
                    ? `No airport in city • nearest ${apName} (~${ap.distKm} ${kmUnit})`
                    : `В городе нет аэропорта • ближайший ${apName} (~${ap.distKm} ${kmUnit})`;
            } else {
                label.textContent = currentLang === 'en'
                    ? `No major airport nearby • hub ${apName} (~${ap.distKm} ${kmUnit})`
                    : `Рядом нет крупного аэропорта • узел ${apName} (~${ap.distKm} ${kmUnit})`;
            }
        }

        function updateCityRailBadge(city) {
            const badge = document.getElementById('city-rail-badge');
            const label = document.getElementById('city-rail-text');
            if (!badge || !label || !city) return;
            const rail = findNearestRailStation(city);
            if (!rail) {
                badge.style.display = 'none';
                return;
            }
            badge.style.display = 'flex';
            badge.classList.toggle('is-warn', !!rail.warn);
            const kmUnit = (currentLang === 'en') ? 'km' : 'км';
            const stName = (currentLang === 'en') ? rail.nameEn : rail.nameRu;
            if (rail.status === 'no_rail_network') {
                label.textContent = currentLang === 'en'
                    ? 'Rail: no cross-border RZD rail link (ocean / continent)'
                    : 'Вокзал: сквозной ж/д связи с РФ нет (океан / материк)';
            } else if (rail.status === 'island') {
                label.textContent = currentLang === 'en'
                    ? `Island rail (${stName}) • no direct train to mainland`
                    : `Островная ж/д (${stName}) • на материк нужен паром`;
            } else if (rail.status === 'exclave') {
                label.textContent = currentLang === 'en'
                    ? `Rail station: ${stName} (~${rail.distKm} ${kmUnit}) • border transit`
                    : `Вокзал: ${stName} (~${rail.distKm} ${kmUnit}) • транзит через границы`;
            } else if (rail.status === 'isolated' || rail.status === 'foreign_distant') {
                label.textContent = currentLang === 'en'
                    ? `No mainland rail here • nearest RZD hub ${stName} (~${rail.distKm} ${kmUnit})`
                    : `В городе нет сети РЖД • ближайшая ст. ${stName} (~${rail.distKm} ${kmUnit})`;
            } else if (rail.status === 'in_city') {
                const riverNote = rail.network === 'ferry_river'
                    ? (currentLang === 'en' ? ' via river crossing' : ', за речной переправой')
                    : '';
                label.textContent = currentLang === 'en'
                    ? `Rail station: ${stName} (~${rail.distKm} ${kmUnit}${riverNote})`
                    : `Ж/д вокзал в городе: ${stName} (~${rail.distKm} ${kmUnit}${riverNote})`;
            } else if (rail.status === 'nearby') {
                label.textContent = currentLang === 'en'
                    ? `No rail station in city • nearest ${stName} (~${rail.distKm} ${kmUnit})`
                    : `В городе нет вокзала • ближайший ${stName} (~${rail.distKm} ${kmUnit})`;
            } else {
                label.textContent = currentLang === 'en'
                    ? `No rail nearby • nearest station ${stName} (~${rail.distKm} ${kmUnit})`
                    : `Ж/д рядом нет • ближайшая ст. ${stName} (~${rail.distKm} ${kmUnit})`;
            }
        }

        function updateCityView(cityId) {
            const city = CITIES_DATA.find(c => c.id === cityId) || CITIES_DATA[0];
            const cityName = city.name[currentLang] || city.name.ru;
            const kufName = (currentLang === 'en') ? 'Krasnoufimsk' : 'Красноуфимск';
            const kmUnit = (currentLang === 'en') ? 'km' : 'км';

            // Обновляем плашку расстояния
            const distBadge = document.getElementById('city-distance-text');
            if (distBadge) {
                if (city.isDynamic) {
                    if (city.roadCheckStatus === 'no_road') {
                        distBadge.textContent = `${cityName} → ${kufName}: ~${city.straightKm} ${kmUnit} (${currentLang === 'en' ? 'straight line • no road route' : 'по прямой • автодороги нет'})`;
                    } else if (city.roadCheckStatus === 'ferry') {
                        distBadge.textContent = `${cityName} → ${kufName}: ~${city.distKm} ${kmUnit} (${currentLang === 'en' ? 'road + sea ferry' : 'дорога + морской паром'})`;
                    } else if (city.roadCheckStatus === 'ferry_river') {
                        distBadge.textContent = `${cityName} → ${kufName}: ~${city.distKm} ${kmUnit} (${currentLang === 'en' ? 'OSRM road + river crossing' : 'автодорога OSRM + переправа'})`;
                    } else if (city.roadCheckStatus === 'ok') {
                        distBadge.textContent = `${cityName} → ${kufName}: ~${city.distKm} ${kmUnit} (${currentLang === 'en' ? 'OSRM road route' : 'автодорога OSRM'})`;
                    } else if (city.roadCheckStatus === 'checking') {
                        distBadge.textContent = `${cityName} → ${kufName}: ~${city.distKm} ${kmUnit} (${currentLang === 'en' ? 'checking road...' : 'проверяем дорогу...'})`;
                    } else {
                        distBadge.textContent = `${cityName} → ${kufName}: ~${city.distKm} ${kmUnit} (${currentLang === 'en' ? 'road estimate' : 'оценка по дороге'})`;
                    }
                } else {
                    distBadge.textContent = `${cityName} → ${kufName}: ~${city.distKm} ${kmUnit}`;
                }
            }
            updateCityAirportBadge(city);
            updateCityRailBadge(city);

            if (city.isDynamic && !city.roadDefinitive) {
                verifyDynamicCityRoad(city);
            }

            // Рендерим карточки транспорта.
            renderTransportCards(city);

            // Пересчитываем смету
            recalculateBudget();

            // Рендерим программу тура
            renderProgramDays();

            // Обновляем ссылку Яндекс.Карт
            updateNavigatorLink(city);

            // Обновляем чек-лист сборов в дорогу
            if (typeof renderChecklist === 'function') {
                renderChecklist();
            }
        }

        /* =========================================================================
           6. КАРТОЧКИ ТРАНСПОРТА И ПЕРЕСАДОК
           ========================================================================= */
        function renderTransportCards(city) {
            const grid = document.getElementById('transport-cards-grid');
            if (!grid) return;
            const dynWarn = document.getElementById('dynamic-city-warning');
            if (dynWarn) {
                dynWarn.className = 'dynamic-city-warning';
                if (!city.isDynamic) {
                    dynWarn.style.display = 'none';
                    dynWarn.textContent = '';
                } else {
                    dynWarn.style.display = 'block';
                    if (city.roadCheckStatus === 'no_road') {
                        dynWarn.classList.add('is-blocked');
                        const reasonNote = city.roadReason === 'isolated_region'
                            ? (currentLang === 'en'
                                ? 'No continuous year-round highway or rail links this northern/isolated region with Krasnoufimsk. Driving and local bus/train options are hidden — fly to Yekaterinburg (Koltsovo), and take a train or bus from Yekaterinburg to Krasnoufimsk.'
                                : 'Этот регион не имеет сквозной круглогодичной автодороги и ж/д-сообщения до Красноуфимска. Наземные варианты из пункта отправления скрыты — выберите перелёт до Екатеринбурга (Кольцово), а далее от Екатеринбурга доберитесь поездом или автобусом.')
                            : (currentLang === 'en'
                                ? 'No continuous land route reaches Krasnoufimsk (ocean or island separation). Car, direct train and intercity bus from this city are unavailable and hidden — fly to Yekaterinburg (Koltsovo), then take a train or bus from Yekaterinburg to Krasnoufimsk.'
                                : 'Сквозной сухопутной дороги до Красноуфимска нет (океан или остров). Автомобиль, прямой поезд и междугородний автобус из этого города невозможны и скрыты — выберите перелёт до Екатеринбурга (Кольцово), а от Екатеринбурга доберитесь поездом или автобусом.');
                        dynWarn.textContent = '🚫 ' + reasonNote;
                    } else if (city.roadCheckStatus === 'ferry') {
                        dynWarn.classList.add('is-ferry');
                        dynWarn.textContent = currentLang === 'en'
                            ? '⛴️ No continuous land highway reaches Krasnoufimsk — a sea ferry crossing (e.g., Vanino–Kholmsk) is required. Flying to Yekaterinburg (Koltsovo), then taking a train or bus from Yekaterinburg is recommended.'
                            : '⛴️ Сквозной сухопутной трассы до Красноуфимска нет — требуется морская паромная переправа (например, Ванино — Холмск). Рекомендуем перелёт до Екатеринбурга (Кольцово), а от Екатеринбурга — поезд или автобус.';
                    } else if (city.roadCheckStatus === 'ferry_river') {
                        dynWarn.classList.add('is-ferry');
                        dynWarn.textContent = currentLang === 'en'
                            ? `⛴️ Driving highway to Krasnoufimsk exists (~${city.distKm} km via OSRM), but includes a river ferry crossing (summer river ferries across Lena/Aldan or winter ice crossings). Check crossing schedules or alternative detours in a navigator; for this distance flying via Yekaterinburg is much faster.`
                            : `⛴️ Автодорога до Красноуфимска есть (~${city.distKm} км по OSRM), но по пути встречаются речные/сезонные переправы (например, через Лену/Алдан в Якутии или зимние ледовые переправы). Проверьте их работу или объезд в навигаторе; на такой дистанции быстрее перелёт через Екатеринбург.`;
                    } else if (city.roadCheckStatus === 'ok') {
                        dynWarn.classList.add('is-ok');
                        if (city.roadAdvisory === 'border_transit') {
                            dynWarn.textContent = currentLang === 'en'
                                ? `✅ OSRM road route confirmed (~${city.distKm} km), crossing Lithuania and Belarus borders (visas/transit permits required; alternatively Ust-Luga–Baltiysk ferry). Without border crossings, fly from Khrabrovo (KGD) to Yekaterinburg + train/bus.`
                                : `🛂 Автодорога по OSRM есть (~${city.distKm} км), но путь из Калининградской области проходит через границы Литвы и Беларуси (нужны виза/УТД) или паром Усть-Луга — Балтийск. Без погранпереходов удобнее перелёт из Храброво (KGD) до Екатеринбурга + поезд/автобус.`;
                        } else {
                            dynWarn.textContent = currentLang === 'en'
                                ? `✅ Road connectivity confirmed via OSRM (~${city.distKm} km). Fuel is estimated roughly; verify train, bus and flight timetables and fares for your travel date.`
                                : `✅ Наличие автодороги подтверждено через OSRM (~${city.distKm} км). Топливо рассчитано ориентировочно; расписание поездов, автобусов и перелётов уточняйте на вашу дату.`;
                        }
                    } else if (city.roadCheckStatus === 'checking') {
                        dynWarn.classList.add('is-checking');
                        dynWarn.textContent = currentLang === 'en'
                            ? '🔍 Checking actual road connectivity and route distance via OpenStreetMap/OSRM...'
                            : '🔍 Проверяем наличие автомобильной дороги и точное расстояние через OpenStreetMap/OSRM...';
                    } else {
                        dynWarn.textContent = currentLang === 'en'
                            ? '⚠️ Live OSRM road check is currently unavailable (offline or server timeout). Driving distance is roughly estimated (~1.4× straight line); check the route in a navigator and carrier schedules before travelling.'
                            : '⚠️ Онлайн-проверка дороги через OSRM сейчас недоступна (офлайн или нет ответа сервера). Расстояние дано ориентировочно (×1,4 от прямой); проверьте маршрут в навигаторе и рейсы у перевозчиков.';
                    }
                }
            }

            let html = '';
            const numLocale = currentLang === 'en' ? 'en-US' : 'ru-RU';
            city.options.forEach((opt, idx) => {
                const isActive = (idx === selectedTransportIndex);
                const title = opt.title[currentLang] || opt.title.ru;
                const badge = opt.badge[currentLang] || opt.badge.ru;
                const time = opt.time[currentLang] || opt.time.ru;
                const desc = opt.desc[currentLang] || opt.desc.ru;
                const range = getEstimatedTransportRange(opt);
                const isPerVehicle = (opt.priceUnit === 'perVehicle' || opt.type === 'car');
                const unitSuffix = range
                    ? (isPerVehicle
                        ? (currentLang === 'en' ? ' / car' : ' / авто')
                        : (currentLang === 'en' ? ' / ticket' : ' / билет'))
                    : '';
                const priceLabel = !range
                    ? (currentLang === 'en' ? 'check actual fare' : 'уточните тариф')
                    : `${range.min.toLocaleString(numLocale)}–${range.max.toLocaleString(numLocale)} ₽${unitSuffix}`;

                let groupTotalHtml = '';
                if (range) {
                    const mult = isPerVehicle
                        ? Math.ceil(tripPersons / (opt.vehicleCapacity || 5))
                        : tripPersons;
                    const gMin = (range.min * 2 * mult).toLocaleString(numLocale);
                    const gMax = (range.max * 2 * mult).toLocaleString(numLocale);
                    const grpLabel = currentLang === 'en'
                        ? `Round-trip for ${tripPersons}:`
                        : `Туда-обратно на ${tripPersons} чел.:`;
                    groupTotalHtml = `<div class="transport-group-total"><span>${grpLabel}</span> <strong>${gMin}–${gMax} ₽</strong></div>`;
                } else {
                    const grpHint = currentLang === 'en'
                        ? 'Total depends on tickets selected for your date'
                        : 'Итог за дорогу зависит от тарифа на вашу дату';
                    groupTotalHtml = `<div class="transport-group-total is-muted">${grpHint}</div>`;
                }

                const svgClock = '<svg class="transport-meta-svg" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
                const svgTicket = '<svg class="transport-meta-svg" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v1.5a1.5 1.5 0 0 0 0 3V15a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1.5a1.5 1.5 0 0 0 0-3V9Z"/></svg>';

                html += `
                    <div class="transport-card ${isActive ? 'active' : ''}" role="button" tabindex="0" aria-pressed="${isActive}" data-transport-idx="${idx}">
                        <div>
                            <div class="transport-top">
                                <span class="transport-mode-badge">${badge}</span>
                                <span class="transport-check-icon" aria-hidden="true" title="${isActive ? (currentLang === 'en' ? 'Selected' : 'Выбрано') : ''}">
                                    <svg viewBox="0 0 20 20" width="18" height="18" fill="none">
                                        <circle cx="10" cy="10" r="10" fill="#22c55e"/>
                                        <path d="M6 10.2L8.7 13L14.2 7.5" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
                                    </svg>
                                </span>
                            </div>
                            <h3 class="transport-title">${opt.icon} ${title}</h3>
                            <div class="transport-meta-row">
                                <span class="transport-meta-item">${svgClock} ${time}</span>
                                <span class="transport-meta-item">${svgTicket} ${priceLabel}</span>
                            </div>
                            ${groupTotalHtml}
                        </div>
                        <div class="transport-route-desc">${desc}</div>
                    </div>
                `;
            });

            keepFocusOnRender(grid, 'data-transport-idx', () => { grid.innerHTML = html; });
        }

        function selectTransport(idx) {
            selectedTransportIndex = idx;
            const city = CITIES_DATA.find(c => c.id === currentCityId);
            if (city) {
                renderTransportCards(city);
                recalculateBudget();
                renderProgramDays();
                updateNavigatorLink(city);
                if (typeof renderChecklist === 'function') {
                    renderChecklist();
                }
                savePlannerDraft();
            }
        }

        /* =========================================================================
           7. ПАРАМЕТРЫ ПОЕЗДКИ И РАСЧЕТ СМЕТЫ
           ========================================================================= */
        function setSetting(type, val) {
            const limit = type === 'days' ? 14 : 20;
            const numVal = Math.max(1, Math.min(limit, Math.trunc(Number(val)) || 1));
            if (type === 'days') tripDays = numVal;
            if (type === 'persons' || type === 'people') tripPersons = numVal;

            const targetType = (type === 'people') ? 'persons' : type;
            document.querySelectorAll(`.setting-btn[data-type="${targetType}"]`).forEach(btn => {
                if (parseInt(btn.getAttribute('data-val'), 10) === numVal) {
                    btn.classList.add('active');
                } else {
                    btn.classList.remove('active');
                }
            });

            const exactPersonsInput = document.getElementById('persons-exact-input');
            if ((type === 'persons' || type === 'people') && exactPersonsInput) {
                exactPersonsInput.value = String(tripPersons);
                const curCity = CITIES_DATA.find(c => c.id === currentCityId);
                if (curCity) renderTransportCards(curCity);
            }
            const exactDaysInput = document.getElementById('days-exact-input');
            if (type === 'days' && exactDaysInput) exactDaysInput.value = String(tripDays);
            recalculateBudget();
            renderProgramDays();
            savePlannerDraft();
        }

        function setExactDays(val) {
            if (val === '') return;
            const n = Math.max(1, Math.min(14, Math.trunc(Number(val)) || 1));
            const input = document.getElementById('days-exact-input');
            if (input) input.value = String(n);
            tripDays = n;
            document.querySelectorAll('.setting-btn[data-type="days"]').forEach(btn => btn.classList.toggle('active', parseInt(btn.getAttribute('data-val'), 10) === n));
            recalculateBudget();
            renderProgramDays();
            if (typeof renderChecklist === 'function') renderChecklist();
            savePlannerDraft();
        }

        function setExactPersons(val) {
            if (val === '') return;
            const n = Math.max(1, Math.min(20, Math.trunc(Number(val)) || 1));
            const input = document.getElementById('persons-exact-input');
            if (input) input.value = String(n);
            tripPersons = n;
            document.querySelectorAll('.setting-btn[data-type="persons"]').forEach(btn => btn.classList.toggle('active', parseInt(btn.getAttribute('data-val'), 10) === n));
            const curCity = CITIES_DATA.find(c => c.id === currentCityId);
            if (curCity) renderTransportCards(curCity);
            recalculateBudget();
            savePlannerDraft();
        }

        // Условная сезонная поправка по дате начала поездки. Топливо (авто), питание и 0 ₽ жильё не меняются.
        function getDateAdjustment(mode = 'long') {
            const d = parseIsoLocal(tripDate);
            if (!d || toIsoLocal(d) !== tripDate) return null;
            const month = d.getMonth() + 1;
            const isWeekend = (d.getDay() === 0 || d.getDay() === 6);
            if (mode === 'local') {
                // Пригородные поезда, автобусы и попутчики меняются слабо (±3..5%).
                const baseLocal = (month >= 6 && month <= 8) ? 3
                    : (month === 12 || month <= 2) ? 2
                    : (month >= 3 && month <= 5) ? -3 : 1;
                return baseLocal + (isWeekend ? 2 : 0);
            }
            // Дальние поезда и отели: умеренная поправка от -5% (весна в будни) до +10% (летние выходные).
            const baseLong = (month >= 6 && month <= 8) ? 7
                : (month === 12 || month <= 2) ? 5
                : (month >= 3 && month <= 5) ? -5 : 2;
            return baseLong + (isWeekend ? 3 : 0);
        }

        function roundFareForDisplay(value, percent) {
            if (percent === 0) return value;
            const raw = value * (100 + percent) / 100;
            const step = value <= 1500 ? 10 : 50;
            return Math.max(0, Math.round(raw / step) * step);
        }

        function getEstimatedTransportRange(opt) {
            if (!opt || opt.priceOneWay == null) return null;
            const isLocalTransit = (opt.type === 'train_fast' || opt.type === 'bus' || opt.type === 'carpool');
            const adjustment = getDateAdjustment(isLocalTransit ? 'local' : 'long');
            const percent = (adjustment != null && opt.type !== 'car') ? adjustment : 0;
            const min = opt.priceMin != null ? opt.priceMin : opt.priceOneWay;
            const max = opt.priceMax != null ? opt.priceMax : opt.priceOneWay;
            return percent === 0
                ? { min, max, percent: 0 }
                : { min: roundFareForDisplay(min, percent), max: roundFareForDisplay(max, percent), percent };
        }

        function getEffectiveHotelNightRate() {
            if (hotelCostPerNight <= 0) return { rate: 0, percent: 0 };
            const adjustment = getDateAdjustment('long');
            const percent = adjustment != null ? adjustment : 0;
            return {
                rate: percent === 0 ? hotelCostPerNight : Math.max(0, Math.round(hotelCostPerNight * (100 + percent) / 5000) * 50),
                percent
            };
        }

        function updateTripDateNote() {
            const note = document.getElementById('trip-date-note');
            if (!note) return;
            const d = parseIsoLocal(tripDate);
            if (!d || toIsoLocal(d) !== tripDate) {
                note.textContent = i18nPlanner[currentLang].tripDateNote;
                return;
            }
            const city = CITIES_DATA.find(c => c.id === currentCityId) || CITIES_DATA[0];
            const opt = city && city.options ? (city.options[selectedTransportIndex] || city.options[0]) : null;
            const trRange = getEstimatedTransportRange(opt);
            const hotelInfo = getEffectiveHotelNightRate();
            const fmtPct = p => (p > 0 ? '+' : '') + p + '%';
            const trPartRu = trRange && trRange.percent !== 0
                ? `транспорт ${fmtPct(trRange.percent)}`
                : (opt && opt.type === 'car' ? 'топливо (авто) не пересчитывается' : 'тарифы транспорта уточняйте на дату');
            const trPartEn = trRange && trRange.percent !== 0
                ? `transport ${fmtPct(trRange.percent)}`
                : (opt && opt.type === 'car' ? 'car fuel is unchanged' : 'check transport fares for date');
            const hotelNights = Math.max(0, tripDays - 1);
            const hPartRu = (hotelCostPerNight > 0 && hotelNights > 0 && hotelInfo.percent !== 0)
                ? `, жильё ${fmtPct(hotelInfo.percent)}`
                : (hotelCostPerNight === 0 ? ', жильё 0 ₽' : '');
            const hPartEn = (hotelCostPerNight > 0 && hotelNights > 0 && hotelInfo.percent !== 0)
                ? `, lodging ${fmtPct(hotelInfo.percent)}`
                : (hotelCostPerNight === 0 ? ', lodging 0 RUB' : '');

            note.textContent = currentLang === 'en'
                ? `Selected: ${formatTripDateDisplay(tripDate)}. Seasonal estimate: ${trPartEn}${hPartEn}. Actual prices must be checked before booking.`
                : `Выбрано: ${formatTripDateDisplay(tripDate)}. Условная поправка: ${trPartRu}${hPartRu}. Фактические цены уточняйте при бронировании.`;
        }

        function onTripDateChange(val) {
            tripDate = val || '';
            const city = CITIES_DATA.find(c => c.id === currentCityId);
            if (city) { renderTransportCards(city); updateNavigatorLink(city); }
            recalculateBudget();
            updateTripDateNote();
            savePlannerDraft();
        }

        /* --- Кастомный календарь даты поездки: темизированный, RU/EN, вместо нативного --- */
        let tripCalCursor = null;
        function tripDateLocale() { return currentLang === 'en' ? 'en-GB' : 'ru-RU'; }
        function pad2(n) { return String(n).padStart(2, '0'); }
        function toIsoLocal(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
        function parseIsoLocal(iso) {
            const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
            return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
        }
        function formatTripDateDisplay(iso) {
            const d = parseIsoLocal(iso);
            if (!d) return iso || '';
            return new Intl.DateTimeFormat(tripDateLocale(), { day: 'numeric', month: 'long', year: 'numeric' }).format(d).replace(/\s*г\.$/, '');
        }
        function updateTripDateButtonText() {
            const txt = document.getElementById('trip-date-text');
            if (!txt) return;
            txt.textContent = tripDate ? formatTripDateDisplay(tripDate) : (currentLang === 'en' ? 'dd.mm.yyyy' : 'дд.мм.гггг');
            txt.classList.toggle('is-placeholder', !tripDate);
        }
        function closeTripCalendar(restoreFocus = false) {
            const cal = document.getElementById('trip-calendar');
            const btn = document.getElementById('trip-date-btn');
            const wasOpen = !!(cal && !cal.hidden);
            const focusInside = !!(wasOpen && cal && document.activeElement && cal.contains(document.activeElement));
            if (cal) cal.hidden = true;
            if (btn) {
                btn.setAttribute('aria-expanded', 'false');
                if (restoreFocus && wasOpen && (focusInside || document.activeElement === btn)) {
                    btn.focus();
                }
            }
        }
        function toggleTripCalendar(ev) {
            if (ev) ev.stopPropagation();
            const cal = document.getElementById('trip-calendar');
            const btn = document.getElementById('trip-date-btn');
            if (!cal) return;
            if (cal.hidden) {
                const base = parseIsoLocal(tripDate) || new Date();
                tripCalCursor = new Date(base.getFullYear(), base.getMonth(), 1);
                renderTripCalendar();
                cal.hidden = false;
                if (btn) btn.setAttribute('aria-expanded', 'true');
            } else {
                closeTripCalendar();
            }
        }
        function shiftTripCalendar(delta, ev) {
            if (ev) ev.stopPropagation();
            if (!tripCalCursor) tripCalCursor = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
            tripCalCursor = new Date(tripCalCursor.getFullYear(), tripCalCursor.getMonth() + delta, 1);
            renderTripCalendar();
        }
        function pickTripDate(iso) {
            const hidden = document.getElementById('trip-date-input');
            if (hidden) hidden.value = iso || '';
            closeTripCalendar(true);
            onTripDateChange(iso || '');
            updateTripDateButtonText();
        }
        function renderTripCalendar() {
            const cal = document.getElementById('trip-calendar');
            if (!cal) return;
            const now = new Date();
            const todayIso = toIsoLocal(now);
            const minCursor = new Date(now.getFullYear(), now.getMonth(), 1);
            const maxCursor = new Date(now.getFullYear(), now.getMonth() + 24, 1);
            if (!tripCalCursor || tripCalCursor < minCursor) tripCalCursor = minCursor;
            if (tripCalCursor > maxCursor) tripCalCursor = maxCursor;
            const y = tripCalCursor.getFullYear();
            const m = tripCalCursor.getMonth();
            const monthTitleRaw = new Intl.DateTimeFormat(tripDateLocale(), { month: 'long', year: 'numeric' }).format(tripCalCursor).replace(/\s*г\.$/, '');
            const monthTitle = monthTitleRaw.charAt(0).toUpperCase() + monthTitleRaw.slice(1);
            const wdFmt = new Intl.DateTimeFormat(tripDateLocale(), { weekday: 'short' });
            let headCells = '';
            for (let i = 0; i < 7; i++) {
                headCells += `<span class="trip-cal-wd">${wdFmt.format(new Date(2024, 0, 1 + i))}</span>`;
            }
            const firstDow = (new Date(y, m, 1).getDay() + 6) % 7;
            const daysInMonth = new Date(y, m + 1, 0).getDate();
            let cells = '';
            for (let i = 0; i < firstDow; i++) cells += '<span class="trip-cal-day is-empty"></span>';
            for (let d = 1; d <= daysInMonth; d++) {
                const iso = y + '-' + pad2(m + 1) + '-' + pad2(d);
                const isPast = iso < todayIso;
                const cls = 'trip-cal-day' + (iso === tripDate ? ' is-selected' : '') + (iso === todayIso ? ' is-today' : '');
                cells += `<button type="button" class="${cls}" ${isPast ? 'disabled' : `data-trip-pick="${iso}"`}>${d}</button>`;
            }
            const canPrev = tripCalCursor > minCursor;
            const canNext = tripCalCursor < maxCursor;
            const prevLabel = currentLang === 'en' ? 'Previous month' : 'Предыдущий месяц';
            const nextLabel = currentLang === 'en' ? 'Next month' : 'Следующий месяц';
            const todayLabel = currentLang === 'en' ? 'Today' : 'Сегодня';
            const clearLabel = currentLang === 'en' ? 'Clear' : 'Сбросить';
            cal.innerHTML = `
                <div class="trip-cal-head">
                    <button type="button" class="trip-cal-nav" aria-label="${prevLabel}" ${canPrev ? 'data-cal-shift="-1"' : 'disabled'}>‹</button>
                    <span class="trip-cal-title">${monthTitle}</span>
                    <button type="button" class="trip-cal-nav" aria-label="${nextLabel}" ${canNext ? 'data-cal-shift="1"' : 'disabled'}>›</button>
                </div>
                <div class="trip-cal-week">${headCells}</div>
                <div class="trip-cal-grid">${cells}</div>
                <div class="trip-cal-foot">
                    <button type="button" class="trip-cal-foot-btn" data-trip-pick="${todayIso}">${todayLabel}</button>
                    <button type="button" class="trip-cal-foot-btn" data-trip-pick="">${clearLabel}</button>
                </div>`;
        }
        document.addEventListener('click', function (e) {
            const wrap = document.getElementById('trip-date-picker');
            const cal = document.getElementById('trip-calendar');
            if (!wrap || !cal || cal.hidden) return;
            const path = typeof e.composedPath === 'function' ? e.composedPath() : null;
            const inside = path ? path.indexOf(wrap) !== -1 : wrap.contains(e.target);
            if (!inside) closeTripCalendar(false);
        });

        const HOTEL_OPTIONS_DATA = {
            0: {
                icon: '🏠',
                ru: { title: 'У родных / без затрат на жильё', price: '0 ₽ / сутки', short: 'У родных / без затрат (0 ₽)' },
                en: { title: 'Staying with friends / no fee', price: '0 ₽ / night', short: 'With friends / no fee (0 ₽)' }
            },
            1600: {
                icon: '🏡',
                ru: { title: 'Гостевой дом / Квартира', price: '~1 600 ₽ / сутки', short: 'Гостевой дом (~1 600 ₽)' },
                en: { title: 'Guesthouse / Apartment', price: '~1,600 ₽ / night', short: 'Guesthouse (~1,600 ₽)' }
            },
            2800: {
                icon: '🏨',
                ru: { title: 'Гостиница «Центральная» / «Ковчег»', price: '~2 800 ₽ / сутки', short: 'Гостиница «Центральная» / «Ковчег» (~2 800 ₽)' },
                en: { title: 'Hotel "Tsentralnaya" / "Kovcheg"', price: '~2,800 ₽ / night', short: 'Hotel "Tsentralnaya" / "Kovcheg" (~2,800 ₽)' }
            },
            4200: {
                icon: '⭐',
                ru: { title: 'Комфорт / Отель с завтраком', price: '~4 200 ₽ / сутки', short: 'Комфорт / Отель (~4 200 ₽)' },
                en: { title: 'Comfort / Hotel with breakfast', price: '~4,200 ₽ / night', short: 'Comfort / Hotel (~4,200 ₽)' }
            }
        };

        const FOOD_OPTIONS_DATA = {
            350: {
                icon: '🛒',
                ru: { title: 'Готовим сами: продукты из магазина', price: '~350 ₽ / день', short: 'Готовим сами (~350 ₽)' },
                en: { title: 'Cook ourselves: groceries from the shop', price: '~350 ₽ / day', short: 'Self-catering (~350 ₽)' }
            },
            500: {
                icon: '☕',
                ru: { title: 'Эконом: выпечка, столовые', price: '~500 ₽ / день', short: 'Эконом: столовые (~500 ₽)' },
                en: { title: 'Economy: bakeries, canteens', price: '~500 ₽ / day', short: 'Economy: canteens (~500 ₽)' }
            },
            950: {
                icon: '🍽️',
                ru: { title: 'Стандарт: уютные кафе на Советской', price: '~950 ₽ / день', short: 'Стандарт: уютные кафе на Советской (~950 ₽)' },
                en: { title: 'Standard: cozy cafes on Sovetskaya', price: '~950 ₽ / day', short: 'Standard: cozy cafes on Sovetskaya (~950 ₽)' }
            },
            1600: {
                icon: '🍷',
                ru: { title: 'Рестораны и уральская кухня', price: '~1 600 ₽ / день', short: 'Рестораны уральской кухни (~1 600 ₽)' },
                en: { title: 'Restaurants & Ural cuisine', price: '~1,600 ₽ / day', short: 'Restaurants & cuisine (~1,600 ₽)' }
            }
        };

        function syncCustomSelectAria() {
            [['hotel'], ['food']].forEach(([type]) => {
                const wrap = document.getElementById(type + '-custom-wrap');
                const trigger = document.getElementById(type + '-trigger');
                const menu = document.getElementById(type + '-menu');
                const open = !!(wrap && wrap.classList.contains('open'));
                if (trigger) trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
                if (menu) menu.querySelectorAll('.custom-select-option').forEach(opt => opt.setAttribute('aria-selected', opt.classList.contains('selected') ? 'true' : 'false'));
            });
        }

        function closeCustomSelect(type, restoreFocus = false) {
            const wrap = document.getElementById(type + '-custom-wrap');
            const menu = document.getElementById(type + '-menu');
            const trigger = document.getElementById(type + '-trigger');
            const wasOpen = !!(wrap && wrap.classList.contains('open'));
            const activeInside = !!(wrap && document.activeElement && wrap.contains(document.activeElement));
            if (wrap) wrap.classList.remove('open');
            if (menu) menu.classList.remove('show');
            if (trigger) trigger.classList.remove('active');
            if (restoreFocus && wasOpen && (activeInside || document.activeElement === trigger) && trigger) {
                trigger.focus();
            }
            return wasOpen;
        }

        function toggleCustomSelect(type) {
            const other = type === 'hotel' ? 'food' : 'hotel';
            closeCustomSelect(other, false);
            const wrap = document.getElementById(type + '-custom-wrap');
            const menu = document.getElementById(type + '-menu');
            const trigger = document.getElementById(type + '-trigger');
            if (wrap) wrap.classList.toggle('open');
            if (menu) menu.classList.toggle('show');
            if (trigger) trigger.classList.toggle('active');
            syncCustomSelectAria();
        }

        function selectCustomOptionByVal(type, val) {
            const select = document.getElementById(type + '-select');
            if (select) select.value = val;
            closeCustomSelect(type, false);
            const menu = document.getElementById(type + '-menu');
            if (menu) {
                menu.querySelectorAll('.custom-select-option').forEach(opt => {
                    opt.classList.toggle('selected', parseInt(opt.getAttribute('data-val'), 10) === val);
                });
            }
            updateCustomSelectLabels();
            recalculateBudget();
            syncCustomSelectAria();
            savePlannerDraft();
            const trigger = document.getElementById(type + '-trigger');
            if (trigger) trigger.focus();
        }

        function chooseHotel(val) {
            const parsed = parseInt(val, 10);
            hotelCostPerNight = Number.isFinite(parsed) ? parsed : 2800;
            selectCustomOptionByVal('hotel', hotelCostPerNight);
        }

        function chooseFood(val) {
            const parsed = parseInt(val, 10);
            foodCostPerDayPerPerson = Number.isFinite(parsed) ? parsed : 950;
            selectCustomOptionByVal('food', foodCostPerDayPerPerson);
        }

        function updateCustomSelectLabels() {
            const lang = (currentLang === 'en') ? 'en' : 'ru';

            // 1. Отель
            const currentHotel = Object.prototype.hasOwnProperty.call(HOTEL_OPTIONS_DATA, hotelCostPerNight)
                ? HOTEL_OPTIONS_DATA[hotelCostPerNight]
                : HOTEL_OPTIONS_DATA[2800];
            const hotelTriggerText = document.getElementById('hotel-trigger-text');
            if (hotelTriggerText && currentHotel) {
                hotelTriggerText.textContent = `${currentHotel.icon} ${currentHotel[lang].short}`;
            }
            const hotelMenu = document.getElementById('hotel-menu');
            if (hotelMenu) {
                hotelMenu.querySelectorAll('.custom-select-option').forEach(opt => {
                    const v = parseInt(opt.getAttribute('data-val'), 10);
                    const data = HOTEL_OPTIONS_DATA[v];
                    if (data) {
                        const titleEl = opt.querySelector('.opt-title');
                        const priceEl = opt.querySelector('.opt-price');
                        if (titleEl) titleEl.textContent = data[lang].title;
                        if (priceEl) priceEl.textContent = data[lang].price;
                    }
                });
            }

            // 2. Питание
            const currentFood = FOOD_OPTIONS_DATA[foodCostPerDayPerPerson] || FOOD_OPTIONS_DATA[950];
            const foodTriggerText = document.getElementById('food-trigger-text');
            if (foodTriggerText && currentFood) {
                foodTriggerText.textContent = `${currentFood.icon} ${currentFood[lang].short}`;
            }
            const foodMenu = document.getElementById('food-menu');
            if (foodMenu) {
                foodMenu.querySelectorAll('.custom-select-option').forEach(opt => {
                    const v = parseInt(opt.getAttribute('data-val'), 10);
                    const data = FOOD_OPTIONS_DATA[v];
                    if (data) {
                        const titleEl = opt.querySelector('.opt-title');
                        const priceEl = opt.querySelector('.opt-price');
                        if (titleEl) titleEl.textContent = data[lang].title;
                        if (priceEl) priceEl.textContent = data[lang].price;
                    }
                });
            }
        }

        function onHotelChange(val) {
            chooseHotel(val);
        }

        function onFoodChange(val) {
            chooseFood(val);
        }

        function fmtMoney(v) {
            return (typeof currentLang !== 'undefined' && currentLang === 'en')
                ? v.toLocaleString('en-US') + ' RUB'
                : v.toLocaleString('ru-RU') + ' ₽';
        }

        let latestBudgetShares = { transport: 0, hotel: 0, food: 0, culture: 0, rawPcts: { transport: 0, hotel: 0, food: 0, culture: 0 }, hasFare: true };

        function recalculateBudget() {
            const city = CITIES_DATA.find(c => c.id === currentCityId) || CITIES_DATA[0];
            const transportOpt = city.options[selectedTransportIndex] || city.options[0];
            const hasFare = !!(transportOpt && transportOpt.priceOneWay != null);
            const estimatedRange = getEstimatedTransportRange(transportOpt);
            const unitMin = estimatedRange ? estimatedRange.min : 0;
            const unitMax = estimatedRange ? estimatedRange.max : 0;
            let transportMultiplier = tripPersons;
            if (transportOpt && transportOpt.priceUnit === 'perVehicle') transportMultiplier = Math.ceil(tripPersons / (transportOpt.vehicleCapacity || 5));
            else if (transportOpt && transportOpt.type === 'car') transportMultiplier = Math.ceil(tripPersons / 5);
            const transportMinTotal = unitMin * 2 * transportMultiplier;
            const transportMaxTotal = unitMax * 2 * transportMultiplier;
            const transportTotal = Math.round((transportMinTotal + transportMaxTotal) / 2);
            const nights = Math.max(0, tripDays - 1);
            const roomsNeeded = Math.ceil(tripPersons / 2);
            const effectiveHotel = getEffectiveHotelNightRate();
            const hotelTotal = nights * effectiveHotel.rate * roomsNeeded;
            const foodTotal = tripDays * tripPersons * foodCostPerDayPerPerson;
            const museumsPerPerson = (tripDays >= 2) ? 500 : 250;
            const museumsTotal = museumsPerPerson * tripPersons;
            const souvenirsTotal = 350 * tripPersons;
            const nonTransportTotal = hotelTotal + foodTotal + museumsTotal + souvenirsTotal;
            const grandMin = transportMinTotal + nonTransportTotal;
            const grandMax = transportMaxTotal + nonTransportTotal;
            const grandTotal = transportTotal + nonTransportTotal;
            const perPerson = Math.round(grandTotal / tripPersons);
            const perPersonMin = Math.round(grandMin / tripPersons);
            const perPersonMax = Math.round(grandMax / tripPersons);
            document.getElementById('budget-total-val').textContent = hasFare ? `${fmtMoney(grandMin)} – ${fmtMoney(grandMax)}` : `${fmtMoney(grandTotal)} + ${currentLang === 'ru' ? 'дорога по тарифу' : 'fare TBC'}`;
            document.getElementById('budget-per-person-val').textContent = (currentLang === 'ru')
                ? (hasFare ? `${fmtMoney(perPersonMin)} – ${fmtMoney(perPersonMax)} на 1 человека` : `${fmtMoney(perPerson)} на человека без дороги`)
                : (hasFare ? `${fmtMoney(perPersonMin)} – ${fmtMoney(perPersonMax)} per person` : `${fmtMoney(perPerson)} per person excl. fare`);
            document.getElementById('row-transport-val').textContent = hasFare ? `${fmtMoney(transportMinTotal)} – ${fmtMoney(transportMaxTotal)}` : (currentLang === 'ru' ? 'проверьте тариф на дату' : 'check fare for your date');
            const hotelAdjSuffix = effectiveHotel.percent !== 0 ? ` (${effectiveHotel.percent > 0 ? '+' : ''}${effectiveHotel.percent}%)` : '';
            document.getElementById('row-hotel-val').textContent = nights > 0
                ? (hotelCostPerNight === 0 ? (currentLang === 'ru' ? '0 ₽ (без затрат)' : '0 RUB (no hotel cost)') : `~${fmtMoney(hotelTotal)}${hotelAdjSuffix}`)
                : (currentLang === 'ru' ? '0 ₽ (без ночёвки)' : '0 RUB (day trip)');
            document.getElementById('row-food-val').textContent = `~${fmtMoney(foodTotal)}`;
            document.getElementById('row-museums-val').textContent = `~${fmtMoney(museumsTotal)}`;
            document.getElementById('row-souvenirs-val').textContent = `~${fmtMoney(souvenirsTotal)}`;

            updateBudgetBreakdownBar({
                transport: hasFare ? transportTotal : 0,
                hotel: hotelTotal,
                food: foodTotal,
                culture: museumsTotal + souvenirsTotal,
                hasFare
            });
            updateTripDateNote();
            if (plannerInitComplete && typeof renderPlannerPrintSheet === 'function') {
                renderPlannerPrintSheet();
            }
        }

        // Округляем доли так, чтобы в сумме всегда было 100 %: недостающие единицы
        // получают статьи с наибольшим дробным остатком.
        function splitToWholePercents(parts, total) {
            const keys = Object.keys(parts);
            const result = {};
            keys.forEach(key => { result[key] = total > 0 ? Math.floor((parts[key] / total) * 100) : 0; });
            if (!(total > 0)) return result;
            const rest = 100 - keys.reduce((sum, key) => sum + result[key], 0);
            keys.slice()
                .sort((a, b) => ((parts[b] / total) * 100 - result[b]) - ((parts[a] / total) * 100 - result[a]))
                .slice(0, rest)
                .forEach(key => { result[key] += 1; });
            return result;
        }

        function updateBudgetBreakdownBar({ transport, hotel, food, culture, hasFare }) {
            const total = transport + hotel + food + culture;
            const rawPcts = splitToWholePercents({ transport, hotel, food, culture }, total);
            latestBudgetShares = { transport, hotel, food, culture, rawPcts, hasFare };

            const segMap = {
                transport: document.getElementById('seg-transport'),
                hotel: document.getElementById('seg-hotel'),
                food: document.getElementById('seg-food'),
                culture: document.getElementById('seg-culture')
            };
            const pctMap = {
                transport: document.getElementById('pct-transport'),
                hotel: document.getElementById('pct-hotel'),
                food: document.getElementById('pct-food'),
                culture: document.getElementById('pct-culture')
            };

            ['transport', 'hotel', 'food', 'culture'].forEach(key => {
                const seg = segMap[key];
                const pctEl = pctMap[key];
                const share = total > 0 ? (({ transport, hotel, food, culture })[key] / total) * 100 : 0;
                if (seg) {
                    seg.style.width = share > 0 ? `${share.toFixed(1)}%` : '0%';
                    seg.style.display = share > 0 ? 'block' : 'none';
                }
                if (pctEl) {
                    if (key === 'transport' && !hasFare) {
                        pctEl.textContent = '—';
                    } else {
                        pctEl.textContent = `${rawPcts[key]}%`;
                    }
                }
            });

            const bar = document.getElementById('budget-breakdown-bar');
            if (bar) {
                bar.setAttribute('aria-label', currentLang === 'en'
                    ? `Budget split: travel ${hasFare ? rawPcts.transport + '%' : 'TBC'}, stay ${rawPcts.hotel}%, food ${rawPcts.food}%, culture ${rawPcts.culture}%`
                    : `Структура бюджета: дорога ${hasFare ? rawPcts.transport + '%' : 'по тарифу'}, жильё ${rawPcts.hotel}%, еда ${rawPcts.food}%, досуг ${rawPcts.culture}%`);
            }
        }

        /* =========================================================================
           8. ПРОГРАММА ТУРА ПО ДНЯМ
           ========================================================================= */
        const PROGRAM_PLACE_SIGHT_MATCHERS = [
            { id: 'museum', re: /краеведческ.*музе|local history museum/i, ru: 'Музей на карте', en: 'Museum on map' },
            { id: 'zemstvo', re: /земск.*управ|zemstvo board/i, ru: 'Земская управа', en: 'Zemstvo Board' },
            { id: 'sobor', re: /свято-троицк|holy trinity cathedral/i, ru: 'Собор на карте', en: 'Cathedral' },
            { id: 'alleya-pamyati', re: /алле[яи]\s*памяти|alley of memory/i, ru: 'Аллея Памяти', en: 'Alley of Memory' },
            { id: 'naberezhnaya', re: /набережн.*уф|ufa embankment/i, ru: 'Набережная Уфы', en: 'Embankment' },
            { id: 'vokzal', re: /вокзал|station building/i, ru: 'Вокзал', en: 'Station' },
            { id: 'parovoz', re: /паровоз|locomotive l-1699/i, ru: 'Паровоз Л-1699', en: 'Locomotive' },
            { id: 'uchilische', re: /промышленное училище|real and industrial school/i, ru: 'Училище', en: 'Old School' },
            { id: 'museum-old', re: /шевелин|shevelin/i, ru: 'Дом Шевелина', en: 'Shevelin House' },
            { id: 'mizerov', re: /земск.*больниц|zemstvo hospital/i, ru: 'Музей больницы', en: 'Hospital Museum' },
            { id: 'sosnovye-bory', re: /целитель|tselitel/i, ru: 'Парк «Целитель»', en: 'Tselitel Park' },
            { id: 'divizionnaya', re: /дивь[яюе]|divya mountain/i, ru: 'Дивья гора', en: 'Divya Mountain' },
            { id: 'salavat-memorial', re: /салават|salavat/i, ru: 'Памятник Салавату', en: 'Salavat Marker' },
            { id: 'kazachya-izba', re: /казачья изба|cossack hut/i, ru: 'Казачья изба', en: 'Cossack Hut' },
            { id: 'watchtower', re: /часовн.*иосиф|камешк|chapel of st joseph|kameshek/i, ru: 'Камешек', en: 'Kameshek' },
            { id: 'gelikoprion', re: /геликоприон|helicoprion/i, ru: 'Геликоприон', en: 'Helicoprion' },
            { id: 'braviy-kazak', re: /бравый казак|brave cossack/i, ru: 'Бравый казак', en: 'Brave Cossack' },
            { id: 'perekrestok-vremen', re: /перекрёсток времён|crossroads of times|центральн.*площад|central square/i, ru: 'Площадь и часы', en: 'Square and Clock' },
            { id: 'girl-airplane', re: /девочк.*самол[её]т|girl with a plane/i, ru: 'Девочка с самолётиком', en: 'Girl with a Plane' },
            { id: 'ploshchad-iskusstv', re: /площад.*искусств|arts square/i, ru: 'Площадь искусств', en: 'Arts Square' },
            { id: 'polk-volodarskogo', re: /полк.*володарского|володарского полк|volodarsky/i, ru: 'Здание полка Володарского', en: 'Volodarsky Regiment Building' },
            { id: 'dom-stasovoy', re: /стасов|stasov/i, ru: 'Дом Стасовой', en: 'Stasova House' },
            { id: 'dom-senkevicha', re: /сенкевич|senkevich/i, ru: 'Дом Сенкевича', en: 'Senkevich House' },
            { id: 'gorupra', re: /винокурен|distiller/i, ru: 'Винокуренный завод', en: 'Distillery Building' },
            { id: 'sopki', re: /сопк|alexandrovski|aleksandrovski/i, ru: 'Александровские сопки', en: 'Alexandrovskiye Sopki' },
            { id: 'alexnevsky', re: /александра невского|александро-невск|alexander nevsky/i, ru: 'Храм Александра Невского', en: 'Alexander Nevsky Church' },
            { id: 'viaduct', re: /виадук|viaduct/i, ru: 'Рябиновский виадук', en: 'Ryabinovsky Viaduct' },
        ];

        function findProgramPlaceSightLinks(text) {
            if (!text) return [];
            const links = [];
            const seen = new Set();
            PROGRAM_PLACE_SIGHT_MATCHERS.forEach(item => {
                if (item.re.test(text) && !seen.has(item.id)) {
                    seen.add(item.id);
                    links.push({ id: item.id, label: item[currentLang] || item.ru });
                }
            });
            return links;
        }

        /* Дедупликация программы: один и тот же объект не должен предлагаться к
           посещению дважды в разных днях. Строка, где все объекты уже встречались
           ранее, убирается целиком (это повтор), а у остальных строк плашки
           «…на карте» ведут только к ещё не показанным объектам. Строки без
           объектов (дорога, еда, свободное время, предостережения) остаются. */
        function dedupeProgramSights(program) {
            const seen = new Set();
            const restTitle = { ru: 'Свободный день', en: 'Free day' };
            const restPlace = {
                ru: 'Свободный день: вернитесь к понравившимся местам или отдохните перед следующей прогулкой.',
                en: 'Free day: revisit the places you liked or rest before your next walk.'
            };
            program.forEach(day => {
                const kept = [];
                let hadSights = false;
                let keptSights = false;
                (day.places || []).forEach(p => {
                    // Матчим по обоим языкам: в одном из текстов объект может
                    // называться иначе («вокзал» в RU, «station building» в EN).
                    const links = findProgramPlaceSightLinks(((p.ru || '') + ' ' + (p.en || '')).trim());
                    if (links.length) hadSights = true;
                    const fresh = links.filter(l => !seen.has(l.id));
                    if (links.length && !fresh.length) return;
                    fresh.forEach(l => seen.add(l.id));
                    p._programLinks = fresh;
                    if (fresh.length) keptSights = true;
                    kept.push(p);
                });
                if (hadSights && !keptSights) {
                    // Все посещения этого дня уже были в предыдущих днях —
                    // помечаем день свободным, чтобы ниже собрать такие дни
                    // в один блок вместо стены одинаковых заглушек.
                    day.title = restTitle;
                    day.places = [{ ru: restPlace.ru, en: restPlace.en }];
                } else {
                    if (!kept.length) {
                        kept.push({ ru: restPlace.ru, en: restPlace.en });
                    }
                    day.places = kept;
                }
            });

        }

        function getActiveProgramList() {
            const daysKey = Math.min(4, Math.max(1, tripDays));
            const source = ITINERARY_PROGRAMS[daysKey] || ITINERARY_PROGRAMS[3];
            // Работаем с копиями строк: правки программы не должны менять исходные константы.
            let program = source.map(day => ({
                dayNum: day.dayNum,
                title: day.title,
                places: day.places.map(p => ({ ru: p.ru, en: p.en }))
            }));
            const extraTemplates = [
    {
        "title": {
            "ru": "Купеческий Красноуфимск",
            "en": "Merchant-era Krasnoufimsk"
        },
        "places": [
            {
                "ru": "Прогулка по Советской улице: здание земской управы, Советская, 17, и исторические фасады.",
                "en": "Walk along Sovetskaya Street: the former zemstvo board at No. 17 and historic façades."
            },
            {
                "ru": "Доходный дом К. А. Шевелина на улице Рогозинниковых, 35 — осмотр снаружи.",
                "en": "View K. A. Shevelin’s revenue house at 35 Rogozinnikovykh St. from outside."
            },
            {
                "ru": "Свободное время в центре; порядок точек и транспорт выберите по карте.",
                "en": "Free time in the centre; choose the order of stops and transport using a map."
            }
        ]
    },
    {
        "title": {
            "ru": "Арт-объекты набережной",
            "en": "Public art on the embankment"
        },
        "places": [
            {
                "ru": "Прогулка по открытым участкам набережной Уфы: скульптуры геликоприона и девочки с самолётиком.",
                "en": "Walk along open parts of the Ufa embankment: the Helicoprion and Girl with a Plane sculptures."
            },
            {
                "ru": "Найдите композицию «Бравый казак» и сравните её с историей крепости в карточках сайта.",
                "en": "Find the Brave Cossack composition and compare it with the fortress history in the site’s entries."
            },
            {
                "ru": "Перед прогулкой уточните доступность участков набережной; не заходите за ограждения.",
                "en": "Check which parts of the embankment are open; stay outside fenced areas."
            }
        ]
    },
    {
        "title": {
            "ru": "Земская медицина и парк",
            "en": "Zemstvo medicine and the park"
        },
        "places": [
            {
                "ru": "При возможности посетите музей земской больницы на улице Свободы, 16; часы и доступность павильонов уточните заранее.",
                "en": "If possible, visit the Zemstvo Hospital Museum at 16 Svobody St.; check hours and pavilion access in advance."
            },
            {
                "ru": "Прогуляйтесь по парку «Целитель», соблюдая правила территории музея.",
                "en": "Walk through Tselitel Park, observing the museum grounds rules."
            },
            {
                "ru": "Если музей закрыт, перенесите посещение и оставьте время для самостоятельной прогулки.",
                "en": "If the museum is closed, reschedule the visit and use the time for an independent walk."
            }
        ]
    },
    {
        "title": {
            "ru": "Образование и исторические здания",
            "en": "Education and historic buildings"
        },
        "places": [
            {
                "ru": "Осмотрите снаружи бывшее реальное и промышленное училище на улице Ленина, 79.",
                "en": "View the former Real and Industrial School at 79 Lenina St. from outside."
            },
            {
                "ru": "Вернитесь к зданию бывшей земской управы на Советской, 17 и прочитайте его карточку на сайте.",
                "en": "Return to the former zemstvo board at 17 Sovetskaya St. and read its entry on the site."
            },
            {
                "ru": "Перерыв в центре и свободное время; вход в действующие здания не предполагается.",
                "en": "Take a break in the centre; entry to occupied buildings is not assumed."
            }
        ]
    },
    {
        "title": {
            "ru": "Железнодорожная история",
            "en": "Railway history"
        },
        "places": [
            {
                "ru": "Посмотрите на историческое здание станции Красноуфимск, Станционная, 11.",
                "en": "View the historic Krasnoufimsk station building at 11 Stantsionnaya St."
            },
            {
                "ru": "Паровоз Л-1699 у локомотивного депо осматривайте только с доступной общественной территории.",
                "en": "View locomotive L-1699 near the depot only from publicly accessible areas."
            },
            {
                "ru": "Не выходите на пути, не проходите за ограждения и заранее проверьте подходы.",
                "en": "Do not enter railway tracks or fenced areas; check access in advance."
            }
        ]
    },
    {
        "title": {
            "ru": "Памятные места города",
            "en": "Town memorials"
        },
        "places": [
            {
                "ru": "Побывайте у Аллеи Памяти рядом со Свято-Троицким собором.",
                "en": "Visit the Alley of Memory near Holy Trinity Cathedral."
            },
            {
                "ru": "Если удобно добраться, осмотрите памятный знак Салавату Юлаеву на одноимённой улице.",
                "en": "If convenient, visit the Salavat Yulayev memorial marker on the street of the same name."
            },
            {
                "ru": "Соблюдайте уважительное поведение; время на дорогу между точками планируйте самостоятельно.",
                "en": "Act respectfully and allow time for travel between the stops."
            }
        ]
    },
    {
        "title": {
            "ru": "Крепость и Камешек",
            "en": "Fortress history and Kameshek"
        },
        "places": [
            {
                "ru": "Казачья изба на улице Риммы Горбуновой, 35: осмотр снаружи; возможность входа уточните заранее.",
                "en": "Cossack hut at 35 Rimmy Gorbunovoy St.: view from outside; check interior access in advance."
            },
            {
                "ru": "Часовня Иосифа Песнописца на Камешке: режим посещения уточните у прихода.",
                "en": "Chapel of St Joseph the Hymnographer at Kameshek: confirm visiting hours with the parish."
            },
            {
                "ru": "Продолжите прогулку по открытой части набережной, учитывая погоду и состояние дорожек.",
                "en": "Continue along an open part of the embankment, taking weather and path conditions into account."
            }
        ]
    },
    {
        "title": {
            "ru": "Городские улицы и площадь",
            "en": "Town streets and central square"
        },
        "places": [
            {
                "ru": "Посмотрите городские часы «Перекрёсток времён» и центральную площадь.",
                "en": "See the Crossroads of Times town clock and the central square."
            },
            {
                "ru": "Пройдите по историческим улицам центра; интересные здания рассматривайте с общественных участков.",
                "en": "Walk along the historic central streets and view buildings from public areas."
            },
            {
                "ru": "Зайдите в выбранное кафе или оставьте время для отдыха; наличие мест уточните самостоятельно.",
                "en": "Choose a café or take a break; check availability yourself."
            }
        ]
    },
    {
        "title": {
            "ru": "Дивья гора и спокойная прогулка",
            "en": "Divya Mountain and an easy walk"
        },
        "places": [
            {
                "ru": "При подходящей погоде посетите Дивью гору по безопасному доступному маршруту.",
                "en": "In suitable weather, visit Divya Mountain using a safe, accessible route."
            },
            {
                "ru": "В дождь или гололёд замените подъём прогулкой по открытым участкам набережной.",
                "en": "In rain or ice, replace the climb with a walk along open parts of the embankment."
            },
            {
                "ru": "Оставьте время для фотографий и отдыха; не приближайтесь к опасным склонам.",
                "en": "Allow time for photos and rest; keep away from dangerous slopes."
            }
        ]
    },
    {
        "title": {
            "ru": "Любимые места и завершение поездки",
            "en": "Favourite places and departure"
        },
        "places": [
            {
                "ru": "Вернитесь к понравившемуся объекту в городской черте или повторно посетите открытый музей.",
                "en": "Return to a favourite location within town or revisit an open museum."
            },
            {
                "ru": "Оставьте время на обед, сбор вещей и проверку транспорта на обратную дорогу.",
                "en": "Allow time for lunch, packing and checking return transport."
            },
            {
                "ru": "Отъезд запланируйте с запасом; посещения и билеты уточняйте самостоятельно.",
                "en": "Allow a buffer for departure; check visits and tickets independently."
            }
        ]
    }
];
            if (tripDays > 4) {
                for (let d = 5; d <= tripDays; d++) {
                    const tpl = extraTemplates[d - 5];
                    program.push({ dayNum: d, title: tpl.title, places: tpl.places.map(p => ({ ru: p.ru, en: p.en })) });
                }
                program = buildLongTripProgram(program, extraTemplates);
            }
            dedupeProgramSights(program);
            return program;
        }

        /* Длинная поездка (5+ дней): собираем все уникальные посещения из
           городских дней и шаблонов и распределяем их по дням «по чуть-чуть» —
           чем больше дней, тем меньше осмотров в каждом; при малом числе дней
           они остаются насыщенными. Предпоследний день — выезд к виадукам,
           последний — день отъезда. Повторов объектов не возникает по
           построению: каждое посещение попадает в программу ровно один раз. */
        function buildLongTripProgram(program, extraTemplates) {
            const seenIds = new Set();
            const visits = [];
            const stripTime = s => (s || '').replace(/^\d{1,2}:\d{2}\s*—\s*/, '');
            const harvest = places => (places || []).forEach(p => {
                const links = findProgramPlaceSightLinks(((p.ru || '') + ' ' + (p.en || '')).trim());
                if (!links.length) return;
                const fresh = links.filter(l => !seenIds.has(l.id));
                if (!fresh.length) return;
                fresh.forEach(l => seenIds.add(l.id));
                visits.push({ ru: stripTime(p.ru), en: stripTime(p.en) });
            });
            program.forEach(day => harvest(day.places));
            extraTemplates.forEach(tpl => harvest(tpl.places));

            const chunkDays = Math.max(1, tripDays - 2);
            const days = [];
            const base = Math.floor(visits.length / chunkDays);
            const rem = visits.length % chunkDays;
            let idx = 0;
            for (let c = 0; c < chunkDays && idx < visits.length; c++) {
                const size = base + (c < rem ? 1 : 0);
                const part = visits.slice(idx, idx + size);
                idx += size;
                const places = part.map(v => ({ ru: v.ru, en: v.en }));
                places.push({
                    ru: 'Свободное время в центре; порядок точек и транспорт выберите по карте.',
                    en: 'Free time in the centre; choose the order of stops and transport using a map.'
                });
                days.push({
                    dayNum: c + 1,
                    title: { ru: `Достопримечательности города, часть ${c + 1}`, en: `Town sights, part ${c + 1}` },
                    places
                });
            }
            days.push({
                dayNum: days.length + 1,
                title: { ru: 'Выезд к Рябиновским виадукам', en: 'Trip to the Ryabinovsky Viaducts' },
                places: [
                    {
                        ru: 'Автомобильный выезд к ж/д виадукам в лесистой излучине реки Сараны (около 48 км от города, маршрут — в разделе «Маршруты»): арки над рекой лучше всего получаются на утренних снимках.',
                        en: 'Drive to the railway viaducts in the wooded Sarana river bend (about 48 km from town; the route is in the Routes section): the arches photograph best in the morning light.'
                    },
                    {
                        ru: 'Дорога занимает около часа в одну сторону; выезжайте с запасом, возвращайтесь засветло и не подходите к путям за ограждения.',
                        en: 'The drive takes about an hour each way; leave with time to spare, return before dark and stay behind the track fencing.'
                    }
                ]
            });
            const departure = extraTemplates[extraTemplates.length - 1];
            days.push({
                dayNum: days.length + 1,
                title: departure.title,
                places: departure.places.map(p => ({ ru: p.ru, en: p.en }))
            });
            return days;
        }

        function updateOneDayLongTripNotice(city) {
            const warnEl = document.getElementById('day-trip-warning');
            if (!warnEl || !city) return;
            const transportOpt = (city.options && (city.options[selectedTransportIndex] || city.options[0])) || null;
            const isFlight = !!(transportOpt && typeof transportOpt.type === 'string' && transportOpt.type.startsWith('plane_'));
            const isLongRoad = Number(city.distKm) >= 350 || (Number(city.roadDurationMin) >= 300) || city.roadCheckStatus === 'no_road';
            if (tripDays === 1 && (isLongRoad || isFlight)) {
                const cityName = escapeHtml(city.name[currentLang] || city.name.ru);
                const msg = currentLang === 'en'
                    ? `Travel from ${cityName} takes significant time — a 1-day trip leaves little time in town. We recommend 2–3 days.`
                    : `Дорога из пункта «${cityName}» занимает заметное время — формат «1 день» оставит мало времени на сам город. Удобнее запланировать 2–3 дня.`;
                const btnLabel = currentLang === 'en' ? 'Switch to 2 days' : 'Выбрать 2 дня';
                warnEl.innerHTML = `<span>⏳ ${msg}</span> <button type="button" class="day-trip-switch-btn" data-set-days="2">${btnLabel}</button>`;
                warnEl.style.display = 'flex';
            } else {
                warnEl.style.display = 'none';
                warnEl.innerHTML = '';
            }
        }

        function renderProgramDays() {
            const container = document.getElementById('program-days-list');
            if (!container) return;

            const curCity = CITIES_DATA.find(c => c.id === currentCityId) || CITIES_DATA[0];
            updateOneDayLongTripNotice(curCity);

            const program = getActiveProgramList();

            let html = '';
            program.forEach(day => {
                const dayTitle = day.title[currentLang] || day.title.ru;
                const badgeText = day.badge
                    ? (day.badge[currentLang] || day.badge.ru)
                    : ((currentLang === 'ru') ? `День ${day.dayNum}` : `Day ${day.dayNum}`);

                html += `
                    <div class="day-block">
                        <div class="day-header">
                            <span class="day-badge">${badgeText}</span>
                            <h4 class="day-name">${dayTitle}</h4>
                        </div>
                        <ul class="day-places-list">
                `;

                day.places.forEach(p => {
                    const placeText = p[currentLang] || p.ru;
                    const sightLinks = Array.isArray(p._programLinks) ? p._programLinks : findProgramPlaceSightLinks(placeText);
                    const mapLinksHtml = sightLinks.length
                        ? `<span class="day-place-map-links">${sightLinks.map(lnk =>
                            `<a class="day-place-map-link" href="index.html?sight=${encodeURIComponent(lnk.id)}#sights-map-card" data-planner-map-sight="${escapeHtml(lnk.id)}" title="${currentLang === 'en' ? 'Open on the full-screen town map' : 'Открыть объект на полноэкранной карте'}"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-6-5.7-6-10a6 6 0 1 1 12 0c0 4.3-6 10-6 10z"/><circle cx="12" cy="11" r="2.2"/></svg><span>${escapeHtml(lnk.label)}</span></a>`
                        ).join('')}</span>`
                        : '';
                    html += `
                        <li class="day-place-item">
                            <span class="day-place-bullet">✦</span>
                            <span class="day-place-content">${escapeHtml(placeText)}${mapLinksHtml}</span>
                        </li>
                    `;
                });

                html += `
                        </ul>
                    </div>
                `;
            });

            container.innerHTML = html;
            if (plannerInitComplete && typeof renderPlannerPrintSheet === 'function') {
                renderPlannerPrintSheet();
            }
        }

        /* =========================================================================
           9. ПРЯМОЙ МАРШРУТ В ЯНДЕКС КАРТАХ И РАСПИСАНИЯ
           ========================================================================= */
        /* Две кнопки в блоке сметы:
           • «Проверить расписание» (#btn-open-rasp) — есть всегда, ведёт на Яндекс Расписания;
           • «Построить маршрут» (#btn-open-navigator) — только если в расчёте есть дорога
             (автомобильный вариант без roadCheckStatus === 'no_road'). */
        function updateNavigatorLink(city) {
            const routeBtn = document.getElementById('btn-open-navigator');
            const raspBtn = document.getElementById('btn-open-rasp');
            if (!city) return;

            const transportOpt = (city.options && (city.options[selectedTransportIndex] || city.options[0])) || null;
            const type = transportOpt ? transportOpt.type : 'verify_transport';
            const isFlightLeg = typeof type === 'string' && type.startsWith('plane_');
            // v215: в смете остаётся ровно одна кнопка под выбранный транспорт.
            // Дорожные варианты — личный автомобиль (car) и карпулинг (carpool):
            // им нужен только маршрут в Картах. Поезд, автобус, перелёт и прочие
            // связки маршрут не строят — им нужна только строчка расписания.
            const ROAD_TRANSPORT_MODES = ['car', 'carpool'];
            const isRoadMode = ROAD_TRANSPORT_MODES.indexOf(type) !== -1;
            const isNoRoad = (city.roadCheckStatus === 'no_road');
            // Маршрут нужен и выбранному дорожному способу, и реально существующей дороге.
            const hasRoad = isRoadMode && !isNoRoad;
            const plannerDict = (typeof i18nPlanner !== 'undefined' && i18nPlanner[currentLang]) || null;
            // Accessible name starts with the exact visible label, then adds useful context.
            // This satisfies Label in Name without removing the flight/road explanation.
            const withVisibleLabel = (visible, context) => {
                const label = String(visible || '').trim();
                const detail = String(context || '').trim();
                return label && detail ? `${label} — ${detail}` : (label || detail);
            };

            const fromName = (city.name && (city.name.ru || city.name.en)) ? (city.name.ru || city.name.en) : '';
            const toName = (isFlightLeg && fromName !== 'Екатеринбург') ? 'Екатеринбург' : 'Красноуфимск';

            // 1. Расписание — показываем всегда и обновляем ссылку под город и дату.
            if (raspBtn) {
                const raspUrl = new URL('https://rasp.yandex.ru/search/');
                if (fromName) raspUrl.searchParams.set('fromName', fromName);
                raspUrl.searchParams.set('toName', toName);
                if (tripDate) raspUrl.searchParams.set('when', tripDate);
                raspBtn.href = raspUrl.toString();
                // v215: на авто и карпулинге расписание не нужно — прячем его совсем,
                // чтобы в смете осталась одна точная кнопка. Для рейсового транспорта
                // (и для направлений без дороги) расписание — единственная и главная.
                raspBtn.hidden = hasRoad;
                raspBtn.classList.toggle('btn-budget-primary', !hasRoad);
                raspBtn.classList.toggle('btn-budget-secondary', hasRoad);
                const raspLabel = raspBtn.querySelector('[data-lang="btnSchedules"]');
                // Подпись берём из словаря планировщика: раньше здесь были зашиты
                // строки, и они расходились с i18nPlanner при смене языка.
                if (raspLabel && plannerDict && plannerDict.btnSchedules) {
                    raspLabel.textContent = plannerDict.btnSchedules;
                }
                const raspContext = isFlightLeg
                    ? (currentLang === 'en' ? 'flight and ground connections; no single navigator route is built' : 'перелёт и наземная связка; единый маршрут не строится')
                    : (currentLang === 'en' ? 'for your travel date' : 'на дату поездки');
                const raspVisibleText = raspLabel ? raspLabel.textContent : ((plannerDict && plannerDict.btnSchedules) || '');
                raspBtn.setAttribute('aria-label', withVisibleLabel(raspVisibleText, raspContext));
            }

            // 2. Маршрут — только когда дорога действительно есть.
            if (routeBtn) {
                if (!hasRoad) {
                    routeBtn.hidden = true;
                    return;
                }
                routeBtn.hidden = false;
                routeBtn.href = `https://yandex.ru/maps/?rtext=${city.lat},${city.lon}~56.6160,57.7660&rtt=auto`;
                const label = routeBtn.querySelector('[data-lang="btnNavigator"]');
                if (label && plannerDict && plannerDict.btnNavigator) {
                    label.textContent = plannerDict.btnNavigator;
                }
                const routeVisibleText = label ? label.textContent : ((plannerDict && plannerDict.btnNavigator) || '');
                const routeContext = currentLang === 'en' ? 'to Krasnoufimsk' : 'до Красноуфимска';
                routeBtn.setAttribute('aria-label', withVisibleLabel(routeVisibleText, routeContext));
            }
        }

        /* Небольшой публичный хук для отладки и автотестов планировщика:
           kufPlanner.getCity() / updateNavigatorLink(city) / updateCityView(id). */
        window.kufPlanner = {
            getCity: () => CITIES_DATA.find(c => c.id === currentCityId) || CITIES_DATA[0],
            getCityId: () => currentCityId,
            updateNavigatorLink: (city) => updateNavigatorLink(city || CITIES_DATA.find(c => c.id === currentCityId)),
            updateCityView: (id) => updateCityView(id || currentCityId),
            // v214: выбор города целиком (как клик по чипу) — нужен автотестам
            selectCity: (id) => selectCity(id || currentCityId),
            // v214: выбор карточки транспорта по индексу или типу
            selectTransport: (ref) => {
                const city = CITIES_DATA.find(c => c.id === currentCityId) || CITIES_DATA[0];
                const idx = typeof ref === 'number' ? ref : (city.options || []).findIndex(o => o.type === ref);
                if (idx >= 0) selectTransport(idx);
                return idx;
            }
        };

        function buildTripShareUrl() {
            const base = (window.location.protocol === 'file:')
                ? 'https://krasnoufimsk-history.site/planner.html'
                : (window.location.origin + window.location.pathname);
            const url = new URL(base);
            const city = CITIES_DATA.find(c => c.id === currentCityId) || CITIES_DATA[0];
            url.searchParams.set('city', city.id);
            url.searchParams.set('days', String(tripDays));
            url.searchParams.set('pers', String(tripPersons));
            url.searchParams.set('hotel', String(hotelCostPerNight));
            url.searchParams.set('food', String(foodCostPerDayPerPerson));
            url.searchParams.set('tr', String(selectedTransportIndex));
            url.searchParams.set('lang', currentLang);
            if (tripDate) url.searchParams.set('date', tripDate);
            if (city.isDynamic) {
                url.searchParams.set('clat', String(Number(city.lat).toFixed(4)));
                url.searchParams.set('clon', String(Number(city.lon).toFixed(4)));
                url.searchParams.set('cname', (city.name[currentLang] || city.name.ru).slice(0, 80));
                if (city.country_code) url.searchParams.set('cc', city.country_code);
                if (city.region) url.searchParams.set('creg', city.region.slice(0, 80));
            }
            return url.toString();
        }

        // Функции экспорта (copy, PDF, print, reset) включены ниже в этот общий бандл

        /* --- ЧЕК-ЛИСТ СБОРОВ В ДОРОГУ --- */
        function getChecklistItems() {
            const isEn = (currentLang === 'en');
            let currentSeason = typeof getNaturalSeason === 'function' ? getNaturalSeason() : 'autumn';
            if (document.body.classList.contains('season-winter')) currentSeason = 'winter';
            else if (document.body.classList.contains('season-spring')) currentSeason = 'spring';
            else if (document.body.classList.contains('season-summer')) currentSeason = 'summer';
            else if (document.body.classList.contains('season-autumn')) currentSeason = 'autumn';

            const city = CITIES_DATA.find(c => c.id === currentCityId) || CITIES_DATA[0];
            const transportOpt = city.options[selectedTransportIndex] || city.options[0];
            const transType = transportOpt ? transportOpt.type : 'car';

            const items = [
                {
                    id: 'docs',
                    icon: '📄',
                    text: isEn ? 'Passport / ID, train or flight tickets, hotel booking confirmation' : 'Паспорт / документы, билеты на поезд/самолёт, бронь гостиницы'
                },
                {
                    id: 'power',
                    icon: '🔋',
                    text: isEn ? 'Phone charger, power bank & camera' : 'Зарядное устройство, ёмкий PowerBank и камера'
                },
                {
                    id: 'shoes',
                    icon: '👟',
                    text: isEn ? 'Comfortable sneakers/boots with non-slip sole for walks & hills' : 'Удобная нескользящая обувь для прогулок по сопкам и набережной Уфы'
                },
                {
                    id: 'meds',
                    icon: '💊',
                    text: isEn ? 'Personal travel first-aid kit, pain relievers & band-aids' : 'Походная мини-аптечка, пластыри и индивидуальные лекарства'
                },
                {
                    id: 'thermos',
                    icon: '☕',
                    text: isEn ? 'Thermos or reusable thermal mug for Ural herbal tea' : 'Термос или термокружка для душистого чая на смотровых площадках'
                }
            ];

            // Сезонные пункты
            if (currentSeason === 'winter') {
                items.push(
                    {
                        id: 'winter_clothes',
                        icon: '🧤',
                        text: isEn ? 'Thermal underwear, wool socks, insulated gloves & windproof hat' : 'Термобельё, шерстяные носки, непродуваемые перчатки и теплая шапка'
                    },
                    {
                        id: 'winter_crampons',
                        icon: '❄️',
                        text: isEn ? 'Ice grips/cleats for shoes (essential on steep slopes of Divya Mountain)' : 'Ледоступы для обуви (актуально на спусках и подъемах Дивьей горы)'
                    }
                );
            } else if (currentSeason === 'summer') {
                items.push(
                    {
                        id: 'summer_repellent',
                        icon: '🦟',
                        text: isEn ? 'Mosquito & tick repellent for walks along Ufa river & pine forests' : 'Репеллент от мошек и клещей для прогулок вдоль реки Уфы и соснового бора'
                    },
                    {
                        id: 'summer_sun',
                        icon: '🕶️',
                        text: isEn ? 'Sunglasses, light sunhat & SPF sunscreen for sunny days' : 'Солнцезащитные очки, панама/кепка и крем SPF для ясных дней'
                    }
                );
            } else { // autumn or spring
                items.push(
                    {
                        id: 'midseason_rain',
                        icon: '☂️',
                        text: isEn ? 'Compact folding umbrella or waterproof windbreaker jacket' : 'Компактный зонт или непромокаемая ветровка-дождевик'
                    },
                    {
                        id: 'midseason_fleece',
                        icon: '🧥',
                        text: isEn ? 'Warm fleece jacket or sweatshirt for cool Ural evenings' : 'Флисовая кофта или тёплый свитшот для вечерних прогулок вдоль реки'
                    }
                );
            }

            // Транспортные пункты
            if (transType === 'car') {
                items.push({
                    id: 'car_nav',
                    icon: '🚗',
                    text: isEn ? 'Downloaded offline Yandex Maps / navigator (Ural valleys and lowlands can lose signal)' : 'Скачанные офлайн-карты в Яндекс.Навигаторе (в логах и низинах пропадает связь)'
                });
                items.push({
                    id: 'car_tools',
                    icon: '🧰',
                    text: isEn ? 'Car kit: tire pressure gauge, emergency tow rope, washer fluid' : 'Автокомплект: трос, стеклоомыватель, знак аварийной остановки'
                });
            } else {
                items.push({
                    id: 'train_comfort',
                    icon: '🎧',
                    text: isEn ? 'Headphones, neck pillow & saved PDF town guide' : 'Наушники, дорожная подушка и сохранённая PDF-памятка по городу'
                });
            }

            return items;
        }

        function getSavedChecklist() {
            try {
                const raw = safeStorageGet('kuf_planner_checklist', null);
                const parsed = raw ? JSON.parse(raw) : [];
                return Array.isArray(parsed) ? parsed.filter(item => typeof item === 'string') : [];
            } catch(e) {
                return [];
            }
        }

        function saveChecklist(checkedIds) {
            safeStorageSet('kuf_planner_checklist', JSON.stringify(checkedIds));
        }

        function toggleChecklistItem(id) {
            let saved = getSavedChecklist();
            if (saved.includes(id)) {
                saved = saved.filter(x => x !== id);
            } else {
                saved.push(id);
            }
            saveChecklist(saved);
            renderChecklist();
        }

        function renderChecklist() {
            const container = document.getElementById('checklist-items-container');
            const badge = document.getElementById('checklist-progress-badge');
            if (!container) return;

            const items = getChecklistItems();
            const saved = getSavedChecklist();
            let checkedCount = 0;

            let html = '';
            items.forEach(it => {
                const isChecked = saved.includes(it.id);
                if (isChecked) checkedCount++;

                html += `
                    <label class="checklist-item-card ${isChecked ? 'checked' : ''}">
                        <input type="checkbox" class="checklist-checkbox" ${isChecked ? 'checked' : ''} data-checklist-id="${escapeHtml(it.id)}">
                        <div class="checklist-item-text">
                            <span style="margin-right:4px;">${it.icon}</span> ${it.text}
                        </div>
                    </label>
                `;
            });

            keepFocusOnRender(container, 'data-checklist-id', () => { container.innerHTML = html; });

            if (badge) {
                const suffix = (currentLang === 'en') ? 'packed' : 'собрано';
                badge.textContent = `${checkedCount}/${items.length} ${suffix}`;
                if (checkedCount === items.length && items.length > 0) {
                    badge.style.background = 'color-mix(in srgb, #2e7d32 20%, var(--bg-card))';
                    badge.style.color = '#2e7d32';
                } else {
                    badge.style.background = '';
                    badge.style.color = '';
                }
            }
            if (plannerInitComplete && typeof renderPlannerPrintSheet === 'function') {
                renderPlannerPrintSheet();
            }
        }

        /* =========================================================================
           11. ПЛАВНОЕ ПОЯВЛЕНИЕ ПРИ СКРОЛЛЕ (SCROLL REVEAL / INTERSECTION OBSERVER)
           ========================================================================= */
        function initScrollReveal() {
            const selectors = [
                '.reveal-on-scroll',
                '.city-picker-card',
                '.transport-section-card',
                '.trip-settings-card',
                '.budget-card',
                '.program-card'
            ];
            const allElements = document.querySelectorAll(selectors.join(', '));

            if (!('IntersectionObserver' in window)) {
                allElements.forEach(el => el.classList.add('is-visible'));
                return;
            }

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
                threshold: 0.01,
                rootMargin: isMobile ? '0px 0px 80px 0px' : '0px 0px 140px 0px'
            });

            // Никаких ручных getBoundingClientRect(): IntersectionObserver
            // сам определит, какие блоки уже видны и какие входят во viewport,
            // без синхронного чтения раскладки при инициализации планировщика.
            allElements.forEach(el => observer.observe(el));
        }

        function bindPlannerEvents() {
            const on = (id, ev, fn) => {
                const el = document.getElementById(id);
                if (el) el.addEventListener(ev, fn);
                return el;
            };
            const isActivateKey = (e) => e.key === 'Enter' || e.key === ' ';

            // Шапка и модальное окно погоды
            on('weather-pill', 'click', openWeatherModal);
            on('btn-season-toggle', 'click', toggleSeasonMenu);
            on('season-dropdown-menu', 'click', (e) => {
                const item = e.target.closest('.season-menu-item[data-season]');
                if (item) applySeason(item.dataset.season);
            });
            on('weather-modal-backdrop', 'click', handleWeatherBackdropClick);
            on('btn-close-weather', 'click', closeWeatherModal);
            on('btn-refresh-weather', 'click', refreshWeatherWithAnimation);

            // Мобильное меню (навигация, погода и выбор сезона)
            const mobilePanel = document.getElementById('mobile-nav-panel');
            if (mobilePanel) {
                mobilePanel.addEventListener('click', (e) => {
                    const chip = e.target.closest('.season-chip-btn[data-season]');
                    if (chip) {
                        applySeason(chip.dataset.season);
                        closeMobilePanel();
                        return;
                    }
                    if (e.target.closest('.mobile-weather-row')) {
                        closeMobilePanel(true);
                        openWeatherModal();
                        return;
                    }
                    if (e.target.closest('a.mobile-nav-item')) {
                        closeMobilePanel();
                    }
                });
                mobilePanel.addEventListener('keydown', (e) => {
                    if (!isActivateKey(e)) return;
                    const row = e.target.closest('.mobile-weather-row');
                    if (row) {
                        e.preventDefault();
                        closeMobilePanel(true);
                        openWeatherModal();
                    }
                });
            }

            // Поиск города отправления
            const cityInput = on('city-search-input', 'focus', onCitySearchFocus);
            on('city-search-input', 'input', (e) => onCitySearchInput(e.target.value));
            on('city-search-input', 'keydown', onCitySearchKeydown);
            if (cityInput) {
                // Отпускание мыши после первого клика снимает выделение, поэтому именно
                // этот клик не даём обработать; следующие ставят курсор как обычно.
                let firstClick = false;
                cityInput.addEventListener('mousedown', () => { firstClick = document.activeElement !== cityInput; });
                cityInput.addEventListener('mouseup', (e) => {
                    if (firstClick && cityInput.selectionStart !== cityInput.selectionEnd) e.preventDefault();
                    firstClick = false;
                });
            }
            on('city-search-clear-btn', 'click', (e) => {
                clearCitySearch();
                // detail === 0: нажатие с клавиатуры. Кнопка скрылась, и без этого фокус
                // уходит в начало страницы. При касании клавиатура телефона не открывается.
                if (e.detail === 0 && cityInput) cityInput.focus();
            });

            // Карточки транспорта (клик и клавиатура)
            const transportGrid = document.getElementById('transport-cards-grid');
            if (transportGrid) {
                transportGrid.addEventListener('click', (e) => {
                    const card = e.target.closest('.transport-card[data-transport-idx]');
                    if (card) selectTransport(parseInt(card.dataset.transportIdx, 10));
                });
                transportGrid.addEventListener('keydown', (e) => {
                    if (!isActivateKey(e)) return;
                    const card = e.target.closest('.transport-card[data-transport-idx]');
                    if (card) {
                        e.preventDefault();
                        selectTransport(parseInt(card.dataset.transportIdx, 10));
                    }
                });
            }

            // Настройки поездки (длительность, люди, календарь, жильё, питание)
            on('trip-settings-section', 'click', (e) => {
                const btn = e.target.closest('.setting-btn[data-type][data-val]');
                if (btn) setSetting(btn.dataset.type, parseInt(btn.dataset.val, 10));
            });
            const daysInput = on('days-exact-input', 'input', (e) => setExactDays(e.target.value));
            if (daysInput) daysInput.addEventListener('blur', () => { if (!daysInput.value) daysInput.value = tripDays; });
            const personsInput = on('persons-exact-input', 'input', (e) => setExactPersons(e.target.value));
            if (personsInput) personsInput.addEventListener('blur', () => { if (!personsInput.value) personsInput.value = tripPersons; });

            on('trip-date-btn', 'click', toggleTripCalendar);
            const tripCal = document.getElementById('trip-calendar');
            if (tripCal) {
                tripCal.addEventListener('click', (e) => {
                    const shiftBtn = e.target.closest('.trip-cal-nav[data-cal-shift]');
                    if (shiftBtn && !shiftBtn.disabled) {
                        shiftTripCalendar(parseInt(shiftBtn.getAttribute('data-cal-shift'), 10), e);
                        return;
                    }
                    const pickBtn = e.target.closest('[data-trip-pick]');
                    if (pickBtn && !pickBtn.disabled) {
                        pickTripDate(pickBtn.getAttribute('data-trip-pick'));
                    }
                });
            }

            on('hotel-trigger', 'click', () => toggleCustomSelect('hotel'));
            const hotelMenu = document.getElementById('hotel-menu');
            if (hotelMenu) {
                hotelMenu.addEventListener('click', (e) => {
                    const opt = e.target.closest('.custom-select-option[data-val]');
                    if (opt) chooseHotel(parseInt(opt.dataset.val, 10));
                });
                hotelMenu.addEventListener('keydown', (e) => {
                    if (!isActivateKey(e)) return;
                    const opt = e.target.closest('.custom-select-option[data-val]');
                    if (opt) {
                        e.preventDefault();
                        chooseHotel(parseInt(opt.dataset.val, 10));
                    }
                });
            }
            on('hotel-select', 'change', (e) => onHotelChange(e.target.value));

            on('food-trigger', 'click', () => toggleCustomSelect('food'));
            const foodMenu = document.getElementById('food-menu');
            if (foodMenu) {
                foodMenu.addEventListener('click', (e) => {
                    const opt = e.target.closest('.custom-select-option[data-val]');
                    if (opt) chooseFood(parseInt(opt.dataset.val, 10));
                });
                foodMenu.addEventListener('keydown', (e) => {
                    if (!isActivateKey(e)) return;
                    const opt = e.target.closest('.custom-select-option[data-val]');
                    if (opt) {
                        e.preventDefault();
                        chooseFood(parseInt(opt.dataset.val, 10));
                    }
                });
            }
            on('food-select', 'change', (e) => onFoodChange(e.target.value));

            // Экспорт, печать, сброс сметы, предупреждение 1-дневного маршрута и чек-лист
            on('btn-share-trip', 'click', () => { if (typeof shareTripPlan === 'function') shareTripPlan(); });
            on('btn-copy-summary', 'click', () => { if (typeof copyPlannerSummary === 'function') copyPlannerSummary(); });
            on('btn-print-planner', 'click', () => { if (typeof printPlannerSheet === 'function') printPlannerSheet(); });
            on('btn-download-planner-pdf', 'click', () => { if (typeof downloadPlannerPDF === 'function') downloadPlannerPDF(); });
            on('btn-reset-planner', 'click', () => { if (typeof resetPlannerState === 'function') resetPlannerState(); });

            on('day-trip-warning', 'click', (e) => {
                const btn = e.target.closest('.day-trip-switch-btn[data-set-days]');
                if (btn) setSetting('days', parseInt(btn.dataset.setDays, 10));
            });
            on('checklist-items-container', 'change', (e) => {
                const cb = e.target.closest('.checklist-checkbox[data-checklist-id]');
                if (cb) toggleChecklistItem(cb.dataset.checklistId);
            });

            const noticeAcceptBtn = document.querySelector('#cookie-banner .planner-notice-accept');
            if (noticeAcceptBtn) noticeAcceptBtn.addEventListener('click', acceptPlannerNotice);
        }

        // Запуск
        window.addEventListener('DOMContentLoaded', initApp);

/* ---- next original script block ---- */

(function(){function initBackToTop(){var b=document.getElementById('btn-back-to-top'),tId=null;function onScroll(){if(b)b.classList.toggle('show',window.scrollY>600);if(!document.body.classList.contains('page-is-scrolling'))document.body.classList.add('page-is-scrolling');clearTimeout(tId);tId=setTimeout(function(){document.body.classList.remove('page-is-scrolling');},160);}window.addEventListener('scroll',onScroll,{passive:true});onScroll();if(b)b.addEventListener('click',function(){window.scrollTo({top:0,behavior:(window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth')});});}if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',initBackToTop);}else{initBackToTop();}})();

// Измеряем полную высоту сметы: у высокой карточки закрепляется нижний край,
// а отдельная прокрутка внутри неё не создаётся.
(function () {
    function initBudgetStickyHeight() {
        const card = document.querySelector('.budget-card');
        if (!card) return;
        // v218: пишем CSS-переменную только при реальном изменении высоты,
        // иначе ResizeObserver (наблюдающий эту же карточку) срабатывал бы
        // на каждую запись и провоцировал лишние пересчёты раскладки.
        let lastBudgetHeight = -1;
        const update = () => {
            const h = card.offsetHeight;
            if (h === lastBudgetHeight) return;
            lastBudgetHeight = h;
            card.style.setProperty('--budget-card-height', h + 'px');
        };
        update();
        if ('ResizeObserver' in window) new ResizeObserver(update).observe(card);
        window.addEventListener('resize', update, { passive: true });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initBudgetStickyHeight);
    else initBudgetStickyHeight();
})();

/* =========================================================================
   v217: ЯКОРЯ ПЛАНИРОВЩИКА — плавный переход и чистый адрес

   Ссылки «Выбор города», «Транспорт», «Даты и дни», «Смета» раньше работали
   нативными якорями: браузер запоминал #budget-section в адресе, и после
   перезагрузки страница снова прыгала в середину. Теперь переход плавный,
   а якорь сразу убирается через history.replaceState; восстановление прокрутки
   браузером выключено, поэтому F5 всегда открывает планировщик сверху.
   ========================================================================= */
(function () {
    'use strict';

    var ANCHOR_IDS = ['city-picker-section', 'transport-section', 'trip-settings-section',
                      'budget-section', 'checklist-section', 'program-section'];

    try {
        if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    } catch (e) {}

    function headerOffset() {
        return window.innerWidth <= 768 ? 78 : 94;
    }

    function smoothBehavior() {
        try {
            if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'auto';
        } catch (e) {}
        return 'smooth';
    }

    function scrollToAnchor(id, smooth) {
        var el = document.getElementById(id);
        if (!el) return false;
        var top = Math.max(0, el.getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0) - headerOffset());
        try {
            window.scrollTo({ top: top, behavior: smooth ? smoothBehavior() : 'auto' });
        } catch (e) {
            window.scrollTo(0, top);
        }
        return true;
    }

    function clearAnchor() {
        try {
            if (!window.history || typeof history.replaceState !== 'function') return;
            var hash = (window.location.hash || '').replace(/^#/, '');
            if (!hash || ANCHOR_IDS.indexOf(hash) === -1) return;
            history.replaceState(null, '', window.location.pathname + window.location.search);
        } catch (e) {}
    }

    // Переход по внутренней якорной ссылке: плавно и без «залипшего» адреса
    document.addEventListener('click', function (e) {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
        var link = e.target.closest ? e.target.closest('a[href^="#"]') : null;
        if (!link || link.classList.contains('skip-link')) return;   // skip-link остаётся нативным
        var id = (link.getAttribute('href') || '').slice(1);
        if (ANCHOR_IDS.indexOf(id) === -1) return;
        e.preventDefault();
        scrollToAnchor(id, true);
        clearAnchor();
    });

    // Пришли по прямой ссылке с якорем: переходим один раз и якорь забываем
    function handleInitialAnchor() {
        var hash = (window.location.hash || '').replace(/^#/, '');
        if (ANCHOR_IDS.indexOf(hash) === -1) return;
        if (scrollToAnchor(hash, false)) window.setTimeout(clearAnchor, 60);
        else clearAnchor();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function () { window.setTimeout(handleInitialAnchor, 80); });
    } else {
        window.setTimeout(handleInitialAnchor, 80);
    }
})();

/* Полноэкранная карта объектов из программы планировщика. */
(function () {
    'use strict';

    const modal = document.getElementById('planner-map-viewer');
    const stage = document.getElementById('planner-map-stage');
    const mapElement = document.getElementById('planner-sights-map');
    const loading = document.getElementById('planner-map-loading');
    const loadingTitle = document.getElementById('planner-map-loading-title');
    const loadingCaption = document.getElementById('planner-map-loading-caption');
    const retryButton = document.getElementById('planner-map-retry');
    const mapNote = document.getElementById('planner-map-note');
    const filterBar = document.getElementById('planner-map-filter-bar');
    const filterToggle = document.getElementById('planner-map-filter-toggle');
    const filterToggleLabel = document.getElementById('planner-map-filter-toggle-label');
    const closeButton = modal && modal.querySelector('.kuf-viewer-close');

    if (!modal || !stage || !mapElement || !loading) return;

    let filterBarResizeObserver = null;
    function syncFilterRailEdges() {
        if (!filterBar) return;
        const maxScroll = Math.max(0, filterBar.scrollWidth - filterBar.clientWidth);
        filterBar.classList.toggle('can-scroll-left', maxScroll > 1 && filterBar.scrollLeft > 1);
        filterBar.classList.toggle('can-scroll-right', maxScroll > 1 && filterBar.scrollLeft < maxScroll - 1);
    }
    if (filterBar) {
        filterBar.addEventListener('scroll', syncFilterRailEdges, { passive: true });
        window.addEventListener('resize', syncFilterRailEdges, { passive: true });
        if (window.ResizeObserver) {
            filterBarResizeObserver = new window.ResizeObserver(syncFilterRailEdges);
            filterBarResizeObserver.observe(filterBar);
            filterBar.querySelectorAll('.map-filter-btn').forEach(function (button) {
                filterBarResizeObserver.observe(button);
            });
        }
        syncFilterRailEdges();
    }

    const MAP_BOUNDS = [[56.35, 57.2], [56.85, 58.3]];
    const TILE_BOUNDS = [[56.3, 57.1], [56.9, 58.4]];
    const HOME_CENTER = [56.616, 57.766];
    const UI = {
        ru: {
            title: 'Карта достопримечательностей',
            zoomIn: 'Увеличить',
            zoomOut: 'Уменьшить',
            reset: 'Показать все объекты',
            close: 'Закрыть карту',
            controls: 'Управление картой',
            filterLabel: 'Фильтры объектов карты',
            filterToggle: 'Фильтры',
            filtersShow: 'Показать фильтры',
            filtersHide: 'Скрыть фильтры',
            filters: { all: 'Все (30)', architecture: 'Архитектура (14)', monuments: 'Памятники (8)', nature: 'Природа (5)', engineering: 'Виадуки и Ж/⁠Д (3)' },
            mapLabel: 'Полноэкранная интерактивная карта достопримечательностей Красноуфимска',
            loadingTitle: 'Готовим карту…',
            loadingCaption: 'Локальная карта и метки загружаются. Первый запуск может занять несколько секунд.',
            errorTitle: 'Не удалось подготовить карту',
            errorCaption: 'Проверьте соединение и повторите попытку. Если карта уже открывалась, попробуйте ещё раз.',
            retry: 'Повторить',
            noBase: 'Подложка карты недоступна; метки объектов остаются доступны.',
            categories: {
                architecture: 'Архитектура',
                monuments: 'Памятники и арт-объекты',
                nature: 'Природа',
                engineering: 'Инженерное наследие'
            }
        },
        en: {
            title: 'Attractions map',
            zoomIn: 'Zoom in',
            zoomOut: 'Zoom out',
            reset: 'Show all places',
            close: 'Close map',
            controls: 'Map controls',
            filterLabel: 'Map attraction filters',
            filterToggle: 'Filters',
            filtersShow: 'Show filters',
            filtersHide: 'Hide filters',
            filters: { all: 'All (30)', architecture: 'Architecture (14)', monuments: 'Monuments (8)', nature: 'Nature (5)', engineering: 'Viaducts & Rail (3)' },
            mapLabel: 'Full-screen interactive map of Krasnoufimsk attractions',
            loadingTitle: 'Preparing the map…',
            loadingCaption: 'Loading the local map and markers. The first launch may take a few seconds.',
            errorTitle: 'The map could not be prepared',
            errorCaption: 'Check your connection and try again. If the map has already opened, retry once more.',
            retry: 'Retry',
            noBase: 'The basemap is unavailable; place markers are still available.',
            categories: {
                architecture: 'Architecture',
                monuments: 'Monuments and public art',
                nature: 'Nature',
                engineering: 'Engineering heritage'
            }
        }
    };

    let map = null;
    let markerLayer = null;
    let baseLayer = null;
    let mapData = null;
    let mapArchive = null;
    let viewer = null;
    let mapPromise = null;
    let dataPromise = null;
    let leafletPromise = null;
    let archivePromise = null;
    let markers = new Map();
    let activeMarkerId = null;
    let currentFilter = 'all';
    let requestId = 0;
    let focusRequestId = 0;
    let loadingError = false;
    let filtersExpanded = false;
    const mobileFilterQuery = window.matchMedia
        ? window.matchMedia('(max-width: 760px)')
        : { matches: window.innerWidth <= 760 };

    function syncFilterToggle() {
        if (!filterToggle || !filterBar) return;
        const text = strings();
        const mobile = mobileFilterQuery.matches;
        const currentLabel = text.filters[currentFilter] || text.filters.all;
        filterToggle.hidden = !mobile;
        filterBar.hidden = mobile && !filtersExpanded;
        filterToggle.setAttribute('aria-expanded', String(mobile ? filtersExpanded : true));
        filterToggle.setAttribute('aria-label', text.filterToggle + ': ' + currentLabel);
        filterToggle.title = filtersExpanded ? text.filtersHide : text.filtersShow;
        if (filterToggleLabel) filterToggleLabel.textContent = text.filterToggle + ': ' + currentLabel;
        modal.classList.toggle('planner-map-filters-collapsed', mobile && !filtersExpanded);
    }

    function setFiltersExpanded(expanded) {
        filtersExpanded = mobileFilterQuery.matches ? !!expanded : false;
        syncFilterToggle();
        if (filtersExpanded && typeof window.requestAnimationFrame === 'function') {
            window.requestAnimationFrame(syncFilterRailEdges);
        }
    }

    function handleFilterViewportChange() {
        // После поворота/смены breakpoint мобильная панель снова начинается
        // свёрнутой; desktop при этом всегда показывает прежнюю сетку.
        filtersExpanded = false;
        syncFilterToggle();
    }

    if (filterToggle && filterBar) {
        // Без JS hidden у toggle и отсутствие hidden у filterBar сохраняют старую
        // всегда видимую сетку. Enhance-класс включается только после инициализации.
        modal.classList.add('planner-map-filters-enhanced');
        if (mobileFilterQuery.addEventListener) mobileFilterQuery.addEventListener('change', handleFilterViewportChange);
        else if (mobileFilterQuery.addListener) mobileFilterQuery.addListener(handleFilterViewportChange);
    }
    function language() {
        return document.documentElement.lang === 'en' ? 'en' : 'ru';
    }

    function strings() {
        return UI[language()] || UI.ru;
    }

    function localizeSightYear(year) {
        if (!year || language() !== 'en') return year || '';
        const exact = {
            'не позднее 2020 г.': 'by 2020', 'XX в. – сегодня': '20th century – present', '1940-е гг.': '1940s',
            'XVIII в.': '18th century', 'XVIII в. / кон. XIX в.': '18th / late 19th century',
            'кон. XIX в.': 'late 19th century', 'XIX в.': '19th century', 'XVIII–XX вв.': '18th–20th centuries',
            '2020-е гг.': '2020s', '1890-е гг.': '1890s', '1880-е гг.': '1880s', '1949–1950-е гг.': '1949–1950s',
            '1774 г. / памятный знак': '1774 / memorial marker', '~290 млн лет': '~290 million years', 'Природа': 'Nature',
            '2-я пол. XIX в.': 'late 19th century', 'нач. XX в.': 'early 20th century', 'XXI в.': '21st century'
        };
        const value = String(year);
        if (exact[value]) return exact[value];
        return value.replace(/(\d{4})-е/g, '$1s').replace(/\s*гг\./g, '').replace(/\s*г\./g, '').replace('млн лет', 'million years');
    }

    function popupMoreLabel() {
        try {
            if (typeof i18n !== 'undefined' && i18n[language()] && i18n[language()].mapPopupMore) {
                return i18n[language()].mapPopupMore;
            }
        } catch (e) {}
        return language() === 'en' ? '🔍 View in Catalog' : '🔍 Подробнее в каталоге';
    }

    function setButtonLabel(selector, label) {
        modal.querySelectorAll(selector).forEach(function (button) {
            button.setAttribute('aria-label', label);
            button.setAttribute('title', label);
        });
    }

    function updateLanguage() {
        const text = strings();
        const title = document.getElementById('planner-map-viewer-title');
        const tools = modal.querySelector('.kuf-viewer-tools');
        if (title) title.textContent = text.title;
        if (tools) tools.setAttribute('aria-label', text.controls);
        setButtonLabel('[data-viewer-in]', text.zoomIn);
        setButtonLabel('[data-viewer-out]', text.zoomOut);
        setButtonLabel('[data-viewer-reset]', text.reset);
        setButtonLabel('.kuf-viewer-close', text.close);
        mapElement.setAttribute('aria-label', text.mapLabel);
        if (filterBar) {
            filterBar.setAttribute('aria-label', text.filterLabel);
            filterBar.querySelectorAll('.map-filter-btn[data-cat]').forEach(function (button) {
                const category = button.getAttribute('data-cat');
                const label = text.filters[category] || text.filters.all;
                const labelNode = button.querySelector('[data-filter-label]');
                if (labelNode) labelNode.textContent = label;
                button.setAttribute('aria-label', label);
                button.setAttribute('title', label);
                button.setAttribute('aria-pressed', String(category === currentFilter));
                button.classList.toggle('active', category === currentFilter);
            });
        }
        syncFilterToggle();
        if (loadingTitle) loadingTitle.textContent = loadingError ? text.errorTitle : text.loadingTitle;
        if (loadingCaption) loadingCaption.textContent = loadingError ? text.errorCaption : text.loadingCaption;
        if (retryButton) retryButton.textContent = text.retry;
        if (mapNote) mapNote.textContent = text.noBase;
        if (map && markerLayer) {
            renderMarkers();
            refreshBaseLayer();
        }
    }

    function getSightsData() {
        try {
            if (typeof sightsData !== 'undefined' && Array.isArray(sightsData)) return sightsData;
        } catch (e) {}
        return null;
    }

    function loadScript(path, ready) {
        if (typeof ready === 'function' && ready()) return Promise.resolve();
        const url = new URL(path, document.baseURI).href;
        const existing = Array.from(document.scripts).find(function (script) {
            return script.src === url;
        });
        if (existing) {
            if (typeof ready === 'function' && ready()) return Promise.resolve();
            if (existing.dataset.plannerMapLoaded === 'true') return Promise.resolve();
            return new Promise(function (resolve, reject) {
                existing.addEventListener('load', function () {
                    existing.dataset.plannerMapLoaded = 'true';
                    resolve();
                }, { once: true });
                existing.addEventListener('error', function () {
                    reject(new Error(path + ' failed to load'));
                }, { once: true });
            });
        }
        return new Promise(function (resolve, reject) {
            const script = document.createElement('script');
            script.src = url;
            script.async = true;
            script.onload = function () {
                script.dataset.plannerMapLoaded = 'true';
                resolve();
            };
            script.onerror = function () {
                script.remove();
                reject(new Error(path + ' failed to load'));
            };
            document.head.appendChild(script);
        });
    }

    function loadSightsData() {
        if (getSightsData()) {
            mapData = getSightsData();
            return Promise.resolve(mapData);
        }
        if (dataPromise) return dataPromise;
        dataPromise = loadScript('assets/index-data.min.js?v=276', getSightsData)
            .then(function () {
                mapData = getSightsData();
                if (!mapData || !mapData.length) throw new Error('Attraction data is unavailable');
                return mapData;
            })
            .catch(function (error) {
                dataPromise = null;
                throw error;
            });
        return dataPromise;
    }

    function loadLeafletCss() {
        if (document.querySelector('link[data-planner-map-leaflet-css]')) return Promise.resolve();
        return new Promise(function (resolve, reject) {
            const link = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = new URL('vendor/leaflet.css', document.baseURI).href;
            link.dataset.plannerMapLeafletCss = 'true';
            link.onload = resolve;
            link.onerror = function () { link.remove(); reject(new Error('Leaflet styles failed to load')); };
            document.head.appendChild(link);
            window.setTimeout(resolve, 4000);
        });
    }

    function loadLeafletLibraries() {
        if (window.L) return Promise.resolve();
        if (leafletPromise) return leafletPromise;
        leafletPromise = loadLeafletCss()
            .then(function () { return loadScript('vendor/leaflet.js', function () { return !!window.L; }); })
            .then(function () {
                if (!window.L || typeof window.L.map !== 'function') throw new Error('Leaflet is unavailable');
            })
            .catch(function (error) {
                leafletPromise = null;
                throw error;
            });
        return leafletPromise;
    }

    function decodeEmbeddedArchive() {
        const encoded = window.KRASNOUFIMSK_PMTILES_BASE64;
        if (typeof encoded !== 'string' || !encoded || !window.pmtiles) return null;
        const binary = window.atob(encoded);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
        return new window.pmtiles.PMTiles(new window.pmtiles.FileSource(
            new File([bytes], 'krasnoufimsk.pmtiles', { type: 'application/octet-stream' })
        ));
    }

    function loadArchive() {
        if (mapArchive) return Promise.resolve(mapArchive);
        if (archivePromise) return archivePromise;
        archivePromise = (async function () {
            await Promise.all([
                loadScript('vendor/protomaps-leaflet.js', function () { return !!window.protomapsL; }),
                loadScript('vendor/pmtiles.js', function () { return !!window.pmtiles; })
            ]);
            if (!window.protomapsL || !window.pmtiles || typeof window.pmtiles.PMTiles !== 'function') {
                throw new Error('Local map libraries are unavailable');
            }
            if (window.location.protocol === 'file:') {
                await loadScript('assets/maps/krasnoufimsk.pmtiles.base64.js', function () {
                    return typeof window.KRASNOUFIMSK_PMTILES_BASE64 === 'string';
                });
                mapArchive = decodeEmbeddedArchive();
            } else {
                const url = new URL('assets/maps/krasnoufimsk.pmtiles', document.baseURI).href;
                mapArchive = await window.KufSightsMapTheme.openArchive(url);
            }
            if (!mapArchive) throw new Error('The map archive could not be opened');
            return mapArchive;
        })().catch(function (error) {
            archivePromise = null;
            throw error;
        });
        return archivePromise;
    }

    function makeBaseLayer() {
        if (!mapArchive || !window.protomapsL || typeof window.protomapsL.leafletLayer !== 'function') return null;
        const dark = document.body.classList.contains('dark-mode') || document.body.classList.contains('dark-theme');
        const options = {
            url: mapArchive,
            lang: language(),
            attribution: '© OpenStreetMap contributors',
            bounds: TILE_BOUNDS,
            maxDataZoom: 15,
            dark: dark
        };
        if (window.KufSightsMapTheme && typeof window.KufSightsMapTheme.createBaseLayer === 'function') {
            return window.KufSightsMapTheme.createBaseLayer(window.protomapsL, options);
        }
        return window.protomapsL.leafletLayer({ ...options, flavor: dark ? 'dark' : 'light' });
    }

    function showBasemapNotice(visible) {
        if (mapNote) mapNote.hidden = !visible;
        if (mapElement) mapElement.classList.toggle('planner-map-base-unavailable', !!visible);
    }

    function refreshBaseLayer() {
        if (!map || !mapArchive || !window.protomapsL) return;
        const next = makeBaseLayer();
        if (!next) return;
        try {
            const previous = baseLayer;
            baseLayer = next;
            window.KufSightsMapTheme.replaceBaseLayer(map, previous, next);
            showBasemapNotice(false);
        } catch (e) {
            showBasemapNotice(true);
        }
    }

    // Подложка не загрузилась (не было связи): пробуем снова при следующем открытии
    // карты и когда связь появляется. Раньше помогала только перезагрузка страницы.
    function retryBaseLayer() {
        if (!map || baseLayer) return;
        loadArchive().then(function () { if (!baseLayer) refreshBaseLayer(); }).catch(function () {});
    }

    function createPopup(sight) {
        const text = strings();
        const currentLanguage = language();
        const popup = document.createElement('div');
        popup.className = 'map-popup-card';

        const header = document.createElement('div');
        header.className = 'map-popup-header';
        const icon = document.createElement('span');
        icon.className = 'map-popup-icon';
        icon.setAttribute('aria-hidden', 'true');
        icon.textContent = sight.icon || '🏛️';
        header.appendChild(icon);

        const details = document.createElement('div');
        details.className = 'map-popup-header-content';
        const styleLabel = sight.style && (sight.style[currentLanguage] || sight.style.ru);
        const category = styleLabel || text.categories[sight.cat] ||
            (currentLanguage === 'en' ? 'Attraction' : 'Достопримечательность');
        const meta = [localizeSightYear(sight.year), category].filter(Boolean).join(' • ');
        if (meta) {
            const badge = document.createElement('div');
            badge.className = 'map-popup-badge';
            badge.textContent = meta;
            details.appendChild(badge);
        }
        const titleText = (sight.title && (sight.title[currentLanguage] || sight.title.ru)) ||
            (currentLanguage === 'en' ? 'Attraction' : 'Достопримечательность');
        const title = document.createElement('div');
        title.className = 'map-popup-title';
        title.textContent = titleText;
        details.appendChild(title);
        header.appendChild(details);
        popup.appendChild(header);

        const descriptionText = sight.desc && (sight.desc[currentLanguage] || sight.desc.ru);
        if (descriptionText) {
            const description = document.createElement('div');
            description.className = 'map-popup-desc';
            description.textContent = descriptionText;
            popup.appendChild(description);
        }

        const action = document.createElement('a');
        action.className = 'map-popup-btn planner-map-popup-btn';
        action.href = 'index.html?sight=' + encodeURIComponent(String(sight.id)) + '#sight-showcase';
        action.textContent = popupMoreLabel();
        action.setAttribute('aria-label', (currentLanguage === 'en' ? 'View in Catalog: ' : 'Подробнее в каталоге: ') + titleText);
        action.title = currentLanguage === 'en' ? 'Open this place in the attractions catalog' : 'Открыть этот объект в каталоге достопримечательностей';
        popup.appendChild(action);
        return popup;
    }

    const PLANNER_MAP_OVERVIEW_MARKER_SIZE = 26;
    const PLANNER_MAP_DETAIL_MARKER_SIZE = 36;

    function plannerMarkerSize() {
        return map && map.getZoom() >= 14
            ? PLANNER_MAP_DETAIL_MARKER_SIZE
            : PLANNER_MAP_OVERVIEW_MARKER_SIZE;
    }

    function plannerMarkerIcon(sight, size) {
        const title = (sight.title && (sight.title[language()] || sight.title.ru)) || '';
        const sizeClass = size === PLANNER_MAP_OVERVIEW_MARKER_SIZE ? ' custom-map-pin--overview' : '';
        const html = '<div class="custom-map-pin' + sizeClass + '" title="' + escapeHtml(title) + '">' +
            escapeHtml(sight.icon || '📍') + '</div>';
        return window.L.divIcon({
            html: html,
            className: 'custom-map-pin-wrap',
            iconSize: [size, size],
            iconAnchor: [size / 2, size / 2],
            popupAnchor: [0, -(size / 2)]
        });
    }

    function syncPlannerMapMarkerSizes() {
        if (!map) return;
        const size = plannerMarkerSize();
        markers.forEach(function(marker) {
            if (!marker || marker._kufMarkerSize === size) return;
            marker.setIcon(plannerMarkerIcon(marker._kufSightData, size));
            marker._kufMarkerSize = size;
            const element = marker.getElement();
            if (element) element.dataset.kufSightId = String(marker._kufSightData.id);
        });
    }

    function renderMarkers() {
        if (!map || !markerLayer || !mapData || !window.L) return;
        const preserveId = activeMarkerId;
        markerLayer.clearLayers();
        markers = new Map();
        mapData.forEach(function (sight) {
            if (!sight || sight.hasMapMark === false || !sight.lat || !sight.lon) return;
            const lat = Number(sight.lat);
            const lon = Number(sight.lon);
            if (!Number.isFinite(lat) || !Number.isFinite(lon)) return;
            const title = (sight.title && (sight.title[language()] || sight.title.ru)) || '';
            if (currentFilter !== 'all' && sight.cat !== currentFilter) return;
            const markerSize = plannerMarkerSize();
            const icon = plannerMarkerIcon(sight, markerSize);
            const marker = window.L.marker([lat, lon], {
                icon: icon,
                keyboard: true,
                title: title,
                alt: title,
                riseOnHover: true,
                riseOffset: 1400,
                zIndexOffset: 0
            });
            marker._kufSightData = sight;
            marker._kufMarkerSize = markerSize;
            marker.bindPopup(createPopup(sight), {
                maxWidth: 330,
                minWidth: 0,
                autoPan: true,
                autoPanPaddingTopLeft: [20, 85],
                autoPanPaddingBottomRight: [20, 20]
            });
            marker.on('popupopen', function () { activeMarkerId = String(sight.id); marker.setZIndexOffset(1400); });
            marker.on('popupclose', function () {
                marker.setZIndexOffset(0);
                if (activeMarkerId === String(sight.id)) activeMarkerId = null;
            });
            markerLayer.addLayer(marker);
            const markerElement = marker.getElement();
            if (markerElement) markerElement.dataset.kufSightId = String(sight.id);
            markers.set(String(sight.id), marker);
        });
        if (preserveId && markers.has(String(preserveId)) && viewer && viewer.isOpen()) {
            const currentRequest = requestId;
            window.setTimeout(function () {
                if (currentRequest !== requestId || modal.hidden || !viewer || !viewer.isOpen() || activeMarkerId !== String(preserveId)) return;
                focusSight(preserveId, false);
            }, 0);
        }
    }

    function fitAll(mapInstance, animate) {
        const target = mapInstance || map;
        if (!target || !window.L) return false;
        const points = (mapData || []).filter(function (sight) {
            return sight && sight.lat && sight.lon && Number.isFinite(Number(sight.lat)) && Number.isFinite(Number(sight.lon));
        }).map(function (sight) { return [Number(sight.lat), Number(sight.lon)]; });
        if (!points.length) {
            target.setView(HOME_CENTER, 13, { animate: !!animate });
            return false;
        }
        try { target.closePopup(); } catch (e) {}
        try { target.options.zoomSnap = 0; } catch (e) {}
        const bounds = window.L.latLngBounds(points);
        const fitOptions = {
            paddingTopLeft: [30, 30],
            paddingBottomRight: [30, 30],
            maxZoom: 15,
            animate: !!animate,
            // Avoid a same-zoom panBy(0) rounding the home center after resize.
            reset: !animate,
            duration: animate ? 0.45 : 0
        };
        // Нижняя граница масштаба зависит от размера карты: после поворота экрана считаем её заново.
        const allowOverview = function () {
            if (window.KufSightsMapTheme) window.KufSightsMapTheme.allowFit(target, bounds, fitOptions);
        };
        allowOverview();
        if (!target.kufOverviewReady) {
            target.kufOverviewReady = true;
            target.on('resize zoomend', allowOverview);
        }
        target.fitBounds(bounds, fitOptions);
        return true;
    }

    function setMapFilter(category, keepView) {
        const valid = ['all', 'architecture', 'monuments', 'nature', 'engineering'];
        currentFilter = valid.indexOf(category) !== -1 ? category : 'all';
        if (filterBar) {
            filterBar.querySelectorAll('.map-filter-btn[data-cat]').forEach(function (button) {
                const active = button.getAttribute('data-cat') === currentFilter;
                button.classList.toggle('active', active);
                button.setAttribute('aria-pressed', String(active));
            });
        }
        syncFilterToggle();
        if (!map || !markerLayer || !window.L) return;
        try { map.closePopup(); } catch (e) {}
        activeMarkerId = null;
        renderMarkers();
        if (keepView) return;
        const points = Array.from(markers.values()).map(function (marker) {
            const point = marker.getLatLng();
            return [point.lat, point.lng];
        });
        if (points.length) {
            map.fitBounds(window.L.latLngBounds(points), {
                padding: [36, 36],
                maxZoom: 15,
                animate: false
            });
        }
    }

    function focusSight(id, animate) {
        const currentFocus = ++focusRequestId;
        const currentRequest = requestId;
        if (!map) return false;
        if (!markers.has(String(id)) && currentFilter !== 'all') setMapFilter('all');
        if (!markers.has(String(id))) return false;
        const marker = markers.get(String(id));
        const latLng = marker.getLatLng();
        let opened = false;
        const openPopup = function () {
            // A previous sight's timer/moveend must not open inside a newer viewer session.
            if (opened || currentFocus !== focusRequestId || currentRequest !== requestId || modal.hidden || !viewer || !viewer.isOpen()) return;
            opened = true;
            try { marker.openPopup(); } catch (e) {}
        };
        try {
            map.invalidateSize({ pan: false });
            const zoom = Math.min(16, map.getMaxZoom());
            const markerPoint = map.project(latLng, zoom);
            const markerOffset = Math.min(120, Math.max(72, map.getSize().y * 0.16));
            // Shift the view center north so the marker and its popup land below the floating filter rail.
            const safeCenter = map.unproject(markerPoint.subtract(window.L.point(0, markerOffset)), zoom);
            map.once('moveend', openPopup);
            map.setView(safeCenter, zoom, {
                animate: !!animate,
                duration: animate ? 0.55 : 0
            });
            window.setTimeout(openPopup, animate ? 650 : 90);
            return true;
        } catch (e) {
            openPopup();
            return false;
        }
    }

    function scheduleFocusSight(id, currentRequest, mapViewer) {
        window.setTimeout(function () {
            if (currentRequest !== requestId || modal.hidden || !mapViewer || !mapViewer.isOpen()) return;
            focusSight(id, false);
        }, 90);
    }

    function createMap() {
        const leafletMap = window.L.map(mapElement, {
            center: HOME_CENTER,
            zoom: 13,
            minZoom: 11,
            maxZoom: 20,
            maxBounds: MAP_BOUNDS,
            maxBoundsViscosity: 0.85,
            scrollWheelZoom: false,
            // См. комментарий в index.js: на сенсорных — целые уровни зума.
            zoomSnap: ('ontouchstart' in window) ? 1 : 0,
            zoomDelta: 1,
            // См. index.js: анимация удерживает старые клетки до отрисовки новых.
            zoomAnimation: true,
            attributionControl: true,
            // Planner's only visible map is the modal viewer; KufViewer already
            // resizes/restores it. Leaflet's window listener otherwise invalidates
            // this permanently hidden host and moves its camera behind the modal.
            trackResize: false
        });
        leafletMap.attributionControl.setPrefix(false);
        map = leafletMap;
        mapElement.__kufMap = leafletMap;
        baseLayer = makeBaseLayer();
        if (baseLayer) {
            try { baseLayer.addTo(map); }
            catch (error) { baseLayer = null; }
        }
        showBasemapNotice(!baseLayer);
        markerLayer = window.L.layerGroup().addTo(map);
        map.on('zoomend', syncPlannerMapMarkerSizes);
        renderMarkers();
        fitAll(map, false);
        return map;
    }

    function ensureMap() {
        if (map) return Promise.resolve(map);
        if (mapPromise) return mapPromise;
        mapPromise = (async function () {
            await loadSightsData();
            await loadLeafletLibraries();
            try {
                await loadArchive();
            } catch (error) {
                // Метки остаются полезными и без подложки; показываем их на локальном фоне.
                console.warn('Planner map basemap unavailable:', error);
            }
            return createMap();
        })().catch(function (error) {
            if (map) {
                try { map.remove(); } catch (e) {}
            }
            map = null;
            markerLayer = null;
            baseLayer = null;
            markers.clear();
            mapElement.innerHTML = '';
            mapPromise = null;
            throw error;
        });
        return mapPromise;
    }

    function createViewer() {
        if (viewer || !window.KufViewer) return viewer;
        viewer = window.KufViewer.create({
            modal: 'planner-map-viewer',
            stage: 'planner-map-stage',
            level: 'planner-map-viewer-level',
            mode: 'map',
            // The offscreen Planner host stays hidden between viewer sessions.
            // Shared KufViewer uses this only to defer hidden restoration work.
            isMapHidden: function (mapInstance) {
                var el = mapInstance && typeof mapInstance.getContainer === 'function' ? mapInstance.getContainer() : null;
                return !!(el && el.closest('#planner-map-host[aria-hidden="true"]'));
            },
            min: 0.5,
            // Жёсткий максимальный линейный масштаб полноэкранной карты — 9000 %.
            max: 90,
            step: 0.25,
            stepLarge: 1,
            stepLargeFrom: 4,
            getMap: function () { return map; },
            fitHome: function (mapInstance, animate) {
                // Кнопка называется «Показать все объекты», поэтому снимаем и фильтр.
                if (animate && currentFilter !== 'all') setMapFilter('all', true);
                fitAll(mapInstance, animate);
            },
            onClose: function () {
                requestId++;
                focusRequestId++;
            }
        });
        return viewer;
    }

    // Состояние modal не должно повторять класс индикатора .planner-map-loading:
    // его CSS позиционирует индикатор absolute и иначе уводит fixed-modal за viewport.
    function showLoading() {
        loadingError = false;
        updateLanguage();
        loading.hidden = false;
        retryButton.hidden = true;
        modal.hidden = false;
        modal.setAttribute('aria-busy', 'true');
        modal.classList.add('planner-map-viewer--loading');
        modal.classList.remove('planner-map-viewer--loading-error');
        document.body.classList.add('kuf-viewer-open');
        if (closeButton) {
            try { closeButton.focus({ preventScroll: true }); } catch (e) { closeButton.focus(); }
        }
    }

    function hideLoading() {
        loading.hidden = true;
        modal.classList.remove('planner-map-viewer--loading', 'planner-map-viewer--loading-error');
        modal.removeAttribute('aria-busy');
    }

    function showLoadingError(error, currentRequest) {
        if (currentRequest !== requestId) return;
        console.warn('Planner map failed to initialize:', error);
        loadingError = true;
        updateLanguage();
        loading.hidden = false;
        retryButton.hidden = false;
        modal.classList.add('planner-map-viewer--loading-error');
        if (retryButton) {
            try { retryButton.focus({ preventScroll: true }); } catch (e) { retryButton.focus(); }
        }
    }

    function closeWhileLoading() {
        if (viewer && viewer.isOpen()) return;
        requestId++;
        focusRequestId++;
        modal.hidden = true;
        modal.removeAttribute('aria-busy');
        modal.classList.remove('planner-map-viewer--loading', 'planner-map-viewer--loading-error');
        loading.hidden = true;
        document.body.classList.remove('kuf-viewer-open');
        if (lastTrigger && document.contains(lastTrigger)) {
            try { lastTrigger.focus({ preventScroll: true }); } catch (e) { lastTrigger.focus(); }
        }
    }

    let lastTrigger = null;
    function openMap(id, trigger) {
        const mapViewer = createViewer();
        if (!mapViewer) return;
        lastTrigger = trigger || document.activeElement;
        if (mobileFilterQuery.matches) setFiltersExpanded(false);
        const currentRequest = ++requestId;
        if (map) {
            hideLoading();
            const restoreSameSelection = id && activeMarkerId === String(id) && mapViewer.hasSavedMapView();
            mapViewer.open(lastTrigger);
            retryBaseLayer();
            if (id && !restoreSameSelection) scheduleFocusSight(id, currentRequest, mapViewer);
            return;
        }
        showLoading();
        ensureMap().then(function () {
            if (currentRequest !== requestId || modal.hidden) return;
            hideLoading();
            mapViewer.open(lastTrigger);
            if (id) scheduleFocusSight(id, currentRequest, mapViewer);
        }).catch(function (error) {
            showLoadingError(error, currentRequest);
        });
    }

    modal.addEventListener('click', function (event) {
        const toggleButton = event.target.closest && event.target.closest('#planner-map-filter-toggle');
        if (toggleButton) {
            event.preventDefault();
            setFiltersExpanded(!filtersExpanded);
            return;
        }
        const filterButton = event.target.closest && event.target.closest('#planner-map-filter-bar .map-filter-btn[data-cat]');
        if (filterButton) {
            event.preventDefault();
            setMapFilter(filterButton.getAttribute('data-cat'));
            if (mobileFilterQuery.matches) {
                // Выбранная кнопка скрывается вместе с панелью, поэтому фокус
                // явно возвращается на toggle, а не теряется в body.
                setFiltersExpanded(false);
                if (filterToggle) {
                    try { filterToggle.focus({ preventScroll: true }); } catch (e) { filterToggle.focus(); }
                }
            }
            return;
        }
        if (event.target.closest && event.target.closest('#planner-map-retry')) {
            event.preventDefault();
            const currentRequest = ++requestId;
            loadingError = false;
            updateLanguage();
            retryButton.hidden = true;
            ensureMap().then(function () {
                if (currentRequest !== requestId || modal.hidden) return;
                hideLoading();
                const mapViewer = createViewer();
                if (mapViewer) {
                    mapViewer.open(lastTrigger);
                    const id = lastTrigger && lastTrigger.dataset ? lastTrigger.dataset.plannerMapSight : '';
                    if (id) scheduleFocusSight(id, currentRequest, mapViewer);
                }
            }).catch(function (error) { showLoadingError(error, currentRequest); });
            return;
        }
        if (event.target.closest && event.target.closest('[data-viewer-close]') &&
            modal.classList.contains('planner-map-viewer--loading') && !(viewer && viewer.isOpen())) {
            closeWhileLoading();
        }
    });

    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && !modal.hidden && !(viewer && viewer.isOpen())) {
            event.preventDefault();
            closeWhileLoading();
            return;
        }
        if (event.key !== 'Tab' || modal.hidden) return;
        const focusable = Array.from(modal.querySelectorAll(
            'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )).filter(function (element) {
            return element.offsetParent !== null || element === document.activeElement;
        });
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && (document.activeElement === first || !modal.contains(document.activeElement))) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && (document.activeElement === last || !modal.contains(document.activeElement))) {
            event.preventDefault();
            first.focus();
        }
    });

    document.addEventListener('click', function (event) {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const link = event.target.closest && event.target.closest('a[data-planner-map-sight]');
        if (!link) return;
        if (!createViewer()) return; // стандартная ссылка ведёт на карту главной страницы
        event.preventDefault();
        openMap(link.dataset.plannerMapSight || '', link);
    });

    window.addEventListener('kuf:language-change', updateLanguage);
    window.addEventListener('kuf:theme-change', refreshBaseLayer);
    window.addEventListener('online', retryBaseLayer);
    updateLanguage();
    createViewer();
})();

/* Печать, экспорт, буфер обмена, PDF-смета и сброс параметров — часть общего бандла планировщика. */

/* =========================================================================
   10. ШЕРИНГ, ЭКСПОРТ В PDF И ИНТЕРАКТИВНЫЙ ЧЕК-ЛИСТ СБОРОВ
   ========================================================================= */
function copyToClipboard(text, toastMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => {
            showToast(toastMsg);
        }).catch(() => {
            fallbackCopy(text, toastMsg);
        });
    } else {
        fallbackCopy(text, toastMsg);
    }
}

function collectPlannerExportData() {
    const isEn = currentLang === 'en';
    const city = CITIES_DATA.find(c => c.id === currentCityId) || CITIES_DATA[0];
    const cityName = city.name[currentLang] || city.name.ru;
    const transportOpt = city.options[selectedTransportIndex] || city.options[0];
    const transportTitleRaw = transportOpt.title[currentLang] || transportOpt.title.ru;
    const transportTimeRaw = transportOpt.time[currentLang] || transportOpt.time.ru;
    return {
        isEn,
        pal: getPdfSeasonPalette(),
        city,
        cityName,
        transportTitleRaw,
        transportTimeRaw,
        transportTitle: stripEmojiForPdf(transportTitleRaw),
        transportTime: stripEmojiForPdf(transportTimeRaw),
        totalBudget: document.getElementById('budget-total-val')?.textContent || '',
        perPerson: document.getElementById('budget-per-person-val')?.textContent || '',
        rowTrans: document.getElementById('row-transport-val')?.textContent || '',
        rowHotel: document.getElementById('row-hotel-val')?.textContent || '',
        rowFood: document.getElementById('row-food-val')?.textContent || '',
        rowMuseums: document.getElementById('row-museums-val')?.textContent || '',
        rowSouv: document.getElementById('row-souvenirs-val')?.textContent || '',
        airportText: stripEmojiForPdf(document.getElementById('city-airport-text')?.textContent || ''),
        railText: stripEmojiForPdf(document.getElementById('city-rail-text')?.textContent || ''),
        dateChipVal: tripDate ? formatTripDateDisplay(tripDate) : (isEn ? 'Flexible date' : 'Дата не задана'),
        tzShort: isEn ? 'Local time: UTC+5 (MSK+2)' : 'Местное время: МСК+2 (UTC+5)',
        shareUrl: buildTripShareUrl(),
        shares: latestBudgetShares || { transport: 0, hotel: 0, food: 0, culture: 0, rawPcts: {}, hasFare: true },
        programList: getActiveProgramList(),
        checklistSaved: getSavedChecklist(),
        checklistItems: getChecklistItems()
    };
}

function tripDaysWordEn() {
    return tripDays === 1 ? 'day' : 'days';
}

async function shareTripPlan() {
    const dict = i18nPlanner[currentLang] || i18nPlanner.ru;
    const d = collectPlannerExportData();
    const currentYear = new Date().getFullYear();
    let text = d.isEn
        ? `🧭 TRIP PLAN TO KRASNOUFIMSK (${currentYear})\n\n`
        : `🧭 ПЛАН ПОЕЗДКИ В КРАСНОУФИМСК (${currentYear})\n\n`;

    text += d.isEn
        ? `📍 Departure: ${d.cityName} (~${d.city.distKm} km)\n`
        : `📍 Отправление: ${d.cityName} (~${d.city.distKm} км)\n`;

    text += d.isEn
        ? `🔀 Transport: ${d.transportTitleRaw} (${d.transportTimeRaw})\n`
        : `🔀 Транспорт: ${d.transportTitleRaw} (${d.transportTimeRaw})\n`;

    text += d.isEn
        ? `📅 Duration: ${tripDays} ${tripDaysWordEn()}${tripDate ? ` from ${formatTripDateDisplay(tripDate)}` : ''} • Travelers: ${tripPersons} pers.\n`
        : `📅 Длительность: ${tripDays} дн.${tripDate ? ` с ${formatTripDateDisplay(tripDate)}` : ''} • Путешественников: ${tripPersons} чел.\n`;

    text += d.isEn
        ? `💰 Total estimate: ${d.totalBudget} (${d.perPerson})\n\n`
        : `💰 Примерный бюджет: ${d.totalBudget} (${d.perPerson})\n\n`;

    const linkText = d.isEn
        ? `🔗 Open this trip preset: ${d.shareUrl}`
        : `🔗 Открыть эту смету и маршрут: ${d.shareUrl}`;
    const fallbackText = text + linkText;
    const toastMsg = dict.shareCopiedToast || (d.isEn ? 'Trip itinerary & link copied to clipboard!' : 'Смета и ссылка скопированы в буфер обмена!');

    if (typeof navigator.share === 'function') {
        try {
            // Keep the URL in its native field instead of duplicating it in text.
            // The call is made synchronously from the click handler before await,
            // preserving the browser's transient user activation requirement.
            await navigator.share({
                title: d.isEn ? 'Krasnoufimsk trip plan' : 'План поездки в Красноуфимск',
                text: text.trim(),
                url: d.shareUrl
            });
            showToast(dict.shareSuccessToast || (d.isEn ? 'System share completed.' : 'Системное «Поделиться» завершено.'));
        } catch (error) {
            // Cancellation is not failure and must not unexpectedly overwrite the
            // clipboard. Other share failures get an explicit, honestly labelled copy.
            if (error && error.name === 'AbortError') return;
            copyToClipboard(fallbackText, toastMsg);
        }
        return;
    }
    copyToClipboard(fallbackText, toastMsg);
}

function copyPlannerSummary() {
    const dict = i18nPlanner[currentLang] || i18nPlanner.ru;
    const d = collectPlannerExportData();
    const lines = [];
    lines.push(d.isEn ? '🧭 KRASNOUFIMSK: TRIP ESTIMATE & ITINERARY' : '🧭 КРАСНОУФИМСК: СМЕТА И ПРОГРАММА ПОЕЗДКИ');
    lines.push(d.isEn ? `Departure: ${d.cityName} (~${d.city.distKm} km)` : `Отправление: ${d.cityName} (~${d.city.distKm} км)`);
    if (d.airportText) lines.push(`${d.isEn ? 'Airport' : 'Аэропорт'}: ${d.airportText}`);
    if (d.railText) lines.push(`${d.isEn ? 'Rail station' : 'Вокзал'}: ${d.railText}`);
    lines.push(`${d.isEn ? 'Transport' : 'Транспорт'}: ${d.transportTitleRaw} (${d.transportTimeRaw})`);
    lines.push(`${d.isEn ? 'Parameters' : 'Параметры'}: ${tripDays} ${d.isEn ? tripDaysWordEn() : 'дн.'}, ${tripPersons} ${d.isEn ? 'pers.' : 'чел.'} • ${d.dateChipVal} • ${d.tzShort}`);
    lines.push('');
    lines.push(d.isEn ? '💰 BUDGET BREAKDOWN:' : '💰 СМЕТА РАСХОДОВ:');
    lines.push(`• ${d.isEn ? 'Transport (round-trip)' : 'Дорога (туда-обратно)'}: ${d.rowTrans}`);
    lines.push(`• ${d.isEn ? 'Accommodation' : 'Проживание'}: ${d.rowHotel}`);
    lines.push(`• ${d.isEn ? 'Food & dining' : 'Питание и кафе'}: ${d.rowFood}`);
    lines.push(`• ${d.isEn ? 'Museums & exhibitions' : 'Музеи и выставки'}: ${d.rowMuseums}`);
    lines.push(`• ${d.isEn ? 'Souvenirs' : 'Сувениры и гостинцы'}: ${d.rowSouv}`);
    lines.push(`=> ${d.isEn ? 'TOTAL' : 'ИТОГО'}: ${d.totalBudget} (${d.perPerson})`);
    lines.push('');
    lines.push(d.isEn ? '🗺️ ITINERARY:' : '🗺️ ПРОГРАММА ПО ДНЯМ:');
    d.programList.forEach(day => {
        lines.push(`${d.isEn ? 'Day' : 'День'} ${day.dayNum}. ${day.title[currentLang] || day.title.ru}`);
        day.places.forEach(p => lines.push(`  – ${p[currentLang] || p.ru}`));
    });
    lines.push('');
    lines.push(`${d.isEn ? 'Open online' : 'Открыть онлайн'}: ${d.shareUrl}`);
    copyToClipboard(lines.join('\n'), dict.summaryCopiedToast || (d.isEn ? 'Full estimate and itinerary copied!' : 'Полная смета и программа скопированы!'));
}

function renderPlannerPrintSheet() {
    const container = document.getElementById('planner-print-sheet');
    if (!container) return;
    const esc = v => (typeof escapeHtml === 'function')
        ? escapeHtml(v)
        : String(v || '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
    const d = collectPlannerExportData();
    container.style.setProperty('--p-print-accent', d.pal.accent);
    container.style.setProperty('--p-print-soft', d.pal.soft);
    container.style.setProperty('--p-print-border', d.pal.border);

    const sh = d.shares;
    const barTotal = sh.transport + sh.hotel + sh.food + sh.culture;
    const segDefs = [
        { key: 'transport', val: sh.transport, color: d.pal.accent, label: d.isEn ? 'Travel' : 'Дорога' },
        { key: 'hotel', val: sh.hotel, color: '#0ea5e9', label: d.isEn ? 'Lodging' : 'Жильё' },
        { key: 'food', val: sh.food, color: '#10b981', label: d.isEn ? 'Food' : 'Еда' },
        { key: 'culture', val: sh.culture, color: '#8b5cf6', label: d.isEn ? 'Culture' : 'Досуг' }
    ];
    const barHtml = barTotal > 0 ? `
        <div class="p-print-bar">${segDefs.map(s => {
            if (s.val <= 0) return '';
            const pct = Math.max(2, (s.val / barTotal) * 100);
            return `<span class="p-print-bar-seg" style="width:${pct.toFixed(1)}%;background:${s.color};"></span>`;
        }).join('')}</div>
        <div class="p-print-legend">${segDefs.map(s => {
            const pctTxt = (s.key === 'transport' && !sh.hasFare) ? '—' : `${(sh.rawPcts && sh.rawPcts[s.key]) || 0}%`;
            return `<span class="p-print-legend-item"><span class="p-print-dot" style="background:${s.color};"></span>${esc(s.label)} ${esc(pctTxt)}</span>`;
        }).join('')}</div>
    ` : '';

    const daysHtml = d.programList.map(day => {
        const badge = day.badge ? (day.badge[d.isEn ? 'en' : 'ru'] || day.badge.ru) : (d.isEn ? `DAY ${day.dayNum}` : `ДЕНЬ ${day.dayNum}`);
        const title = day.title[currentLang] || day.title.ru;
        const rowsHtml = day.places.map(p => {
            const clean = stripEmojiForPdf(p[currentLang] || p.ru);
            const m = /^(\d{1,2}:\d{2})\s*[—-]\s*(.+)$/.exec(clean);
            return m
                ? `<li><span class="p-print-time">${esc(m[1])}</span><span>${esc(m[2])}</span></li>`
                : `<li><span class="p-print-time">•</span><span>${esc(clean)}</span></li>`;
        }).join('');
        return `<div class="p-print-day-card"><div class="p-print-day-head"><span class="p-print-day-badge">${esc(badge)}</span><span class="p-print-day-title">${esc(title)}</span></div><ul class="p-print-day-list">${rowsHtml}</ul></div>`;
    }).join('');

    const checklistHtml = d.checklistItems.map(it => {
        const done = d.checklistSaved.includes(it.id);
        return `<div class="p-print-check-item ${done ? 'is-done' : ''}">${done ? '[✓]' : '[ ]'} ${esc(stripEmojiForPdf(it.text))}</div>`;
    }).join('');

    const hubsParts = [];
    if (d.airportText) hubsParts.push(`${d.isEn ? 'Air' : 'Аэропорт'}: ${d.airportText}`);
    if (d.railText) hubsParts.push(`${d.isEn ? 'Rail' : 'Вокзал'}: ${d.railText}`);

    container.innerHTML = `
        <div class="p-print-header">
            <div>
                <div class="p-print-eyebrow">${esc(d.isEn ? 'KRASNOUFIMSK: THROUGH THE AGES • TRIP ESTIMATE & MEMO' : 'КРАСНОУФИМСК: СКВОЗЬ ЭПОХИ • СМЕТА И ПАМЯТКА ПОЕЗДКИ')}</div>
                <h1 class="p-print-title">${esc(d.isEn ? `Trip Plan from ${d.cityName} to Krasnoufimsk` : `Маршрут и смета: ${d.cityName} → Красноуфимск`)}</h1>
                <div class="p-print-meta">${esc(d.isEn ? 'Distance' : 'Расстояние')}: ~${esc(d.city.distKm)} ${esc(d.isEn ? 'km' : 'км')} • ${esc(tripDays)} ${esc(d.isEn ? tripDaysWordEn() : 'дн.')} • ${esc(tripPersons)} ${esc(d.isEn ? 'pers.' : 'чел.')} • ${esc(d.dateChipVal)} • ${esc(d.tzShort)}</div>
                ${hubsParts.length ? `<div class="p-print-hubs">${esc(hubsParts.join('  |  '))}</div>` : ''}
            </div>
            <div class="p-print-qr-col">
                <img src="images/qr_code_site.png" alt="QR krasnoufimsk-history.site" class="p-print-qr-img">
                <div class="p-print-qr-domain">krasnoufimsk-history.site</div>
                <div class="p-print-qr-hint">${esc(d.isEn ? 'Scan to open portal' : 'Наведите камеру')}</div>
            </div>
        </div>
        <div class="p-print-accent-rule"></div>
        <div class="p-print-kpi-grid">
            <div class="p-print-kpi-card">
                <div class="p-print-kpi-label">${esc(d.isEn ? 'SELECTED TRANSPORT' : 'ВЫБРАННЫЙ ТРАНСПОРТ')}</div>
                <div class="p-print-kpi-val">${esc(d.transportTitle)}</div>
                <div class="p-print-kpi-sub">${esc(d.transportTime)}</div>
            </div>
            <div class="p-print-kpi-card">
                <div class="p-print-kpi-label">${esc(d.isEn ? 'TRIP PARAMETERS' : 'ПАРАМЕТРЫ ПОЕЗДКИ')}</div>
                <div class="p-print-kpi-val">${esc(tripDays)} ${esc(d.isEn ? tripDaysWordEn() : 'дн.')} / ${esc(tripPersons)} ${esc(d.isEn ? 'pers.' : 'чел.')}</div>
                <div class="p-print-kpi-sub">${esc(d.dateChipVal)}</div>
            </div>
            <div class="p-print-kpi-card is-highlight">
                <div class="p-print-kpi-label">${esc(d.isEn ? 'TOTAL ESTIMATE' : 'ИТОГОВЫЙ БЮДЖЕТ')}</div>
                <div class="p-print-kpi-val">${esc(d.totalBudget)}</div>
                <div class="p-print-kpi-sub">${esc(d.perPerson)}</div>
            </div>
        </div>
        <div>
            <div class="p-print-section-title">${esc(d.isEn ? 'Estimated Budget Breakdown' : 'Структура и смета расходов')}</div>
            ${barHtml}
            <table class="p-print-table">
                <thead><tr><th>${esc(d.isEn ? 'Expense category' : 'Статья расходов')}</th><th>${esc(d.isEn ? 'Estimate' : 'Оценка')}</th></tr></thead>
                <tbody>
                    <tr><td>${esc(d.isEn ? 'Transport (round-trip)' : 'Дорога (туда-обратно)')}</td><td>${esc(d.rowTrans)}</td></tr>
                    <tr><td>${esc(d.isEn ? 'Accommodation' : 'Проживание')}</td><td>${esc(d.rowHotel)}</td></tr>
                    <tr><td>${esc(d.isEn ? 'Food & dining' : 'Питание и кафе')}</td><td>${esc(d.rowFood)}</td></tr>
                    <tr><td>${esc(d.isEn ? 'Museums & exhibitions' : 'Музеи и выставки')}</td><td>${esc(d.rowMuseums)}</td></tr>
                    <tr><td>${esc(d.isEn ? 'Souvenirs & treats' : 'Сувениры и гостинцы')}</td><td>${esc(d.rowSouv)}</td></tr>
                    <tr class="is-total"><td>${esc(d.isEn ? 'TOTAL ESTIMATE' : 'ИТОГО ПО СМЕТЕ')}</td><td>${esc(d.totalBudget)} (${esc(d.perPerson)})</td></tr>
                </tbody>
            </table>
        </div>
        <div>
            <div class="p-print-section-title">${esc(d.isEn ? 'Recommended Itinerary by Day' : 'Рекомендуемая программа по дням')}</div>
            <div class="p-print-days-grid">${daysHtml}</div>
        </div>
        <div class="p-print-checklist-block">
            <div class="p-print-section-title">${esc(d.isEn ? 'Packing Checklist' : 'Чек-лист сборов в дорогу')}</div>
            <div class="p-print-checklist-grid">${checklistHtml}</div>
        </div>
        <div class="p-print-online-box">
            <div class="p-print-online-title">${esc(d.isEn ? 'Direct link to this trip calculation:' : 'Ссылка для открытия этого расчёта онлайн:')}</div>
            <div class="p-print-online-url">${esc(d.shareUrl)}</div>
        </div>
        <div class="p-print-credit">${esc(d.isEn ? 'Note: travel times and fares are preliminary estimates. Always verify carrier timetables, museum hours and actual fares for your travel date.' : 'Примечание: время в пути и цены — ориентировочные расчёты. Перед покупкой проверяйте расписание транспорта, часы работы музеев и фактические тарифы на дату поездки.')}</div>
    `;
}

function printPlannerSheet() {
    renderPlannerPrintSheet();
    if (typeof window.print === 'function') window.print();
}

function resetPlannerState() {
    const dict = i18nPlanner[currentLang] || i18nPlanner.ru;
    if (getSavedChecklist().length > 0) {
        const question = currentLang === 'en'
            ? 'Reset the trip settings? The marks in the packing checklist will be cleared too.'
            : 'Сбросить параметры поездки? Отметки в чек-листе сборов тоже будут сняты.';
        if (!window.confirm(question)) return;
    }
    tripDays = 2;
    tripPersons = 2;
    tripDate = '';
    hotelCostPerNight = 2800;
    foodCostPerDayPerPerson = 950;
    selectedTransportIndex = 0;
    safeStorageRemove(PLANNER_DRAFT_KEY);
    safeStorageRemove('kuf_planner_checklist');
    const hiddenDate = document.getElementById('trip-date-input');
    if (hiddenDate) hiddenDate.value = '';
    updateTripDateButtonText();
    selectCustomOptionByVal('hotel', 2800);
    selectCustomOptionByVal('food', 950);
    syncControlSelectionsUI();
    selectCity('ekb', 0);
    renderChecklist();
    try {
        if (window.location.protocol !== 'file:' && window.location.search) {
            window.history.replaceState(null, '', window.location.pathname + (currentLang === 'en' ? '?lang=en' : ''));
        }
    } catch (e) {}
    showToast(dict.resetPlannerToast || (currentLang === 'en' ? 'Trip settings reset to defaults' : 'Параметры поездки сброшены по умолчанию'));
}

function stripEmojiForPdf(str) {
    return String(str || '').replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F]/gu, '').replace(/\s+/g, ' ').trim();
}

function downloadPlannerPDF() {
    const btn = document.getElementById('btn-download-planner-pdf');
    const labelSpan = btn ? btn.querySelector('[data-lang="btnDownloadPlannerPdf"]') : null;
    const isEn = currentLang === 'en';
    if (btn) btn.disabled = true;
    if (labelSpan) labelSpan.textContent = isEn ? 'Generating PDF...' : 'Генерация PDF...';

    let libraryReady = false;
    ensurePdfMakeLoaded().then(() => {
        libraryReady = true;
        executePlannerPdf();
    }).catch(error => {
        console.warn('Planner PDF:', error);
        if (libraryReady) showToast(isEn ? '⚠️ Could not create the PDF. Use the Print button instead.' : '⚠️ Не удалось создать PDF. Воспользуйтесь кнопкой печати.');
        else showToast(isEn ? '⚠️ Failed to load the PDF library. Check connection.' : '⚠️ Не удалось загрузить библиотеку PDF. Проверьте связь.');
    }).finally(() => {
        if (btn) btn.disabled = false;
        if (labelSpan) {
            const dict = i18nPlanner[currentLang] || i18nPlanner.ru;
            labelSpan.textContent = dict.btnDownloadPlannerPdf;
        }
    });
}

function getPdfSeasonPalette() {
    if (document.body.classList.contains('season-winter')) return { accent: '#0369a1', soft: '#f0f9ff', border: '#bae6fd', badgeText: '#075985' };
    if (document.body.classList.contains('season-spring')) return { accent: '#15803d', soft: '#f0fdf4', border: '#bbf7d0', badgeText: '#166534' };
    if (document.body.classList.contains('season-summer')) return { accent: '#0f766e', soft: '#f0fdfa', border: '#99f6e4', badgeText: '#115e59' };
    return { accent: '#b34a0c', soft: '#fff7ed', border: '#fed7aa', badgeText: '#9a3412' };
}

function executePlannerPdf() {
    const isEn = currentLang === 'en';
    const pal = getPdfSeasonPalette();
    const city = CITIES_DATA.find(c => c.id === currentCityId) || CITIES_DATA[0];
    const cityName = city.name[currentLang] || city.name.ru;
    const transportOpt = city.options[selectedTransportIndex] || city.options[0];
    const transportTitle = stripEmojiForPdf(transportOpt.title[currentLang] || transportOpt.title.ru);
    const transportTime = stripEmojiForPdf(transportOpt.time[currentLang] || transportOpt.time.ru);
    const totalBudget = document.getElementById('budget-total-val')?.textContent || '';
    const perPerson = document.getElementById('budget-per-person-val')?.textContent || '';
    const rowTrans = document.getElementById('row-transport-val')?.textContent || '';
    const rowHotel = document.getElementById('row-hotel-val')?.textContent || '';
    const rowFood = document.getElementById('row-food-val')?.textContent || '';
    const rowMuseums = document.getElementById('row-museums-val')?.textContent || '';
    const rowSouv = document.getElementById('row-souvenirs-val')?.textContent || '';
    const airportText = stripEmojiForPdf(document.getElementById('city-airport-text')?.textContent || '');
    const railText = stripEmojiForPdf(document.getElementById('city-rail-text')?.textContent || '');
    const shareUrl = buildTripShareUrl();

    // Визуальная полоса пропорций бюджета в векторном canvas PDFMake (ширина контента A4 ≈ 527pt)
    const barWidth = 527;
    const sh = latestBudgetShares || { transport: 0, hotel: 0, food: 0, culture: 0, rawPcts: {}, hasFare: true };
    const barTotal = sh.transport + sh.hotel + sh.food + sh.culture;
    const barCanvas = [];
    const segDefs = [
        { key: 'transport', val: sh.transport, color: pal.accent, label: isEn ? 'Travel' : 'Дорога' },
        { key: 'hotel', val: sh.hotel, color: '#0ea5e9', label: isEn ? 'Lodging' : 'Жильё' },
        { key: 'food', val: sh.food, color: '#10b981', label: isEn ? 'Food' : 'Еда' },
        { key: 'culture', val: sh.culture, color: '#8b5cf6', label: isEn ? 'Culture' : 'Досуг' }
    ];
    let cursorX = 0;
    if (barTotal > 0) {
        barCanvas.push({ type: 'rect', x: 0, y: 0, w: barWidth, h: 9, r: 4, color: '#e2e8f0' });
        segDefs.forEach(s => {
            if (s.val <= 0) return;
            const w = Math.max(2, Math.round((s.val / barTotal) * barWidth * 10) / 10);
            const clippedW = Math.min(w, barWidth - cursorX);
            if (clippedW > 0) {
                barCanvas.push({ type: 'rect', x: cursorX, y: 0, w: clippedW, h: 9, color: s.color });
                cursorX += clippedW;
            }
        });
    }
    const legendColumns = segDefs.map(s => {
        const pctTxt = (s.key === 'transport' && !sh.hasFare) ? '—' : `${(sh.rawPcts && sh.rawPcts[s.key]) || 0}%`;
        return {
            width: 'auto',
            margin: [0, 0, 14, 0],
            columns: [
                { canvas: [{ type: 'ellipse', x: 4, y: 5, r1: 3.5, r2: 3.5, color: s.color }], width: 10 },
                { text: `${s.label} ${pctTxt}`, fontSize: 8.2, bold: true, color: '#334155', width: 'auto' }
            ]
        };
    });

    // Программа по дням с выделенной временной колонкой
    const programBlocks = getActiveProgramList().map(day => {
        const badge = day.badge ? (day.badge[isEn ? 'en' : 'ru'] || day.badge.ru) : (isEn ? `DAY ${day.dayNum}` : `ДЕНЬ ${day.dayNum}`);
        const title = day.title[currentLang] || day.title.ru;
        const rows = day.places.map(p => {
            const clean = stripEmojiForPdf(p[currentLang] || p.ru);
            const splitMatch = /^(\d{1,2}:\d{2})\s*[—-]\s*(.+)$/.exec(clean);
            if (splitMatch) {
                return [
                    { text: splitMatch[1], bold: true, color: pal.accent, fontSize: 8.6, margin: [4, 2, 0, 2] },
                    { text: splitMatch[2], color: '#334155', fontSize: 8.6, lineHeight: 1.25, margin: [0, 2, 4, 2] }
                ];
            }
            return [
                { text: '•', bold: true, color: pal.accent, fontSize: 9, alignment: 'center', margin: [0, 2, 0, 2] },
                { text: clean, color: '#334155', fontSize: 8.6, lineHeight: 1.25, margin: [0, 2, 4, 2] }
            ];
        });

        return {
            margin: [0, 5, 0, 6],
            unbreakable: true,
            stack: [
                {
                    table: {
                        widths: ['auto', '*'],
                        body: [[
                            { text: badge, bold: true, fontSize: 8.2, color: '#ffffff', fillColor: pal.accent, margin: [6, 3, 6, 3] },
                            { text: title, bold: true, fontSize: 9.8, color: '#0f172a', fillColor: pal.soft, margin: [6, 3, 6, 3] }
                        ]]
                    },
                    layout: 'noBorders',
                    margin: [0, 0, 0, 3]
                },
                {
                    table: { widths: [38, '*'], body: rows },
                    layout: {
                        hLineWidth: () => 0.4,
                        vLineWidth: () => 0,
                        hLineColor: () => '#e2e8f0',
                        paddingTop: () => 2,
                        paddingBottom: () => 2
                    }
                }
            ]
        };
    });

    // Чек-лист в 2 колонки
    const checklistSaved = getSavedChecklist();
    const checklistItems = getChecklistItems().map(it => {
        const done = checklistSaved.includes(it.id);
        return {
            // В шрифте PDF (Roboto) нет знаков «✓» и «→»: вместо них был бы пустой квадрат.
            text: `${done ? '[×]' : '[  ]'}  ${stripEmojiForPdf(it.text)}`,
            fontSize: 8.3,
            color: done ? '#64748b' : '#1e293b',
            decoration: done ? 'lineThrough' : undefined,
            lineHeight: 1.28,
            margin: [0, 2, 8, 2]
        };
    });
    const clLeft = [];
    const clRight = [];
    checklistItems.forEach((item, idx) => (idx % 2 === 0 ? clLeft : clRight).push(item));

    const generatedStr = new Intl.DateTimeFormat(isEn ? 'en-GB' : 'ru-RU', { dateStyle: 'medium' }).format(new Date());
    const dateChipVal = tripDate ? formatTripDateDisplay(tripDate) : (isEn ? 'Flexible date' : 'Дата не задана');

    const docDefinition = {
        pageSize: 'A4',
        pageMargins: [34, 28, 34, 34],
        footer: function (currentPage, pageCount) {
            return {
                margin: [34, 6, 34, 0],
                stack: [
                    { canvas: [{ type: 'line', x1: 0, y1: 0, x2: barWidth, y2: 0, lineWidth: 0.5, lineColor: '#cbd5e1' }], margin: [0, 0, 0, 5] },
                    {
                        columns: [
                            { text: `krasnoufimsk-history.site/planner.html • ${generatedStr}`, fontSize: 7.5, color: '#94a3b8' },
                            { text: `${currentPage} / ${pageCount}`, alignment: 'right', fontSize: 7.5, color: '#94a3b8' }
                        ]
                    }
                ]
            };
        },
        content: [
            // Акцентная верхняя плашка-шапка
            {
                table: {
                    widths: ['*', 76],
                    body: [[
                        {
                            fillColor: pal.soft,
                            margin: [12, 10, 10, 10],
                            stack: [
                                { text: isEn ? 'KRASNOUFIMSK: THROUGH THE AGES • TRAVEL DOSSIER' : 'КРАСНОУФИМСК: СКВОЗЬ ЭПОХИ • ПЕРСОНАЛЬНЫЙ МАРШРУТ', fontSize: 7.8, bold: true, color: pal.accent, margin: [0, 0, 0, 3] },
                                { text: isEn ? `Trip Plan & Budget from ${cityName}` : `План поездки и смета: ${cityName} — Красноуфимск`, fontSize: 15.5, bold: true, color: '#0f172a', margin: [0, 0, 0, 4] },
                                { text: `${isEn ? 'Distance' : 'Расстояние'}: ~${city.distKm} ${isEn ? 'km' : 'км'} • ${tripDays} ${isEn ? tripDaysWordEn() : 'дн.'} • ${tripPersons} ${isEn ? 'pers.' : 'чел.'} • ${dateChipVal} • ${isEn ? 'UTC+5 (MSK+2)' : 'МСК+2 (UTC+5)'}`, fontSize: 8.6, color: '#334155', margin: [0, 0, 0, 2] },
                                ...(airportText ? [{ text: `${isEn ? 'Air' : 'Аэропорт'}: ${airportText}`, fontSize: 8, color: '#475569' }] : []),
                                ...(railText ? [{ text: `${isEn ? 'Rail' : 'Вокзал'}: ${railText}`, fontSize: 8, color: '#475569' }] : [])
                            ]
                        },
                        {
                            fillColor: '#ffffff',
                            alignment: 'center',
                            margin: [4, 7, 6, 6],
                            stack: [
                                { qr: shareUrl, fit: 58, alignment: 'center' },
                                { text: isEn ? 'Open online' : 'Смета онлайн', fontSize: 7, color: '#64748b', alignment: 'center', margin: [0, 3, 0, 0] }
                            ]
                        }
                    ]]
                },
                layout: {
                    hLineWidth: (i) => (i === 0 ? 2.5 : 0.8),
                    vLineWidth: () => 0.8,
                    hLineColor: (i) => (i === 0 ? pal.accent : pal.border),
                    vLineColor: () => pal.border
                },
                margin: [0, 0, 0, 10]
            },
            // 3 KPI карточки
            {
                table: {
                    widths: ['36%', '30%', '34%'],
                    body: [[
                        {
                            fillColor: '#f8fafc',
                            margin: [8, 7, 8, 7],
                            stack: [
                                { text: isEn ? 'SELECTED TRANSPORT' : 'ВЫБРАННЫЙ ТРАНСПОРТ', fontSize: 7.2, bold: true, color: '#64748b' },
                                { text: transportTitle, fontSize: 9, bold: true, color: '#0f172a', margin: [0, 2, 0, 1] },
                                { text: transportTime, fontSize: 8, color: '#475569' }
                            ]
                        },
                        {
                            fillColor: '#f8fafc',
                            margin: [8, 7, 8, 7],
                            stack: [
                                { text: isEn ? 'TRIP PARAMETERS' : 'ПАРАМЕТРЫ ПОЕЗДКИ', fontSize: 7.2, bold: true, color: '#64748b' },
                                { text: `${tripDays} ${isEn ? tripDaysWordEn() : 'дн.'} / ${tripPersons} ${isEn ? 'pers.' : 'чел.'}`, fontSize: 9, bold: true, color: '#0f172a', margin: [0, 2, 0, 1] },
                                { text: dateChipVal, fontSize: 8, color: '#475569' }
                            ]
                        },
                        {
                            fillColor: pal.soft,
                            margin: [8, 7, 8, 7],
                            stack: [
                                { text: isEn ? 'TOTAL ESTIMATE' : 'ИТОГОВЫЙ БЮДЖЕТ', fontSize: 7.2, bold: true, color: pal.badgeText },
                                { text: totalBudget, fontSize: 10.5, bold: true, color: pal.accent, margin: [0, 2, 0, 1] },
                                { text: perPerson, fontSize: 7.8, color: '#334155' }
                            ]
                        }
                    ]]
                },
                layout: {
                    hLineWidth: () => 0.7,
                    vLineWidth: () => 0.7,
                    hLineColor: () => '#e2e8f0',
                    vLineColor: () => '#e2e8f0'
                },
                margin: [0, 0, 0, 10]
            },
            // График структуры бюджета + таблица сметы
            { text: isEn ? 'ESTIMATED BUDGET BREAKDOWN' : 'СТРУКТУРА И СМЕТА РАСХОДОВ', fontSize: 10.5, bold: true, color: '#0f172a', margin: [0, 0, 0, 5] },
            ...(barCanvas.length ? [{ canvas: barCanvas, margin: [0, 0, 0, 5] }, { columns: legendColumns, margin: [0, 0, 0, 7] }] : []),
            {
                table: {
                    widths: ['56%', '44%'],
                    body: [
                        [{ text: isEn ? 'Expense category' : 'Статья расходов', bold: true, fillColor: '#f1f5f9', color: '#0f172a', margin: [6, 5, 6, 5] }, { text: isEn ? 'Estimate' : 'Оценка', bold: true, fillColor: '#f1f5f9', color: '#0f172a', alignment: 'right', margin: [6, 5, 6, 5] }],
                        [{ text: isEn ? 'Transport (round-trip)' : 'Дорога (туда-обратно)', margin: [6, 4, 6, 4] }, { text: rowTrans, alignment: 'right', bold: true, margin: [6, 4, 6, 4] }],
                        [{ text: isEn ? 'Accommodation' : 'Проживание', margin: [6, 4, 6, 4] }, { text: rowHotel, alignment: 'right', bold: true, margin: [6, 4, 6, 4] }],
                        [{ text: isEn ? 'Food & dining' : 'Питание и кафе', margin: [6, 4, 6, 4] }, { text: rowFood, alignment: 'right', bold: true, margin: [6, 4, 6, 4] }],
                        [{ text: isEn ? 'Museums & exhibitions' : 'Музеи и выставки', margin: [6, 4, 6, 4] }, { text: rowMuseums, alignment: 'right', bold: true, margin: [6, 4, 6, 4] }],
                        [{ text: isEn ? 'Souvenirs & treats' : 'Сувениры и гостинцы', margin: [6, 4, 6, 4] }, { text: rowSouv, alignment: 'right', bold: true, margin: [6, 4, 6, 4] }],
                        [{ text: isEn ? 'TOTAL ESTIMATE' : 'ИТОГО ПО СМЕТЕ', bold: true, fillColor: pal.soft, color: pal.badgeText, margin: [6, 5, 6, 5] }, { text: `${totalBudget} (${perPerson})`, bold: true, alignment: 'right', fillColor: pal.soft, color: pal.accent, margin: [6, 5, 6, 5] }]
                    ]
                },
                layout: {
                    hLineWidth: () => 0.5,
                    vLineWidth: () => 0,
                    hLineColor: () => '#e2e8f0'
                },
                fontSize: 8.8,
                margin: [0, 0, 0, 12]
            },
            { text: isEn ? 'RECOMMENDED ITINERARY BY DAY' : 'РЕКОМЕНДУЕМАЯ ПРОГРАММА ПО ДНЯМ', fontSize: 10.5, bold: true, color: '#0f172a', margin: [0, 0, 0, 3] },
            ...programBlocks,
            {
                margin: [0, 8, 0, 4],
                unbreakable: true,
                stack: [
                    { text: isEn ? 'PACKING CHECKLIST' : 'ЧЕК-ЛИСТ СБОРОВ В ДОРОГУ', fontSize: 10.5, bold: true, color: '#0f172a', margin: [0, 0, 0, 5] },
                    {
                        columns: [
                            { width: '50%', stack: clLeft },
                            { width: '50%', stack: clRight }
                        ],
                        columnGap: 12
                    }
                ]
            },
            { text: isEn ? 'Note: travel times and costs are preliminary estimates. Always verify carrier schedules, local museum hours and actual fares for your travel dates.' : 'Примечание: расчёты являются предварительным ориентиром. Перед покупкой уточняйте расписание транспорта, режим работы музеев и фактические тарифы на дату поездки.', fontSize: 7.8, color: '#64748b', italics: true, margin: [0, 10, 0, 0] }
        ],
        defaultStyle: { font: 'Roboto' }
    };

    const fileName = isEn ? 'Krasnoufimsk_Trip_Plan_EN.pdf' : 'Krasnoufimsk_Trip_Plan.pdf';
    pdfMake.createPdf(docDefinition).download(fileName);
    showToast(isEn ? 'PDF trip plan generated!' : 'План и смета сохранены в PDF!');
}


function fallbackCopy(text, toastMsg) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
        document.execCommand('copy');
        showToast(toastMsg);
    } catch(e) {}
    document.body.removeChild(ta);
}

let showToastTimer = null;
function showToast(msg) {
    const toast = document.getElementById('toast-notify');
    const textEl = document.getElementById('toast-text');
    const iconEl = document.getElementById('toast-icon');
    if (!toast || !textEl) return;

    // Статус-эмодзи должен жить в отдельном слоте иконки. Раньше «✅» стоял
    // в разметке тоста и приходил ЕЩЁ РАЗ в тексте сообщения — в итоге в
    // уведомлении было две галочки (а при тексте «⚠️ …» — галочка с треугольником).
    let text = String(msg == null ? '' : msg).trim();
    let icon = '✅';
    const lead = text.match(/^(✅|⚠️|⚠|❌|❎|⛔|ℹ️|ℹ|❗|❕|‼️|🔄|📄|📥|📎|📌|🔔)\s*/u);
    if (lead) {
        icon = lead[1];
        text = text.slice(lead[0].length);
    }
    if (iconEl) iconEl.textContent = icon;
    textEl.textContent = text;

    toast.classList.add('show');
    clearTimeout(showToastTimer);
    showToastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
}
