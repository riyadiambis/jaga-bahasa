// Ukur mesin pada korpus UD Indonesian-GSD r2.17. Korpus tidak ikut di repo.
// Pakai: node uji/ukur.mjs <folder UD_Indonesian-GSD> [--rinci]
import fs from 'node:fs';
import { bentuk } from '../mesin/automata.js';
import { kamusUji, frekuensiUji } from './bantu.mjs';
import { buatPemeriksa } from '../mesin/periksa.js';
import { ACUAN } from '../data/acuan.js';
import { bentukSalah } from './bantu.mjs';
const dir = process.argv[2], rinci = process.argv.includes('--rinci');
const kamus = kamusUji(), periksa = buatPemeriksa(kamus, frekuensiUji());
console.log('kamus', kamus.jumlahKata, 'kata,', kamus.jumlahKeadaan, 'keadaan');
const sudah = new Set(ACUAN.map((r) => r[1])), persen = (a, b) => `${a}/${b} (${(100 * a / b).toFixed(2)}%)`;
const ABLASI = { lengkap: {}, tanpaDFA: { tanpaDFA: true }, tanpaKhusus: { tanpaKhusus: true }, tanpaLuluh: { tanpaLuluh: true } };
const ukur = (P, p) => P.filter(([a, k, y]) => bentuk(a, k, p).hasil === y).length;
for (const [n, p] of Object.entries(ABLASI)) console.log('acuan', n, persen(ukur(ACUAN, p), ACUAN.length));
for (const b of ['test', 'dev', 'train']) {
  const kata = new Set(), pas = new Map(), dasar = new Set();
  for (const l of fs.readFileSync(`${dir}/id_gsd-ud-${b}.conllu`, 'utf8').split('\n')) {
    const c = l.split('\t'); if (c.length < 10) continue;
    if (/^(me|pe)[a-z]{3,}$/.test(c[1]) && c[3] !== 'PROPN') kata.add(c[1]);
    const m = c[9].match(/Morf=\^(meN|peN)\+([a-z]+)<[a-z]+>_[A-Z0-9-]+\$/);
    if (m && /^[A-Za-z]+$/.test(c[1]) && m[2] === c[2].toLowerCase() && !sudah.has(m[2])) { pas.set([m[1], m[2], c[1].toLowerCase()].join(' '), 1); dasar.add(m[2]); }
  }
  for (const d of dasar) sudah.add(d); // kata dasar tidak dipakai lagi di bagian berikutnya
  const P = [...pas.keys()].map((s) => s.split(' ')), beda = P.filter(([a, k, y]) => bentuk(a, k).hasil !== y);
  console.log(`\n[${b}] pasangan baru ${P.length} dari ${dasar.size} kata dasar`);
  for (const [n, p] of Object.entries(ABLASI)) console.log('  ', n, persen(ukur(P, p), P.length));
  console.log('   tidak cocok:', beda.map(([a, k, y]) => `${a}+${k}: korpus ${y}, mesin ${bentuk(a, k).hasil}`).join('; '));
  const S = P.filter((r) => bentuk(r[0], r[1]).hasil === r[2]).map((r) => [bentukSalah(r[0], r[1]), r[2]]).filter((r) => r[0]);
  const lolos = S.filter(([x, y]) => { const r = periksa(x); return !(r.status === 'koreksi' && [r, ...(r.lain || [])].some((z) => z.kata === y)); });
  console.log('   bentuk salah buatan tertangkap:', persen(S.length - lolos.length, S.length), rinci ? lolos.map((x) => x[0] + ':' + periksa(x[0]).status).join(' ') : '');
  const h = {}; for (const w of kata) (h[periksa(w).status] ??= []).push(w);
  console.log('   kata unik berawal me/pe', kata.size, 'dijawab', persen(kata.size - (h.tidakdikenal?.length || 0), kata.size), Object.fromEntries(Object.entries(h).map(([k, v]) => [k, v.length])));
  if (rinci) { console.log('   koreksi:', (h.koreksi || []).map((w) => w + '->' + periksa(w).kata).join(' ')); console.log('   tidak dikenal:', (h.tidakdikenal || []).join(' ')); }
}
