// Ton+ Society offline cache. Bump VERSION to push an update.
const VERSION = 'tps-v122';
const SHELL = ['/', '/app.html', '/manifest.webmanifest', '/icon-192.png', '/icon-512.png',
  '/fonts/barlow-condensed-latin-600-normal.woff2', '/fonts/barlow-condensed-latin-700-normal.woff2',
  '/fonts/cormorant-garamond-latin-600-normal.woff2', '/fonts/cormorant-garamond-latin-700-normal.woff2',
  '/fonts/barlow-latin-400-normal.woff2', '/fonts/barlow-latin-500-normal.woff2', '/fonts/barlow-latin-600-normal.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin || /^\/(api|guide|privacy|terms|admin)(\/|$)/.test(new URL(r.url).pathname)) return; // other pages load normally and never replace the saved app
  // App page: network first (fresh when online), cache when offline. Everything else: cache first.
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(VERSION).then(k => k.put('/', c)); } return res; }).catch(() => caches.match('/').then(m => m || caches.match('/app.html'))));
    return;
  }
  e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(VERSION).then(k => k.put(r, c)); } return res; })));
});
// Push notifications (match landed, practice reminder, weekly recap)
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {} } catch { d = { body: e.data && e.data.text() } }
  e.waitUntil(self.registration.showNotification(d.title || 'Ton+ Society', { body: d.body || '', tag: d.tag || 'tps', icon: '/icon-192.png', badge: '/badge-96.png', data: { url: d.url || '/' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close(); const url = (e.notification.data && e.notification.data.url) || '/';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(ws => { for (const w of ws) { if ('focus' in w) { w.navigate && w.navigate(url); return w.focus(); } } return self.clients.openWindow(url); }));
});
