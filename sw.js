/* Agrikranti service worker - app ko offline bhi chalata hai */
var CACHE = 'agrikranti-v175';
var CORE = ['./', 'index.html', 'tests.js', 'tests-ganna.js', 'tests-fso.js', 'tests-icar.js', 'tests-iffco.js', 'tests-iffco-mains.js', 'tests-ugcevs.js', 'tests-nrs.js', 'manifest.webmanifest', 'icons/logo.png', 'icons/icon-192.png', 'icons/icon-512.png', 'img/upi-qr.png', 'akcrypto.js', 'img/aditya.jpg'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(CORE); })); self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })); }));
  self.clients.claim();
});
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;   // backend / fonts seedha network se
  e.respondWith(fetch(e.request).then(function (r) {                        // pehle network (naya content), fail ho to cache
    var copy = r.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copy); }); return r;
  }).catch(function () { return caches.match(e.request).then(function (m) { return m || caches.match('index.html'); }); }));
});

/* ===== Job Alerts: background me nayi agriculture naukri ki khabar (installed app, Chrome Android) ===== */
var JOBS_URL = 'https://raw.githubusercontent.com/kumarvsaditya-droid/Agrikranti/main/jobs.json';
function metaGet(k) { return caches.open('ak-meta').then(function (c) { return c.match(k); }).then(function (r) { return r ? r.text() : null; }); }
function metaSet(k, v) { return caches.open('ak-meta').then(function (c) { return c.put(k, new Response(String(v))); }); }
function checkJobs() {
  return fetch(JOBS_URL + '?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) {
    var items = (j && j.items) || [], newest = items.reduce(function (m, x) { return Math.max(m, x.ts); }, 0);
    return metaGet('/__jobs_last').then(function (last) {
      last = +last || 0;
      if (!last) return metaSet('/__jobs_last', newest);
      var fresh = items.filter(function (x) { return x.ts > last; });
      if (!fresh.length) return;
      var pri = fresh.filter(function (x) { return x.region; }), top = pri[0] || fresh[0];
      if (self.navigator && self.navigator.setAppBadge) { try { self.navigator.setAppBadge(fresh.length); } catch (e) {} }
      return self.registration.showNotification(pri.length ? '⭐ ' + pri.length + ' नई UP/Bihar Agriculture Job Alert' : '🔔 ' + fresh.length + ' नई Agriculture Job Alert',
        { body: top.title, icon: 'icons/notif-icon.png', badge: 'icons/badge-72.png', image: top.img || 'img/job-alert.jpg', tag: 'ak-jobs', renotify: true, data: { url: './?go=updates' } })
        .then(function () { return metaSet('/__jobs_last', newest); });
    });
  }).catch(function () {});
}
/* ===== Nayi Test Series launch: content.json ke 'series' me naya id = sabhi students ko notification ===== */
var CONTENT_URL = 'https://raw.githubusercontent.com/kumarvsaditya-droid/Agrikranti/main/content.json';
function notifySeries(list, banners) {
  list = (list || []).filter(function (x) { return x && x.id; });
  if (!list.length) return Promise.resolve();
  var ids = list.map(function (x) { return x.id; });
  return metaGet('/__series_seen').then(function (raw) {
    var seen = null; try { seen = JSON.parse(raw); } catch (e) {}
    if (!Array.isArray(seen)) return metaSet('/__series_seen', JSON.stringify(ids));   // pehli baar: sirf yaad rakho
    var fresh = list.filter(function (x) { return seen.indexOf(x.id) < 0; });
    if (!fresh.length) return;
    return metaSet('/__series_seen', JSON.stringify(seen.concat(fresh.map(function (x) { return x.id; })))).then(function () {
      var top = fresh[0], bn = (banners || []).filter(function (b) { return b && b.img && b.go === 'tests:' + top.id; })[0];
      var opt = { body: top.name + (fresh.length > 1 ? '  (+' + (fresh.length - 1) + ' और)' : '') + '\nअभी App खोलें और टेस्ट दें 👉', icon: 'icons/notif-icon.png', badge: 'icons/badge-72.png', tag: 'ak-series', renotify: true, data: { url: './?go=tests&s=' + encodeURIComponent(top.id) } };
      if (bn) opt.image = bn.img;
      return self.registration.showNotification('🆕 नई Test Series Launch!', opt);
    });
  }).catch(function () {});
}
function checkSeries() {
  return fetch(CONTENT_URL + '?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.json(); })
    .then(function (c) { return notifySeries(c && c.series, c && c.banners); }).catch(function () {});
}
self.addEventListener('periodicsync', function (e) {
  if (e.tag === 'ak-jobs') e.waitUntil(Promise.all([checkJobs(), checkSeries()]));
  else if (e.tag === 'ak-series') e.waitUntil(checkSeries());
});
self.addEventListener('message', function (e) {
  if (!e.data) return;
  if (e.data.type === 'jobs-seen') e.waitUntil(metaSet('/__jobs_last', e.data.ts));
  else if (e.data.type === 'series-list') e.waitUntil(notifySeries(e.data.series, e.data.banners));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close(); var url = (e.notification.data && e.notification.data.url) || './';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) {
    for (var i = 0; i < cs.length; i++) { if ('focus' in cs[i]) { cs[i].navigate(url).catch(function () {}); return cs[i].focus(); } }
    return self.clients.openWindow(url);
  }));
});
