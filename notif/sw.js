/* Service worker — notifications Fo */
self.addEventListener('install', (e) => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.registration.navigationPreload.enable().catch(()=>{}).then(()=>self.clients.claim())));

self.addEventListener('push', (event) => {
  let data = {title: 'Fo', body: 'Tu as une action à faire.', url: './'};
  try { data = Object.assign(data, event.data ? event.data.json() : {}); } catch (err) {}
  event.waitUntil(self.registration.showNotification(data.title || 'Fo', {
    body: data.body || '',
    icon: data.icon || 'icon-192.png',
    badge: 'badge-72.png',
    tag: data.tag || undefined,
    data: {url: data.url || '/'},
    requireInteraction: !!data.sticky
  }));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || './';
  event.waitUntil((async () => {
    const all = await self.clients.matchAll({type: 'window', includeUncontrolled: true});
    for (const c of all) { if ('focus' in c) { c.focus(); if (url && url !== './') c.navigate ? c.navigate(url).catch(()=>{}) : null; return; } }
    if (url && url !== './') await self.clients.openWindow(url);
  })());
});
