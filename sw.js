/* PackSmart service worker: this is what makes the site work offline. */

const CACHE = 'packsmart-v3';

// The files the app needs to work without internet
const FILES = [
  './',
  'index.html',
  'style.css',
  'script.js',
  'manifest.json',
  'vendor/bootstrap.min.css',
  'vendor/bootstrap.bundle.min.js',
  'vendor/overpass-latin-400-normal.woff2',
  'vendor/overpass-latin-800-normal.woff2',
  'icons/logo.svg',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'images/diagram.svg',
  'images/01-trip.jpg',
  'images/02-outfits.jpg',
  'images/03-roll.jpg',
  'images/04-cubes.jpg',
  'images/05-liquids.jpg',
  'images/06-suitcase.jpg'
];

// Step 1: INSTALL. On the first visit, save a copy of every file.
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)));
  self.skipWaiting();
});

// Step 2: ACTIVATE. Delete copies left over from older versions.
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(k => k.startsWith('packsmart-') && k !== CACHE).map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

// Step 3: FETCH. Try the internet first. If that fails, use the saved copy.
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  if (new URL(request.url).origin !== location.origin) return;
  if (request.headers.has('range')) return; // let video and audio load normally

  event.respondWith(
    fetch(request).catch(() => caches.match(request, { ignoreSearch: true }))
  );
});
