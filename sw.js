// Service worker : garde l'appli en cache pour qu'elle s'ouvre même sans réseau.
// Stratégie « réseau d'abord » : avec du réseau, on a toujours la dernière version ;
// sans réseau (ou s'il met plus de 3 s à répondre), on sert la copie en cache.
// Changer VERSION renouvelle le cache.
const VERSION='hub-2026-12-30-changer-de-jour';
const SHELL = [
  './', 'index.html', 'manifest.webmanifest',
  'css/app.css', 'css/cloud.css', 'css/mur.css', 'css/brume.css',
  'fonts/figtree-latin.woff2',
  'img/paysage-telephone.webp', 'img/paysage-ordinateur.webp',
  'js/app.js', 'js/bilan.js', 'js/aliments.js', 'js/assiette.js', 'js/besoins.js', 'js/frais.js', 'js/scan.js', 'js/records.js', 'js/cloud.js', 'js/firebase-config.js', 'js/programmes.js', 'js/programmes-data.js',
  'vendor/firebase/firebase-app.js', 'vendor/firebase/firebase-auth.js', 'vendor/firebase/firebase-firestore.js',
  'vendor/zxing/zxing-reader.js', 'vendor/zxing/zxing_reader.wasm',
  'data/ciqual.json',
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
  const nav = e.request.mode === 'navigate';
  const key = nav ? 'index.html' : e.request;
  e.respondWith((async () => {
    const cache = await caches.open(VERSION);
    const net = fetch(e.request, { cache: 'no-cache' }).then(res => {
      if (res.ok) cache.put(key, res.clone());
      return res;
    });
    const timeout = new Promise(r => setTimeout(r, 3000));
    const res = await Promise.race([net.catch(() => null), timeout]);
    if (res) return res;
    const cached = await cache.match(key, { ignoreSearch: nav });
    return cached || net;
  })());
});
