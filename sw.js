/* Красноуфимск: Сквозь эпохи — Service Worker (офлайн-кеш и модули по запросу, 2026-12-28) */
const CACHE = 'kuf-history-v276-photo-catalog-1736-plaque-q80';
const PMTILES_PATH = '/assets/maps/krasnoufimsk.pmtiles';
// Столько ждём сеть, если страница ещё не сохранена на устройстве.
const NAVIGATION_TIMEOUT_MS = 15000;
// Столько ждём сеть при открытии уже сохранённой страницы: обычно ответ приходит
// быстрее, и посетитель сразу видит свежую версию сайта. Если сеть медленная или
// недоступна — мгновенно открываем сохранённую копию.
const FRESH_NAV_TIMEOUT_MS = 1500;
const FONT_FILES = [
  'inter-cyrillic-ext-wght-normal.woff2',
  'inter-cyrillic-ext-wght-italic.woff2',
  'inter-cyrillic-wght-normal.woff2',
  'inter-cyrillic-wght-italic.woff2',
  'inter-ruble-wght-normal.woff2',
  'inter-latin-wght-normal.woff2',
  'inter-latin-wght-italic.woff2',
  'playfair-display-cyrillic-wght-normal.woff2',
  'playfair-display-cyrillic-wght-italic.woff2',
  'playfair-display-latin-wght-normal.woff2',
  'playfair-display-latin-wght-italic.woff2'
];
const CORE = [
  '/', '/index.html', '/planner.html', '/404.html', '/manifest.json',
  '/images/favicon.ico', '/images/favicon.png', '/images/icon-512.png', '/images/apple-touch-icon.png',
  ...FONT_FILES.map(file => `/assets/fonts/${file}`),
  '/assets/shared.min.css', '/assets/index.min.css', '/assets/index-print.css', '/assets/planner.min.css', '/assets/planner-print.min.css', '/assets/sights-map-theme.min.css',
  '/assets/shared.min.js', '/assets/index-data.min.js', '/assets/index.min.js', '/assets/planner.min.js',
  '/images/og_banner.jpg', '/images/qr_code_site.png', '/images/unsplash.webp', '/images/bg_winter.webp', '/images/bg_spring.webp', '/images/bg_summer.webp',
  '/images/unsplash-960.webp', '/images/bg_winter-960.webp', '/images/bg_spring-960.webp', '/images/bg_summer-960.webp',
  '/images/epochs/gelikoprion.webp', '/images/epochs/gerb-1783.webp', '/images/epochs/gimnaziya.webp', '/images/epochs/gostinye-ryady.webp', '/images/epochs/kameshek.webp',
  '/images/epochs/navodnenie-1914.webp', '/images/epochs/nevskiy-1913.webp', '/images/epochs/obelisk.webp', '/images/epochs/pervyy-poezd.webp', '/images/epochs/reka-ufa.webp',
  '/images/epochs/sobor-1910.webp', '/images/epochs/sobor-noch.webp', '/images/epochs/staryy-gorod.webp', '/images/epochs/vokzal-2001.webp', '/images/epochs/zemskaya-marka.webp',
  '/images/epochs/zemskaya-uprava.webp', '/images/routes/istoricheskoe-yadro.webp', '/images/routes/khramy.webp', '/images/routes/krepost.webp', '/images/routes/meditsina.webp',
  '/images/routes/panorama.webp', '/images/routes/viaduki.webp', '/images/sights/alexnevsky.webp', '/images/sights/divizionnaya.webp', '/images/sights/dolgiy-most.webp',
  '/images/sights/dom-senkevicha.webp', '/images/sights/gelikoprion.webp', '/images/sights/girl_airplane.webp', '/images/sights/gorupra.webp', '/images/sights/kazachya-izba.webp',
  '/images/sights/mizerov.webp', '/images/sights/perekrestok-vremen.webp', '/images/sights/sobor.webp', '/images/sights/sosnovye-bory.webp', '/images/sights/uchilische.webp',
  '/images/sights/viaduct.webp', '/images/sights/vokzal.webp', '/images/sights/watchtower.webp', '/images/sights/zemstvo.webp', '/images/sights/thumbs/alexnevsky.webp',
  '/images/sights/thumbs/divizionnaya.webp', '/images/sights/thumbs/dolgiy-most.webp', '/images/sights/thumbs/dom-senkevicha.webp', '/images/sights/thumbs/gelikoprion.webp', '/images/sights/thumbs/girl_airplane.webp',
  '/images/sights/thumbs/gorupra.webp', '/images/sights/thumbs/kazachya-izba.webp', '/images/sights/thumbs/mizerov.webp', '/images/sights/thumbs/perekrestok-vremen.webp', '/images/sights/thumbs/sobor.webp',
  '/images/sights/thumbs/sosnovye-bory.webp', '/images/sights/thumbs/uchilische.webp', '/images/sights/thumbs/viaduct.webp', '/images/sights/thumbs/vokzal.webp', '/images/sights/thumbs/watchtower.webp',
  '/images/sights/thumbs/zemstvo.webp',
  // Photo assets added 2027-01-01.
  '/images/epochs/fortress-plaque.webp',
  '/images/sights/museum.webp',
  '/images/sights/polk-volodarskogo.webp',
  '/images/sights/dom-stasovoy.webp',
  '/images/sights/naberezhnaya.webp',
  '/images/sights/ploshchad-iskusstv.webp',
  '/images/sights/braviy-kazak.webp',
  '/images/sights/alleya-pamyati.webp',
  '/images/sights/thumbs/museum.webp',
  '/images/sights/thumbs/polk-volodarskogo.webp',
  '/images/sights/thumbs/dom-stasovoy.webp',
  '/images/sights/thumbs/naberezhnaya.webp',
  '/images/sights/thumbs/ploshchad-iskusstv.webp',
  '/images/sights/thumbs/braviy-kazak.webp',
  '/images/sights/thumbs/alleya-pamyati.webp',
  '/vendor/leaflet.css', '/vendor/leaflet.js', '/vendor/protomaps-leaflet.js', '/vendor/pmtiles.js',
  '/vendor/pdfmake.min.js', '/vendor/vfs_fonts.js'
];

// Контрольные суммы файлов, которые почти не меняются. Если заменить такой файл,
// сумму нужно обновить: это проверяет CI (.github/workflows/ci.yml).
const STATIC_HASHES = {
  '/assets/fonts/inter-cyrillic-ext-wght-italic.woff2': '39689184132e9fba',
  '/assets/fonts/inter-cyrillic-ext-wght-normal.woff2': 'ca157063339ac4ad',
  '/assets/fonts/inter-cyrillic-wght-italic.woff2': '47d42151dff6d13f',
  '/assets/fonts/inter-cyrillic-wght-normal.woff2': '71d5ee93cc1e9f1d',
  '/assets/fonts/inter-latin-wght-italic.woff2': '7291b5970da22374',
  '/assets/fonts/inter-latin-wght-normal.woff2': '3100e775e8616cd2',
  '/assets/fonts/inter-ruble-wght-normal.woff2': 'c00a569864445343',
  '/assets/fonts/playfair-display-cyrillic-wght-italic.woff2': '51b2dac698333379',
  '/assets/fonts/playfair-display-cyrillic-wght-normal.woff2': 'c108681cba6a9820',
  '/assets/fonts/playfair-display-latin-wght-italic.woff2': '54af24bd0f911f0f',
  '/assets/fonts/playfair-display-latin-wght-normal.woff2': 'e0c764a8e9e1cce9',
  '/images/apple-touch-icon.png': 'fae2346dac7f39dd',
  '/images/bg_spring-960.webp': '849417bc1697ccfe',
  '/images/bg_spring.webp': 'ec269b373289f5b4',
  '/images/bg_summer-960.webp': '9766469ece8c04fc',
  '/images/bg_summer.webp': '1f4b560a3ad6dd8e',
  '/images/bg_winter-960.webp': 'a97ba07768d3a524',
  '/images/bg_winter.webp': 'ac17d2bb2e087e98',
  '/images/epochs/gelikoprion.webp': '7cd4224aa12dca98',
  '/images/epochs/gerb-1783.webp': '2b920c7761440915',
  '/images/epochs/gimnaziya.webp': '711479eb4855580d',
  '/images/epochs/gostinye-ryady.webp': '0c5a688dc0b4b1ef',
  '/images/epochs/kameshek.webp': '3ebe3423adb531f4',
  '/images/epochs/navodnenie-1914.webp': 'a1edbf2a0fb2a0f6',
  '/images/epochs/nevskiy-1913.webp': 'c28a26b04136bfb6',
  '/images/epochs/obelisk.webp': 'b867d424052b1843',
  '/images/epochs/pervyy-poezd.webp': '5892c6142726fcea',
  '/images/epochs/reka-ufa.webp': 'de0042df2683c4ca',
  '/images/epochs/sobor-1910.webp': '809f17dcd01b6dc0',
  '/images/epochs/sobor-noch.webp': 'b5695999bf902179',
  '/images/epochs/staryy-gorod.webp': 'f03aeb732158517e',
  '/images/epochs/vokzal-2001.webp': '7e0bd55065a97cb1',
  '/images/epochs/zemskaya-marka.webp': 'b2527f5b6b39c401',
  '/images/epochs/zemskaya-uprava.webp': '91be5e0f85869511',
  '/images/favicon.ico': 'faf26b645cad5de4',
  '/images/favicon.png': 'aaf4a6accd286c16',
  '/images/icon-512.png': '5a2fba22b185bcb2',
  '/images/og_banner.jpg': 'eca8d04f1b19bc03',
  '/images/qr_code_site.png': 'd9ff810f696b3e8e',
  '/images/routes/istoricheskoe-yadro.webp': 'efcd7d0b586e19e6',
  '/images/routes/khramy.webp': 'b0f417540cf76062',
  '/images/routes/krepost.webp': '4d15ecf7ec8941d7',
  '/images/routes/meditsina.webp': '20c24a96c3185d36',
  '/images/routes/panorama.webp': 'c9a968ffc3f8cdab',
  '/images/routes/viaduki.webp': '3ff09a39c629013e',
  '/images/sights/alexnevsky.webp': 'a42a22ce07744815',
  '/images/sights/divizionnaya.webp': '9c5c07bfb6f52a8b',
  '/images/sights/dolgiy-most.webp': '5b432ed5c8f85063',
  '/images/sights/dom-senkevicha.webp': '14e5276c90a0f46f',
  '/images/sights/gelikoprion.webp': '5d7f88b66736ef56',
  '/images/sights/girl_airplane.webp': 'df8f5c89c6f85556',
  '/images/sights/gorupra.webp': 'b9d811460d226c05',
  '/images/sights/kazachya-izba.webp': 'c74c5018b3bf4867',
  '/images/sights/mizerov.webp': '415959f493d4b8dd',
  '/images/sights/perekrestok-vremen.webp': '5a8f42c4963e952c',
  '/images/sights/sobor.webp': 'd0c6b304d54ed95d',
  '/images/sights/sosnovye-bory.webp': 'f9b426c083bbdbed',
  '/images/sights/thumbs/alexnevsky.webp': '976c78baf414a1a3',
  '/images/sights/thumbs/divizionnaya.webp': '655d92fada63353e',
  '/images/sights/thumbs/dolgiy-most.webp': 'c6d5e37e2a3e823f',
  '/images/sights/thumbs/dom-senkevicha.webp': 'a0d8d4520c0db4f4',
  '/images/sights/thumbs/gelikoprion.webp': '1d196d28c4942ecd',
  '/images/sights/thumbs/girl_airplane.webp': 'e88ff99ea01b7195',
  '/images/sights/thumbs/gorupra.webp': '6964cd113c3c5e88',
  '/images/sights/thumbs/kazachya-izba.webp': '4005566f433815de',
  '/images/sights/thumbs/mizerov.webp': 'fd26df4dc0210858',
  '/images/sights/thumbs/perekrestok-vremen.webp': 'abfd48cf52db2c7a',
  '/images/sights/thumbs/sobor.webp': '6ebc58dd37347b8a',
  '/images/sights/thumbs/sosnovye-bory.webp': '498d8e00283115b3',
  '/images/sights/thumbs/uchilische.webp': 'c67355b98484c2e6',
  '/images/sights/thumbs/viaduct.webp': '95445a3ec10db2db',
  '/images/sights/thumbs/vokzal.webp': '4e6b14cdc5fca3f3',
  '/images/sights/thumbs/watchtower.webp': '325870a319002ec5',
  '/images/sights/thumbs/zemstvo.webp': 'd1a1ed2e29f89ad2',
  '/images/sights/uchilische.webp': 'd3ee56fcba5802fc',
  '/images/sights/viaduct.webp': 'be0d3dd874c0f4ad',
  '/images/sights/vokzal.webp': 'd9982339861c524d',
  '/images/sights/watchtower.webp': '874d7a44969de343',
  '/images/sights/zemstvo.webp': 'ec80c39c49ffb5e0',
  '/images/unsplash-960.webp': 'de5c517e6994c5b1',
  '/images/unsplash.webp': '11ef19d4ca6699d6',
  // Photo assets added 2027-01-01.
  '/images/epochs/fortress-plaque.webp': '5558bf438b553f42',
  '/images/sights/museum.webp': '31a94a6777d0116b',
  '/images/sights/polk-volodarskogo.webp': '87a6e49ea8dc4c8f',
  '/images/sights/dom-stasovoy.webp': '9939aee85e86d40e',
  '/images/sights/naberezhnaya.webp': '1600de7cc88cd17e',
  '/images/sights/ploshchad-iskusstv.webp': 'c8275b32f67a5e61',
  '/images/sights/braviy-kazak.webp': '51db3e7b923dbf1b',
  '/images/sights/alleya-pamyati.webp': '9864889252a16f41',
  '/images/sights/thumbs/museum.webp': '670a39ef60230907',
  '/images/sights/thumbs/polk-volodarskogo.webp': '03ae7001db8ec4c1',
  '/images/sights/thumbs/dom-stasovoy.webp': 'c183a08318f12624',
  '/images/sights/thumbs/naberezhnaya.webp': '8e68905fb6b8422f',
  '/images/sights/thumbs/ploshchad-iskusstv.webp': '42a8ec7974cc4463',
  '/images/sights/thumbs/braviy-kazak.webp': '06196844e8a24ff1',
  '/images/sights/thumbs/alleya-pamyati.webp': '506a7af8a750380b',
  '/vendor/leaflet.css': '3fcc175dd39dea86',
  '/vendor/leaflet.js': 'db49d009c841f5ca',
  '/vendor/pdfmake.min.js': '21af5bb8ba1561f9',
  '/vendor/pmtiles.js': '367c19f8936d1d6c',
  '/vendor/protomaps-leaflet.js': 'cad32252699683c3',
  '/vendor/vfs_fonts.js': '271e1b64fb048b40'
};

async function openPreviousCaches() {
  const keys = (await caches.keys()).filter(key => key !== CACHE);
  return Promise.all(keys.map(key => caches.open(key)));
}

async function findUnchangedCopy(previous, url) {
  try {
    for (const cache of previous) {
      const saved = await cache.match(url, { ignoreSearch: true, ignoreVary: true });
      if (!saved || saved.status !== 200) continue;
      const digest = await crypto.subtle.digest('SHA-256', await saved.clone().arrayBuffer());
      const hash = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
      if (hash.startsWith(STATIC_HASHES[url])) return saved;
    }
  } catch (err) { /* прежняя копия повреждена: скачаем файл заново */ }
  return null;
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // GitHub Pages при каждой выкладке меняет ETag у всех файлов, поэтому браузер
    // скачивал заново все 6,7 МБ. Неизменённые файлы берём из прежней копии.
    const previous = await openPreviousCaches();
    await Promise.allSettled(CORE.map(async url => {
      const kept = STATIC_HASHES[url] && await findUnchangedCopy(previous, url);
      if (kept) return cache.put(url, kept);
      return cache.add(new Request(url, { cache: 'reload', priority: 'low' }));
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    const others = keys.filter(key => key !== CACHE);
    // Переносим уже скачанную офлайн-карту из предыдущей версии кэша: обновление сайта
    // не должно заставлять заново качать 11,5 МБ PMTiles. Раньше здесь был список
    // конкретных старых имён кэша — из-за этого карта терялась при каждой новой версии.
    if (others.length) {
      const cache = await caches.open(CACHE);
      const alreadyStored = await cache.match(PMTILES_PATH, { ignoreSearch: true });
      if (!alreadyStored) {
        for (const oldCacheName of others) {
          try {
            const oldCache = await caches.open(oldCacheName);
            const previousMap = await oldCache.match(PMTILES_PATH, { ignoreSearch: true });
            if (previousMap && previousMap.status === 200) {
              await cache.put(PMTILES_PATH, previousMap);
              break;
            }
          } catch (err) { /* повреждённый кэш — пропускаем */ }
        }
      }
    }
    await Promise.all(others.map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

let pendingPmtilesFetch = null;
async function getFullPmtilesResponse(cache) {
  const cacheKey = new Request(new URL(PMTILES_PATH, self.location.origin).href, { method: 'GET' });
  const stored = await cache.match(cacheKey, { ignoreSearch: true, ignoreVary: true });
  if (stored && stored.status === 200) return stored;
  if (!pendingPmtilesFetch) {
    pendingPmtilesFetch = (async () => {
      const response = await fetch(cacheKey, { priority: 'low' });
      if (response && response.ok && response.status === 200) {
        try { await cache.put(cacheKey, response.clone()); }
        catch (err) { console.warn('Map offline cache:', err); }
      }
      return response;
    })().finally(() => { pendingPmtilesFetch = null; });
  }
  const response = await pendingPmtilesFetch;
  return response.clone();
}

// Страница просит сохранить карту лишь после своей загрузки, в фоне.
self.addEventListener('message', event => {
  if (!event.data || event.data.type !== 'PREFETCH_OFFLINE_MAP') return;
  event.waitUntil(caches.open(CACHE).then(getFullPmtilesResponse).catch(() => {}));
});

async function handlePmtilesRequest(request) {
  const cache = await caches.open(CACHE);
  const rangeHeader = request.headers.get('range');
  // Карта ещё не сохранена: отдаём нужный кусок из сети, не дожидаясь всех 12 МБ.
  if (rangeHeader && !(await cache.match(PMTILES_PATH, { ignoreSearch: true, ignoreVary: true }))) return fetch(request);
  const fullResponse = await getFullPmtilesResponse(cache);
  if (!fullResponse || fullResponse.status !== 200) return fullResponse;
  if (!rangeHeader) return fullResponse;

  const blob = await fullResponse.clone().blob();
  const size = blob.size;
  const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader.trim());
  const headers = new Headers({
    'Accept-Ranges': 'bytes',
    'Cache-Control': fullResponse.headers.get('cache-control') || 'public, max-age=31536000, immutable',
    'Content-Type': fullResponse.headers.get('content-type') || 'application/octet-stream'
  });
  const etag = fullResponse.headers.get('etag');
  const lastModified = fullResponse.headers.get('last-modified');
  if (etag) headers.set('ETag', etag);
  if (lastModified) headers.set('Last-Modified', lastModified);

  if (!match || (match[1] === '' && match[2] === '')) {
    headers.set('Content-Range', `bytes */${size}`);
    return new Response(null, { status: 416, statusText: 'Range Not Satisfiable', headers });
  }

  let start;
  let end;
  if (match[1] === '') {
    const suffixLength = Number(match[2]);
    if (!Number.isFinite(suffixLength) || suffixLength <= 0) {
      headers.set('Content-Range', `bytes */${size}`);
      return new Response(null, { status: 416, statusText: 'Range Not Satisfiable', headers });
    }
    start = Math.max(size - suffixLength, 0);
    end = size - 1;
  } else {
    start = Number(match[1]);
    end = match[2] === '' ? size - 1 : Math.min(Number(match[2]), size - 1);
  }

  if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || start >= size || end < start) {
    headers.set('Content-Range', `bytes */${size}`);
    return new Response(null, { status: 416, statusText: 'Range Not Satisfiable', headers });
  }

  const slice = blob.slice(start, end + 1);
  headers.set('Content-Length', String(slice.size));
  headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
  return new Response(slice, { status: 206, statusText: 'Partial Content', headers });
}

function normalizedCacheKey(request) {
  const url = new URL(request.url);
  // ?v=... и параметры навигации не должны создавать дубликаты Cache API.
  url.search = '';
  url.hash = '';
  return url.href;
}

async function saveSuccessfulResponse(cache, request, response) {
  if (!cache || !response || !response.ok || response.status !== 200) return;
  try {
    await cache.put(normalizedCacheKey(request), response.clone());
  } catch (err) {
    // Ошибка квоты/хранилища не должна мешать отдать страницу или ресурс из сети.
  }
}

async function fetchNoCacheWithTimeout(request, timeoutMs = NAVIGATION_TIMEOUT_MS) {
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const options = { cache: 'no-cache' };
  if (controller) options.signal = controller.signal;

  let timeoutId;
  const timeoutPromise = new Promise((_, reject) => {
    timeoutId = setTimeout(() => {
      if (controller) controller.abort();
      reject(new Error('Network request timed out'));
    }, timeoutMs);
  });

  try {
    return await Promise.race([fetch(request, options), timeoutPromise]);
  } finally {
    clearTimeout(timeoutId);
  }
}

async function offlineDocumentFallback(cache, request, url) {
  if (cache) {
    try {
      const cached = await cache.match(request, { ignoreSearch: true, ignoreVary: true });
      if (cached) return cached;

      const fallbackPath = url.pathname === '/' || url.pathname === '/index.html'
        ? '/index.html'
        : '/404.html';
      const fallback = await cache.match(fallbackPath, { ignoreSearch: true, ignoreVary: true });
      if (fallback) {
        // /404.html сама по себе отдаётся Hosting как обычная статическая страница 200.
        // Для неизвестного offline-навигационного URL сохраняем семантику не найденного документа.
        if (fallbackPath === '/404.html') {
          const body = await fallback.clone().arrayBuffer();
          return new Response(body, {
            status: 404,
            statusText: 'Not Found',
            headers: fallback.headers
          });
        }
        return fallback;
      }
    } catch (err) { /* Cache API недоступен — ниже вернём контролируемый ответ 503. */ }
  }
  return new Response('Страница не сохранена для офлайн-доступа. Подключитесь к интернету и откройте её ещё раз.', {
    status: 503,
    statusText: 'Service Unavailable',
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' }
  });
}

// Номера версий подключённых файлов: по ним видно, подходит ли страница к сохранённым скриптам.
function assetVersions(html) {
  return (html.match(/[\w.-]+\?v=\d+/g) || []).sort().join();
}

async function refreshDocument(cache, request, saved) {
  const fresh = await fetch(request, { cache: 'no-cache' });
  if (!fresh || fresh.status !== 200) return;
  const [before, after] = await Promise.all([saved.text(), fresh.clone().text()]);
  if (before === after) return;
  // Вышла новая версия сайта: её страницы и скрипты вместе поставит новый Service Worker.
  // Свежую страницу со старыми скриптами не смешиваем.
  if (assetVersions(before) !== assetVersions(after)) return;
  await saveSuccessfulResponse(cache, request, fresh);
}

/* Открываем страницу из сети (до 1,5 с): свежая версия сайта видна сразу при
   открытии, без повторной загрузки. Не дождались ответа (медленная сеть, офлайн) —
   мгновенно показываем сохранённую копию, а свежесть проверяем в фоне, как раньше. */
async function freshDocumentFirst(request, url, finishBackground) {
  const cache = await caches.open(CACHE).catch(() => null);
  const saved = cache && await cache.match(request, { ignoreSearch: true, ignoreVary: true }).catch(() => null);
  try {
    const fresh = await fetchNoCacheWithTimeout(request, FRESH_NAV_TIMEOUT_MS);
    if (fresh && fresh.status === 200) {
      // Копию сохраняем в фоне только если она про те же версии файлов: страницу
      // новой версии кладёт в кеш новый Service Worker при установке.
      let sameVersions = !saved;
      if (saved) {
        try {
          const [savedText, freshText] = await Promise.all([saved.clone().text(), fresh.clone().text()]);
          sameVersions = assetVersions(savedText) === assetVersions(freshText);
        } catch (err) { sameVersions = false; }
      }
      finishBackground(sameVersions ? saveSuccessfulResponse(cache, request, fresh) : Promise.resolve());
      return fresh;
    }
    throw new Error('Fresh document unavailable');
  } catch (err) {
    if (saved) {
      finishBackground(refreshDocument(cache, request, saved.clone()));
      return saved;
    }
    try {
      const fresh = await fetchNoCacheWithTimeout(request, NAVIGATION_TIMEOUT_MS);
      // Копию сохраняем в фоне, показ страницы её не ждёт.
      finishBackground(saveSuccessfulResponse(cache, request, fresh));
      return fresh;
    } catch (err2) {
      finishBackground(Promise.resolve());
      return offlineDocumentFallback(cache, request, url);
    }
  }
}

async function cacheFirst(request, finishBackground) {
  let cache = null;
  try {
    cache = await caches.open(CACHE);
    const cached = await cache.match(request, { ignoreSearch: true, ignoreVary: true });
    if (cached) {
      finishBackground(Promise.resolve());
      return cached;
    }
  } catch (err) { /* При недоступном Cache API всё ещё пробуем сеть. */ }

  try {
    const fresh = await fetch(request);
    if (fresh && fresh.ok && fresh.status === 200) {
      // Cache miss: отдаём скачанный ресурс сразу и пополняем кеш в фоне.
      const cacheWrite = (async () => {
        if (!cache) cache = await caches.open(CACHE).catch(() => null);
        await saveSuccessfulResponse(cache, request, fresh);
      })();
      finishBackground(cacheWrite);
    } else {
      finishBackground(Promise.resolve());
    }
    return fresh;
  } catch (err) {
    finishBackground(Promise.resolve());
    return new Response('Ресурс недоступен: он ещё не сохранён для офлайн-режима.', {
      status: 503,
      statusText: 'Service Unavailable',
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' }
    });
  }
}

function createBackgroundCompletion(event) {
  let resolveLifetime;
  let settled = false;
  const lifetime = new Promise(resolve => { resolveLifetime = resolve; });
  // Регистрируем продление события синхронно; при этом сеть/ответ не ждут Cache.put.
  event.waitUntil(lifetime);
  return function (work) {
    if (settled) return;
    settled = true;
    resolveLifetime(Promise.resolve(work).catch(() => {}));
  };
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // Внешние API не кешируются Service Worker.

  if (url.pathname === PMTILES_PATH) {
    event.respondWith(handlePmtilesRequest(request));
    return;
  }

  const isHtml = request.mode === 'navigate' || request.destination === 'document' ||
    url.pathname === '/' || /\.html?$/i.test(url.pathname);
  if (isHtml) {
    const finishBackground = createBackgroundCompletion(event);
    event.respondWith(freshDocumentFirst(request, url, finishBackground));
    return;
  }

  // Остальные same-origin GET (CSS, JS, изображения, шрифты и vendor-файлы):
  // Cache-First — мгновенно из кеша; при cache miss скачиваем и сохраняем копию.
  const finishBackground = createBackgroundCompletion(event);
  event.respondWith(cacheFirst(request, finishBackground));
});
