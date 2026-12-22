import test from 'node:test';
import assert from 'node:assert/strict';
import { bentuk } from '../mesin/automata.js';
import { buatPemeriksa } from '../mesin/periksa.js';
import { kamusUji, bentukSalah } from './bantu.mjs';
import { ACUAN } from '../data/acuan.js';
const kamus = kamusUji(), periksa = buatPemeriksa(kamus);

test('203 pasangan acuan terbentuk tepat', () => {
  for (const [a, k, y] of ACUAN) assert.equal(bentuk(a, k).hasil, y);
});
test('203 bentuk baku tidak dituduh salah', () => {
  const salah = ACUAN.filter((r) => periksa(r[2]).status === 'koreksi').map((r) => r[2]);
  assert.deepEqual(salah, []);
});
test('dua vokal berurutan tetap dua suku kata', () => {
  for (const [k, y] of [['raih', 'meraih'], ['naik', 'menaik'], ['air', 'mengair'], ['daur', 'mendaur']]) assert.equal(bentuk('meN', k).hasil, y);
  assert.equal(bentuk('peN', 'main').hasil, 'pemain');
  assert.equal(bentuk('meN', 'klaim').hasil, 'mengeklaim'); // KBBI
});
test('jejak FST B berakhir di qF dan sama dengan hasil', () => {
  for (const [a, k, y] of ACUAN) {
    const j = bentuk(a, k).jejak.b;
    assert.equal(j.at(-1).tujuan, 'qF');
    assert.equal(j.map((t) => (t.tulis === 'ε' ? '' : t.tulis)).join(''), y);
  }
});
test('bentuk salah sistematis tertangkap', () => {
  const S = ACUAN.map(([a, k, y]) => [bentukSalah(a, k), y]).filter((r) => r[0]);
  const lolos = S.filter(([x, y]) => { const r = periksa(x); return !(r.status === 'koreksi' && [r, ...(r.lain || [])].some((z) => z.kata === y)); });
  console.log('tertangkap', S.length - lolos.length, 'dari', S.length, '| lolos:', lolos.map((r) => r[0] + ' ' + periksa(r[0]).status).join(', '));
  assert.ok(lolos.length <= 4);
});
test('koreksi yang diharapkan', () => {
  const H = { mempesona: 'memesona', mempengaruhi: 'memengaruhi', mensukseskan: 'menyukseskan', menterjemahkan: 'menerjemahkan', mentaati: 'menaati', mengkomunikasikan: 'mengomunikasikan', memrogram: 'memprogram', pemprogram: 'pemrogram', mengritik: 'mengkritik', menraktir: 'mentraktir', mencat: 'mengecat', membom: 'mengebom', menelpon: 'menelepon', menghayal: 'mengkhayal', menunjukan: 'menunjukkan', mempedulikan: 'memedulikan', merespon: 'merespons', mengklaim: 'mengeklaim', pengrajin: 'perajin' };
  for (const [x, y] of Object.entries(H)) { const r = periksa(x); assert.equal(r.status + ' ' + r.kata, 'koreksi ' + y, x); }
});
test('kata benar dengan akhiran dan awalan bertumpuk', () => {
  for (const w of 'mengirimkan menuliskan mempelajari memperbaiki penulisan pembelajaran pengiriman menggunakan menyetujui mempekerjakan memberlakukan pemberdayaan mengetahui menyanyikan membacanya'.split(' ')) assert.ok(['sesuai', 'khusus'].includes(periksa(w).status), w + ' ' + periksa(w).status);
});
test('kata di luar cakupan tidak divonis salah', () => {
  for (const w of 'petani pekerja peserta merah meja pertanian sekolah meubel perjalanannya blorkum'.split(' ')) assert.notEqual(periksa(w).status, 'koreksi', w);
  for (const w of ['mengkaji', 'mengaji', 'mempunyai']) assert.equal(periksa(w).status, 'konteks');
  assert.equal(periksa('membloringkan').status, 'tidakdikenal');
  assert.equal(periksa('dua kata').status, 'tidaksah');
});
test('kamus automata sama dengan daftar kata', () => {
  assert.ok(kamus.ada('program') && kamus.ada('khayal') && !kamus.ada('programx') && !kamus.ada('khay'));
  assert.ok(kamus.jumlahKeadaan < kamus.jumlahKata);
});
