// Simpanan di perangkat pengguna. Tidak ada yang dikirim ke server.
const KUNCI = 'jaga-bahasa';
let isi = { kenal: false, riwayat: [], soal: [], cek: 0, teks: null, kelas: null };
try { isi = { ...isi, ...JSON.parse(localStorage.getItem(KUNCI) || '{}') }; } catch { /* simpanan rusak atau diblokir */ }
const tulis = () => { try { localStorage.setItem(KUNCI, JSON.stringify(isi)); } catch { /* mode privat */ } };
export const baca = (k) => isi[k];
export const simpan = (k, v) => { isi[k] = v; tulis(); };
export const tanggal = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export function catatKata(w) {
  if (isi.riwayat[0] !== w) isi.cek++;
  isi.riwayat = [w, ...isi.riwayat.filter((x) => x !== w)].slice(0, 6); tulis();
}
// Tiap jawaban latihan: [tanggal, kaidah, benar]. Disimpan paling banyak 1.000 terakhir.
export function catatSoal(kaidah, benar) { isi.soal = [...isi.soal, [tanggal(), kaidah, benar ? 1 : 0]].slice(-1000); tulis(); }
export function ringkas() {
  const hari = [...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return { t: tanggal(d), n: 'MSSRKJS'[d.getDay()], v: 0 }; });
  const kaidah = {}; let benar = 0, total = 0;
  for (const [t, k, b] of isi.soal) {
    const h = hari.find((x) => x.t === t); if (h) { h.v++; total++; benar += b; }
    const z = kaidah[k] ??= [0, 0]; z[0] += b; z[1]++;
  }
  const aktif = new Set(isi.soal.map((s) => s[0])); let runtun = 0; const d = new Date();
  if (!aktif.has(tanggal(d))) d.setDate(d.getDate() - 1);
  while (aktif.has(tanggal(d))) { runtun++; d.setDate(d.getDate() - 1); }
  return { hari, kaidah, total, persen: total ? Math.round(100 * benar / total) : null, runtun, cek: isi.cek };
}
export function hapusSemua() { isi = { kenal: true, riwayat: [], soal: [], cek: 0, teks: null, kelas: null }; tulis(); }
