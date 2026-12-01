'use strict';
// Trabajador de la app de Samoga Café del Bosque: guarda la puerta para abrir sin internet y muestra los avisos (sin datos personales).
const VERSION = 'samoga-puerta-1';
const ARCHIVOS = ['/', '/index.html', '/manifest.webmanifest', '/icono-192.png', '/icono-512.png', '/icono-180.png', '/icono-mascara-512.png', '/portada.webp'];
self.addEventListener('install', ev => { ev.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', ev => {
  ev.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && k !== 'samoga-app').map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', ev => {
  const u = new URL(ev.request.url);
  if (ev.request.method !== 'GET' || u.origin !== self.location.origin) return;
  ev.respondWith(fetch(ev.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(VERSION).then(x => x.put(ev.request, c)); } return r; })
    .catch(() => caches.match(ev.request).then(r => r || caches.match('/'))));
});
self.addEventListener('push', ev => {
  ev.waitUntil(self.registration.showNotification('Samoga Café del Bosque', {
    body: 'Tiene avisos pendientes. Entre a la app para verlos.', icon: '/icono-192.png', badge: '/icono-192.png', tag: 'samoga-avisos', renotify: true, lang: 'es'
  }));
});
self.addEventListener('notificationclick', ev => {
  ev.notification.close();
  ev.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(ls => {
    for (const c of ls) { if ('focus' in c) return c.focus(); }
    return self.clients.openWindow('/');
  }));
});
