// 설치용 최소 service worker. 입구 파일만 저장하고, 앱 본문은 늘 Apps Script 에서 받는다
var CACHE = 'bible-v1';
var FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', function (event) {
  event.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }));
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

// 같은 주소의 입구 파일만: 네트워크 먼저, 안 되면 저장본
self.addEventListener('fetch', function (event) {
  if (new URL(event.request.url).origin !== location.origin) return;
  event.respondWith(fetch(event.request).then(function (res) {
    var copy = res.clone();
    caches.open(CACHE).then(function (c) { c.put(event.request, copy); });
    return res;
  }).catch(function () { return caches.match(event.request); }));
});
