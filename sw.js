// Tempora: uso senza connessione.
// - La pagina si prende dalla rete quando c'è (così gli aggiornamenti arrivano subito)
//   e dalla copia salvata quando non c'è.
// - Le immagini elencate in img/elenco.json si salvano tutte, anche quelle non ancora viste.
// - Ogni altro file dello stesso sito (foto delle scene, voce registrata) si salva la prima volta che viene aperto.
// - L'audio su iPhone viene chiesto a pezzi: il file si salva intero e se ne restituisce il pezzo richiesto.
const CACHE = 'tempora-v3';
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
  } else if (req.headers.has('range')) {
    e.respondWith(pezzo(req, e));
  } else {
    e.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(req, copy))); }
        return res;
      }))
    );
  }
});

// Risponde a una richiesta parziale (audio) partendo dal file intero, salvato o scaricato.
async function pezzo(req, e) {
  try {
    const cache = await caches.open(CACHE);
    let intero = await cache.match(req.url);
    if (!intero) {
      const res = await fetch(req.url);
      if (!res.ok) return res;
      e.waitUntil(cache.put(req.url, res.clone()));
      intero = res;
    }
    const dati = await intero.arrayBuffer();
    const m = /bytes=(\d*)-(\d*)/.exec(req.headers.get('range') || '');
    let da = m && m[1] ? parseInt(m[1], 10) : 0;
    let a = m && m[2] ? parseInt(m[2], 10) : dati.byteLength - 1;
    if (m && !m[1] && m[2]) { da = Math.max(0, dati.byteLength - parseInt(m[2], 10)); a = dati.byteLength - 1; }
    a = Math.min(a, dati.byteLength - 1);
    if (da > a) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + dati.byteLength } });
    return new Response(dati.slice(da, a + 1), {
      status: 206,
      headers: {
        'Content-Type': intero.headers.get('Content-Type') || 'audio/mpeg',
        'Content-Range': 'bytes ' + da + '-' + a + '/' + dati.byteLength,
        'Content-Length': String(a - da + 1),
        'Accept-Ranges': 'bytes'
      }
    });
  } catch (err) {
    return fetch(req);
  }
}
