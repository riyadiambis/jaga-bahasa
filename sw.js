// Aplikasi tetap bisa dipakai tanpa internet. Berkas diambil dari simpanan, lalu diperbarui di belakang.
const SIMPANAN = 'jaga-6.1.1';
const BERKAS = ['./', 'manifest.webmanifest', 'gaya/token.css', 'gaya/aplikasi.css', 'tampilan/aplikasi.js', 'tampilan/bagian.js', 'tampilan/simpan.js',
  'mesin/automata.js', 'mesin/kamus.js', 'mesin/periksa.js', 'data/acuan.js', 'data/kata-dasar.txt', 'data/tambahan.txt', 'data/frekuensi.txt', 'huruf/bricolage.woff2', 'huruf/instrument.woff2',
  ...['laut', 'jembatan', 'loko', 'gerbong1', 'gerbong2', 'tetes', 'cek', 'teks', 'kelas', 'latihan', 'mesin', 'burung-hantu'].map((g) => `gambar/${g}.webp`), 'gambar/ikon-192.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(SIMPANAN).then((c) => c.addAll(BERKAS)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith('jaga-') && n !== SIMPANAN).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(SIMPANAN).then(async (c) => {
    const ada = await c.match(e.request, { ignoreSearch: true });
    const baru = fetch(e.request).then((r) => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (ada) { e.waitUntil(baru.catch(() => {})); return ada; }
    return baru;
  }));
});
