// Aibic YDS Arapça - service worker
// İçerik güncellemesi: sayfa için önce internet denenir, yoksa önbellek kullanılır.
// Uygulama kabuğunu (simge, manifest) değiştirirsen CACHE_VERSION'ı artır.
const CACHE_VERSION = 'v56';
const SHELL_CACHE = 'yds-shell-' + CACHE_VERSION;
const RUNTIME_CACHE = 'yds-runtime-' + CACHE_VERSION;

const SHELL_FILES = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/fonts.css',
  './css/style.css',
  './css/cila.css',
  './css/tc-walnut.css',
  './fonts/hanken-grotesk-latin-ext-wght-normal.woff2',
  './fonts/hanken-grotesk-latin-wght-normal.woff2',
  './fonts/eb-garamond-latin-ext-wght-normal.woff2',
  './fonts/eb-garamond-latin-wght-normal.woff2',
  './fonts/eb-garamond-latin-wght-italic.woff2',
  './fonts/amiri-400-arabic.woff2',
  './fonts/amiri-400-latin.woff2',
  './fonts/amiri-700-arabic.woff2',
  './fonts/amiri-700-latin.woff2',
  './fonts/noto-naskh-arabic-var-arabic.woff2',
  './fonts/source-sans-3-var-latin-ext.woff2',
  './fonts/source-sans-3-var-latin.woff2',
  './fonts/source-serif-4-var-latin-ext.woff2',
  './fonts/source-serif-4-var-latin.woff2',
  './js/aibic-theme.js',
  './js/i18n-core.js',
  './js/yds-i18n.js',
  './js/data/META.js',
  './js/loader.js',
  './js/feedback.js',
  './js/app.js',
  './js/reveal.js',
  './js/sw-register.js',
  './js/data/B.js',
  './js/data/G.js',
  './js/data/KD.js',
  './js/data/KW.js',
  './js/data/PAS.js',
  './js/data/S.js',
  './js/data/V.js',
  './img/aibic-logo.png',
  './js/features/dict.js',
  './js/features/tts.js',
  './js/features/gloss.js',
  './js/features/notify.js',
  './js/features/reading.js',
  './js/features/mock-exam.js',
  './js/features/games.js',
  './js/features/vocab.js',
  './js/features/kalip.js',
  './js/features/daily.js',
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

  // Yerel yazı tipleri: önbellekten anında göster (değişmez dosya).
  if (url.origin === self.location.origin && url.pathname.includes('/fonts/')) {
    event.respondWith(
      caches.match(req).then((cached) => cached || fetch(req).then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(SHELL_CACHE).then((c) => c.put(req, copy));
        }
        return res;
      }))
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
