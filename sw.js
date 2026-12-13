// GAZ: guarda o app no aparelho para abrir mesmo sem internet.
// Ao publicar uma versão nova, troque o número abaixo.
const VERSAO = 'gaz-v1';
const ARQUIVOS = [
  './',
  'index.html',
  'manifest.webmanifest',
  'assets/gaz.png',
  'assets/logo-gazetao.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/maskable-512.png',
  'icons/apple-touch-icon.png',
  'fonts/montserrat-latin-500-normal.woff2',
  'fonts/montserrat-latin-700-normal.woff2',
  'fonts/montserrat-latin-800-normal.woff2',
  'fonts/montserrat-latin-900-normal.woff2',
  'fonts/source-serif-4-latin-400-normal.woff2',
  'fonts/source-serif-4-latin-600-normal.woff2'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(nomes => Promise.all(nomes.filter(n => n.startsWith('gaz-') && n !== VERSAO).map(n => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // a IA e outros sites nunca passam pelo cache

  // A página: tenta a versão mais nova na internet; sem internet, usa a guardada.
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then(r => { const copia = r.clone(); caches.open(VERSAO).then(c => c.put('index.html', copia)); return r; })
        .catch(() => caches.match('index.html'))
    );
    return;
  }

  // Imagens, fontes e ícones: usa a cópia guardada e busca na internet se faltar.
  e.respondWith(
    caches.match(req).then(guardado => guardado || fetch(req).then(r => {
      if (r.ok) { const copia = r.clone(); caches.open(VERSAO).then(c => c.put(req, copia)); }
      return r;
    }))
  );
});
