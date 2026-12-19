// Service worker : garde l'appli en cache pour qu'elle s'ouvre même sans réseau.
// Stratégie « cache d'abord, mise à jour en arrière-plan » : une nouvelle version
// apparaît au lancement suivant. Changer VERSION force le renouvellement du cache.
const VERSION = 'carnet-2026-12-19b';
const SHELL = [
  './', 'index.html', 'manifest.webmanifest',
  'css/app.css', 'css/cloud.css',
  'js/app.js', 'js/cloud.js', 'js/firebase-config.js',
  'vendor/firebase/firebase-app.js', 'vendor/firebase/firebase-auth.js', 'vendor/firebase/firebase-firestore.js',
  'icons/icon.svg', 'icons/apple-touch-icon.png', 'icons/icon-192.png', 'icons/icon-512.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // On ne touche qu'aux fichiers de l'appli (Firebase gère lui-même son réseau).
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(
    caches.open(VERSION).then(async cache => {
      const key = e.request.mode === 'navigate' ? 'index.html' : e.request;
      const cached = await cache.match(key, { ignoreSearch: e.request.mode === 'navigate' });
      const fresh = fetch(e.request)
        .then(res => { if (res.ok) cache.put(key, res.clone()); return res; })
        .catch(() => cached);
      return cached || fresh;
    })
  );
});
