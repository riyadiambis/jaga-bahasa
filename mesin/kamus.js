// Kamus kata dasar sebagai automata: tiap huruf satu transisi, tiap kata berakhir di keadaan terima.
// Akhiran kata yang sama digabung (DFA minimal), jadi jumlah keadaannya jauh lebih sedikit daripada jumlah huruf.

export function buatKamus(daftar) {
  const kata = [...new Set(daftar)].sort();
  const akar = { t: false, n: new Map(), id: 0 };
  const tetap = new Map();
  let nomor = 1, jalur = [], sebelumnya = '';
  const tanda = (q) => (q.t ? '1' : '0') + [...q.n].map(([c, r]) => c + r.id).join();
  const rapikan = (sampai) => {
    while (jalur.length > sampai) {
      const [induk, c, anak] = jalur.pop(), s = tanda(anak), sama = tetap.get(s);
      if (sama) induk.n.set(c, sama); else tetap.set(s, anak);
    }
  };
  for (const w of kata) {
    let p = 0;
    while (p < w.length && w[p] === sebelumnya[p]) p++;
    rapikan(p);
    let q = jalur.length ? jalur[jalur.length - 1][2] : akar;
    for (const c of w.slice(p)) {
      const r = { t: false, n: new Map(), id: nomor++ };
      q.n.set(c, r); jalur.push([q, c, r]); q = r;
    }
    q.t = true; sebelumnya = w;
  }
  rapikan(0);
  const maju = (q, s) => { for (const c of s) { q = q && q.n.get(c); } return q; };
  return {
    akar, maju,
    ada: (w) => !!maju(akar, w)?.t,
    jumlahKata: kata.length, jumlahKeadaan: tetap.size + 1,
  };
}
