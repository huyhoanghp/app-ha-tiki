'use strict';

const CACHE_NAME = 'tietkiem-v15';
const APP_SHELL = [
  './',
  './index.html',
  './huong-dan.html',
  './manifest.webmanifest',
  './css/style.css',
  './js/firebase-config.js',
  './js/app.js',
  './js/gamification.js',
  './js/coach.js',
  './js/i18n.js',
  './js/ui-settings.js',
  './js/ui-widgets.js',
  './js/charts.js',
  './js/report.js',
  './js/ui.js',
  './js/main.js',
  './fonts/be-vietnam-pro-400-vietnamese.woff2',
  './fonts/be-vietnam-pro-400-latin.woff2',
  './fonts/be-vietnam-pro-500-vietnamese.woff2',
  './fonts/be-vietnam-pro-500-latin.woff2',
  './fonts/be-vietnam-pro-600-vietnamese.woff2',
  './fonts/be-vietnam-pro-600-latin.woff2',
  './fonts/be-vietnam-pro-700-vietnamese.woff2',
  './fonts/be-vietnam-pro-700-latin.woff2',
  './fonts/be-vietnam-pro-800-vietnamese.woff2',
  './fonts/be-vietnam-pro-800-latin.woff2',
  './icons/icon-192.png',
  './icons/icon-512.png'
];
const CDN_PATTERNS = [
  /https:\/\/cdn\.jsdelivr\.net\//,
  /https:\/\/www\.gstatic\.com\/firebasejs\//
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (url.origin === location.origin) {
    if (req.mode === 'navigate') {
      event.respondWith(
        fetch(req).then((res) => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put('./index.html', copy));
          return res;
        }).catch(() => caches.match('./index.html'))
      );
      return;
    }
    event.respondWith(
      fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(CACHE_NAME).then((c) => c.put(req, copy));
        return res;
      }).catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html')))
    );
    return;
  }

  if (CDN_PATTERNS.some((p) => p.test(req.url))) {
    event.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(CACHE_NAME).then((c) => c.put(req, copy));
        return res;
      }).catch(() => hit))
    );
  }
});
