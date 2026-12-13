/* فطار عزوز — offline shell only. The two buttons always open the live pages. */
var CACHE = 'ezz-app-v2';
var OWN = 'ezz-app-';
var SHELL = [
  './',
  './index.html',
  './manifest.webmanifest'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return cache.addAll(SHELL);
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      // Only ever remove this app's own old caches. Other apps on the same
      // GitHub Pages origin keep theirs.
      return Promise.all(keys.filter(function (key) {
        return key.indexOf(OWN) === 0 && key !== CACHE;
      }).map(function (key) { return caches.delete(key); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  var request = event.request;
  if (request.method !== 'GET') {
    return;
  }
  var url = new URL(request.url);
  if (url.origin !== self.location.origin) {
    return; // the order and tally pages always go to the network
  }
  // The manifest must always be fresh: Chrome reads it when it checks whether
  // the app can be installed, and a cached copy would keep the old icons.
  if (url.pathname.endsWith('/manifest.webmanifest')) {
    event.respondWith(
      fetch(request, { cache: 'reload' }).then(function (response) {
        var copy = response.clone();
        caches.open(CACHE).then(function (cache) { cache.put(request, copy); });
        return response;
      }).catch(function () { return caches.match(request); })
    );
    return;
  }
  event.respondWith(
    caches.match(request).then(function (cached) {
      if (cached) {
        return cached;
      }
      return fetch(request).then(function (response) {
        var copy = response.clone();
        caches.open(CACHE).then(function (cache) { cache.put(request, copy); });
        return response;
      }).catch(function () {
        return caches.match('./index.html');
      });
    })
  );
});
