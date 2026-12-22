// Guarda la app para usarla sin internet. Con conexión busca la versión nueva.
const C = 'medidas-v1', F = ['./', 'manifest.webmanifest', 'icono-180.png', 'icono-192.png', 'icono-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(F)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('medidas-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const guardado = () => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match('./') : Response.error()));
  const red = fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(e.request, k))); } return r; });
  // Con señal muy lenta, abre la copia guardada a los 2 segundos
  const lento = new Promise(ok => setTimeout(ok, 2000)).then(guardado).then(r => r.ok ? r : red);
  e.respondWith(Promise.race([red, lento]).catch(guardado));
});
