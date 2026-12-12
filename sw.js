// Atualização automática: o site sempre tenta a versão nova da rede primeiro.
// Só usa o cache quando estiver sem internet. Não guarda respostas do banco nem do WhatsApp.
const CACHE = 'thm-site-v3';
const ARQUIVOS = [
  './', './index.html', './trabalhe.html', './trabalhos.html', './laudo-tecnico.html', './pmoc.html', './art.html',
  './instalacao.html', './manutencao.html', './styles.css', './supabase.js',
  './assets/logo-thm.png', './assets/icon-192.png', './assets/icon-512.png', './manifest.json'
];
self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARQUIVOS).catch(() => {})));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-store' }).then((r) => {
    if (r && r.ok) { const c = r.clone(); caches.open(CACHE).then((k) => k.put(e.request, c)); }
    return r;
  }).catch(() => caches.match(e.request).then((r) => r || (e.request.mode === 'navigate' ? caches.match('./index.html') : Response.error()))));
});
