// Pemeriksa: membaca kata jadi dari belakang ke depan proses pembentukan.
// Awalan dilepas, huruf yang mungkin luluh dicoba lagi, lalu dicocokkan dengan automata kamus.
// Setiap calon dibentuk ulang oleh mesin. Vonis hanya diberikan kalau kata dasarnya dikenal.
import { bentuk } from './automata.js';

const ALOMORF = [];
for (const awalan of ['meN', 'peN']) for (const n of ['nge', 'ng', 'ny', 'n', 'm', '']) ALOMORF.push([awalan, awalan.slice(0, 2) + n]);
const AKHIRAN = { meN: ['', 'kan', 'i'], peN: ['', 'an'] };
const KLITIK = ['nya', 'lah', 'kah', 'pun', 'ku', 'mu'];

// Kesalahan yang kata dasarnya tidak bisa ditelusuri dari bentuknya.
const KELIRU = {
  menelpon: ['meN', 'telepon'], mengarap: ['meN', 'garap'], menghayal: ['meN', 'khayal'],
  mengordinasi: ['meN', 'koordinasi'], mengkordinasi: ['meN', 'koordinasi'],
  merespon: ['meN', 'respons'], menganalisa: ['meN', 'analisis'], menganalisir: ['meN', 'analisis'],
};
// Kata yang jawabannya bergantung pada kalimat atau menyimpang dari kaidah umum.
const KONTEKS = {
  mengkaji: 'Dari kata kaji. Mengkaji berarti meneliti, mengaji berarti membaca Alquran.',
  mengaji: 'Dari kata kaji. Mengaji berarti membaca Alquran, mengkaji berarti meneliti.',
  pengkajian: 'Dari kata kaji dengan arti meneliti. Huruf k dipertahankan.',
  pengajian: 'Dari kata kaji dengan arti membaca Alquran. Huruf k luluh.',
  mempunyai: 'Bentuk bakunya memang mempunyai. Huruf p pada punya tidak luluh.',
  mempunya: 'Bentuk yang lazim ialah mempunyai, dengan akhiran -i.',
};
const TETAP_SAH = new Set(['mengetahui', 'pengetahuan', 'mengemukakan', 'mengesampingkan', 'mengenyampingkan', 'mengebumikan', 'mengedepankan', 'mengeluarkan', 'pengeluaran', 'mengejawantahkan']);

// Berawal me atau pe, tetapi bukan kata berimbuhan meN-/peN-.
const BUKAN_IMBUHAN = new Set(['meubel', 'mentri', 'pentungan', 'perangko', 'pennon', 'meskipun', 'merinci', 'perinci']);
// Awalan bertumpuk: per- dan ber- bebas, pel- dan bel- hanya pada ajar, pe- hanya pada kerja.
const TUMPUK = { mem: [['per'], ['ber'], ['pel', 'ajar'], ['bel', 'ajar'], ['pe', 'kerja']], pem: [['ber'], ['bel', 'ajar']] };

// Dua kata dasar bisa menghasilkan bentuk yang sama: mengubah dari ubah atau kubah.
// Yang dipilih kata yang lebih sering muncul. Daftar ini untuk pasangan yang frekuensinya sama atau menyesatkan.
const UTAMA = new Set(['saring', 'kurung', 'koyak', 'nukil', 'kupas', 'aku', 'mohon', 'minta', 'kawal', 'awas', 'tuai', 'operasi', 'berangkat']);

export function buatPemeriksa(kamus, frekuensi = new Map()) {
  const sering = (d) => (frekuensi.get(d) || 0) + (UTAMA.has(d) ? 1e6 : 0);
  const { akar, maju } = kamus;

  // Telusuri kamus mulai dari keadaan q, terima bila sisanya kosong atau berupa akhiran.
  function telusur(q, awal, sisa, akhiran, simpan) {
    let kata = awal;
    for (let i = 0; q; i++) {
      if (q.t && kata.length > 1 && akhiran.includes(sisa.slice(i))) simpan(kata, sisa.slice(i));
      if (i >= sisa.length) break;
      kata += sisa[i]; q = q.n.get(sisa[i]);
    }
  }

  function calon(w) {
    const sah = [], keliru = [];
    for (const [awalan, alo] of ALOMORF) {
      if (!w.startsWith(alo)) continue;
      const sisa = w.slice(alo.length);
      const uji = (disisip) => (dasar, akhir) => {
        if (dasar.length < 3 && !(alo.endsWith('nge') && dasar.length > 1)) return;
        const b = bentuk(awalan, dasar), c = { ...b, akhiran: akhir, kata: b.hasil + akhir };
        if (c.kata === w) sah.push(c);
        else if (/[mng]$/.test(alo) && !disisip && /^[aiueo]/.test(dasar)) return;
        // Huruf sisipan hanya dianggap keliru pada gugus konsonan: memrogram, mengritik.
        else if (!disisip || !/^[aiueo]/.test(dasar[1])) keliru.push({ ...c, sisip: disisip });
      };
      telusur(akar, '', sisa, AKHIRAN[awalan], uji(false));
      for (const h of 'kpts') telusur(maju(akar, h), h, sisa, AKHIRAN[awalan], uji(true));
      // Awalan bertumpuk memper- dan member-: per- dan ber- dilewati lalu kata dasarnya dicari.
      for (const [dua, hanya] of TUMPUK[alo] || []) {
        if (sisa.startsWith(dua)) telusur(akar, '', sisa.slice(dua.length), AKHIRAN[awalan], (dasar, akhir) => {
          if (dasar.length > 2 && (!hanya || dasar === hanya)) sah.push({ awalan, dasar: dua + dasar, akhiran: akhir, kata: w, alomorf: alo, sisa: dua + dasar, luluh: false, kaidah: 'tumpuk', hasil: alo + dua + dasar, tumpuk: dua });
        });
      }
      // meN- tidak berpasangan dengan -an: menunjukan seharusnya menunjukkan.
      if (awalan === 'meN' && w.endsWith('an')) for (const h of ['', ...'kpts']) telusur(h ? maju(akar, h) : akar, h, sisa, ['an'], (dasar) => {
        const b = bentuk('meN', dasar);
        if (dasar.length > 3 && b.hasil + 'an' === w) keliru.push({ ...b, akhiran: 'kan', kata: b.hasil + 'kan', sisip: true, akhiranKeliru: true });
      });
    }
    const nyata = (c) => (c.tumpuk ? c.dasar.slice(c.tumpuk.length) : c.dasar);
    // Kalau seri: m, n, ny dibaca sebagai p, t, s yang luluh, sedangkan vokal dibaca apa adanya.
    const seri = (c) => (c.luluh ? (c.dasar[0] === 'k' ? 0 : 1) : 0.5);
    const urut = (x, y) => sering(nyata(y)) - sering(nyata(x)) || seri(y) - seri(x) || y.dasar.length - x.dasar.length;
    return { sah: sah.sort(urut), keliru: keliru.sort((x, y) => x.sisip - y.sisip || urut(x, y)) };
  }

  const tanpaNasal = (w) => {
    if (!w.startsWith('pe')) return '';
    let ketemu = '';
    for (const s of [w.slice(2), w[2] === 'r' ? w.slice(3) : '', w.startsWith('pelajar') ? 'ajar' + w.slice(7) : '']) {
      if (s) telusur(akar, '', s, ['', 'an'], (d) => { if (d.length > 2 && (!ketemu || sering(d) > sering(ketemu))) ketemu = d; });
    }
    return ketemu;
  };

  function inti(w) {
    if (KONTEKS[w]) return { status: 'konteks', catatan: KONTEKS[w] };
    if (KELIRU[w]) { const b = bentuk(...KELIRU[w]); return { status: 'koreksi', ...b, akhiran: '', kata: b.hasil }; }
    if (BUKAN_IMBUHAN.has(w)) return { status: 'luar', catatan: 'Kata ini utuh, bukan gabungan awalan meN- atau peN-.' };
    if (kamus.ada(w)) return { status: 'dasar', bentuk: ['meN', 'peN'].map((a) => ({ ...bentuk(a, w), akhiran: '' })) };
    if (TETAP_SAH.has(w)) return { status: 'khusus', catatan: 'Bentuk ini sudah baku, tetapi awalannya bertumpuk dengan ke-.' };
    if (!/^(me|pe)/.test(w)) return { status: 'luar', catatan: 'Kata ini tidak berawalan meN- atau peN-.' };
    const { sah, keliru } = calon(w);
    const lain = tanpaNasal(w);
    // perubahan berasal dari per- + ubah, bukan peN- + rubah.
    const bukan = lain && (!sah.length || (sah[0].alomorf === 'pe' && sering(lain) > sering(sah[0].dasar)));
    if (sah.length && !bukan) return { status: 'sesuai', ...sah[0], lain: sah.slice(1) };
    if (bukan) return { status: 'luar', catatan: 'Awalannya pe- atau per-, bukan peN-. Tidak ada huruf yang berubah.' };
    if (keliru.length) return { status: 'koreksi', ...keliru[0], lain: keliru.slice(1) };
    return null;
  }

  return function periksa(masukan) {
    const kata = String(masukan).trim().toLowerCase();
    if (!/^[a-z]{2,40}$/.test(kata)) return { masukan: kata, status: 'tidaksah' };
    let r = inti(kata);
    if (!r || r.status === 'luar') for (const k of KLITIK) {
      if (kata.length < k.length + 5 || !kata.endsWith(k)) continue;
      const s = inti(kata.slice(0, -k.length));
      if (s && ['dasar', 'luar'].includes(s.status) && ['nya', 'lah', 'kah', 'pun'].includes(k) && !r) r = { status: 'luar', catatan: 'Kata ini tidak memakai awalan meN- atau peN-.' };
      if (s && ['sesuai', 'koreksi', 'khusus'].includes(s.status)) { r = { ...s, kata: (s.kata || kata.slice(0, -k.length)) + k, klitik: k }; break; }
    }
    return { masukan: kata, ...(r || { status: 'tidakdikenal' }) };
  };
}
