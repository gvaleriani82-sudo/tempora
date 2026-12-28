// Tempora: uso senza connessione.
// - La pagina si prende dalla rete quando c'è (così gli aggiornamenti arrivano subito)
//   e dalla copia salvata quando non c'è.
// - Le immagini elencate in img/elenco.json si salvano tutte, anche quelle non ancora viste.
// - Ogni altro file dello stesso sito si salva la prima volta che viene aperto.
const CACHE = 'tempora-v2';
const FILES = ['./', 'index.html', 'manifest.webmanifest',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

// Salva le immagini dell'elenco che mancano. Un'immagine che non si scarica non blocca le altre.
async function salvaImmagini() {
  try {
    const res = await fetch('img/elenco.json', { cache: 'no-cache' });
    if (!res.ok) return;
    const nomi = await res.json();
    const cache = await caches.open(CACHE);
    await Promise.all(nomi.map(async (nome) => {
      const url = 'img/' + nome;
      if (await cache.match(url)) return;
      try { const r = await fetch(url); if (r.ok) await cache.put(url, r); } catch (e) {}
    }));
  } catch (e) {}
}

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(FILES)).then(salvaImmagini).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  const isPage = req.mode === 'navigate' || req.url.endsWith('index.html');
  if (isPage) {
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          e.waitUntil(caches.open(CACHE).then((c) => c.put('index.html', copy)).then(salvaImmagini));
          return res;
        })
        .catch(() => caches.match('index.html'))
    );
  } else {
    e.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(req, copy))); }
        return res;
      }))
    );
  }
});
