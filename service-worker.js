// Sube este número cada vez que cambies algún archivo
const VERSION = 'ccse-v77';
const ARCHIVOS = ['./', './index.html', './js/app.js', './js/tema.js', './css/estilos.css', './preguntas.json', './manifest.json',
  './iconos/icono-180.png', './iconos/icono-192.png', './iconos/icono-512.png', './flags/4x3/ar.svg', './flags/4x3/es.svg', './flags/4x3/pe.svg',
  './Gu%C3%ADa%20de%20estudio%20CCSE%202027.pdf'];

self.addEventListener('install', e => e.waitUntil(
  caches.open(VERSION)
    .then(c => c.addAll(ARCHIVOS.map(u => new Request(u, { cache: 'reload' })))
      .then(() => skipWaiting()))));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('ccse-') && k !== VERSION).map(k => caches.delete(k))))
    .then(() => clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;

  e.respondWith(fetch(new Request(e.request, { cache: 'no-store' })).then(r => {
    const copia = r.clone();
    caches.open(VERSION).then(c => c.put(e.request, copia));
    return r;
  }).catch(() =>
    caches.open(VERSION).then(c =>
      c.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./'))
    )
  ));
});
