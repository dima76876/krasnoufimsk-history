/* ==========================================================================
   ОБЩИЕ СКРИПТЫ: ХРАНИЛИЩЕ, ТЕМА, СЕЗОНЫ, ПОГОДА И ЗАГРУЗКА PDFMAKE (shared.js)
   ========================================================================== */

window.addEventListener('error', function (e) {
    console.warn('[Global Handler] Non-fatal runtime notice:', e.message || e);
});
window.addEventListener('unhandledrejection', function (e) {
    console.warn('[Global Handler] Unhandled promise rejection notice:', e.reason);
});

// Защита от XSS-инъекций при выводе пользовательских и внешних данных
function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str).replace(/[&<>"']/g, s => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[s]));
}

// Безопасная работа с localStorage (защита от SecurityError / приватного режима)
function safeStorageGet(key, fallback = null) {
    try {
        const value = window.localStorage.getItem(key);
        return value === null ? fallback : value;
    } catch (e) {
        return fallback;
    }
}

function safeStorageSet(key, value) {
    try {
        window.localStorage.setItem(key, value);
        return true;
    } catch (e) {
        return false;
    }
}

function safeStorageRemove(key) {
    try {
        window.localStorage.removeItem(key);
        return true;
    } catch (e) {
        return false;
    }
}

function clearSiteLocalData() {
    let removed = 0;
    try {
        const keys = [];
        for (let i = 0; i < window.localStorage.length; i++) {
            const k = window.localStorage.key(i);
            if (k && /^(kuf_|krasnoufimsk_)/.test(k)) keys.push(k);
        }
        keys.forEach(k => {
            window.localStorage.removeItem(k);
            removed++;
        });
    } catch (e) {}
    return removed;
}

function getScrollBehavior() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
}

function getNaturalSeason() {
    const m = new Date().getMonth(); // 0 = Jan ... 11 = Dec
    if (m === 11 || m === 0 || m === 1) return 'winter';
    if (m >= 2 && m <= 4) return 'spring';
    if (m >= 5 && m <= 7) return 'summer';
    return 'autumn';
}

/* ==========================================================================
   ОБЩИЙ МОДУЛЬ ТЁМНОЙ / СВЕТЛОЙ ТЕМЫ
   ========================================================================== */
function applySharedThemeChoice(isDark, options = {}) {
    const darkClass = options.darkClass || 'dark-theme';
    const iconEl = options.iconElId ? document.getElementById(options.iconElId) : null;
    document.body.classList.toggle(darkClass, !!isDark);
    if (iconEl) iconEl.textContent = isDark ? '☀️' : '🌙';
}

function initSharedTheme(options = {}) {
    const darkClass = options.darkClass || 'dark-theme';
    let defaultTheme = options.defaultTheme || 'light';
    if (options.respectMobilePrefersDark) {
        const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        if (isMobile && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            defaultTheme = 'dark';
        }
    }
    const saved = safeStorageGet('kuf_theme') || safeStorageGet('krasnoufimsk_theme', defaultTheme);
    const isDark = saved === 'dark';
    applySharedThemeChoice(isDark, { darkClass, iconElId: options.iconElId });

    const btn = options.btnElId ? document.getElementById(options.btnElId) : null;
    if (btn && !btn.dataset.sharedThemeBound) {
        btn.dataset.sharedThemeBound = '1';
        let themeSwitchClassTimer = null;
        btn.addEventListener('click', function () {
            // Перекраска всей страницы — самая дорогая операция интерфейса.
            // v217: переход включается только для основных блоков/карточек/кнопок
            // и только по background-color / color / border-color (см. shared.css),
            // поэтому смена темы идёт ровно 200 мс и не вызывает фризов.
            // Параллельно просим страницу приостановить анимацию частиц
            // и сообщаем остальным модулям о смене темы.
            const rootEl = document.documentElement;
            rootEl.classList.add('theme-transitioning');
            const nowDark = document.body.classList.toggle(darkClass);
            const val = nowDark ? 'dark' : 'light';
            safeStorageSet('kuf_theme', val);
            safeStorageSet('krasnoufimsk_theme', val);
            const iconEl = options.iconElId ? document.getElementById(options.iconElId) : null;
            if (iconEl) iconEl.textContent = nowDark ? '☀️' : '🌙';
            if (typeof window.kufPauseHeroParticles === 'function') window.kufPauseHeroParticles(450);
            try {
                window.dispatchEvent(new CustomEvent('kuf:theme-change', { detail: { dark: !!nowDark } }));
            } catch (e) { /* древние браузеры — не критично */ }
            // Класс снимаем, когда переход закончился (0,2 с + запас). Через таймер,
            // а не только через requestAnimationFrame: если вкладка невидима или
            // кадры не приходят, класс обязан быть снят, иначе переходы останутся
            // включёнными навсегда и начнут мешать другим анимациям.
            clearTimeout(themeSwitchClassTimer);
            themeSwitchClassTimer = setTimeout(function () {
                rootEl.classList.remove('theme-transitioning');
            }, 260);
            if (typeof options.onToggle === 'function') options.onToggle(nowDark);
        });
    }
    return isDark;
}

/* ==========================================================================
   ОБЩИЙ МОДУЛЬ ПОГОДЫ КРАСНОУФИМСКА (Met.no + Open-Meteo + локальный кэш)
   ========================================================================== */
const MET_CODES = {
    'clearsky_day': { ru: 'Ясно', en: 'Clear sky', icon: '☀️' },
    'clearsky_night': { ru: 'Ясно', en: 'Clear sky', icon: '🌙' },
    'clearsky': { ru: 'Ясно', en: 'Clear sky', icon: '☀️' },
    'fair_day': { ru: 'Малооблачно', en: 'Mainly clear', icon: '🌤️' },
    'fair_night': { ru: 'Малооблачно', en: 'Mainly clear', icon: '🌤️' },
    'fair': { ru: 'Малооблачно', en: 'Mainly clear', icon: '🌤️' },
    'partlycloudy_day': { ru: 'Переменная облачность', en: 'Partly cloudy', icon: '⛅' },
    'partlycloudy_night': { ru: 'Переменная облачность', en: 'Partly cloudy', icon: '⛅' },
    'partlycloudy': { ru: 'Переменная облачность', en: 'Partly cloudy', icon: '⛅' },
    'cloudy': { ru: 'Пасмурно', en: 'Overcast', icon: '☁️' },
    'rain': { ru: 'Дождь', en: 'Rain', icon: '🌧️' },
    'lightrain': { ru: 'Небольшой дождь', en: 'Slight rain', icon: '🌦️' },
    'heavyrain': { ru: 'Сильный дождь', en: 'Heavy rain', icon: '🌧️' },
    'lightrainshowers': { ru: 'Кратковременный дождь', en: 'Light rain showers', icon: '🌦️' },
    'rainshowers': { ru: 'Дождь', en: 'Rain showers', icon: '🌧️' },
    'heavyrainshowers': { ru: 'Ливень', en: 'Heavy showers', icon: '🌧️' },
    'rainandthunder': { ru: 'Гроза с дождем', en: 'Rain and thunder', icon: '⛈️' },
    'snow': { ru: 'Снег', en: 'Snow', icon: '🌨️' },
    'lightsnow': { ru: 'Небольшой снег', en: 'Light snow', icon: '❄️' },
    'heavysnow': { ru: 'Сильный снегопад', en: 'Heavy snow', icon: '❄️' },
    'snowshowers': { ru: 'Снегопад', en: 'Snow showers', icon: '🌨️' },
    'lightsnowshowers': { ru: 'Временами снег', en: 'Light snow showers', icon: '🌨️' },
    'sleet': { ru: 'Мокрый снег', en: 'Sleet', icon: '🌨️' },
    'lightsleet': { ru: 'Небольшой мокрый снег', en: 'Light sleet', icon: '🌨️' },
    'fog': { ru: 'Туман', en: 'Fog', icon: '🌫️' }
};

function getMetInfo(rawCode) {
    if (!rawCode) return { ru: 'Переменная облачность', en: 'Partly cloudy', icon: '⛅' };
    if (MET_CODES[rawCode]) return MET_CODES[rawCode];
    const base = rawCode.replace(/_(day|night|polartwilight)$/, '');
    if (MET_CODES[base]) return MET_CODES[base];
    if (rawCode.includes('thunder')) return { ru: 'Гроза', en: 'Thunderstorm', icon: '⛈️' };
    if (rawCode.includes('snow')) return { ru: 'Снег', en: 'Snow', icon: '🌨️' };
    if (rawCode.includes('sleet')) return { ru: 'Мокрый снег', en: 'Sleet', icon: '🌨️' };
    if (rawCode.includes('rain')) return { ru: 'Дождь', en: 'Rain', icon: '🌧️' };
    if (rawCode.includes('clear')) return { ru: 'Ясно', en: 'Clear sky', icon: '☀️' };
    if (rawCode.includes('cloud')) return { ru: 'Облачно', en: 'Cloudy', icon: '☁️' };
    if (rawCode.includes('fog')) return { ru: 'Туман', en: 'Fog', icon: '🌫️' };
    return { ru: 'Переменная облачность', en: 'Partly cloudy', icon: '⛅' };
}

let cachedWeatherState = null;
const WEATHER_CACHE_KEY = 'kuf_weather_cache_v3';
const WEATHER_LEGACY_CACHE_KEY = 'kuf_weather_cache_v2';

function getFallbackDaysList(season) {
    const baseTemps = {
        winter: { high: -7, low: -14, sym: 'lightsnow' },
        spring: { high: 9, low: 1, sym: 'partlycloudy' },
        summer: { high: 23, low: 13, sym: 'clearsky' },
        autumn: { high: 7, low: 1, sym: 'lightrain' }
    }[season] || { high: 8, low: 2, sym: 'partlycloudy' };

    const list = [];
    const now = new Date();
    for (let i = 0; i < 7; i++) {
        const d = new Date(now);
        d.setDate(now.getDate() + i);
        const delta = ((i % 3) - 1) * 2;
        list.push({
            dateStr: d.toISOString().slice(0, 10),
            dateObj: d,
            high: baseTemps.high + delta,
            low: baseTemps.low + delta,
            wmo: getMetInfo(baseTemps.sym),
            symCode: baseTemps.sym
        });
    }
    return list;
}

function serializeWeatherDays(daysList) {
    return (Array.isArray(daysList) ? daysList : []).slice(0, 7).map(dl => ({
        dateStr: dl.dateStr,
        high: dl.high,
        low: dl.low,
        symCode: dl.symCode || 'partlycloudy_day'
    }));
}

function saveWeatherCache(state) {
    if (!state || !state.current) return;
    const payload = {
        version: 3,
        current: {
            temp: state.current.temp,
            feels: state.current.feels,
            windMs: state.current.windMs,
            hum: state.current.hum,
            precip: state.current.precip,
            pressure: state.current.pressure,
            code: state.current.code || 'partlycloudy_day'
        },
        daysList: serializeWeatherDays(state.daysList),
        timeStr: state.timeStr || new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
        timestamp: Number.isFinite(state.timestamp) ? state.timestamp : Date.now(),
        provider: state.provider || 'met.no'
    };
    const raw = JSON.stringify(payload);
    safeStorageSet(WEATHER_CACHE_KEY, raw);
    safeStorageSet(WEATHER_LEGACY_CACHE_KEY, raw);
}

function restoreWeatherCache() {
    const now = new Date();
    const pad = value => String(value).padStart(2, '0');
    const todayStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    for (const key of [WEATHER_CACHE_KEY, WEATHER_LEGACY_CACHE_KEY]) {
        try {
            const raw = safeStorageGet(key);
            if (!raw) continue;
            const parsed = JSON.parse(raw);
            const timestamp = Number(parsed && parsed.timestamp);
            if (!parsed || !parsed.current || !Array.isArray(parsed.daysList)) continue;
            if (!Number.isFinite(timestamp) || timestamp > Date.now() + 5 * 60 * 1000 || timestamp < Date.now() - 7 * 24 * 60 * 60 * 1000) continue;
            if (!Number.isFinite(Number(parsed.current.temp))) continue;
            const daysList = parsed.daysList
                .filter(dl => dl && typeof dl.dateStr === 'string' && dl.dateStr >= todayStr && Number.isFinite(Number(dl.high)) && Number.isFinite(Number(dl.low)))
                .slice(0, 7)
                .map(dl => ({
                    dateStr: dl.dateStr,
                    dateObj: new Date(dl.dateStr + 'T12:00:00'),
                    high: Number(dl.high),
                    low: Number(dl.low),
                    wmo: getMetInfo(dl.symCode || 'partlycloudy_day'),
                    symCode: dl.symCode || 'partlycloudy_day'
                }));
            if (!daysList.length) continue;
            const code = parsed.current.code || 'partlycloudy_day';
            return {
                current: {
                    temp: parsed.current.temp,
                    feels: parsed.current.feels,
                    windMs: parsed.current.windMs,
                    hum: parsed.current.hum,
                    precip: parsed.current.precip,
                    pressure: parsed.current.pressure,
                    wmo: getMetInfo(code),
                    code
                },
                daysList,
                timeStr: parsed.timeStr || '',
                timestamp,
                provider: parsed.provider || 'saved data',
                isOffline: true,
                isCached: true
            };
        } catch (err) {}
    }
    return null;
}

function getWeatherProviderName(data, isEn) {
    if (data && data.provider && data.provider !== 'baseline' && data.provider !== 'saved data') return data.provider;
    if (data && data.isCached) return isEn ? 'saved data' : 'сохранённые данные';
    if (data && data.isOffline) return isEn ? 'seasonal baseline' : 'сезонный базовый расчёт';
    return 'met.no';
}

function getWeatherProviderLabel(data, isEn) {
    const providerName = getWeatherProviderName(data, isEn);
    return data && data.isCached
        ? `${providerName} • ${isEn ? 'saved forecast' : 'сохранённый прогноз'}`
        : providerName;
}

function getWeatherBadgeLabel(data, isEn) {
    if (data && data.isCached) return isEn ? '● Saved' : '● Сохранено';
    if (data && data.isOffline) return isEn ? '● Baseline' : '● Базовый';
    return `● ${getWeatherProviderName(data, isEn)}`;
}

function formatWeatherUpdatedLabel(data, isEn) {
    if (data && data.isCached && Number.isFinite(data.timestamp)) {
        try {
            const formatted = new Intl.DateTimeFormat(isEn ? 'en-GB' : 'ru-RU', {
                day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
            }).format(new Date(data.timestamp));
            return isEn ? `Saved forecast • updated ${formatted}` : `Сохранённый прогноз • обновлено ${formatted}`;
        } catch (err) {}
    }
    if (data && data.isOffline) return isEn ? 'No connection • seasonal baseline' : 'Нет соединения • сезонный базовый расчёт';
    if (data && data.timeStr) return isEn ? `Updated today at ${data.timeStr}` : `Обновлено сегодня в ${data.timeStr}`;
    return isEn ? 'Waiting for data...' : 'Ожидание данных...';
}

function renderForecastDays(daysList, lang) {
    const activeLang = lang || (typeof currentLang !== 'undefined' ? currentLang : 'ru');
    const container = document.getElementById('weather-forecast-days');
    if (!container || !daysList || !daysList.length) return;

    const weekDaysRu = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
    const weekDaysEn = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const monthsRu = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
    const monthsEn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    let html = '';
    daysList.forEach((day, idx) => {
        const d = day.dateObj instanceof Date ? day.dateObj : new Date(day.dateStr + 'T12:00:00');
        const weekdayStr = idx === 0
            ? (activeLang === 'en' ? 'Today' : 'Сегодня')
            : (activeLang === 'en' ? weekDaysEn[d.getDay()] : weekDaysRu[d.getDay()]);
        const dateStr = d.getDate() + ' ' + (activeLang === 'en' ? monthsEn[d.getMonth()] : monthsRu[d.getMonth()]);
        const isTodayClass = idx === 0 ? ' is-today' : '';
        const highTempStr = (day.high > 0 ? '+' : '') + day.high + '°';
        const lowTempStr = (day.low > 0 ? '+' : '') + day.low + '°';
        const descTitle = escapeHtml(day.wmo[activeLang] || day.wmo.ru);

        html += `
            <div class="weather-day-card${isTodayClass}" title="${descTitle}">
                <span class="weather-day-weekday">${escapeHtml(weekdayStr)}</span>
                <span class="weather-day-date">${escapeHtml(dateStr)}</span>
                <span class="weather-day-icon">${day.wmo.icon}</span>
                <span class="weather-day-temp-high">${escapeHtml(highTempStr)}</span>
                <span class="weather-day-temp-low">${escapeHtml(lowTempStr)}</span>
            </div>
        `;
    });
    container.innerHTML = html;
}

let weatherRenderKey = null;

function updateWeatherDisplay(lang = (typeof currentLang !== 'undefined' ? currentLang : 'ru')) {
    if (!cachedWeatherState) {
        const season = getNaturalSeason();
        const fallbackDays = getFallbackDaysList(season);
        const baseCur = fallbackDays[0];
        cachedWeatherState = {
            current: {
                temp: baseCur.high,
                feels: baseCur.high - 2,
                windMs: '—',
                hum: '—',
                precip: '—',
                pressure: '—',
                wmo: baseCur.wmo,
                code: baseCur.symCode
            },
            daysList: fallbackDays,
            timeStr: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
            isOffline: true
        };
    }

    const data = cachedWeatherState;

    // Не перерисовываем окно, если данные и язык не изменились: раньше каждое
    // открытие прогноза заново писало ~30 узлов DOM и заново вставляло карточки
    // дней (это давало заметную задержку открытия и сбивало прокрутку ленты дней).
    const renderKey = [
        lang,
        data.timeStr || '',
        data.isOffline ? 1 : 0,
        data.isCached ? 1 : 0,
        data.current && data.current.temp,
        data.current && data.current.feels,
        data.current && data.current.wmo && data.current.wmo.code,
        data.current && data.current.windMs,
        data.current && data.current.hum,
        data.current && data.current.precip,
        data.current && data.current.pressure,
        (data.daysList || []).map(d => (d.high + '/' + d.low + '/' + (d.symCode || d.code || ''))).join(',')
    ].join('|');
    if (renderKey === weatherRenderKey && document.getElementById('weather-modal-main-icon')) {
        return;
    }
    weatherRenderKey = renderKey;

    const isEn = lang === 'en';
    const tempStr = (data.current.temp > 0 ? '+' : '') + data.current.temp + '°C';

    const iconEl = document.getElementById('weather-icon');
    const tempEl = document.getElementById('weather-temp');
    if (iconEl) iconEl.textContent = data.current.wmo.icon;
    if (tempEl) tempEl.textContent = tempStr;
    // E2: температура входит в видимый текст кнопки — обновляем доступное имя вместе с ней
    if (typeof window.syncAccessibleNames === 'function') window.syncAccessibleNames();

    const mobIconEl = document.getElementById('mobile-weather-icon');
    const mobTempEl = document.getElementById('mobile-weather-temp');
    if (mobIconEl) mobIconEl.textContent = data.current.wmo.icon;
    if (mobTempEl) mobTempEl.textContent = tempStr;

    const mainIconEl = document.getElementById('weather-modal-main-icon');
    if (mainIconEl) mainIconEl.textContent = data.current.wmo.icon;

    const heroTempEl = document.getElementById('weather-hero-temp');
    const heroSummaryEl = document.getElementById('weather-hero-summary');
    const feelsEl = document.getElementById('weather-feels');
    const seasonPillEl = document.getElementById('weather-season-pill');

    if (heroTempEl) heroTempEl.textContent = tempStr;
    if (heroSummaryEl) {
        const summaryText = data.current.wmo[lang] || data.current.wmo.ru;
        heroSummaryEl.textContent = `${data.current.wmo.icon} ${summaryText}`;
    }
    if (feelsEl) feelsEl.textContent = (data.current.feels > 0 ? '+' : '') + data.current.feels + '°C';

    const season = getNaturalSeason();
    const seasonLabels = {
        winter: { ru: '❄️ Уральская зима', en: '❄️ Ural Winter' },
        spring: { ru: '🌱 Весеннее пробуждение', en: '🌱 Spring Awakening' },
        summer: { ru: '☀️ Тёплое уральское лето', en: '☀️ Ural Summer' },
        autumn: { ru: '🍂 Золотая уральская осень', en: '🍂 Golden Ural Autumn' }
    };
    if (seasonPillEl) {
        seasonPillEl.textContent = (seasonLabels[season] && seasonLabels[season][lang]) || seasonLabels[season].ru;
    }

    const windEl = document.getElementById('weather-wind');
    const humEl = document.getElementById('weather-humidity');
    const precipEl = document.getElementById('weather-precip');
    const pressureEl = document.getElementById('weather-pressure');

    const emptyMetric = (data.isOffline && !data.isCached);
    if (windEl) windEl.textContent = (emptyMetric || data.current.windMs === '—') ? '—' : (String(data.current.windMs).replace('.', isEn ? '.' : ',') + (isEn ? ' m/s' : ' м/с'));
    if (humEl) humEl.textContent = (emptyMetric || data.current.hum === '—') ? '—' : (data.current.hum + '%');
    if (precipEl) precipEl.textContent = (emptyMetric || data.current.precip === '—') ? '—' : (String(data.current.precip).replace('.', isEn ? '.' : ',') + (isEn ? ' mm' : ' мм'));
    if (pressureEl) pressureEl.textContent = (emptyMetric || data.current.pressure === '—') ? '—' : (data.current.pressure + (isEn ? ' mmHg' : ' мм'));

    renderForecastDays(data.daysList, lang);

    const providerTag = document.querySelector('.forecast-service-tag');
    if (providerTag) providerTag.textContent = getWeatherProviderLabel(data, isEn);
    const providerBadge = document.getElementById('weather-card-badge');
    if (providerBadge) {
        providerBadge.className = 'weather-status-badge' + (data.isOffline ? ' badge-offline' : '');
        providerBadge.textContent = getWeatherBadgeLabel(data, isEn);
    }

    const timeEl = document.getElementById('weather-time');
    if (timeEl) timeEl.textContent = formatWeatherUpdatedLabel(data, isEn);
}

/* ==========================================================================
   БЛОКИРОВКА ПРОКРУТКИ СТРАНИЦЫ ПОД МОДАЛЬНЫМ ОКНОМ (iOS-БЕЗОПАСНАЯ)
   Раньше здесь хватало `body { overflow:hidden; touch-action:none }`, но от этого
   на телефоне страница дёргалась: смена touch-action и пересчёт раскладки на всю
   длину документа, а внутренние списки окна (прогноз) переставали прокручиваться
   пальцем. Теперь страница фиксируется со сдвигом на текущую позицию прокрутки,
   а после закрытия позиция восстанавливается — визуально ничего не прыгает.
   ========================================================================== */
let pageScrollLock = null;

function anyModalActive() {
    return !!document.querySelector('.passport-modal-backdrop.active, .weather-modal-backdrop.active, #mobile-nav-panel.open, #privacy-modal.active, #sources-modal.active');
}

function lockPageScroll() {
    if (pageScrollLock) return;
    const body = document.body;
    const y = window.scrollY || document.documentElement.scrollTop || 0;
    pageScrollLock = {
        y: y,
        position: body.style.position,
        top: body.style.top,
        width: body.style.width,
        overflow: body.style.overflow
    };
    body.style.position = 'fixed';
    body.style.top = `-${y}px`;
    body.style.width = '100%';
    body.style.overflow = 'hidden';
    body.classList.add('modal-open');
}
window.lockPageScroll = lockPageScroll;

function unlockPageScroll(force = false) {
    const body = document.body;
    if (!pageScrollLock) {
        if (force) body.classList.remove('modal-open');
        return;
    }
    if (!force && anyModalActive()) return;
    const saved = pageScrollLock;
    pageScrollLock = null;
    Object.assign(body.style, {
        position: saved.position,
        top: saved.top,
        width: saved.width,
        overflow: saved.overflow
    });
    body.classList.remove('modal-open');
    try {
        window.scrollTo({ top: saved.y, left: 0, behavior: 'instant' });
    } catch (e) {
        window.scrollTo(0, saved.y);
    }
}
window.unlockPageScroll = unlockPageScroll;

let lastWeatherDialogTrigger = null;
function openWeatherModal() {
    const lang = typeof currentLang !== 'undefined' ? currentLang : 'ru';
    updateWeatherDisplay(lang);

    const modal = document.getElementById('weather-modal-backdrop');
    if (!modal) return;
    lastWeatherDialogTrigger = document.activeElement;
    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    lockPageScroll();
    const dialog = modal.querySelector('[role="dialog"]') || modal;
    if (!dialog.hasAttribute('tabindex')) dialog.setAttribute('tabindex', '-1');
    const firstFocusable = dialog.querySelector('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])');
    // preventScroll: иначе браузер на телефоне подкручивает страницу к элементу фокуса
    setTimeout(() => {
        const target = firstFocusable || dialog;
        try { target.focus({ preventScroll: true }); } catch (e) { target.focus(); }
    }, 50);
}
window.openWeatherModal = openWeatherModal;

function closeWeatherModal() {
    const modal = document.getElementById('weather-modal-backdrop');
    if (modal) {
        modal.classList.remove('active');
        modal.setAttribute('aria-hidden', 'true');
    }
    unlockPageScroll();
    if (lastWeatherDialogTrigger && document.contains(lastWeatherDialogTrigger)) {
        try { lastWeatherDialogTrigger.focus({ preventScroll: true }); } catch (e) { lastWeatherDialogTrigger.focus(); }
    }
    lastWeatherDialogTrigger = null;
}
window.closeWeatherModal = closeWeatherModal;

function handleWeatherBackdropClick(e) {
    if (e.target && e.target.id === 'weather-modal-backdrop') {
        closeWeatherModal();
    }
}
window.handleWeatherBackdropClick = handleWeatherBackdropClick;

document.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab') return;
    const modal = document.querySelector('.weather-modal-backdrop.active');
    if (!modal) return;
    const items = Array.from(modal.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'))
        .filter(el => el.offsetParent !== null || el === document.activeElement);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
    }
});

let weatherToastTimer = null;
function showWeatherToast(message) {
    if (typeof window.showToast === 'function') {
        window.showToast(message);
        return;
    }
    let toast = document.getElementById('weather-refresh-toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'weather-refresh-toast';
        toast.className = 'weather-refresh-toast';
        toast.setAttribute('role', 'status');
        toast.setAttribute('aria-live', 'polite');
        document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(weatherToastTimer);
    weatherToastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
}

async function refreshWeatherWithAnimation() {
    const icon = document.getElementById('weather-refresh-icon');
    const text = document.getElementById('weather-refresh-text');
    const badge = document.getElementById('weather-card-badge');
    const btn = document.getElementById('btn-refresh-weather');
    const lang = (typeof currentLang !== 'undefined' && currentLang === 'en') ? 'en' : 'ru';

    if (icon) icon.classList.add('spinning');
    if (btn) {
        btn.disabled = true;
        btn.style.pointerEvents = 'none';
    }
    if (text) text.textContent = lang === 'en' ? 'Updating...' : 'Обновление...';
    if (badge) {
        badge.className = 'weather-status-badge badge-loading';
        badge.textContent = lang === 'en' ? '● Loading...' : '● Загрузка...';
    }

    const minDelay = new Promise(resolve => setTimeout(resolve, 700));

    try {
        await Promise.all([fetchKrasnoufimskWeather(), minDelay]);
        if (cachedWeatherState && !cachedWeatherState.isOffline) {
            showWeatherToast(lang === 'en' ? '✅ Weather forecast updated!' : '✅ Прогноз погоды успешно обновлён!');
        } else if (cachedWeatherState && cachedWeatherState.isCached) {
            showWeatherToast(lang === 'en'
                ? '⚠️ Offline: showing the last saved forecast'
                : '⚠️ Нет связи с сервером. Показан последний сохранённый прогноз');
        } else {
            showWeatherToast(lang === 'en'
                ? '⚠️ Offline: baseline seasonal forecast shown'
                : '⚠️ Нет связи с сервером. Показан базовый сезонный прогноз');
        }
    } catch (err) {
        console.error('Weather refresh error:', err);
        showWeatherToast(lang === 'en' ? '⚠️ Failed to update weather' : '⚠️ Не удалось обновить погоду');
    } finally {
        if (icon) icon.classList.remove('spinning');
        if (btn) {
            btn.disabled = false;
            btn.style.pointerEvents = 'auto';
        }
        if (text) text.textContent = lang === 'en' ? 'Refresh' : 'Обновить';
        if (badge && badge.classList.contains('badge-loading')) {
            badge.classList.remove('badge-loading');
        }
        updateWeatherDisplay(lang);
    }
}

async function fetchKrasnoufimskWeather() {
    const lat = 56.6167;
    const lon = 57.7667;
    const baseUrl = `https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${lat}&lon=${lon}`;

    try {
        const metCtrl = new AbortController();
        const metTimer = setTimeout(() => metCtrl.abort(), 7000);
        let response;
        try {
            response = await fetch(baseUrl, { signal: metCtrl.signal, credentials: 'omit', referrerPolicy: 'no-referrer' });
        } finally {
            clearTimeout(metTimer);
        }
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        const ts = data.properties && data.properties.timeseries;
        if (!ts || !ts.length) throw new Error('Empty weather API response');

        const cur = ts[0];
        const d = cur.data.instant.details;
        const temp = Math.round(d.air_temperature);
        const windMs = d.wind_speed.toFixed(1);
        const hum = Math.round(d.relative_humidity);
        const pressure = Math.round((d.air_pressure_at_sea_level || 1013.25) * 0.750062);
        const feels = Math.round(d.air_temperature - (d.wind_speed > 3 ? d.wind_speed * 0.5 : 0));

        let precip = '0.0';
        let curCode = 'partlycloudy_day';
        if (cur.data.next_1_hours) {
            precip = (cur.data.next_1_hours.details.precipitation_amount || 0).toFixed(1);
            curCode = cur.data.next_1_hours.summary.symbol_code || 'partlycloudy_day';
        } else if (cur.data.next_6_hours) {
            precip = (cur.data.next_6_hours.details.precipitation_amount || 0).toFixed(1);
            curCode = cur.data.next_6_hours.summary.symbol_code || 'partlycloudy_day';
        }

        const dayGroups = {};
        ts.forEach(item => {
            const dStr = item.time.slice(0, 10);
            if (!dayGroups[dStr]) dayGroups[dStr] = [];
            dayGroups[dStr].push(item);
        });

        const distinctDates = Object.keys(dayGroups).slice(0, 7);
        const daysList = distinctDates.map(dStr => {
            const points = dayGroups[dStr];
            const temps = points.map(p => p.data.instant.details.air_temperature);
            const high = Math.round(Math.max(...temps));
            const low = Math.round(Math.min(...temps));
            const chosen = points.find(p => p.time.includes('T12:00:00Z') || p.time.includes('T11:00:00Z') || p.time.includes('T13:00:00Z')) || points[0];
            const code = (chosen.data.next_1_hours && chosen.data.next_1_hours.summary.symbol_code) ||
                (chosen.data.next_6_hours && chosen.data.next_6_hours.summary.symbol_code) ||
                (chosen.data.next_12_hours && chosen.data.next_12_hours.summary.symbol_code) ||
                'partlycloudy_day';
            return {
                dateStr: dStr,
                dateObj: new Date(dStr + 'T12:00:00'),
                high,
                low,
                wmo: getMetInfo(code),
                symCode: code
            };
        });

        cachedWeatherState = {
            current: { temp, feels, windMs, hum, precip, pressure, wmo: getMetInfo(curCode), code: curCode },
            daysList,
            timeStr: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
            timestamp: Date.now(),
            provider: 'met.no',
            isOffline: false,
            isCached: false
        };
        saveWeatherCache(cachedWeatherState);
        updateWeatherDisplay(typeof currentLang !== 'undefined' ? currentLang : 'ru');
    } catch (e) {
        try {
            const openMeteoUrl = 'https://api.open-meteo.com/v1/forecast?latitude=56.6160&longitude=57.7660&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,surface_pressure,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=Asia%2FYekaterinburg';
            const omCtrl = new AbortController();
            const omTimer = setTimeout(() => omCtrl.abort(), 7000);
            let omRes;
            try {
                omRes = await fetch(openMeteoUrl, { signal: omCtrl.signal, credentials: 'omit', referrerPolicy: 'no-referrer' });
            } finally {
                clearTimeout(omTimer);
            }
            if (omRes.ok) {
                const omData = await omRes.json();
                const cur = omData.current;
                const wmoMap = {
                    0: 'clearsky_day', 1: 'fair_day', 2: 'partlycloudy_day', 3: 'cloudy',
                    45: 'fog', 48: 'fog', 51: 'lightrain', 53: 'rain', 55: 'heavyrain',
                    61: 'lightrain', 63: 'rain', 65: 'heavyrain', 71: 'lightsnow',
                    73: 'snow', 75: 'heavysnow', 80: 'lightrainshowers', 81: 'rainshowers',
                    82: 'heavyrainshowers', 95: 'rainandthunder'
                };
                const metCode = wmoMap[cur.weather_code] || 'partlycloudy_day';
                const daysList = (omData.daily && omData.daily.time)
                    ? omData.daily.time.slice(0, 7).map((dStr, idx) => {
                        const code = wmoMap[omData.daily.weather_code[idx]] || 'partlycloudy_day';
                        return {
                            dateStr: dStr,
                            dateObj: new Date(dStr + 'T12:00:00'),
                            high: Math.round(omData.daily.temperature_2m_max[idx]),
                            low: Math.round(omData.daily.temperature_2m_min[idx]),
                            wmo: getMetInfo(code),
                            symCode: code
                        };
                    })
                    : getFallbackDaysList(getNaturalSeason());

                cachedWeatherState = {
                    current: {
                        temp: Math.round(cur.temperature_2m),
                        feels: Math.round(cur.apparent_temperature),
                        windMs: (cur.wind_speed_10m / 3.6).toFixed(1),
                        hum: cur.relative_humidity_2m,
                        precip: (cur.precipitation || 0).toFixed(1),
                        pressure: Math.round(cur.surface_pressure * 0.750062),
                        wmo: getMetInfo(metCode),
                        code: metCode
                    },
                    daysList,
                    timeStr: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
                    timestamp: Date.now(),
                    provider: 'Open-Meteo',
                    isOffline: false,
                    isCached: false
                };
                saveWeatherCache(cachedWeatherState);
                updateWeatherDisplay(typeof currentLang !== 'undefined' ? currentLang : 'ru');
                return;
            }
        } catch (omErr) {
            console.warn('Open-Meteo fallback notice:', omErr);
        }

        const restoredWeather = restoreWeatherCache();
        if (restoredWeather) {
            cachedWeatherState = restoredWeather;
            updateWeatherDisplay(typeof currentLang !== 'undefined' ? currentLang : 'ru');
            return;
        }

        const season = getNaturalSeason();
        const seasonalData = {
            winter: { temp: -10, sym: 'snow', wind: '4.2', hum: '82', precip: '1.2', pressure: 755 },
            spring: { temp: 8, sym: 'partlycloudy', wind: '3.4', hum: '65', precip: '0.0', pressure: 750 },
            summer: { temp: 22, sym: 'clearsky', wind: '2.5', hum: '55', precip: '0.0', pressure: 748 },
            autumn: { temp: 6, sym: 'rain', wind: '4.0', hum: '78', precip: '2.1', pressure: 746 }
        }[season] || { temp: 8, sym: 'partlycloudy', wind: '3.0', hum: '65', precip: '0.0', pressure: 750 };

        cachedWeatherState = {
            current: {
                temp: seasonalData.temp,
                feels: seasonalData.temp,
                windMs: seasonalData.wind,
                hum: seasonalData.hum,
                precip: seasonalData.precip,
                pressure: seasonalData.pressure,
                wmo: getMetInfo(seasonalData.sym),
                code: seasonalData.sym
            },
            daysList: getFallbackDaysList(season),
            timeStr: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
            provider: 'baseline',
            isOffline: true
        };
        updateWeatherDisplay(typeof currentLang !== 'undefined' ? currentLang : 'ru');
    }
}

/* ==========================================================================
   ОБЩАЯ ЗАГРУЗКА PDFMAKE (СНАЧАЛА ЛОКАЛЬНО ДЛЯ ОФЛАЙНА, ЗАТЕМ CDN С SRI)
   ========================================================================== */
function loadScriptWithIntegrity(src, integrity) {
    return new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = src;
        if (integrity) {
            script.integrity = integrity;
            script.crossOrigin = 'anonymous';
            script.referrerPolicy = 'no-referrer';
        }
        script.onload = () => resolve();
        script.onerror = () => reject(new Error('Failed to load ' + src));
        document.head.appendChild(script);
    });
}

/* E2 · WCAG 2.5.3 «Label in Name»: доступное имя должно содержать видимый текст.
   Собираем aria-label из фактически отрисованного текста кнопки + пояснения,
   чтобы голосовое управление («нажми 1736», «нажми Погода») работало. */
function syncAccessibleNames() {
    const en = (typeof currentLang !== 'undefined' && currentLang === 'en');
    const targets = [
        ['#weather-pill', 'открыть прогноз погоды на 7 дней', 'open the 7-day weather forecast'],
        ['#achieve-btn', 'паспорт исследователя и достижения', 'explorer passport and achievements'],
        ['#lang-switch-btn', 'переключить язык', 'switch language'],
        ['#btn-lang-toggle', 'переключить язык', 'switch language'],
        ['#btn-season-toggle', 'выбрать сезонное оформление', 'choose a seasonal theme'],
        ['.btn-home-pill', 'вернуться на главный портал города', 'return to the main city guide'],
        ['.sights-map-btn-reset', 'показать все объекты карты', 'show all map objects'],
        ['#sights-custom-trigger', 'открыть список достопримечательностей', 'open the attractions list'],
        ['a.logo-group', 'перейти на главную страницу', 'go to the main page']
    ];
    targets.forEach(function (item) {
        const base = en ? item[2] : item[1];
        document.querySelectorAll(item[0]).forEach(function (el) {
            const visible = (el.innerText || '').replace(/\s+/g, ' ').trim();
            if (!visible) return;
            el.setAttribute('aria-label', visible + ' — ' + base);
        });
    });
}
window.syncAccessibleNames = syncAccessibleNames;

async function ensurePdfMakeLoaded() {
    if (typeof pdfMake !== 'undefined') return;
    try {
        await loadScriptWithIntegrity('vendor/pdfmake.min.js');
        await loadScriptWithIntegrity('vendor/vfs_fonts.js');
    } catch (localErr) {
        await loadScriptWithIntegrity(
            'https://cdnjs.cloudflare.com/ajax/libs/pdfmake/0.2.7/pdfmake.min.js',
            'sha512-a9NgEEK7tsCvABL7KqtUTQjl69z7091EVPpw5KxPlZ93T141ffe1woLtbXTX+r2/8TtTvRX/v4zTL2UlMUPgwg=='
        );
        await loadScriptWithIntegrity(
            'https://cdnjs.cloudflare.com/ajax/libs/pdfmake/0.2.7/vfs_fonts.js',
            'sha512-pAoMgvsSBQTe8P3og+SAnjILwnti03Kz92V3Mxm0WOtHuA482QeldNM5wEdnKwjOnQ/X11IM6Dn3nbmvOz365g=='
        );
    }
}

/* ==========================================================================
   ОБЩИЙ ПОЛНОЭКРАННЫЙ ПРОСМОТР — KufViewer (диплом A4 и карта)

   Одна оболочка и одна логика на два окна:
     • кнопки «−» / «+» с шагом 25 % и подпись текущего масштаба;
     • сброс на 100 % («по размеру экрана») отдельной кнопкой;
     • зум колесом мыши внутри окна (страница под окном не прокручивается);
     • перетаскивание мышью (drag-to-pan, курсоры grab / grabbing) и пальцем;
     • закрытие по крестику, Esc и клику по затемнённому фону.

   Два режима работы:
     mode: 'image' — обычная картинка (лист диплома): масштаб меняет ширину
                     изображения, края достаются прокруткой окна просмотра;
     mode: 'map'   — живая карта Leaflet: контейнер карты на время просмотра
                     переезжает в окно, масштаб задаётся карте (дробный зум),
                     панорамирование делает сама карта — остаётся «родное»
                     перетаскивание мышью и пальцем, маркеры и всплывашки.

   Использование:
     var v = KufViewer.create({ modal: 'cert-zoom-modal', stage: 'cert-zoom-viewport',
                                img: 'cert-zoom-img', mode: 'image' });
     v.open(); v.close(); v.setScale(1.5); v.getScale();
   ========================================================================== */
(function () {
    'use strict';

    var DEFAULTS = { min: 0.5, max: 3, step: 0.25 };

    function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }
    function resolve(el) { return typeof el === 'string' ? document.getElementById(el) : (el || null); }

    function create(opts) {
        opts = opts || {};
        var modal = resolve(opts.modal);
        if (!modal) return null;

        var mode = opts.mode === 'map' ? 'map' : 'image';
        var stage = resolve(opts.stage) || modal.querySelector('[data-viewer-stage]');
        var img = mode === 'image' ? (resolve(opts.img) || (stage && stage.querySelector('img'))) : null;
        var levelEl = resolve(opts.level) || modal.querySelector('[data-viewer-level]');
        var min = opts.min || DEFAULTS.min;
        var max = opts.max || DEFAULTS.max;
        var step = opts.step || DEFAULTS.step;
        // На больших масштабах шаг можно увеличить: 25 % до 400 %, дальше 50 %.
        var stepLarge = opts.stepLarge || 0;
        var stepLargeFrom = opts.stepLargeFrom || 4;

        function currentStep() {
            return (stepLarge && scale >= stepLargeFrom) ? stepLarge : step;
        }

        var scale = 1;
        var opened = false;
        var returnFocus = null;
        var map = null;
        var mapSlot = null;
        var baseZoom = 0;
        var baseCenter = null;
        var restoreZoom = 0;      // камера карты на странице — вернём её при закрытии
        var restoreCenter = null;
        var prevZoomSnap = 1;
        var syncing = false;      // защита от рекурсии в обработчике zoomend
        var drag = null;

        function setLevel() {
            if (levelEl) levelEl.textContent = Math.round(scale * 100) + ' %';
        }

        /* ---------- режим «картинка» ---------- */
        function applyImage() {
            if (!img || !stage) return;
            var nw = img.naturalWidth || 2480;
            var nh = img.naturalHeight || Math.round(nw * 1754 / 2480);
            // 100 % — «лист целиком в окне»: вписываем и по ширине, и по высоте.
            var availW = Math.max(160, stage.clientWidth - 20);
            var availH = Math.max(120, stage.clientHeight - 20);
            var fit = Math.min(Math.min(availW, nw), availH * (nw / nh));
            img.style.width = Math.round(fit * scale) + 'px';
            img.style.maxWidth = 'none';
            img.style.height = 'auto';
            syncCursor();
        }

        function syncCursor() {
            if (mode !== 'image' || !stage) return;
            var pannable = stage.scrollWidth > stage.clientWidth + 1 ||
                           stage.scrollHeight > stage.clientHeight + 1;
            stage.classList.toggle('is-pannable', pannable);
        }

        /* ---------- режим «карта» ---------- */
        function applyMap() {
            if (!map) return;
            // Карте не нужен целочисленный зум: дробный уровень даёт ровно +25 %
            // линейного масштаба, а тайлы остаются «своими» — без мыла от CSS-scale.
            var z = clamp(baseZoom + Math.log2(scale), map.getMinZoom(), map.getMaxZoom());
            syncing = true;
            map.setZoom(z, { animate: false });
            syncing = false;
            scale = Math.pow(2, z - baseZoom);  // фактический масштаб после ограничений
        }

        /* «Домашний» вид карты: 100 % = общий охват всех объектов.
           Что именно охватить, решает страница (opts.fitHome) — она знает про
           метки; без неё возвращаемся к камере, снятой при открытии окна. */
        function applyHome(animate) {
            if (mode !== 'map' || !map) return;
            var m = map;
            // При плавном возврате камера приедет не сразу: базовый зум и центр
            // снимаем только после moveend, иначе 100 % считались бы от старого вида.
            var finish = function () {
                syncing = false;
                if (!m) return;
                baseZoom = m.getZoom();
                baseCenter = m.getCenter();
                scale = 1;
                setLevel();
            };
            syncing = !!animate;   // во время анимации проценты не пересчитываем
            if (typeof opts.fitHome === 'function') {
                try { opts.fitHome(m, !!animate); } catch (e) { syncing = false; }
            } else if (baseCenter) {
                m.setView(baseCenter, baseZoom, { animate: !!animate });
            }
            if (animate) {
                try { m.once('moveend', finish); } catch (e) {}
                setTimeout(finish, 900);
            } else {
                finish();
            }
        }

        /* Пользователь может приблизить карту пальцем (pinch) или клавиатурой —
           тогда подпись процентов должна честно следовать за картой, а выход за
           границы 50…600 % — откатываться назад. */
        function syncScaleFromMap() {
            if (!map || !opened || syncing) return;
            var s = Math.pow(2, map.getZoom() - baseZoom);
            var clamped = clamp(s, min, max);
            if (Math.abs(clamped - s) > 0.005) {
                syncing = true;
                try { map.setZoom(baseZoom + Math.log2(clamped), { animate: false }); } catch (e) {}
                syncing = false;
                s = clamped;
            }
            scale = s;
            setLevel();
        }

        function refreshMapSize(target) {
            var m = target || map;
            if (!m) return;
            var bump = function () { try { m.invalidateSize({ pan: false }); } catch (e) {} };
            bump();
            if (typeof requestAnimationFrame === 'function') requestAnimationFrame(bump);
            setTimeout(bump, 120);
            setTimeout(bump, 320);
        }

        function activateMap() {
            map = typeof opts.getMap === 'function' ? opts.getMap() : null;
            if (!map || !stage) return;
            var el = map.getContainer();
            // Запоминаем вид встроенной карты, чтобы вернуть его после закрытия.
            restoreZoom = map.getZoom();
            restoreCenter = map.getCenter();
            baseZoom = restoreZoom;
            baseCenter = restoreCenter;
            prevZoomSnap = map.options.zoomSnap;
            mapSlot = document.createComment('kuf-viewer-map-slot');
            if (el.parentNode) el.parentNode.insertBefore(mapSlot, el);
            stage.appendChild(el);
            el.classList.add('kuf-viewer-map');
            // Дробный зум нужен, чтобы шаг 25 % попадал точно.
            try { map.options.zoomSnap = 0; } catch (e) {}
            try { map.scrollWheelZoom.disable(); } catch (e) {}
            try { map.doubleClickZoom.disable(); } catch (e) {}
            refreshMapSize();
            // Открываем окно сразу на общем охвате всех объектов.
            applyHome(false);
            try { map.on('zoomend', syncScaleFromMap); } catch (e) {}
        }

        function deactivateMap() {
            if (!map) return;
            var m = map;
            var el = m.getContainer();
            try { m.off('zoomend', syncScaleFromMap); } catch (e) {}
            el.classList.remove('kuf-viewer-map');
            try { m.options.zoomSnap = prevZoomSnap; } catch (e) {}
            try { m.doubleClickZoom.enable(); } catch (e) {}

            // Порядок важен: сперва возвращаем контейнер в его рамку на странице
            // и только потом просим Leaflet пересчитать размеры. Раньше было
            // наоборот — карта запоминала размеры полноэкранного окна, и после
            // закрытия уезжала в правый нижний угол.
            if (mapSlot && mapSlot.parentNode) mapSlot.parentNode.replaceChild(el, mapSlot);
            mapSlot = null;
            map = null;
            refreshMapSize(m);

            // И мягко возвращаем общий охват всех объектов (город + пригород).
            var home = function () {
                if (typeof opts.fitHome === 'function') {
                    try { opts.fitHome(m, true); } catch (e) {}
                } else if (restoreCenter) {
                    try { m.setView(restoreCenter, restoreZoom, { animate: true }); } catch (e) {}
                }
                refreshMapSize(m);
            };
            if (typeof requestAnimationFrame === 'function') requestAnimationFrame(home);
            setTimeout(home, 260);
        }

        /* ---------- масштаб ---------- */
        function setScale(next) {
            scale = clamp(typeof next === 'number' ? next : 1, min, max);
            if (mode === 'map') applyMap(); else applyImage();
            setLevel();
            if (mode === 'image') {
                // Ширина только что изменилась — браузер не всегда успевает
                // пересчитать scrollWidth, поэтому курсор досинхронизируем ещё раз.
                if (typeof requestAnimationFrame === 'function') requestAnimationFrame(syncCursor);
                clearTimeout(setScale._timer);
                setScale._timer = setTimeout(syncCursor, 80);
            }
            return scale;
        }

        function zoomBy(delta) { return setScale(scale + delta); }
        function stepZoom(direction) { return setScale(scale + direction * currentStep()); }

        /* ---------- открытие/закрытие ---------- */
        function open(focusBack) {
            if (opened) return;
            opened = true;
            // Куда вернуть фокус после закрытия: явно переданный элемент
            // (кнопка «Увеличить», лист диплома, карта) или то, что было в фокусе.
            returnFocus = focusBack || document.activeElement;
            if (mode === 'image' && img && typeof opts.beforeOpen === 'function') opts.beforeOpen(img);
            // Окно показываем ДО переноса карты: у скрытого контейнера нулевые
            // размеры, и fitBounds по объектам посчитался бы неверно.
            modal.hidden = false;
            document.body.classList.add('kuf-viewer-open');
            if (mode === 'map') activateMap();
            var first = function () {
                // Пока пользователь ещё ничего не нажал, добиваем вписывание после
                // того, как окно получило окончательные размеры.
                if (mode === 'map' && scale === 1) applyHome(false);
                setScale(1);
                // Именно кнопка «✕»: у затемнённого фона тоже есть data-viewer-close,
                // но div без tabindex фокус не принимает.
                var closeBtn = modal.querySelector('.kuf-viewer-close') || modal.querySelector('[data-viewer-close]');
                if (closeBtn && closeBtn.focus) { try { closeBtn.focus({ preventScroll: true }); } catch (e) { closeBtn.focus(); } }
                if (typeof opts.onOpen === 'function') opts.onOpen();
            };
            first();
            if (typeof requestAnimationFrame === 'function') requestAnimationFrame(first);
            setTimeout(first, 60);
        }

        function close() {
            if (!opened) return;
            opened = false;
            modal.hidden = true;
            document.body.classList.remove('kuf-viewer-open');
            if (mode === 'map') deactivateMap();
            if (mode === 'image' && stage) {
                stage.classList.remove('is-dragging');
                stage.scrollTop = 0;
                stage.scrollLeft = 0;
            }
            var back = returnFocus;
            returnFocus = null;
            if (back && typeof back.focus === 'function') {
                try { back.focus({ preventScroll: true }); } catch (e) { try { back.focus(); } catch (e2) {} }
            }
            if (typeof opts.onClose === 'function') opts.onClose();
        }

        /* ---------- обработчики ---------- */
        // Колесо мыши внутри окна: страница под ним не прокручивается.
        function onWheel(e) {
            if (!opened) return;
            e.preventDefault();
            stepZoom(e.deltaY < 0 ? 1 : -1);
        }

        function onKeydown(e) {
            if (!opened) return;
            if (e.key === 'Escape') { close(); return; }
            if (e.key === '+' || e.key === '=') { e.preventDefault(); stepZoom(1); return; }
            if (e.key === '-' || e.key === '_') { e.preventDefault(); stepZoom(-1); return; }
            if (mode === 'image' && stage && (e.key === 'ArrowLeft' || e.key === 'ArrowRight' ||
                                              e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
                var dx = e.key === 'ArrowLeft' ? -60 : (e.key === 'ArrowRight' ? 60 : 0);
                var dy = e.key === 'ArrowUp' ? -60 : (e.key === 'ArrowDown' ? 60 : 0);
                if (stage.scrollWidth > stage.clientWidth + 1 || stage.scrollHeight > stage.clientHeight + 1) {
                    e.preventDefault();
                    stage.scrollBy(dx, dy);
                }
            }
        }

        function onResize() {
            if (!opened) return;
            if (mode === 'map') refreshMapSize(); else setScale(scale);
        }

        // Drag-to-pan для картинки. На тач-экранах окно прокручивается нативно
        // (touch-action: pan-x pan-y), поэтому «палец» работает без отдельного кода.
        function canPan() {
            return !!stage && (stage.scrollWidth > stage.clientWidth + 1 ||
                               stage.scrollHeight > stage.clientHeight + 1);
        }

        function onPointerDown(e) {
            if (!opened || mode !== 'image' || !stage) return;
            if (e.pointerType !== 'mouse' || e.button !== 0 || !canPan()) return;
            drag = { x: e.clientX, y: e.clientY, left: stage.scrollLeft, top: stage.scrollTop };
            stage.classList.add('is-dragging');
            try { stage.setPointerCapture(e.pointerId); } catch (err) {}
            e.preventDefault();
        }

        function onPointerMove(e) {
            if (!drag || !stage) return;
            stage.scrollLeft = drag.left - (e.clientX - drag.x);
            stage.scrollTop = drag.top - (e.clientY - drag.y);
        }

        function stopDrag() {
            if (!drag) return;
            drag = null;
            if (stage) stage.classList.remove('is-dragging');
        }

        // Кнопки и фон внутри окна.
        modal.addEventListener('click', function (e) {
            var t = e.target;
            if (!t || !t.closest) return;
            if (t.closest('[data-viewer-close]')) { close(); return; }
            if (t.closest('[data-viewer-in]')) { stepZoom(1); return; }
            if (t.closest('[data-viewer-out]')) { stepZoom(-1); return; }
            if (t.closest('[data-viewer-reset]')) { reset(); return; }
        });

        function reset() {
            if (mode === 'map') {
                // Плавный возврат к общему охвату всех объектов со сбросом смещения.
                applyHome(true);
                return;
            }
            setScale(1);
            if (stage) {
                if (typeof requestAnimationFrame === 'function') {
                    requestAnimationFrame(function () { stage.scrollLeft = 0; stage.scrollTop = 0; });
                }
                setTimeout(function () { stage.scrollLeft = 0; stage.scrollTop = 0; }, 80);
            }
        }

        if (stage) {
            stage.addEventListener('wheel', onWheel, { passive: false });
            stage.addEventListener('pointerdown', onPointerDown);
            stage.addEventListener('pointermove', onPointerMove);
            // Конец перетаскивания — по отпусканию/снятию захвата указателя.
            // pointerleave здесь не годится: при setPointerCapture браузер может
            // прислать его сразу после нажатия, и перетаскивание обрывалось.
            stage.addEventListener('pointerup', stopDrag);
            stage.addEventListener('pointercancel', stopDrag);
            stage.addEventListener('lostpointercapture', stopDrag);
            window.addEventListener('pointerup', stopDrag);
        }
        modal.addEventListener('wheel', function (e) {
            // Колесо над панелью инструментов тоже меняет масштаб, но не скроллит страницу.
            if (e.target === modal) onWheel(e);
        }, { passive: false });
        document.addEventListener('keydown', onKeydown);
        window.addEventListener('resize', onResize);

        return {
            modal: modal,
            mode: mode,
            open: open,
            close: close,
            reset: reset,
            setScale: setScale,
            getScale: function () { return scale; },
            isOpen: function () { return opened; },
            syncCursor: syncCursor
        };
    }

    window.KufViewer = {
        create: create,
        min: DEFAULTS.min,
        max: DEFAULTS.max,
        step: DEFAULTS.step
    };
})();
