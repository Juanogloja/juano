/* Juano Labs · service worker: red primero, caché como respaldo (funciona sin conexión tras la primera visita) */
const CACHE = 'jl-v2';
const BASE = ['./', 'index.html', 'hub.js', 'projects.json', 'assets/jl.css', 'assets/jl.js', 'assets/icon-192.png'];
// Además de lo básico, guarda para uso sin conexión las 6 herramientas más nuevas de este sitio (index.html + app.js).
async function extras(c) {
  try {
    const d = await (await fetch('projects.json', { cache: 'no-cache' })).json();
    const rutas = (d.projects || []).map((p) => p.url || '').filter((u) => u.startsWith(self.registration.scope)).slice(0, 6)
      .flatMap((u) => [u, u + 'app.js']);
    await Promise.all(rutas.map((u) => c.add(u).catch(() => {})));
  } catch (_) { /* sin red: se guardarán al visitarlas */ }
}
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(BASE).then(() => extras(c))).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(
    fetch(r).then((res) => {
      if (res.ok) { const copia = res.clone(); caches.open(CACHE).then((c) => c.put(r, copia)); }
      return res;
    }).catch(() => caches.match(r, { ignoreSearch: true }).then((m) => m || caches.match('index.html')))
  );
});
