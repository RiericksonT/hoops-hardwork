/* Service worker do HhW: shell offline. Incremente VERSAO ao mudar arquivos. */
const VERSAO = 'hhw-v3';
const SHELL = [
  './', 'index.html', 'manifest.webmanifest',
  'css/app.css', 'css/tela-hoje.css', 'css/tela-progresso.css',
  'js/ui.js', 'js/store.js', 'js/plan.js', 'js/rules.js', 'js/ai.js',
  'js/screens/onboarding.js', 'js/screens/hoje.js', 'js/screens/agenda.js',
  'js/screens/progresso.js', 'js/screens/dicas.js', 'js/screens/registro.js', 'js/main.js',
  'fonts/barlow-condensed-800-italic-latin.woff2', 'fonts/barlow-condensed-900-italic-latin.woff2',
  'fonts/barlow-condensed-800-latin.woff2', 'fonts/barlow-condensed-900-latin.woff2',
  'fonts/figtree-latin.woff2',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png'
];

self.addEventListener('install', (e) => {
  // arquivo ausente (ainda não criado) não pode derrubar a instalação
  e.waitUntil(caches.open(VERSAO).then((c) =>
    Promise.all(SHELL.map((u) => c.add(u).catch(() => null)))
  ).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k !== VERSAO).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // API da IA e afins passam direto
  // cache primeiro, atualiza em segundo plano; navegação cai no index offline
  e.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => {
    const rede = fetch(req).then((res) => {
      if (res && res.ok) { const cp = res.clone(); caches.open(VERSAO).then((c) => c.put(req, cp)); }
      return res;
    }).catch(() => hit || (req.mode === 'navigate' ? caches.match('index.html') : Response.error()));
    return hit || rede;
  }));
});
