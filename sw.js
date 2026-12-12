// Aibic YDS Arapça - service worker
// İçerik güncellemesi: sayfa için önce internet denenir, yoksa önbellek kullanılır.
// Uygulama kabuğunu (simge, manifest) değiştirirsen CACHE_VERSION'ı artır.
const CACHE_VERSION = 'v24';
const SHELL_CACHE = 'yds-shell-' + CACHE_VERSION;
const RUNTIME_CACHE = 'yds-runtime-' + CACHE_VERSION;

const SHELL_FILES = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/style.css',
  './css/cila.css',
  './js/feedback.js',
  './js/app.js',
  './js/reveal.js',
  './js/sw-register.js',
  './js/account-handoff.js',
  './js/data/B.js',
  './js/data/G.js',
  './js/data/KD.js',
  './js/data/KW.js',
  './js/data/PAS.js',
  './js/data/Q.js',
  './js/data/S.js',
  './js/data/V.js',
  './img/aibic-logo.png',
  './js/features/dict.js',
  './js/features/tts.js',
  './js/features/gloss.js',
  './js/features/notify.js',
  './js/features/reading.js',
  './js/data/R.js',
  './icons/icon-192.png',
  './icons/favicon-48.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE)
      .then((cache) => cache.addAll(SHELL_FILES))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k !== SHELL_CACHE && k !== RUNTIME_CACHE).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Sayfa istekleri: önce ağ (güncel içerik), olmazsa önbellek.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(SHELL_CACHE).then((c) => c.put('./index.html', copy));
          return res;
        })
        .catch(() => caches.match('./index.html').then((r) => r || caches.match('./')))
    );
    return;
  }

  // Google Fonts: önbellekten göster, arka planda yenile.
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(
      caches.open(RUNTIME_CACHE).then((cache) =>
        cache.match(req).then((cached) => {
          const fetched = fetch(req).then((res) => {
            if (res && (res.status === 200 || res.type === 'opaque')) cache.put(req, res.clone());
            return res;
          }).catch(() => cached);
          return cached || fetched;
        })
      )
    );
    return;
  }

  // Aynı kaynaktaki diğer dosyalar: önce ağ, olmazsa önbellek.
  if (url.origin === self.location.origin) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(RUNTIME_CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req))
    );
  }
});
