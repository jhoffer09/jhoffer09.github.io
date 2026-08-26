// QuickToolbox service worker — enables offline use for a static, backend-free site.
// Bump CACHE_NAME whenever precached files change so old caches get cleaned up.
var CACHE_NAME = 'quicktoolbox-v1';

var PRECACHE_URLS = [
  '/',
  '/index.html',
  '/about.html',
  '/404.html',
  '/manifest.json',
  '/assets/style.css',
  '/assets/favicon.svg',
  '/blog/',
  '/blog/index.html',
  '/blog/how-strong-passwords-actually-work.html',
  '/blog/json-basics-and-common-errors.html',
  '/blog/what-is-a-qr-code.html',
  '/tools/qr-code-generator.html',
  '/tools/password-generator.html',
  '/tools/unit-converter.html',
  '/tools/json-formatter.html',
  '/tools/word-counter.html',
  '/tools/markdown-previewer.html',
  '/tools/color-tools.html',
  '/tools/base64-encoder.html',
  '/tools/case-converter.html',
  '/tools/lorem-ipsum-generator.html',
  '/tools/text-diff-checker.html',
  '/tools/regex-tester.html',
  '/tools/timestamp-converter.html',
  '/tools/uuid-generator.html',
  '/tools/hash-generator.html',
  '/tools/csv-to-json-converter.html',
  // Pinned CDN scripts used by individual tools — cached so those tools work offline too.
  'https://cdn.jsdelivr.net/npm/qrcode-generator@1.5.2/qrcode.min.js',
  'https://cdn.jsdelivr.net/npm/marked@11.1.1/marked.min.js',
  'https://cdn.jsdelivr.net/npm/dompurify@3.0.8/dist/purify.min.js'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      // addAll fails atomically if any single request fails; fall back to
      // best-effort per-URL caching so one bad entry doesn't block install.
      return Promise.all(
        PRECACHE_URLS.map(function (url) {
          return cache.add(url).catch(function (err) {
            console.warn('[sw] failed to precache', url, err);
          });
        })
      );
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys
          .filter(function (key) { return key !== CACHE_NAME; })
          .map(function (key) { return caches.delete(key); })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', function (event) {
  var request = event.request;

  // Only handle simple GETs; let everything else (POST, etc.) pass through untouched.
  if (request.method !== 'GET') return;

  event.respondWith(
    caches.match(request).then(function (cached) {
      var networkFetch = fetch(request).then(function (response) {
        // Cache a copy of successful same-origin or CORS-ok CDN responses for next time.
        if (response && response.ok) {
          var responseClone = response.clone();
          caches.open(CACHE_NAME).then(function (cache) {
            cache.put(request, responseClone);
          });
        }
        return response;
      }).catch(function () {
        // Offline and not cached: for a page navigation, fall back to the cached
        // homepage rather than a hard browser error.
        if (request.mode === 'navigate') {
          return caches.match('/index.html');
        }
        return undefined;
      });

      // Cache-first: serve the cached copy instantly if we have one, otherwise wait on the network.
      return cached || networkFetch;
    })
  );
});
