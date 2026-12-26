var CACHE_NAME = 'growfit-cache-v2.5.1';
var IMAGE_CACHE = 'growfit-media-v2.5';
var ASSETS = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './data/plans.js',
  './data/exercises.js',
  './data/media_map.js',
  './data/anatomy_paths.js',
  './manifest.json',
  './icon.svg'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(ASSETS);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys
          .filter(function (k) { return (k.startsWith('growfit-cache-v') || k.startsWith('growfit-media-v')) &&
            k !== CACHE_NAME && k !== IMAGE_CACHE; })
          .map(function (k) { return caches.delete(k); })
      );
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('message', function (event) {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', function (event) {
  if (event.request.method !== 'GET') return;
  var reqUrl;
  try {
    reqUrl = new URL(event.request.url);
    if (!reqUrl.href.startsWith(self.registration.scope)) return;
  } catch (e) {
    return;
  }

  // 矢量动作插画、滚压拉伸图与连贯动图：Cache-First，地下室断网秒开
  if (
    reqUrl.pathname.indexOf('/assets/repdb/') !== -1 ||
    reqUrl.pathname.indexOf('/assets/exercises/') !== -1 ||
    reqUrl.pathname.indexOf('/assets/gifs/') !== -1
  ) {
    event.respondWith(
      caches.open(IMAGE_CACHE).then(function (cache) {
        return cache.match(event.request).then(function (cached) {
          if (cached) return cached;
          return fetch(event.request).then(function (res) {
            if (res && res.status === 200) {
              event.waitUntil(cache.put(event.request, res.clone()).catch(function () {}));
            }
            return res;
          });
        });
      })
    );
    return;
  }

  // 代码与计划数据：Network-First，随时拉取最新
  event.respondWith(
    fetch(event.request, { cache: 'no-cache' })
      .then(function (res) {
        if (res && res.status === 200) {
          var clone = res.clone();
          event.waitUntil(caches.open(CACHE_NAME).then(function (cache) {
            return cache.put(event.request, clone);
          }).catch(function () {}));
        }
        return res;
      })
      .catch(function () {
        return caches.open(CACHE_NAME).then(function (cache) { return cache.match(event.request); });
      })
  );
});
