/* ============================================================
   ShirLyrics · Service Worker
   Estrategia:
   - App shell → network-first con fallback a cache (siempre fresco)
   - Archivos propios → network-first con fallback a cache
   - APIs externas → nunca se cachean (siempre red)
   - Todo lo demás → network con fallback a cache
   ============================================================ */

const VERSION       = 'v1.5.2';
const CACHE_STATIC  = `shirlyrics-static-${VERSION}`;
const CACHE_RUNTIME = `shirlyrics-runtime-${VERSION}`;

// Lista de precache · ajusta rutas si tu estructura difiere
const PRECACHE = [
  './',
  './index.html',
  './styles.css',
  './dictionary.js',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './js/app.js',
  './js/proyecto.js',
  './js/fondos.js',
  './js/medios.js',
  './js/escenas.js',
  './js/ayuda.js',
  './js/estilo.js',
  './js/pestanas.js',
  './palabras.txt',
  './vendor/mediabunny.min.mjs',
  './js/video.js',
  './js/diccionario.js',
  './js/pwa.js'
];

// ============ INSTALL ============
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_STATIC)
      .then(cache => cache.addAll(PRECACHE).catch(err => {
        console.warn('[SW] Precache parcial:', err);
      }))
      .then(() => self.skipWaiting())
  );
});

// ============ ACTIVATE ============
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys
          .filter(k => k !== CACHE_STATIC && k !== CACHE_RUNTIME)
          .map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

// ============ FETCH ============
self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);

  // Solo GET
  if (req.method !== 'GET') return;

  // Nunca interceptar: APIs de terceros, IA, fuentes, scripts CDN
  const NO_CACHE_HOSTS = [
    'api.mymemory.translated.net',
    'api.pexels.com',
    'commons.wikimedia.org',
    'image.pollinations.ai',
    'images.pexels.com',
    'images.weserv.nl',
    'esm.sh',
    'fonts.googleapis.com',
    'fonts.gstatic.com'
  ];
  if (NO_CACHE_HOSTS.some(h => url.hostname === h || url.hostname.endsWith('.' + h))) {
    return;
  }

  // Same-origin
  if (url.origin === self.location.origin) {
    // Navegación o documento → network-first con fallback
    if (req.mode === 'navigate' || req.destination === 'document') {
      event.respondWith(
        fetch(req)
          .then(resp => {
            const copy = resp.clone();
            caches.open(CACHE_STATIC).then(c => c.put(req, copy)).catch(() => {});
            return resp;
          })
          .catch(() => caches.match(req).then(r => r || caches.match('./index.html')))
      );
      return;
    }

    // Archivos propios → red primero, para no mezclar versiones; cache si no hay red
    event.respondWith(
      fetch(req)
        .then(resp => {
          if (resp.ok) {
            const copy = resp.clone();
            caches.open(CACHE_STATIC).then(c => c.put(req, copy)).catch(() => {});
          }
          return resp;
        })
        .catch(() => caches.match(req).then(r => r || new Response('', { status: 504 })))
    );
    return;
  }

  // Cross-origin permitido → network con fallback a runtime cache
  event.respondWith(
    fetch(req)
      .then(resp => {
        if (resp && resp.ok) {
          const copy = resp.clone();
          caches.open(CACHE_RUNTIME).then(c => c.put(req, copy)).catch(() => {});
        }
        return resp;
      })
      .catch(() => caches.match(req))
  );
});

// ============ MESSAGE ============
self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});