import fs from 'node:fs';
import { buatKamus } from '../mesin/kamus.js';
import { bentuk } from '../mesin/automata.js';
const baca = (f) => fs.readFileSync(new URL('../data/' + f + '.txt', import.meta.url), 'utf8').split('\n').filter(Boolean);
export const frekuensiUji = () => new Map(baca('frekuensi').map((b) => b.split(' ')).map(([w, n]) => [w, +n]));
export const kamusUji = () => buatKamus([...baca('kata-dasar'), ...baca('tambahan')]);
// Kesalahan yang umum: huruf yang harusnya luluh tetap ditulis, atau menge-/penge- dilupakan.
export function bentukSalah(awalan, dasar) {
  const b = bentuk(awalan, dasar), h = dasar[0], a = awalan.slice(0, 2);
  const n = 'bpfv'.includes(h) ? 'm' : 'kghaiueo'.includes(h) ? 'ng' : 'lrmnwy'.includes(h) ? '' : 'n';
  const x = b.luluh || b.kaidah === 'satu' ? a + n + dasar : null;
  return x === b.hasil ? null : x;
}
