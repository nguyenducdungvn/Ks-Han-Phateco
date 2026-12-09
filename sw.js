// Mạng trước, bộ nhớ đệm khi offline: bản mới luôn được dùng khi có mạng.
const CACHE = 'kshan-v15';
const FILES = ['./', './index.html', './src/app.css', './src/core.js', './src/io.js', './src/docx.js', './src/review.js', './src/extract.js', './src/store.js', './src/config.js', './src/sync.js', './src/cloud.js', './src/guide.js', './src/ai.js', './src/kb.js', './src/ask.js', './data/training.js', './data/quiz.js', './src/lesson.js', './src/lessons/w-cap1a.js', './src/lessons/cap1-a.js', './src/lessons/w-cap1b.js', './src/lessons/cap1-b.js', './src/lessons/w-cap1c.js', './src/lessons/cap1-c.js', './src/lessons/w-cap1d.js', './src/lessons/w-cap1e.js', './src/lessons/cap1-d.js', './src/lessons/w-cap2a.js', './src/lessons/cap2-a.js', './src/lessons/w-cap2b.js', './src/lessons/cap2-b.js', './src/lessons/w-cap2c.js', './src/lessons/cap2-c.js', './src/lessons/w-cap2d.js', './src/lessons/cap2-d.js', './lib/three/three.min.js', './src/training.js', './src/app.js', './data/sample.js', './icon.svg', './icon-192.png', './icon-512.png', './icon-180.png', './icon-maskable-512.png', './manifest.webmanifest'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(res => { const cp = res.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); return res; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./index.html'))));
});
