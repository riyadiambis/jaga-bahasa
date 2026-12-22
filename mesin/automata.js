// Mesin pembentuk kata meN- dan peN-.
// Tiga automata berurutan: DFA (jumlah vokal) -> FST A (pilih awalan) -> FST B (tulis kata).
// Tidak ada pencarian kata di sini. Kamus hanya dipakai di periksa.js.

export const VERSI = '6.1';
const ABC = [...'abcdefghijklmnopqrstuvwxyz'];
const vokal = (x) => 'aiueo'.includes(x);

// Kata yang menyimpang dari kaidah umum.
const KHUSUS = new Map([
  ['meN:pertinggi', 'PER'], ['meN:pertegas', 'PER'], ['meN:perdalam', 'PER'],
  ['meN:peroleh', 'PER'], ['meN:perhatikan', 'PER'],
  // ai pada klaim dibaca satu bunyi. KBBI: mengeklaim.
  ['meN:klaim', 'ONE'], ['peN:klaim', 'ONE'],
]);

const DFA = new Map(), A = new Map(), B = new Map();
function panah(mesin, asal, baca, tujuan, tulis = []) {
  const kunci = asal + '|' + baca;
  if (mesin.has(kunci)) throw Error('Transisi ganda: ' + kunci);
  mesin.set(kunci, [tujuan, tulis]);
}

// DFA: D0 belum ada vokal, D1 satu vokal, D2 dua vokal atau lebih.
// Versi 5 menggabungkan ai, au, ei, oi jadi satu, sehingga raih dianggap bersuku satu.
for (const x of ABC) {
  panah(DFA, 'D0', x, vokal(x) ? 'D1' : 'D0');
  panah(DFA, 'D1', x, vokal(x) ? 'D2' : 'D1');
  panah(DFA, 'D2', x, 'D2');
}

// FST A: membaca kelas dan dua huruf awal, lalu menulis penanda L(awalan) atau T(awalan).
// L = huruf awal luluh, T = huruf awal tetap.
for (const x of [...ABC, '#']) {
  panah(A, 'salin', x, x === '#' ? 'akhir' : 'salin', [x]);
  panah(B, 'qS', x, x === '#' ? 'qF' : 'qS', x === '#' ? [] : [x]);
  if ('kpts'.includes(x)) panah(B, 'qL', x, 'qS');
}
for (const awalan of ['meN', 'peN']) {
  const akar = awalan.slice(0, 2);
  for (const n of ['', 'm', 'n', 'ny', 'ng', 'nge']) {
    for (const op of ['T', 'L']) panah(B, 'q0', `${op}(${akar + n})`, op === 'L' ? 'qL' : 'qS', [akar + n]);
  }
  for (const kelas of ['ONE', 'MANY', ...(awalan === 'meN' ? ['PER'] : [])]) {
    const q1 = awalan + '/' + kelas;
    panah(A, 'awal', q1, q1);
    for (const x of ABC) {
      const q2 = q1 + '/' + x;
      panah(A, q1, x, q2);
      for (const y of [...ABC, '#']) {
        const satuSuku = kelas === 'ONE' && !(x === 's' && y !== '#' && !vokal(y));
        // k, p, t, s luluh di depan vokal. Pada peN-, p juga luluh di depan r: pemrogram, pemrosesan, pemrakarsa.
        const luluh = kelas === 'MANY' && (('kpts'.includes(x) && vokal(y)) || (awalan === 'peN' && x === 'p' && y === 'r'));
        const nasal = satuSuku ? 'nge' : vokal(x) || 'ghkqx'.includes(x) ? 'ng' : 'pbfv'.includes(x) ? 'm'
          : x === 's' && luluh ? 'ny' : 'stcdjz'.includes(x) ? 'n' : '';
        panah(A, q2, y, y === '#' ? 'akhir' : 'salin', [`${luluh ? 'L' : 'T'}(${akar + nasal})`, x, y]);
      }
    }
  }
}

export function jalankan(mesin, keadaan, pita) {
  const jejak = [], keluar = [];
  for (const baca of pita) {
    const t = mesin.get(keadaan + '|' + baca);
    if (!t) throw Error('Transisi tidak tersedia: ' + keadaan + '|' + baca);
    jejak.push({ asal: keadaan, baca, tulis: t[1].join(' ') || 'ε', tujuan: t[0] });
    keluar.push(...t[1]);
    keadaan = t[0];
  }
  return { keadaan, keluar, jejak };
}

// Bentuk satu kata. pilihan dipakai uji ablasi: tanpaDFA, tanpaKhusus, tanpaLuluh.
export function bentuk(awalan, dasar, pilihan = {}) {
  dasar = dasar.trim().toLowerCase();
  if (!/^[a-z]+$/.test(dasar) || !['meN', 'peN'].includes(awalan)) throw Error('Masukan tidak sah');
  const dfa = jalankan(DFA, 'D0', dasar);
  const khusus = !pilihan.tanpaKhusus && KHUSUS.get(awalan + ':' + dasar);
  const kelas = khusus || (!pilihan.tanpaDFA && dfa.keadaan === 'D1' ? 'ONE' : 'MANY');
  const a = jalankan(A, 'awal', [awalan + '/' + kelas, ...dasar, '#']);
  if (pilihan.tanpaLuluh) a.keluar[0] = 'T' + a.keluar[0].slice(1);
  const penanda = a.keluar[0];
  const b = jalankan(B, 'q0', a.keluar);
  const luluh = penanda[0] === 'L';
  const kaidah = khusus && khusus !== 'ONE' ? 'khusus' : luluh && !vokal(dasar[1]) ? 'pr' : kelas === 'ONE' && penanda.includes('nge') ? 'satu'
    : luluh ? 'luluh' : dasar.length > 1 && !vokal(dasar[0]) && !vokal(dasar[1]) && !/^(ng|ny|sy|kh)/.test(dasar) ? 'gugus' : 'tetap';
  return {
    hasil: b.keluar.join(''), awalan, dasar, kelas, penanda, luluh, kaidah,
    alomorf: penanda.slice(2, -1), sisa: luluh ? dasar.slice(1) : dasar,
    jejak: { dfa: dfa.jejak, a: a.jejak, b: b.jejak }, vokal: dfa.keadaan,
  };
}

export const ukuran = () => ({ dfa: 3, transisiDFA: DFA.size, transisiA: A.size, transisiB: B.size });
