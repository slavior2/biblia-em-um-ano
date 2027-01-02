// Aumente a versão a cada publicação para o app instalado se atualizar.
const VERSAO = 'biblia-v6';
const ARQUIVOS = ['./', 'estilo.css', 'manifest.webmanifest', 'js/app.js', 'js/ui.js', 'js/plano.js', 'js/livros.js', 'js/dados.js', 'js/biblia.js', 'js/ditado.js',
  'icones/icone-180.png', 'icones/icone-192.png', 'icones/icone-512.png'];

self.addEventListener('install', e => e.waitUntil(
  caches.open(VERSAO).then(c => c.addAll(ARQUIVOS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('biblia-') && k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request.mode === 'navigate' ? './' : e.request).then(r => r ?? fetch(e.request)));
});
