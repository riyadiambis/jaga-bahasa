// Potongan tampilan yang dipakai banyak layar.
import { bentuk } from '../mesin/automata.js';

export const aman = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const IKON = {
  latihan: 'M10 6h10M10 12h10M10 18h10M3.5 6l1.5 1.5L7.5 5M3.5 12l1.5 1.5L7.5 11M3.5 18l1.5 1.5L7.5 17',
  rumah: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', orang: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4.5 20c1-4 4-5.5 7.5-5.5s6.5 1.5 7.5 5.5',
  panah: 'M5 12h14M13 6l6 6-6 6', kembali: 'M19 12H5M11 6l-6 6 6 6', atas: 'M7 17L17 7M9 7h8v8', teks: 'M5 4h14v16H5zM8 9h8M8 13h8M8 17h5',
  kata: 'M10.500 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13M15.500 15.500L20 20', kelas: 'M4 5h16v14H4zM4 10h16M10 10v9',
  silang: 'M6 6l12 12M18 6L6 18', cek: 'M5 12.500l4.500 4.500L19 7.500', ubah: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4', salin: 'M9 9h11v11H9zM5 15H4V4h11v1',
  unduh: 'M12 4v11M7 11l5 5 5-5M5 20h14', tempel: 'M8 5H5v15h14V5h-3M9 3h6v4H9zM12 10v7M8.500 13.500h7', info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 11v5M12 8h.01',
};
export const ikon = (n, z = 22) => `<svg class="i" width="${z}" height="${z}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${IKON[n]}"/></svg>`;
export const logo = (z = 34, biru = '#4d92d0') => `<svg width="${z}" height="${z}" viewBox="0 0 40 40" aria-hidden="true"><rect x="2" y="6" width="15" height="28" rx="4" fill="#c9503c"/><rect x="20" y="6" width="18" height="28" rx="4" fill="${biru}"/><path d="M9 21l7 7 15-17" stroke="#fff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>`;
export function kue(warna, n = 10, a = 4) {
  let p = '';
  for (let i = 0; i < 360; i += 3) { const t = i * Math.PI / 180, q = 50 - a + a * Math.cos(n * t); p += `${p ? 'L' : 'M'}${(50 + q * Math.cos(t)).toFixed(1)} ${(50 + q * Math.sin(t)).toFixed(1)}`; }
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${p}Z" fill="${warna}"/></svg>`;
}

export const KAIDAH = {
  luluh: 'Peluluhan K, P, S, T', gugus: 'Gugus konsonan', satu: 'Satu suku kata', tetap: 'Huruf awal tetap', pr: 'PR pada peN-', khusus: 'Pengecualian', tumpuk: 'Awalan bertumpuk',
};
export const PENDEK = { luluh: 'Luluh', gugus: 'Gugus', satu: '1 suku', tetap: 'Tetap', pr: 'PR', khusus: 'Khusus', tumpuk: 'Tumpuk' };
export function sebab(c) {
  const h = c.dasar[0].toUpperCase();
  const s = {
    luluh: `Huruf ${h} di depan vokal luluh.`,
    gugus: `${c.dasar.slice(0, 2).toUpperCase()} adalah gugus konsonan, jadi huruf ${h} tetap.`,
    satu: `Kata ${c.dasar} hanya satu suku kata, jadi memakai ${c.alomorf}-.`,
    tetap: `Huruf awal ${h} tidak luluh. Awalannya jadi ${c.alomorf}-.`,
    pr: 'Pada peN-, huruf P luluh di depan R. Pada meN-, huruf P tetap.',
    khusus: `Kata ${c.dasar} sudah berawalan per-. Huruf ${h} tetap.`,
    tumpuk: `Awalan ${c.awalan}- bertemu ${c.tumpuk}-. Huruf ${h} tetap.`,
  }[c.kaidah];
  return c.akhiranKeliru ? `Awalan meN- berpasangan dengan akhiran -kan, bukan -an.` : s;
}
export const susun = (c) => `<div class="susun"><span class="a">${c.alomorf}</span>${c.luluh ? `<span class="l"><span class="sr">huruf luluh </span>${c.dasar[0]}</span>` : ''}<span class="d">${c.sisa}</span>${c.akhiran ? `<span class="x">${c.akhiran}</span>` : ''}${c.klitik ? `<span class="x">${c.klitik}</span>` : ''}</div>`;
export function kereta(c) {
  const badan = [...c.sisa], ekor = [...(c.akhiran || '') + (c.klitik || '')], semua = badan.length + ekor.length;
  const g = (h, i, e) => `<div class="${e}"><img src="gambar/gerbong${i % 2 + 1}.webp" alt=""><span>${h}</span></div>`;
  return `<div class="rel"><div class="kereta" role="img" aria-label="Kereta kata ${c.alomorf + c.sisa + (c.akhiran || '') + (c.klitik || '')}" style="--n:${semua + 2.75}"><div class="loko ${c.alomorf.length > 4 ? 'p' : ''}"><img src="gambar/loko.webp" alt=""><span>${c.alomorf}</span></div>${badan.map((h, i) => g(h, i, '')).join('')}${ekor.map((h, i) => g(h, badan.length + i, 'ekor')).join('')}</div></div>`;
}

// Diagram FST B. aktif = nomor langkah, 0 berarti belum mulai.
export function graf(jejak, aktif) {
  const t = jejak[aktif - 1], kini = t ? t.tujuan : 'q0', luluh = jejak[0].tujuan === 'qL', awal = jejak[0].tulis;
  const garis = (u, v, d, x, y, label) => {
    const on = t && t.asal === u && t.tujuan === v, pakai = jejak.some((s) => s.asal === u && s.tujuan === v), w = on ? '#c04a33' : pakai ? '#24507f' : '#7c8d9e';
    return `<path d="${d}" fill="none" stroke="${w}" stroke-width="${on ? 4 : 2.2}" ${pakai ? '' : 'stroke-dasharray="5 5"'} marker-end="url(#${on ? 'pa' : pakai ? 'pb' : 'pc'})"/><text x="${x}" y="${y}" fill="${on ? '#a03a26' : pakai ? '#24507f' : '#566a7d'}">${label}</text>`;
  };
  return `<svg viewBox="0 0 650 216" role="img" aria-label="Diagram FST B, keadaan sekarang ${kini}. ${luluh ? 'Huruf awal luluh melalui qL.' : 'Huruf awal tetap, dari q0 langsung ke qS.'}"><defs>${[['pa', '#c04a33'], ['pb', '#24507f'], ['pc', '#7c8d9e']].map(([i, w]) => `<marker id="${i}" markerUnits="userSpaceOnUse" markerWidth="12" markerHeight="11" refX="11" refY="5.5" orient="auto"><path d="M0 0L12 5.500L0 11Z" fill="${w}"/></marker>`).join('')}</defs><path d="M8 99H42" stroke="#24507f" stroke-width="2.2" marker-end="url(#pb)"/>${
    garis('q0', 'qL', 'M101 99H223', 162, 80, luluh ? `L(${awal}) : ${awal}` : 'L(α) : α')}${
    garis('qL', 'qS', 'M281 99H402', 341, 80, `${luluh ? jejak[1].baca : 'c'} : ε`)}${
    garis('qS', 'qF', 'M460 99H578', 520, 80, '# : ε')}${
    garis('q0', 'qS', 'M76 128C100 202 398 202 427 128', 251, 206, luluh ? 'T(α) : α' : `T(${awal}) : ${awal}`)}${
    garis('qS', 'qS', 'M412 78C376 6 486 6 450 78', 512, 30, t && t.asal === 'qS' && t.tujuan === 'qS' ? `${t.baca} : ${t.baca}` : 'x : x')}${
    ['q0', 'qL', 'qS', 'qF'].map((q, i) => { const on = q === kini; return `<g transform="translate(${[72, 252, 431, 608][i]} 99)"><circle r="28" fill="${on ? '#ffd477' : '#fff'}" stroke="#24507f" stroke-width="2.4"/>${i === 3 ? '<circle r="22.500" fill="none" stroke="#24507f" stroke-width="1.8"/>' : ''}<text y="7" font-size="20" font-weight="700" fill="#14283f">${q}</text></g>`; }).join('')}</svg>`;
}
export const tabelJejak = (j) => `<table><thead><tr><th>Asal</th><th>Baca</th><th>Tulis</th><th>Tujuan</th></tr></thead><tbody>${j.map((t) => `<tr><td>${t.asal}</td><td>${t.baca}</td><td>${t.tulis}</td><td>${t.tujuan}</td></tr>`).join('')}</tbody></table>`;
export function ucapan(t, i, jejak) {
  if (i === 0) return `Tulis awalan ${t.tulis}${t.tujuan === 'qL' ? ', huruf berikutnya akan dilewati' : ''}`;
  if (t.asal === 'qL') return `Baca ${t.baca}, tidak ditulis karena luluh`;
  return t.tujuan === 'qF' ? 'Kata selesai' : `Salin huruf ${t.baca}`;
}
export { bentuk };
