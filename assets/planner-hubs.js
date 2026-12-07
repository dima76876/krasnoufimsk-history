/* =========================================================================
   СПРАВОЧНИКИ АЭРОПОРТОВ И Ж/Д СТАНЦИЙ (ОФЛАЙН-МОДУЛЬ ПЛАНИРОВЩИКА)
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
    ['GRU', 'Сан-Паулу (Гуарульюс)', 'Sao Paulo (GRU)', -23.4356, -46.4731],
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
            iata: '',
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
                iata: h[0],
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
