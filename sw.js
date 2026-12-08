// 画面の部品を端末に保存し、ネットが無くても開けるようにする。
// 中身を変えたら VERSION を上げる（古い保存分は次回起動時に入れ替わる）。
const VERSION = 'v1';
const CACHE = 'pdf-viewer-' + VERSION;
const FILES = [
  './',
  'index.html',
  'cmaps.js',
  'manifest.webmanifest',
  'icon-180.png',
  'icon-192.png',
  'icon-512.png',
  'vendor/pdfjs/pdf.min.js',
  'vendor/pdfjs/pdf.worker.min.js'
];

self.addEventListener('install', e => {
  // cache: 'reload' で、ブラウザや CDN に残った古い版ではなく最新を取る
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('pdf-viewer-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// 画面（index.html）を開くときはネットを優先し、つながらなければ保存分を使う。
// こうしておくと VERSION を上げ忘れても、画面の更新は次の起動で届く。
const TIMEOUT_MS = 3000;
async function openPage(req){
  const cache = await caches.open(CACHE);
  try {
    const res = await Promise.race([
      fetch(req, { cache: 'no-store' }),
      new Promise((_, ng) => setTimeout(() => ng(new Error('timeout')), TIMEOUT_MS))
    ]);
    if (res.ok){ await cache.put('index.html', res.clone()); return res; }
    throw new Error('HTTP ' + res.status);
  } catch(e){
    return (await cache.match('index.html')) || Response.error();
  }
}

// それ以外（pdf.js・cMap・アイコン）は保存してあるものを先に使う。無ければネットから取る。
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (e.request.mode === 'navigate'){ e.respondWith(openPage(e.request)); return; }
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request))
  );
});
