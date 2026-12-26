/* Construction-OS – service worker. The whole app works offline: the app shell, every engineering library (PDF, CAD, 3D/IFC,
   OCR, spreadsheets, maps), fonts and every file or drawing you have opened are kept on this device. Your data is kept on the
   device by the app itself and syncs with your server when the connection comes back. © 2026 Saimir Neziri. */
const V = 'cos-shell-7', LIBS = 'cos-libs-2', BLOBS = 'cos-blobs-1', FONTS = 'cos-fonts-1';
const CORE = ['/', '/index.html', '/cos-server.js', '/install.js', '/cast.js', '/access.js', '/sentry-lite.js', '/manifest.webmanifest',
  '/img/favicon.png', '/img/icon-192.png', '/img/icon-512.png', '/img/apple-touch-icon.png', '/img/cos-logo.webp'];
const WARM = ['/libs/pdf.min.js', '/libs/pdf.worker.min.js', '/libs/pdf-lib.min.js', '/libs/jspdf.umd.min.js', '/libs/jszip.min.js', '/libs/xlsx.full.min.js',
  '/libs/mammoth.browser.min.js', '/libs/pptxgen.bundle.js', '/libs/cos3d.min.js', '/libs/cos3dx.min.js', '/libs/web-ifc.min.js', '/libs/web-ifc.wasm',
  '/libs/leaflet.js', '/libs/leaflet.css', '/libs/proj4.js', '/libs/ostn15.js', '/libs/qrcode.js', '/libs/jsQR.js', '/libs/forge.min.js',
  '/libs/DejaVuSans.sub.ttf', '/libs/DejaVuSans-Bold.sub.ttf', '/libs/occt/occt-import-js.js', '/libs/occt/occt-import-js.wasm',
  '/libs/ocr/tesseract.min.js', '/libs/ocr/worker.min.js', '/libs/ocr/worker-cos.js', '/libs/ocr/tesseract-core-lstm.wasm.js',
  '/libs/ocr/tesseract-core-simd-lstm.wasm.js', '/libs/ocr/eng-traineddata.wasm', '/img/hero-bg.jpg', '/img/hero-bg-m.jpg', '/img/sectors.jpg'];
const KEEP = [V, LIBS, BLOBS, FONTS];

self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting())); });
/* every library is fetched once in the background, so tools that were never opened still work offline */
async function warm() { const c = await caches.open(LIBS); for (const u of WARM) { try { if (!(await c.match(u))) { const r = await fetch(u, { cache: 'no-cache' }); if (r.ok) await c.put(u, r); } } catch (e) {} } }
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(K => Promise.all(K.filter(k => !KEEP.includes(k)).map(k => caches.delete(k)))).then(() => self.clients.claim()).then(warm)); });
self.addEventListener('message', e => { if (e.data === 'cos-signout') e.waitUntil(caches.delete(BLOBS)); if (e.data === 'cos-warm') e.waitUntil(warm()); if (e.data === 'cos-status') e.waitUntil((async () => { const c = await caches.open(LIBS); let n = 0; for (const u of WARM) if (await c.match(u)) n++; e.source && e.source.postMessage({ cos: 'status', libs: n, of: WARM.length }); })()); });

const timeout = (p, ms) => new Promise((res, rej) => { const t = setTimeout(() => rej(new Error('slow')), ms); p.then(v => { clearTimeout(t); res(v); }, x => { clearTimeout(t); rej(x); }); });
/* the app opens instantly from the copy on this device; the newest version downloads in the background and the page is told,
   so it can offer to switch. With no copy yet, the network is used. */
async function shell(req, ev) { const c = await caches.open(V), key = req.mode === 'navigate' ? '/index.html' : req;
  const hit = await c.match(key); const net = fetch(req, { cache: 'no-cache' }).then(async r => { if (r.ok) { const old = hit && (hit.headers.get('etag') || hit.headers.get('last-modified') || hit.headers.get('content-length'));
      const neu = r.headers.get('etag') || r.headers.get('last-modified') || r.headers.get('content-length'); await c.put(key, r.clone()); if (hit && old && neu && old !== neu) { const L = await self.clients.matchAll({ type: 'window' }); L.forEach(w => w.postMessage({ cos: 'update' })); } } return r; });
  if (hit) { ev.waitUntil(net.catch(() => {})); return hit; }
  try { return await net; } catch (e) { return (await c.match('/index.html')) || Response.error(); } }
async function cacheFirst(name, req, keep) { const c = await caches.open(name); const hit = await c.match(req); if (hit) return hit; const r = await fetch(req); if (r.ok && keep) c.put(req, r.clone()); return r; }
async function swr(name, req) { const c = await caches.open(name); const hit = await c.match(req); const net = fetch(req).then(r => { if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r; }).catch(() => hit); return hit || net; }

self.addEventListener('fetch', e => { const req = e.request; if (req.method !== 'GET') return; const u = new URL(req.url);
  if (u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com') { e.respondWith(swr(FONTS, req)); return; }
  if (u.origin !== location.origin) return;
  if (u.pathname.startsWith('/api/')) return;                                   /* data: handled by the app's own offline copy and outbox */
  if (u.pathname.startsWith('/_blob/') && !req.headers.get('range')) { e.respondWith(cacheFirst(BLOBS, req, true)); return; } /* files never change once stored */
  if (u.pathname.startsWith('/libs/')) { e.respondWith(cacheFirst(LIBS, req, true)); return; }
  if (req.mode === 'navigate' || u.pathname === '/' || /\.(html|js)$/.test(u.pathname)) { e.respondWith(shell(req, e)); return; }
  e.respondWith(swr(V, req)); });
