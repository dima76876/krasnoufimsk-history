/* Краснoуфимск: Сквозь эпохи — ранняя установка сезонной темы.
   Загружается сразу после открытия <body>, до разбора остальной страницы:
   благодаря этому первый же кадр рисуется в нужном сезоне, и при заходе на сайт
   нет «вспышки» осенней темы и рывка от повторного пересчёта стилей. */
(function () {
    'use strict';

    var SEASONS = ['winter', 'spring', 'summer', 'autumn'];

    function naturalSeason() {
        var m = new Date().getMonth(); // 0 = январь ... 11 = декабрь
        if (m === 11 || m === 0 || m === 1) return 'winter';
        if (m >= 2 && m <= 4) return 'spring';
        if (m >= 5 && m <= 7) return 'summer';
        return 'autumn';
    }

    try {
        var saved = null;
        try {
            saved = localStorage.getItem('krasnoufimsk_season') || localStorage.getItem('kuf_season_theme');
        } catch (e) {}

        var season = SEASONS.indexOf(saved) !== -1 ? saved : naturalSeason();
        var body = document.body;
        if (!body) return;
        for (var i = 0; i < SEASONS.length; i++) body.classList.remove('season-' + SEASONS[i]);
        body.classList.add('season-' + season);
        body.setAttribute('data-boot-season', season);
    } catch (e) {}
})();
