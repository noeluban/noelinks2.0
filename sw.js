/* CSHS Portal service worker: shows phone alerts (call / alarm / message) even when the app is closed. */
const CACHE = 'cshs-shell-v1';
const SHELL = ['./offline.html', './manifest.webmanifest', './icons/icon-192.png', './icons/badge-96.png'];

// A missing optional file (icons, offline page) must NEVER stop the service worker from installing.
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => Promise.all(SHELL.map((u) => c.add(u).catch(() => null)))).catch(() => null).then(() => self.skipWaiting())
  );
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.mode === 'navigate') e.respondWith(fetch(e.request).catch(() => caches.match('./offline.html')));
});

function readPayload(event) {
  try { const p = event.data ? event.data.json() : {}; return p.data || (p.notification && p.notification.data) || p; } catch (err) { return {}; }
}

self.addEventListener('push', (event) => {
  const d = readPayload(event);
  let extra = {}; try { extra = JSON.parse(d.extra || '{}'); } catch (err) {}
  const type = d.type || 'notify';
  const opts = {
    body: d.body || '', icon: './icons/icon-192.png', badge: './icons/badge-96.png', tag: d.tag || type, renotify: true,
    timestamp: Number(d.ts) || Date.now(), data: { url: d.url || '', type: type, extra: extra }
  };
  if (type === 'call') {            // rings like a call: stays on screen, long vibration, Answer / Decline
    opts.requireInteraction = true; opts.vibrate = [600, 250, 600, 250, 600, 250, 600, 250, 600, 250, 600];
    opts.actions = [{ action: 'answer', title: 'Answer' }, { action: 'decline', title: 'Decline' }];
  } else if (type === 'alarm') {    // emergency alarm: stays until dismissed, very long vibration
    opts.requireInteraction = true; opts.vibrate = [1000, 300, 1000, 300, 1000, 300, 1000, 300, 1000, 300, 1000];
    opts.actions = [{ action: 'open', title: 'Open alert' }];
  } else if (type === 'message') { opts.vibrate = [200, 100, 200]; }
  else { opts.vibrate = [150]; }

  event.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    // an open app window rings / shows its own banner; calls and alarms ALWAYS also show the notification
    wins.forEach((c) => c.postMessage({ kind: 'push', type: type, title: d.title || '', body: d.body || '', extra: extra }));
    const someoneLooking = wins.some((c) => c.visibilityState === 'visible');
    if ((type === 'message' || type === 'notify') && someoneLooking) return;
    await self.registration.showNotification(d.title || 'CSHS Portal', opts);
  })());
});

self.addEventListener('notificationclick', (event) => {
  const n = event.notification, d = n.data || {};
  n.close();
  if (d.type === 'call' && event.action === 'decline') return;
  event.waitUntil((async () => {
    if (d.type === 'call' && event.action === 'answer' && d.extra && d.extra.meetUrl) return self.clients.openWindow(d.extra.meetUrl);
    const open = String(d.url || '').replace('?open=', '');
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of wins) { if ('focus' in c) { await c.focus(); c.postMessage({ kind: 'open', open: open }); return; } }
    return self.clients.openWindow(new URL('./index.html' + (open ? '?open=' + open : ''), self.registration.scope).href);
  })());
});
