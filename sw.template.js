// Modèle du service worker : vite.config.ts le complète (version, fichiers à précharger) et l'émet en dist/sw.js
const VERSION = '__VERSION__';
const SHELL = `shell-${VERSION}`;
const RUNTIME = 'runtime';
const PRECACHE = __PRECACHE__;
const MAX_TILES = 400;
const MAX_FORECASTS = 80;

const scopeUrl = (path) => new URL(path, self.registration.scope).href;

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL);
    await cache.addAll(PRECACHE.map(scopeUrl));
    // Les parcours fournis sont listés dans gpx/index.json : on les garde pour le hors ligne
    try {
      const index = await fetch(scopeUrl('gpx/index.json'), { cache: 'no-cache' });
      const entries = await index.clone().json();
      await cache.put(scopeUrl('gpx/index.json'), index);
      await cache.addAll(entries.map((entry) => scopeUrl(`gpx/${entry.file}`)));
    } catch { /* la liste de parcours reste utilisable en ligne */ }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const name of await caches.keys())
      if (name.startsWith('shell-') && name !== SHELL) await caches.delete(name);
    await self.clients.claim();
  })());
});

async function trim(cacheName, max) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  await Promise.all(keys.slice(0, Math.max(0, keys.length - max)).map((key) => cache.delete(key)));
}

async function networkFirst(request, cacheName, max) {
  const cache = await caches.open(cacheName);
  try {
    const response = await fetch(request);
    if (response.ok) {
      await cache.put(request, response.clone());
      if (max) void trim(cacheName, max);
    }
    return response;
  } catch (error) {
    const cached = await cache.match(request);
    if (cached) return cached;
    throw error;
  }
}

async function cacheFirst(request, cacheName, max) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  // Les tuiles de carte arrivent en réponse opaque (status 0) : on les garde aussi
  if (response.ok || response.type === 'opaque') {
    const cache = await caches.open(cacheName);
    await cache.put(request, response.clone());
    if (max) void trim(cacheName, max);
  }
  return response;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(async () => (await caches.match(scopeUrl('./'))) ?? Response.error()));
  } else if (url.origin === self.location.origin) {
    // Fichiers de build au nom unique : jamais modifiés ; le reste (parcours, icônes) est rafraîchi dès que le réseau répond
    event.respondWith(url.pathname.includes('/assets/') ? cacheFirst(request, SHELL) : networkFirst(request, SHELL));
  } else if (url.hostname.endsWith('.tile.openstreetmap.org')) {
    event.respondWith(cacheFirst(request, RUNTIME, MAX_TILES));
  } else if (url.hostname === 'api.open-meteo.com') {
    event.respondWith(networkFirst(request, RUNTIME, MAX_FORECASTS));
  }
});
