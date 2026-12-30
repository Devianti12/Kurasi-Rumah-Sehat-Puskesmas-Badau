// Menyimpan aplikasi di HP agar tetap bisa dibuka tanpa sinyal.
const CACHE = 'kurasi-v1';
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => Promise.all([
    './', 'https://cdn.jsdelivr.net/npm/chart.js', 'https://cdn.jsdelivr.net/npm/chartjs-plugin-datalabels@2',
    'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.js',
    'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.css'
  ].map(u => fetch(u, u.startsWith('http') ? { mode: 'no-cors' } : {}).then(r => c.put(u, r)).catch(() => {})))));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const host = new URL(e.request.url).hostname;
  const dipakai = host === location.hostname || /(jsdelivr|cdnjs|fonts\.g)/.test(host);
  if (e.request.method !== 'GET' || !dipakai) return;
  e.respondWith(fetch(e.request).then(r => {
    const salin = r.clone();
    caches.open(CACHE).then(c => c.put(e.request, salin));
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
