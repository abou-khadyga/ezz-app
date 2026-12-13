/* فطار عزو — النسخة القديمة اتوقفت (ديسمبر 2026).
   الـ service worker ده مش بيخدم أي صفحة: بيمسح كاش التطبيق القديم بس،
   وبعدين يشيل نفسه، عشان أي أيقونة قديمة متثبتة تفتح الصفحة الجديدة من الشبكة. */
var OWN = 'ezz-app-';

self.addEventListener('install', function () {
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (key) {
        return key.indexOf(OWN) === 0;
      }).map(function (key) { return caches.delete(key); }));
    }).then(function () {
      return self.registration.unregister();
    }).then(function () {
      return self.clients.matchAll({ type: 'window' });
    }).then(function (list) {
      list.forEach(function (client) {
        if ('navigate' in client) { client.navigate(client.url); }
      });
    })
  );
});
