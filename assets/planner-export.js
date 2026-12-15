/* Модуль экспорта, буфера обмена, PDF-сметы, печатного листа и сброса параметров (подключается после assets/planner.js) */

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
        transportOpt,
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
        airportTextRaw: document.getElementById('city-airport-text')?.textContent || '',
        airportText: stripEmojiForPdf(document.getElementById('city-airport-text')?.textContent || ''),
        railTextRaw: document.getElementById('city-rail-text')?.textContent || '',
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

function shareTripPlan() {
    const dict = i18nPlanner[currentLang] || i18nPlanner.ru;
    const d = collectPlannerExportData();
    const currentYear = new Date().getFullYear();
    let text = d.isEn
        ? `🧭 TRIP PLAN TO KRASNOUFIMSK (${currentYear})\n\n`
        : `🧭 ПЛАН ПОЕЗКИ В КРАСНОУФИМСК (${currentYear})\n\n`;

    text += d.isEn
        ? `📍 Departure: ${d.cityName} (~${d.city.distKm} km)\n`
        : `📍 Отправление: ${d.cityName} (~${d.city.distKm} км)\n`;

    text += d.isEn
        ? `🔀 Transport: ${d.transportTitleRaw} (${d.transportTimeRaw})\n`
        : `🔀 Транспорт: ${d.transportTitleRaw} (${d.transportTimeRaw})\n`;

    text += d.isEn
        ? `📅 Duration: ${tripDays} days${tripDate ? ` from ${tripDate}` : ''} • Travelers: ${tripPersons} pers.\n`
        : `📅 Длительность: ${tripDays} дн.${tripDate ? ` с ${tripDate}` : ''} • Путешественников: ${tripPersons} чел.\n`;

    text += d.isEn
        ? `💰 Total estimate: ${d.totalBudget} (${d.perPerson})\n\n`
        : `💰 Примерный бюджет: ${d.totalBudget} (${d.perPerson})\n\n`;

    text += d.isEn
        ? `🔗 Open this trip preset: ${d.shareUrl}`
        : `🔗 Открыть эту смету и маршрут: ${d.shareUrl}`;

    const toastMsg = dict.shareCopiedToast || (d.isEn ? 'Trip itinerary & link copied to clipboard!' : 'Смета и ссылка скопированы в буфер обмена!');
    copyToClipboard(text, toastMsg);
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
    lines.push(`${d.isEn ? 'Parameters' : 'Параметры'}: ${tripDays} ${d.isEn ? 'days' : 'дн.'}, ${tripPersons} ${d.isEn ? 'pers.' : 'чел.'} • ${d.dateChipVal} • ${d.tzShort}`);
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
        const badge = d.isEn ? `DAY ${day.dayNum}` : `ДЕНЬ ${day.dayNum}`;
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
                <div class="p-print-meta">${esc(d.isEn ? 'Distance' : 'Расстояние')}: ~${esc(d.city.distKm)} ${esc(d.isEn ? 'km' : 'км')} • ${esc(tripDays)} ${esc(d.isEn ? 'days' : 'дн.')} • ${esc(tripPersons)} ${esc(d.isEn ? 'pers.' : 'чел.')} • ${esc(d.dateChipVal)} • ${esc(d.tzShort)}</div>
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
                <div class="p-print-kpi-val">${esc(tripDays)} ${esc(d.isEn ? 'days' : 'дн.')} / ${esc(tripPersons)} ${esc(d.isEn ? 'pers.' : 'чел.')}</div>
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
        <div>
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

    ensurePdfMakeLoaded().then(() => {
        executePlannerPdf();
    }).catch(() => {
        showToast(isEn ? 'Failed to load the PDF library. Check connection.' : 'Не удалось загрузить библиотеку PDF.');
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
        const badge = isEn ? `DAY ${day.dayNum}` : `ДЕНЬ ${day.dayNum}`;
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
            text: `${done ? '[✓]' : '[  ]'}  ${stripEmojiForPdf(it.text)}`,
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
                                { text: isEn ? `Trip Plan & Budget from ${cityName}` : `План поездки и смета: ${cityName} → Красноуфимск`, fontSize: 15.5, bold: true, color: '#0f172a', margin: [0, 0, 0, 4] },
                                { text: `${isEn ? 'Distance' : 'Расстояние'}: ~${city.distKm} ${isEn ? 'km' : 'км'} • ${tripDays} ${isEn ? 'days' : 'дн.'} • ${tripPersons} ${isEn ? 'pers.' : 'чел.'} • ${dateChipVal} • ${isEn ? 'UTC+5 (MSK+2)' : 'МСК+2 (UTC+5)'}`, fontSize: 8.6, color: '#334155', margin: [0, 0, 0, 2] },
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
                                { text: `${tripDays} ${isEn ? 'days' : 'дн.'} / ${tripPersons} ${isEn ? 'pers.' : 'чел.'}`, fontSize: 9, bold: true, color: '#0f172a', margin: [0, 2, 0, 1] },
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
