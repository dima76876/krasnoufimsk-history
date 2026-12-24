/* Красноуфимск: Сквозь эпохи — Service Worker (офлайн-кеш и модули по запросу, 2026-12-23) */
const CACHE = 'kuf-history-v245-review7';
const PMTILES_PATH = '/assets/maps/krasnoufimsk.pmtiles';
const NAVIGATION_TIMEOUT_MS = 3000;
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
  '/images/sights/kazachya-izba.webp', '/images/sights/vokzal.webp', '/images/sights/uchilische.webp', '/images/sights/alexnevsky.webp', '/images/sights/zemstvo.webp',
  '/images/sights/mizerov.webp', '/images/sights/perekrestok-vremen.webp', '/images/sights/viaduct.webp', '/images/sights/watchtower.webp',
  '/vendor/leaflet.css', '/vendor/leaflet.js', '/vendor/protomaps-leaflet.js', '/vendor/pmtiles.js',
  '/vendor/pdfmake.min.js', '/vendor/vfs_fonts.js'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // Обновлённые ресурсы скачиваем заново, минуя прежний HTTP-кэш.
    // Остальные неизменённые файлы можно получить из HTTP-кэша браузера.
    const refreshedCoreAssets = new Set([
      '/', '/index.html', '/planner.html', '/404.html', '/manifest.json',
      '/assets/shared.min.css', '/assets/index.min.css', '/assets/index-print.css',
      '/assets/planner.min.css', '/assets/planner-print.min.css', '/assets/sights-map-theme.min.css',
      '/assets/shared.min.js', '/assets/index-data.min.js',
      '/assets/index.min.js', '/assets/planner.min.js',
      '/images/favicon.ico', '/images/favicon.png', '/images/icon-512.png', '/images/apple-touch-icon.png',
      '/images/og_banner.jpg', '/images/qr_code_site.png',
      '/images/unsplash.webp', '/images/bg_winter.webp', '/images/bg_spring.webp', '/images/bg_summer.webp',
      '/images/unsplash-960.webp', '/images/bg_winter-960.webp', '/images/bg_spring-960.webp', '/images/bg_summer-960.webp'
    ]);
    await Promise.allSettled(CORE.map(url => cache.add(refreshedCoreAssets.has(url) ? new Request(url, { cache: 'reload' }) : url)));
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
  const fullResponse = await getFullPmtilesResponse(cache);
  if (!fullResponse || fullResponse.status !== 200) return fullResponse;

  const rangeHeader = request.headers.get('range');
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
      if (fallback) return fallback;
    } catch (err) { /* Cache API недоступен — ниже вернём контролируемый ответ 503. */ }
  }
  return new Response('Страница не сохранена для офлайн-доступа. Подключитесь к интернету и откройте её ещё раз.', {
    status: 503,
    statusText: 'Service Unavailable',
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' }
  });
}

async function networkFirstDocument(request, url, finishBackground) {
  const cachePromise = caches.open(CACHE).catch(() => null);
  try {
    // Всегда сначала проверяем сеть; no-cache заставляет перепроверить HTTP-кэш.
    const fresh = await fetchNoCacheWithTimeout(request, NAVIGATION_TIMEOUT_MS);
    if (fresh && fresh.ok && fresh.status === 200) {
      // Не задерживаем показ HTML записью в Cache API: отдаём network response,
      // а Service Worker сохраняет его в фоне (waitUntil продлевает жизнь события).
      finishBackground(cachePromise.then(cache => saveSuccessfulResponse(cache, request, fresh)));
    } else {
      finishBackground(Promise.resolve());
    }
    return fresh;
  } catch (err) {
    finishBackground(Promise.resolve());
    const cache = await cachePromise;
    return offlineDocumentFallback(cache, request, url);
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
    event.respondWith(networkFirstDocument(request, url, finishBackground));
    return;
  }

  // Остальные same-origin GET (CSS, JS, изображения, шрифты и vendor-файлы):
  // Cache-First — мгновенно из кеша; при cache miss скачиваем и сохраняем копию.
  const finishBackground = createBackgroundCompletion(event);
  event.respondWith(cacheFirst(request, finishBackground));
});
