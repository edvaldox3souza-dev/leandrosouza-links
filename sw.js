/* Service worker da página do Leandro — cache da frente, links sempre frescos. */
const CACHE = "leandro-links-v3";
const ARQUIVOS = ["/", "/index.html", "/assets/estilo.css", "/assets/app.js", "/manifest.webmanifest", "/assets/icon-192.png", "/assets/icon-512.png", "/assets/fundo-ofertas.webp", "/assets/qr-pagina.svg"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  if (url.pathname.endsWith("content.json")) { e.respondWith(fetch(e.request).catch(() => caches.match(e.request))); return; }
  // Stale-while-revalidate: serve o cache e atualiza em segundo plano.
  e.respondWith(caches.match(e.request).then((hit) => {
    const rede = fetch(e.request).then((res) => {
      const copia = res.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copia));
      return res;
    }).catch(() => hit);
    return hit || rede;
  }));
});
