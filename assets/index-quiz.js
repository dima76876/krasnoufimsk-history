/* Модуль викторины, паспорта исследователя, диплома А4 и PDF-памятки (подключается после assets/index.js) */

/* ==========================================================================
   ФУНКЦИЯ [6]: ИНТЕРАКТИВНАЯ ВИКТОРИНА (QUIZ)
   ========================================================================== */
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
        const easyBadge = isEn ? '10 of 20 questions' : '10 из 20 вопросов';
        const easyDesc = isEn ? 'Fast & friendly introduction' : 'Для первого знакомства';

        const medTitle = isEn ? 'Medium' : 'Средний';
        const medBadge = isEn ? '15 of 30 questions' : '15 из 30 вопросов';
        const medDesc = isEn ? 'Test your local knowledge' : 'Проверьте свою эрудицию';

        const hardTitle = isEn ? 'Hard' : 'Сложный';
        const hardBadge = isEn ? '20 of 40 questions' : '20 из 40 вопросов';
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
            printImg.src = asset.dataUrl;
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
    const diplomaDataUrl = canvas.toDataURL('image/jpeg', 0.92);
    cachedDiplomaAsset = { sig, dataUrl: diplomaDataUrl, fileName: diplomaFileName, finalName };
    return cachedDiplomaAsset;
}

function downloadCertificate() {
    const asset = renderDiplomaAsset(() => downloadCertificate());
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
}

function printCertificate() {
    const asset = renderDiplomaAsset(() => printCertificate());
    if (!asset) return;
    updateDiplomaPreview(true);
    const printImg = document.getElementById('diploma-print-img');
    if (printImg) {
        printImg.src = asset.dataUrl;
        printImg.alt = currentLang === 'en'
            ? `Commemorative Diploma: ${asset.finalName}`
            : `Памятный диплом: ${asset.finalName}`;
    }
    document.body.classList.add('printing-diploma');
    try {
        window.print();
    } catch (e) {
        clearDiplomaPrintMode();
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
   закрытие по ✕ / Esc / клику по фону. Здесь — только экземпляр и совместимые имена. */
let certViewer = null;
let certZoomScale = 1;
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

function certSetBusy(btn, busy) {
    if (!btn) return;
    btn.classList.toggle('is-busy', !!busy);
    btn.disabled = !!busy;
}

/* Короткая обратная связь на кнопке скачивания: «Скачано ✓» на пару секунд. */
function certFlashDownload(btn) {
    const label = btn ? btn.querySelector('.cert-btn-text') : null;
    if (!btn || !label) {
        certSetStatus(certTr('certDownloaded', 'Скачано ✓'), 'ok');
        return;
    }
    if (!btn.dataset.certOriginalLabel) btn.dataset.certOriginalLabel = label.textContent;
    btn.classList.add('is-success');
    label.textContent = certTr('certDownloaded', 'Скачано ✓');
    certSetStatus(certTr('certDownloaded', 'Скачано ✓'), 'ok');
    clearTimeout(btn._certFlashTimer);
    btn._certFlashTimer = setTimeout(() => {
        btn.classList.remove('is-success');
        label.textContent = btn.dataset.certOriginalLabel;
    }, 2600);
}

/* Совместимые обёртки: код вне этого блока (и тесты) зовёт certApplyZoom /
   certSyncPanCursor / openCertZoom / closeCertZoom, а работу делает KufViewer. */
function certApplyZoom(scale) {
    const viewer = ensureCertViewer();
    if (!viewer) return certZoomScale;
    certZoomScale = viewer.setScale(scale);
    return certZoomScale;
}

function certSyncPanCursor() {
    const viewer = ensureCertViewer();
    if (viewer) viewer.syncCursor();
}

function openCertZoom(returnFocus) {
    const viewer = ensureCertViewer();
    if (!viewer) return;
    // Фокус возвращаем на тот элемент, с которого открыли просмотр
    // (кнопка «Увеличить» или сам лист диплома).
    viewer.open(returnFocus);
    certZoomScale = viewer.getScale();
}

function closeCertZoom() {
    if (certViewer) certViewer.close();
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
        if (modalDownload) modalDownload.addEventListener('click', () => {
            downloadCertificate();
            certFlashDownload(modalDownload);
        });
        const modalPrint = modal.querySelector('[data-cert-zoom-print]');
        if (modalPrint) modalPrint.addEventListener('click', printCertificate);
    }

    // Обратная связь на основной кнопке скачивания (само скачивание вешает initQuiz).
    const mainDownload = document.querySelector('#cert-box .btn-download-cert');
    if (mainDownload && !mainDownload.dataset.certFlashBound) {
        mainDownload.dataset.certFlashBound = '1';
        mainDownload.addEventListener('click', () => certFlashDownload(mainDownload));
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
    const transitList = isRu ? [
        { label: 'Ж/д сообщение:', text: 'магистраль Москва — Казань — Екб (ст. Красноуфимск; от Екб — ~3 ч 25 мин)' },
        { label: 'Авто и автобусы:', text: 'съезд через Ачит с Р-242 и М-12 «Восток»; рейсы из Перми, Екб и Уфы' },
        { label: 'В городе:', text: 'компактный исторический центр (пешком 1,5–2 ч)' },
        { label: 'Сувениры и вкус:', text: 'музейная лавка, уральские шаньги, мёд и иван-чай' }
    ] : [
        { label: 'Railways:', text: 'Moscow–Kazan–Yekaterinburg mainline (~3h 25m from Yekaterinburg)' },
        { label: 'Car & buses:', text: 'via Achit off R-242 / M-12 Vostok; coaches from Perm, Ufa & Ekb' },
        { label: 'Downtown:', text: 'compact historic core (1.5–2 hrs on foot)' },
        { label: 'Souvenirs & food:', text: 'museum shop, Ural shangi bakery, honey & herbal tea' }
    ];
    const photoSpots = isRu ? [
        { label: '1. Дивья гора:', text: 'панорама излучины реки Уфы и холмов города' },
        { label: '2. Красный Яр:', text: 'видовой амфитеатр и скульптуры на набережной' },
        { label: '3. Рябиновский виадук:', text: 'арочный каменный мост 1915–1919 гг.' },
        { label: '4. Улица Советская:', text: 'узорная кирпичная кладка купеческих особняков' }
    ] : [
        { label: '1. Divya Mountain:', text: 'panoramic overlook of the Ufa River bend' },
        { label: '2. Krasny Yar:', text: 'embankment amphitheater & riverside sculptures' },
        { label: '3. Ryabinovsky Viaduct:', text: 'century-old stone railway arches (1915–1919)' },
        { label: '4. Sovetskaya Street:', text: 'ornate 19th-century merchant brick mansions' }
    ];
    return {
        isRu,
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
        routesTitle: isRu ? '3 ТУРИСТИЧЕСКИХ МАРШРУТА' : '3 SIGHTSEEING ROUTES',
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
    // E4: счётчик наград и строка прогресса должны обновляться сразу, а не после перезагрузки
    updatePassportBadgeCount();
    updatePassportProgressHeader();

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
    toast.removeAttribute('aria-hidden');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        hideAchieveToast();
    }, 4500);
}

function hideAchieveToast() {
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
window.updatePassportProgressHeader = updatePassportProgressHeader;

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
    if (certBtn) certBtn.addEventListener('click', downloadCertificate);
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
            }
        });
    }

    const passportNameInput = document.getElementById('passport-user-name');
    if (passportNameInput) {
        passportNameInput.addEventListener('input', (e) => savePassportName(e.target.value));
    }

    const toastBtn = document.querySelector('#achieve-toast .achieve-toast-btn');
    if (toastBtn) {
        toastBtn.addEventListener('click', () => {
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
