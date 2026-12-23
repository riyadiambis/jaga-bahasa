import { bentuk, VERSI } from '../mesin/automata.js';
import { buatKamus } from '../mesin/kamus.js';
import { buatPemeriksa } from '../mesin/periksa.js';
import { ACUAN } from '../data/acuan.js';
import { aman, ikon, logo, kue, KAIDAH, PENDEK, sebab, susun, kereta, graf, tabelJejak, ucapan } from './bagian.js';
import { baca, simpan, catatKata, catatSoal, ringkas, tanggal, hapusSemua } from './simpan.js';

const $ = (s, el = document) => el.querySelector(s);
const layar = $('#layar'), menu = $('#menu'), lembar = $('#lembar'), kabar = $('#kabar');
const KBBI = (w) => `https://kbbi.kemendikdasmen.go.id/entri/${encodeURIComponent(w)}`;
const CONTOH_TEKS = 'Pemandangan pantai itu sangat mempesona. Panitia sudah menelpon guru dan mengkonsumsi makanan yang dibawa siswa. Tim kami juga mensurvei desa dan mencat pagar sekolah.\n\nPekan depan guru akan mengkaji naskah lama. Siswa belajar menulis ringkasan dan mengutip sumber dengan benar.';
const CONTOH_KELAS = 'program, meN, memprogram\nprogram, peN, pemprogram\npesona, meN, mempesona\ntik, meN, mengetik';
let kamus, periksa;

// ---------- alat kecil ----------
let hitungKabar;
function beriKabar(teks, urung) {
  clearTimeout(hitungKabar);
  kabar.innerHTML = `<span>${aman(teks)}</span>${urung ? '<button type="button">Urungkan</button>' : ''}`;
  kabar.hidden = false;
  if (urung) $('button', kabar).onclick = () => { kabar.hidden = true; urung(); };
  hitungKabar = setTimeout(() => { kabar.hidden = true; }, 6000);
}
async function salinTeks(t) {
  try { await navigator.clipboard.writeText(t); return true; } catch {
    const k = document.createElement('textarea'); k.value = t; document.body.append(k); k.select();
    const ok = document.execCommand('copy'); k.remove(); return ok;
  }
}
const pergi = (h) => { if (location.hash === '#' + h) tampil(); else location.hash = h; };
const acak = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const cari = (id, label, warna, isi = '') => `<form class="cari" data-cari role="search"><label class="sr" for="${id}">${label}</label><input id="${id}" name="kata" value="${aman(isi)}" placeholder="Ketik satu kata" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="search" maxlength="40"><button class="bulat ${warna}" aria-label="Periksa kata">${ikon('kata')}</button></form>`;
const STATUS = {
  sesuai: ['Sesuai', '--ok'], khusus: ['Sesuai', '--ok'], koreksi: ['Perlu koreksi', '--no'], dasar: ['Kata dasar', '--info'],
  konteks: ['Lihat konteks', '--info'], luar: ['Bukan meN-/peN-', '--info'], tidakdikenal: ['Belum dikenali', '--info'], tidaksah: ['Satu kata saja', '--info'],
};
const cap = (s) => `<span class="cap" style="background:var(${STATUS[s][1]});color:var(${STATUS[s][1]}-teks)">${STATUS[s][0]}</span>`;

// ---------- pembuka ----------
function sambut() {
  return `<section class="sambut laut"><div class="merek"><div class="kue tumbuh" style="width:104px;height:104px">${kue('#14283f', 9)}<span>${logo(58, '#3d7ab5')}</span></div><h1>JAGA Bahasa</h1><p>Imbuhan tepat, kaidahnya paham.</p></div>
  <div class="dermaga">${kereta(bentuk('meN', 'pesona'))}<div class="jembatan"></div><div class="dasar"><a class="tbl kuning" href="#kenalan">Mulai</a><button class="tbl polos" data-aksi="lewati">Langsung ke beranda</button></div></div></section>`;
}
const KENAL = [
  ['Ketik satu kata', 'Kata dasar atau kata jadi, dua-duanya bisa. Bentuk bakunya langsung muncul.', 'cek', '#fbdcd4'],
  ['Lihat huruf yang luluh', 'Awalan jadi lokomotif, huruf jadi gerbong. Huruf yang luluh jatuh ke laut.', 'mesin', '#cfe3ec'],
  ['Berlatih sampai hafal', 'Kerjakan soal singkat, lalu lihat kaidah mana yang masih lemah.', 'latihan', '#dcd8f5'],
];
let halaman = 0;
function kenalan() {
  const [j, t, g, w] = KENAL[halaman];
  return `<section class="kenal" style="background:${w}"><div style="text-align:right"><button class="tbl polos kecil" style="display:inline-flex" data-aksi="lewati">Lewati</button></div><div class="kue tumbuh">${kue('#fff', 12, 3)}<img src="gambar/${g}.webp" alt=""></div><h1>${j}</h1><p>${t}</p><div class="baris" style="margin-top:18px"><div class="titik" aria-label="Halaman ${halaman + 1} dari 3" role="img">${KENAL.map((_, i) => `<i class="${i === halaman ? 'on' : ''}"></i>`).join('')}</div><button class="tbl kecil" style="min-height:58px;padding:0 26px" data-aksi="kenal">${halaman === 2 ? 'Mulai' : 'Lanjut'}${ikon('panah')}</button></div></section>`;
}

// ---------- beranda ----------
function beranda() {
  const hariKe = Math.floor(Date.now() / 864e5), h = ACUAN[(hariKe * 37) % ACUAN.length], b = bentuk(h[0], h[1]), r = ringkas(), p = r.persen ?? 0;
  const kd = [['K, P, S, T luluh', 'meN', 'pukul', '#14283f', '#fff', '32px 32px 10px 32px'], ['Gugus konsonan utuh', 'meN', 'kritik', '#cfe6e9', '#0f474e', '32px'], ['Satu suku kata', 'meN', 'cat', '#c04a33', '#fff', '10px 32px 32px 32px'], ['Huruf lain tetap', 'meN', 'unduh', '#ffe9b5', '#14283f', '32px'], ['PR luluh pada peN-', 'peN', 'proses', '#dcd8f5', '#2b2560', '32px 10px 32px 32px']];
  const riw = baca('riwayat');
  return `<section class="kol"><header class="kepala"><div class="baris"><div style="display:flex;align-items:center;gap:10px;font:700 1.12rem var(--judul)">${logo()}JAGA Bahasa</div><a class="bulat" href="#tentang" aria-label="Tentang dan hasil riset">${ikon('info')}</a></div><h1 style="margin:20px 0 18px;font-size:2.25rem">Kata apa yang<br>bikin kamu ragu?</h1>${cari('b1', 'Kata yang mau dicek', 'kuning')}</header>
  <div class="lembaran"><div class="pintas">${[['kata', 'cek', 'Cek kata', '--mawar'], ['teks', 'teks', 'Teks', '--kuning-muda'], ['kelas', 'kelas', 'Kelas', '--daun'], ['latihan', 'latihan', 'Latihan', '--ungu']].map(([k, g, t, w]) => `<a href="#${k}"><span style="background:var(${w})"><img src="gambar/${g}.webp" alt=""></span>${t}</a>`).join('')}</div>
  <div class="bento"><a class="hari" href="#kata/${h[2]}"><span class="baris">Kata hari ini<span class="bulat kuning" style="width:40px;height:40px">${ikon('atas', 20)}</span></span><b>${h[2]}</b>${susun(b)}<p>${sebab(b)}</p></a>
  <a class="ajak" href="#latihan"><b>Latihan</b>Soal singkat<img src="gambar/loko.webp" alt=""></a>
  <a class="cincin" href="#kemajuan"><span><svg viewBox="0 0 62 62" aria-hidden="true"><circle cx="31" cy="31" r="26" fill="none" stroke="#dbe7ed" stroke-width="8"/>${p ? `<circle cx="31" cy="31" r="26" fill="none" stroke="#1f8078" stroke-width="8" stroke-linecap="round" stroke-dasharray="${(163.4 * p / 100).toFixed(1)} 164" transform="rotate(-90 31 31)"/>` : ''}</svg><b style="position:relative">${r.persen === null ? '–' : p + '%'}</b></span>${r.persen === null ? 'Belum ada latihan' : 'Tepat<br>pekan ini'}</a></div>
  <h2 class="judulan">Lima kaidah</h2><div class="geser">${kd.map(([n, a, k, bg, w, rd]) => { const z = bentuk(a, k); return `<a class="kaidah" href="#kata/${z.hasil}" style="background:${bg};color:${w};border-radius:${rd}"><span>${n}</span><span><small>${a}- + ${k}</small><b>${z.hasil}</b></span></a>`; }).join('')}</div>
  <h2 class="judulan" style="margin-bottom:4px">${riw.length ? 'Terakhir dicek' : 'Coba kata ini'}</h2><div class="riwayat">${(riw.length ? riw : ['mempesona', 'mempengaruhi', 'mencat', 'memprogram']).map((w) => { const z = periksa(w), v = STATUS[z.status][1]; return `<a href="#kata/${w}"><i style="background:var(${v});color:var(${v}-teks)">${w[0]}</i><span>${w}</span><small style="color:var(${v}-teks)">${z.status === 'koreksi' ? z.kata : STATUS[z.status][0]}</small></a>`; }).join('')}</div></div></section>`;
}

// ---------- kata ----------
let K = null, tabKata = 'susun', langkah = 0, putar = 0;
const LAIN = ['mempengaruhi', 'program', 'mencat', 'mengkritik', 'mensukseskan', 'penulisan', 'mengkaji', 'unduh'];
function siapkanKata(w) {
  const r = periksa(w); let c = null, pilihan = null;
  if (r.status === 'dasar') { pilihan = r.bentuk; c = r.bentuk[0]; } else if (r.dasar) c = r;
  K = { w, r, c, pilihan }; langkah = 0; henti();
  if (r.status !== 'tidaksah') catatKata(w);
}
function kata(w) {
  if (w && (!K || K.w !== w)) siapkanKata(w);
  if (!K) siapkanKata('mempesona');
  const { r, c } = K;
  return `<section class="kata kol"><div class="adegan laut">${cari('k1', 'Kata yang mau dibedah', 'gelap', K.w)}<div id="kereta">${c ? kereta(c) : ''}</div><div class="jembatan"></div><div id="tetes">${tetes()}</div></div><div class="lembaran" id="isiKata">${isiKata()}</div></section>`;
}
const tetes = () => (K.c?.luluh ? `<div class="tetes"><img src="gambar/tetes.webp" alt=""><span>${K.c.dasar[0]}</span></div>` : '');
function isiKata() {
  const { r, c, w } = K;
  if (!c) {
    const isi = {
      konteks: [w, r.catatan], khusus: [w, r.catatan], luar: [w, r.catatan],
      tidakdikenal: [w, 'Kata dasarnya belum ada di kamus aplikasi, jadi aku tidak bisa menilai benar atau salahnya. Coba ketik kata dasarnya, atau cek di KBBI.'],
      tidaksah: ['Satu kata saja', 'Ketik satu kata tanpa spasi, angka, atau tanda baca. Untuk kalimat, pakai Periksa teks.'],
    }[r.status];
    return `<div class="baris"><h1 style="--p:${(isi[0] || '').length + 2}">${aman(isi[0] || 'Kosong')}</h1>${r.status === 'tidaksah' ? '' : cap(r.status)}</div><p class="sebab">${isi[1]}</p>${r.status === 'tidaksah' ? '<a class="tbl lembut" href="#teks">Buka Periksa teks</a>' : `<a class="tbl lembut" href="${KBBI(w)}" target="_blank" rel="noopener">Buka di KBBI</a>`}<h2 class="judulan">Kata lain</h2>${kataLain()}`;
  }
  const jadi = c.kata || c.hasil, acuan = ACUAN.some((x) => x[1] === c.dasar && x[0] === c.awalan);
  return `<div class="baris"><h1 style="--p:${jadi.length + 2}">${jadi}</h1>${cap(r.status)}</div><p class="sebab">${r.status === 'koreksi' ? `Bukan <s>${w}</s>. ` : ''}${sebab(c)}</p>
  ${K.pilihan ? `<div class="cip" style="margin-bottom:16px">${K.pilihan.map((p, i) => `<button data-aksi="awalan" data-i="${i}" aria-pressed="${p === c}">${p.awalan}-</button>`).join('')}</div>` : ''}
  <div class="tab">${[['susun', 'Susunan'], ['jejak', 'Jejak mesin'], ['lain', 'Kata lain']].map(([k, t]) => `<button data-aksi="tab" data-k="${k}" aria-pressed="${tabKata === k}">${t}</button>`).join('')}</div>
  <div id="panel">${panel(acuan)}</div>`;
}
const kataLain = () => `<div class="cip">${LAIN.map((x) => `<a href="#kata/${x}">${x}</a>`).join('')}</div>`;
function panel() {
  const { c, r } = K;
  if (tabKata === 'lain') return kataLain();
  if (tabKata === 'jejak') return jejak();
  const acuan = ACUAN.some((x) => x[1] === c.dasar && x[0] === c.awalan), lain = [...new Set((r.lain || []).map((x) => x.kata).filter((x) => x && x !== c.kata))].slice(0, 3);
  return `<div class="kotak" style="--p:${(c.kata || c.hasil).length + (c.luluh ? 4.5 : 3) + (c.akhiran ? 1 : 0) + (c.klitik ? 1 : 0)}">${susun(c)}<div class="dua"><div><small>Kata dasar</small><b>${c.tumpuk ? c.dasar.slice(c.tumpuk.length) : c.dasar}</b></div><div><small>Awalan</small><b>${c.tumpuk ? `${c.awalan}- dan ${c.tumpuk}-` : `${c.awalan}- jadi ${c.alomorf}-`}</b></div>${c.akhiran || c.klitik ? `<div><small>Akhiran</small><b>-${[c.akhiran, c.klitik].filter(Boolean).join(', -')}</b></div>` : ''}</div></div>
  <div class="aturan"><span>${c.akhiranKeliru ? 'Pasangan akhiran' : KAIDAH[c.kaidah]}</span><a class="bulat gelap" href="#latihan" aria-label="Latih kaidah ini">${ikon('atas')}</a></div>
  ${lain.length && r.status === 'koreksi' ? `<p style="margin-top:14px">Bisa juga maksudmu ${lain.map((x) => `<a href="#kata/${x}">${x}</a>`).join(' atau ')}.</p>` : ''}
  ${r.status === 'dasar' && !acuan ? `<p class="redup" style="margin-top:14px">Bentuk ini hasil kaidah. Belum tentu katanya lazim dipakai, jadi cek dulu di KBBI.</p>` : ''}
  <div class="berdua" style="margin-top:14px"><button class="tbl lembut" data-aksi="salinKata">${ikon('salin', 20)}Salin kata</button><a class="tbl lembut" href="${KBBI(c.kata || c.hasil)}" target="_blank" rel="noopener">Cek KBBI</a></div>`;
}
function jejak() {
  const { c } = K;
  if (!c.jejak) return `<p>Kata ini memakai dua awalan, meN- atau peN- lalu ${c.tumpuk}-. Mesin mencocokkan kata dasarnya di kamus tanpa mengubah huruf awal.</p>`;
  const j = c.jejak.b, akhir = langkah === j.length, tulis = j.slice(0, langkah).map((t) => (t.tulis === 'ε' ? '' : t.tulis)).join('');
  return `<div class="tahap"><div><small>1. DFA</small><b>${c.vokal === 'D1' ? '1 vokal' : c.vokal === 'D2' ? '2+ vokal' : 'tanpa vokal'}</b></div><div><small>2. FST A</small><b>${c.penanda}</b></div><div class="aktif"><small>3. FST B</small><b>${akhir ? c.hasil : tulis || 'ε'}</b></div></div>
  <div class="graf">${graf(j, langkah)}</div>
  <div class="kendali"><button data-aksi="mundur" ${langkah ? '' : 'disabled'}>Kembali</button><button data-aksi="putar">${putar ? 'Jeda' : akhir ? 'Ulangi' : 'Putar'}</button><button class="utama" data-aksi="maju" ${akhir ? 'disabled' : ''}>Lanjut</button></div>
  <div class="langkah">${j.map((t, i) => `<button data-aksi="langkah" data-i="${i + 1}" ${i + 1 === langkah ? 'aria-current="step"' : ''}><i>${t.asal}</i><span>${ucapan(t, i)}</span><b>${t.tulis === 'ε' ? 'ε' : t.tulis}</b></button>`).join('')}</div>
  <details><summary>Langkah DFA dan FST A</summary><div><p><b>DFA</b> menghitung vokal. D0 belum ada vokal, D1 satu vokal, D2 dua vokal atau lebih.</p>${tabelJejak(c.jejak.dfa)}<p style="margin-top:16px"><b>FST A</b> membaca kelas kata dan dua huruf awal, lalu menulis penanda. L berarti luluh, T berarti tetap.</p>${tabelJejak(c.jejak.a)}</div></details>
  <details><summary>Arti simbol</summary><div><p>Label panah dibaca masukan : keluaran. α adalah awalan yang dipilih, c huruf yang luluh, x huruf yang disalin, ε tanpa keluaran, dan # akhir kata.</p></div></details>
  <details><summary>Coba kata dasar lain</summary><div><form data-simulasi class="berdua" style="align-items:stretch;padding-top:4px"><select name="a" aria-label="Awalan" style="min-height:52px;padding:0 10px;border-radius:18px;border:1.5px solid #8496a8;background:#fff"><option>meN</option><option>peN</option></select><input name="k" aria-label="Kata dasar" required pattern="[A-Za-z]{2,30}" maxlength="30" autocapitalize="none" autocomplete="off" placeholder="misalnya blokir" style="flex:1;min-width:0;padding:0 14px;border-radius:18px;border:1.5px solid #8496a8;background:#fff"><button class="tbl kecil">Jalankan</button></form></div></details>`;
}
function henti() { clearInterval(putar); putar = 0; }
const segarPanel = () => { const p = $('#panel'); if (p) { const buka = [...p.querySelectorAll('details')].map((d) => d.open); p.innerHTML = panel(); p.querySelectorAll('details').forEach((d, i) => { d.open = !!buka[i]; }); } };

// ---------- teks ----------
let teks = '', pilih = 0; const abaikan = new Set(), ingat = new Map();
const cepat = (w) => { let r = ingat.get(w); if (!r) { r = periksa(w); ingat.set(w, r); } return r; };
const samakan = (asli, baru) => (asli === asli.toUpperCase() && asli.length > 1 ? baru.toUpperCase() : /^[A-Z]/.test(asli) ? baru[0].toUpperCase() + baru.slice(1) : baru);
function urai() {
  const potong = teks.split(/([A-Za-z]+)/), temu = []; let belum = 0;
  potong.forEach((t, i) => {
    if (i % 2 === 0) return; const w = t.toLowerCase();
    if (!/^(me|pe)/.test(w) || abaikan.has(w)) return;
    const r = cepat(w);
    if (r.status === 'koreksi' || r.status === 'konteks') temu.push({ i, t, r }); else if (r.status === 'tidakdikenal') belum++;
  });
  return { potong, temu, belum };
}
function layarTeks() {
  const { potong, temu, belum } = urai(), salah = temu.filter((x) => x.r.status === 'koreksi');
  pilih = Math.min(pilih, Math.max(0, temu.length - 1));
  const kini = temu[pilih], di = new Map(temu.map((x, n) => [x.i, n]));
  return `<section class="teks kol"><header class="baris"><div><h1>Periksa teks</h1><div class="redup" aria-live="polite">${salah.length ? `${salah.length} kata perlu koreksi` : 'Tidak ada yang perlu dikoreksi'}</div></div><div style="display:flex;gap:8px"><button class="bulat putih" data-aksi="ubahTeks" aria-label="Ubah teks">${ikon('ubah')}<span class="pc">Ubah teks</span></button><button class="bulat putih" data-aksi="salinTeks" aria-label="Salin teks">${ikon('salin')}<span class="pc">Salin teks</span></button></div></header>
  <div class="naskah">${potong.map((t, i) => (di.has(i) ? `<button data-aksi="pilih" data-n="${di.get(i)}" class="${temu[di.get(i)].r.status === 'konteks' ? 'k' : ''}" aria-pressed="${temu[di.get(i)] === kini}">${t}</button>` : aman(t))).join('') || '<span class="redup">Belum ada teks. Ketuk tombol pensil untuk menempel tulisanmu.</span>'}</div>
  <div class="temuan">${temu.length ? `<div class="baris"><h2>Temuan</h2>${salah.length ? '<button class="tbl kecil" data-aksi="semua">Betulkan semua</button>' : ''}</div><div class="geser">${temu.map((x, n) => { const k = x.r.status === 'koreksi'; return `<article class="kartu ${n === pilih ? 'on' : ''}" data-n="${n}"><button data-aksi="pilih" data-n="${n}">${k ? `<s>${x.t}</s>` : 'Lihat kalimatnya'}<b>${k ? samakan(x.t, x.r.kata) : x.t}</b><span>${k ? sebab(x.r) : x.r.catatan}</span></button><div><button data-aksi="abai" data-n="${n}" aria-label="Abaikan ${x.t}">${ikon('silang', 20)}</button><button data-aksi="${k ? 'terima' : 'abai'}" data-n="${n}" aria-label="${k ? 'Terima' : 'Sudah tepat'}">${ikon('cek')}</button></div></article>`; }).join('')}</div>`
    : `<div class="pesan"><b>${teks.trim() ? 'Tidak ada temuan' : 'Siap memeriksa'}</b><p style="margin-top:4px">${teks.trim() ? `Aplikasi hanya memeriksa imbuhan meN- dan peN-.${belum ? ` ${belum} kata berawal me atau pe belum dikenali, jadi belum dinilai.` : ''}` : 'Teksmu diproses di perangkat ini dan tidak dikirim ke mana pun.'}</p></div>`}</div></section>`;
}
function gantiTeks(baru, pesan) { const lama = teks; teks = baru; simpan('teks', teks); segar(); if (pesan) beriKabar(pesan, () => { teks = lama; simpan('teks', teks); segar(); }); }

// ---------- kelas ----------
let kelas = '', saring = 'semua', barisKelas = [];
function nilai(b) {
  const p = b.split(/[,;\t]/).map((x) => x.trim().toLowerCase()), a = (p[1] || '').replace(/-$/, '');
  if (p.length !== 3 || !/^[mp]en$/.test(a) || !/^[a-z]{2,40}$/.test(p[0]) || !/^[a-z]{1,40}$/.test(p[2])) return { asli: b, status: 'Format keliru' };
  const awalan = a.slice(0, 2) + 'N', [dasar, , jawab] = p, acuan = ACUAN.find((x) => x[0] === awalan && x[1] === dasar);
  if (dasar === 'kaji') return { dasar, awalan, jawab, status: 'Lihat konteks' };
  if (!acuan && !kamus.ada(dasar)) return { dasar, awalan, jawab, status: 'Di luar kamus' };
  const c = bentuk(awalan, dasar);
  return { dasar, awalan, jawab, benar: c.hasil, kaidah: c.kaidah, status: jawab === c.hasil ? 'Sesuai' : 'Periksa kembali' };
}
// Tulisan panjang yang tidak sengaja ditempel di Kelas. Baris jawaban yang sah tidak ikut dibawa.
function tulisanDi(isi) {
  const b = isi.split(/\r?\n/).filter((x) => x.trim()), bukan = b.filter((x) => nilai(x).status === 'Format keliru');
  return bukan.length && bukan.some((x) => x.trim().split(/\s+/).length > 7) ? bukan.join('\n\n') : '';
}
function bukaTulisan(t) { abaikan.clear(); pilih = 0; teks = t.slice(0, 50000); simpan('teks', teks); pergi('teks'); setTimeout(() => beriKabar('Ini tulisan, jadi dibuka di Periksa teks'), 80); }
// Panel samping di layar lebar: kaidah yang masih keliru beserta contohnya.
function panelKaidah(g) {
  const lemah = Object.entries(g).filter(([, z]) => z[0] < z[1]).sort((x, y) => x[1][0] / x[1][1] - y[1][0] / y[1][1]);
  const isi = lemah.map(([k, z]) => { const c = barisKelas.find((r) => r.kaidah === k && r.status === 'Periksa kembali'); return `<div class="ajar"><b>${KAIDAH[k]}</b><span>${z[1] - z[0]} dari ${z[1]} keliru</span><p><s>${c.jawab}</s> <a href="#kata/${c.benar}">${c.benar}</a></p></div>`; }).join('');
  return `<aside class="pc papan"><h2>Perlu diajarkan lagi</h2>${isi || `<p class="redup">${Object.keys(g).length ? 'Semua jawaban yang dinilai sudah sesuai.' : 'Tempel jawaban siswa dulu, nanti kaidah yang masih keliru muncul di sini.'}</p>`}</aside>`;
}
function layarKelas() {
  barisKelas = kelas.split(/\r?\n/).filter((b) => b.trim()).map(nilai);
  const dinilai = barisKelas.filter((r) => r.benar), ok = dinilai.filter((r) => r.status === 'Sesuai').length, g = {};
  for (const r of dinilai) { const z = g[r.kaidah] ??= [0, 0]; z[1]++; if (r.status === 'Sesuai') z[0]++; }
  const batang = Object.entries(g).sort((x, y) => x[1][0] / x[1][1] - y[1][0] / y[1][1]).slice(0, 4), tampilkan = barisKelas.map((r, i) => ({ ...r, no: i + 1 })).filter((r) => saring === 'semua' || r.status !== 'Sesuai');
  return `<section class="kelas kol"><header class="kepala"><div class="baris"><h1>Kelas</h1><div style="display:flex;gap:8px"><button class="bulat" data-aksi="csv" aria-label="Unduh CSV" ${barisKelas.length ? '' : 'disabled'}>${ikon('unduh')}<span class="pc">Unduh CSV</span></button><button class="bulat kuning" data-aksi="tempel" aria-label="Tempel jawaban">${ikon('tempel')}<span class="pc">Tempel jawaban</span></button></div></div><div class="angka"><div style="flex:none"><div class="besar">${ok}/${dinilai.length}</div><div style="margin-top:4px">jawaban sesuai</div></div><div class="batang">${batang.map(([k, z]) => `<div><b>${z[0]}/${z[1]}</b><i style="height:${Math.max(8, 88 * z[0] / z[1])}px;background:var(${z[0] === z[1] ? '--air' : z[0] ? '--kuning' : '--bata'})"></i><small>${PENDEK[k]}</small></div>`).join('')}</div></div></header>
  <div class="lembaran duapanel"><div><div class="baris"><h2>Jawaban siswa</h2><div class="saring">${[['semua', 'Semua'], ['keliru', 'Perlu dicek']].map(([k, t]) => `<button data-aksi="saring" data-k="${k}" aria-pressed="${saring === k}">${t}</button>`).join('')}</div></div>
  <div class="riwayat" style="margin-top:8px">${tampilkan.length ? '<div class="pc judulkolom" aria-hidden="true"><i>No</i><span>Jawaban</span><em>Kaidah</em><small>Bentuk baku</small></div>' : ''}${tampilkan.map((r) => { const v = r.status === 'Sesuai' ? '--ok' : r.status === 'Periksa kembali' ? '--no' : '--info'; return `<div><i style="background:var(${v});color:var(${v}-teks);${r.status === 'Sesuai' ? 'border-radius:50%' : ''}">${r.no}</i><span>${aman(r.jawab || r.asli)}${r.dasar ? `<small class="redup" style="display:block;font-weight:500">${r.awalan}- + ${r.dasar}</small>` : ''}</span><em class="pc">${KAIDAH[r.kaidah] || ''}</em><small style="color:var(${v}-teks)">${r.status === 'Periksa kembali' ? r.benar : r.status === 'Format keliru' ? 'Bukan baris jawaban' : r.status}</small></div>`; }).join('') || `<p class="redup" style="padding:20px 0">${barisKelas.length ? 'Semua jawaban sesuai.' : 'Belum ada jawaban. Ketuk tombol tempel di kanan atas.'}</p>`}</div></div>${panelKaidah(g)}</div></section>`;
}
function unduhCSV() {
  const isi = '\ufeffNo,Dasar,Prefiks,Jawaban,Status,Bentuk baku,Kaidah\r\n' + barisKelas.map((r, i) => [i + 1, r.dasar || '', r.awalan || '', r.jawab || '', r.status, r.benar || '', KAIDAH[r.kaidah] || ''].map((x) => (/,/.test(x) ? `"${x}"` : x)).join(',')).join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([isi], { type: 'text/csv;charset=utf-8' })); a.download = 'hasil-jaga.csv'; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}

// ---------- latihan ----------
const JENIS = [['Bentuk kata', 'Pilih kata yang tepat'], ['Awalan', 'Tentukan awalannya'], ['Jalur automata', 'Tentukan panah pertama'], ['Campuran', 'Ketiganya bergantian']];
let jenis = 0, banyak = 5, Q = null;
function soalBaru([a, k, y], t) {
  const c = bentuk(a, k), akar = a.slice(0, 2), semua = acak(['', 'm', 'n', 'ny', 'ng', 'nge'].map((n) => akar + n));
  const kunci = [y, c.alomorf + '-', 'q0 → ' + c.jejak.b[0].tujuan][t];
  const pengecoh = t === 0 ? [c.alomorf + (c.luluh || !/^[kpts]/.test(k) ? k : k.slice(1)), ...semua.map((n) => n + k)] : t === 1 ? semua.map((n) => n + '-') : ['q0 → qL', 'q0 → qS', 'q0 → qF'];
  return { r: [a, k, y], t, c, kunci, opsi: acak([kunci, ...[...new Set(pengecoh)].filter((x) => x !== kunci).slice(0, 2)]) };
}
const mulai = (S) => { Q = { S, i: 0, jawab: [] }; if (location.hash === '#kuis-jalan') segar(); else location.hash = 'kuis-jalan'; };
const TANYA = ['Mana bentuk yang tepat?', 'Awalan mana yang dipakai?', 'Panah mana yang dilewati lebih dulu?'];
// Panel samping di layar lebar: contoh soal dari jenis yang dipilih, lalu kaidah yang paling lemah.
function contohSoal() {
  const [k, opsi] = [['pesona', ['mempesona', 'memesona', 'menpesona']], ['tik', ['men-', 'me-', 'menge-']], ['pesona', ['q0 → qS', 'q0 → qL', 'q0 → qF']]][jenis] || [];
  const c = k && bentuk('meN', k), kunci = c && [c.hasil, c.alomorf + '-', 'q0 → ' + c.jejak.b[0].tujuan][jenis];
  const lemah = Object.entries(ringkas().kaidah).map(([n, z]) => [n, Math.round(100 * z[0] / z[1])]).filter((x) => x[1] < 100).sort((a, b) => a[1] - b[1]).slice(0, 3);
  return `<aside class="pc papan"><h2>Contoh soal</h2>${c ? `<p class="redup">${TANYA[jenis]}</p><div class="tanya">meN- + ${k}</div><div class="opsi">${opsi.map((o) => `<div class="${o === kunci ? 'y' : ''}"><span>${o}</span>${o === kunci ? '<small>Tepat</small>' : ''}</div>`).join('')}</div><p>${sebab(c)}</p>` : `<p class="redup">Tiga jenis soal muncul bergantian.</p><div class="opsi" style="margin-top:14px">${TANYA.map((t, i) => `<div><span>${JENIS[i][0]}</span><small>${i + 1}</small></div>`).join('')}</div>`}
  <h2 style="margin-top:26px">Paling perlu dilatih</h2>${lemah.length ? lemah.map(([n, p]) => `<div class="ukur"><p><span>${KAIDAH[n]}</span><span>${p}%</span></p><i style="--p:${p}%;--c:${p < 60 ? '#d8573c' : '#1f8078'}"></i></div>`).join('') : '<p class="redup">Setelah latihan pertama, kaidah yang masih lemah muncul di sini.</p>'}</aside>`;
}
function latihan() {
  return `<section class="kelas kol"><header class="kepala"><div class="baris" style="justify-content:flex-start"><a class="bulat balik" href="#beranda" aria-label="Kembali ke Beranda">${ikon('kembali')}</a><h1>Latihan</h1></div><p style="margin-top:8px">Pilih jenis soalnya. Hasilnya tersimpan di perangkatmu.</p></header><div class="lembaran duapanel"><div><div class="pilih">${JENIS.map(([n, t], i) => `<button data-aksi="jenis" data-i="${i}" aria-pressed="${jenis === i}"><b>${n}</b>${t}</button>`).join('')}</div><h2 class="judulan">Jumlah soal</h2><div class="cip">${[5, 10, 15].map((n) => `<button data-aksi="banyak" data-n="${n}" aria-pressed="${banyak === n}">${n}</button>`).join('')}</div><div style="margin-top:26px"><button class="tbl" data-aksi="mulai">Mulai latihan</button></div></div>${contohSoal()}</div></section>`;
}
function kuis() {
  if (!Q) return latihan();
  const n = Q.S.length, s = Q.S[Q.i], j = Q.jawab[Q.i];
  if (!s) return hasil();
  const [a, k] = s.r;
  return `<section class="kuis kol"><header><a class="bulat" href="#latihan" aria-label="Tutup latihan">${ikon('silang')}</a><div class="halte" role="img" aria-label="Soal ${Q.i + 1} dari ${n}, ${Q.jawab.filter((x) => x.ok).length} tepat">${Q.S.map((_, i) => `<i class="${Q.jawab[i] ? (Q.jawab[i].ok ? 'y' : 'n') : i === Q.i ? 's' : ''}"></i>`).join('')}</div><b>${Q.i + 1}/${n}</b></header>
  <div class="soal"><div>${TANYA[s.t]}</div><h1>${a}- + ${k}</h1></div>
  <div class="lintas"><img src="gambar/loko.webp" alt="" style="left:calc((100% - 96px) * ${n > 1 ? Q.i / (n - 1) : 0} + 6px)"><div class="jembatan"></div></div>
  <div class="jawab"><div class="opsi">${s.opsi.map((o, i) => { const v = j ? (o === s.kunci ? 'y' : o === j.v ? 'n' : '') : ''; return `<button data-aksi="jawab" data-i="${i}" class="${v}" ${j ? 'disabled style="opacity:1"' : ''}><span>${o}</span><small>${v === 'y' ? 'Tepat' : v === 'n' ? 'Belum' : 'ABC'[i]}</small></button>`; }).join('')}</div><p class="catatan" aria-live="polite">${j ? `${sebab(s.c)} Jadinya <b>${s.r[2]}</b>.` : 'Kenapa hurufnya luluh atau tetap? Jawab dulu.'}</p><button class="tbl" data-aksi="lanjutKuis" ${j ? '' : 'disabled'}>${Q.i === n - 1 ? 'Lihat hasil' : 'Soal berikutnya'}</button></div></section>`;
}
function hasil() {
  const benar = Q.jawab.filter((j) => j.ok).length, g = {}, salah = Q.S.filter((_, i) => !Q.jawab[i].ok);
  Q.S.forEach((s, i) => { const z = g[s.c.kaidah] ??= [0, 0]; z[1]++; if (Q.jawab[i].ok) z[0]++; });
  const lemah = Object.entries(g).filter(([, z]) => z[0] < z[1]).map(([k]) => KAIDAH[k]);
  return `<section class="hasil kol"><div class="kue tumbuh">${kue('#ffd477')}<img src="gambar/burung-hantu.webp" alt=""></div><h1>${benar} dari ${Q.S.length} tepat</h1><p>${lemah.length ? `Pelajari lagi: ${lemah.join(', ')}.` : 'Semua kaidah di latihan ini sudah kamu kuasai.'}</p>
  <div class="rinci">${Object.entries(g).map(([k, z]) => `<div><span>${KAIDAH[k]}</span><span>${z[0]} dari ${z[1]}</span></div>`).join('')}${salah.map((s) => `<div style="font-weight:500"><span>${s.r[0]}- + ${s.r[1]}</span><a style="color:var(--kuning)" href="#kata/${s.r[2]}">${s.r[2]}</a></div>`).join('')}</div>
  <div style="max-width:560px;width:100%;margin:0 auto">${salah.length ? `<button class="tbl kuning" data-aksi="ulangSalah">Ulangi ${salah.length} yang belum tepat</button>` : '<button class="tbl kuning" data-aksi="mulai">Latihan lagi</button>'}<a class="tbl polos" href="#latihan">Pilih latihan lain</a></div></section>`;
}

// ---------- kemajuan ----------
let hariPilih = 6;
function kemajuan() {
  const r = ringkas(), top = Math.max(1, ...r.hari.map((h) => h.v)), k = Object.entries(r.kaidah).map(([n, z]) => [n, Math.round(100 * z[0] / z[1]), z[1]]).sort((a, b) => b[1] - a[1]);
  return `<section class="maju kol" style="display:block"><h1>Kemajuanmu</h1>${k.length ? `<section class="papan gelap"><div class="baris" style="align-items:flex-end"><div><div class="besar" style="font-size:3.1rem">${r.total}</div>soal pekan ini</div>${r.persen === null ? '' : `<span class="cap" style="background:var(--kuning);color:var(--tinta)">${r.persen}% tepat</span>`}</div><div class="batang">${r.hari.map((h, i) => `<button data-aksi="hari" data-i="${i}" aria-label="${h.t}: ${h.v} soal"><b>${i === hariPilih ? h.v : ''}</b><i class="${i === hariPilih ? 'hi' : ''}" style="height:${8 + 90 * h.v / top}px"></i><small style="height:auto">${h.n}</small></button>`).join('')}</div></section>` : `<section class="papan gelap awal"><div class="kue">${kue('#ffd477')}<img src="gambar/burung-hantu.webp" alt=""></div><h2>Mulai dari satu latihan</h2><p>Lima soal cukup untuk melihat kaidah mana yang sudah kuat dan mana yang masih lemah.</p><a class="tbl kuning" href="#latihan">Mulai latihan</a></section>`}
  <div class="petak"><div><div class="besar">${r.runtun} hari</div>berturut-turut</div><div><div class="besar">${r.cek}</div>kata dicek</div></div>
  <section class="papan"><h2>Penguasaan kaidah</h2>${k.length ? k.map(([n, p, z]) => `<div class="ukur"><p><span>${KAIDAH[n]}</span><span>${p}% dari ${z} soal</span></p><i style="--p:${p}%;--c:${p < 60 ? '#d8573c' : '#1f8078'}"></i></div>`).join('') : '<p class="redup">Belum ada hasil. Persentase tiap kaidah muncul di sini setelah latihan pertama.</p>'}${k.length ? '<a class="tbl" style="margin-top:20px" href="#latihan">Latihan lagi</a>' : ''}</section>
  <div class="berdua" style="margin-top:12px"><a class="tbl lembut" href="#tentang">Tentang aplikasi</a><button class="tbl lembut" data-aksi="hapus">Hapus data</button></div></section>`;
}

// ---------- tentang ----------
function tentang() {
  const ukur = (n, p, t) => `<div class="ukur"><p><span>${n}</span><span>${t}</span></p><i style="--p:${p}%;--c:${p < 60 ? '#d8573c' : '#1f8078'}"></i></div>`;
  return `<section class="maju kol" style="display:block"><h1>Tentang JAGA Bahasa</h1>
  <section class="papan gelap"><h2>Kenapa aplikasi ini ada</h2><p>Kami meminta dua model Gemini membentuk 199 kata berimbuhan meN- dan peN-, masing-masing tiga kali, pada 11 dan 12 Desember 2026.</p><div class="petak"><div style="color:var(--tinta)"><div class="besar">88,94%</div>Gemini 3.5 Flash-Lite benar</div><div style="color:var(--tinta)"><div class="besar">99,83%</div>Gemini 3.6 Flash benar</div></div></section>
  <section class="papan"><h2>Letak kesalahan Flash-Lite</h2><p>54 dari 66 kesalahan ada di dua kelompok kata.</p>${ukur('Satu suku kata', 40.4, '40,4% benar')}${ukur('Kata serapan yang luluh', 48.7, '48,7% benar')}${ukur('Peluluhan kata asli', 97.5, '97,5% benar')}<div class="cip" style="margin-top:18px">${['membom', 'mempesona', 'mensurvei', 'mencat'].map((w) => `<a href="#kata/${w}">${w}</a>`).join('')}</div></section>
  <section class="papan"><h2>Cara kerja mesinnya</h2><p><b>DFA</b> menghitung vokal untuk mengenali kata bersuku satu.</p><p><b>FST A</b> membaca dua huruf awal, lalu memilih awalan dan menentukan huruf itu luluh atau tetap.</p><p><b>FST B</b> menulis kata jadinya huruf demi huruf.</p><p><b>Kamus automata</b> berisi ${kamus.jumlahKata.toLocaleString('id')} kata dasar dalam ${kamus.jumlahKeadaan.toLocaleString('id')} keadaan. Pemeriksa menelusurinya dari kata jadi kembali ke kata dasar.</p><a class="tbl lembut" style="margin-top:16px" href="#automata">Lihat mesinnya bekerja</a></section>
  <section class="papan"><h2>Hasil uji mesin ${VERSI}</h2>${ukur('Pasangan acuan', 100, '203 dari 203')}${ukur('Kata baru dari korpus', 97.31, '253 dari 260')}<p class="redup" style="margin-top:14px">Kata baru diambil dari bagian latih korpus UD Indonesian-GSD r2.17 dan tidak dipakai saat menyusun mesin pembentuk kata. Tiga dari tujuh yang tidak cocok adalah bentuk tidak baku di korpusnya.</p></section>
  <section class="papan"><h2>Batas aplikasi</h2><ul><li>Hanya memeriksa meN- dan peN-, dengan akhiran -kan, -i, dan -an.</li><li>Tidak membaca arti kalimat.</li><li>Kata yang tidak ditandai belum tentu benar. Untuk kepastian, cek KBBI.</li></ul></section>
  <section class="papan"><h2>Sumber</h2><p>Kaidah: Tata Bahasa Baku Bahasa Indonesia edisi keempat. Kata dasar: Kateglo melalui Sastrawi, lisensi CC BY-NC-SA 3.0, ditambah beberapa kata. Frekuensi kata: UD Indonesian-GSD, lisensi CC BY-SA 4.0. Huruf: Bricolage Grotesque dan Instrument Sans, lisensi OFL.</p><p>Teks, jawaban, dan riwayatmu disimpan di perangkat ini saja.</p></section></section>`;
}

// ---------- pengatur layar ----------
const LAYAR = { beranda, kata, teks: layarTeks, kelas: layarKelas, latihan, 'kuis-jalan': kuis, kemajuan, tentang, sambut, kenalan };
const MENU = [['beranda', 'rumah', 'Beranda'], ['teks', 'teks', 'Teks'], ['kata', 'kata', 'Kata'], ['kelas', 'kelas', 'Kelas'], ['kemajuan', 'orang', 'Kemajuan']];
// Di layar lebar menu punya tempat untuk Latihan.
const lebar = matchMedia('(min-width:840px)');
const MENU_LEBAR = [...MENU.slice(0, 4), ['latihan', 'latihan', 'Latihan'], MENU[4]];
lebar.addEventListener('change', () => kini && gambarMenu());
function gambarMenu() {
  const aktif = { latihan: lebar.matches ? 'latihan' : '', tentang: 'kemajuan' }[kini] ?? kini;
  menu.innerHTML = (lebar.matches ? MENU_LEBAR : MENU).map(([k, i, t]) => `<a href="#${k}" aria-label="${t}" ${k === aktif ? 'aria-current="page"' : ''}>${ikon(i)}<span>${t}</span></a>`).join('');
}
let kini = '';
function tampil() {
  let [nama, isi] = decodeURIComponent(location.hash.slice(1)).split('/');
  // Alamat lama dari kode QR di naskah tetap berlaku.
  if (nama === 'kuis') nama = 'latihan';
  if (nama === 'artikel') { nama = 'kelas'; kelas = CONTOH_KELAS; }
  if (nama === 'automata') { nama = 'kata'; isi = 'memesona'; tabKata = 'jejak'; }
  if (!nama) nama = baca('kenal') ? 'beranda' : 'sambut';
  if (!LAYAR[nama]) nama = 'beranda';
  if (nama !== 'kata') henti();
  if (nama === 'kata' && isi && K?.w !== isi && location.hash !== '#automata') tabKata = 'susun';
  if (nama !== 'sambut' && nama !== 'kenalan' && !baca('kenal')) simpan('kenal', true);
  const pindah = kini !== nama; kini = nama; kabar.hidden = true;
  layar.innerHTML = LAYAR[nama](isi);
  const penuh = ['sambut', 'kenalan', 'kuis-jalan'].includes(nama);
  menu.hidden = penuh; document.body.classList.toggle('penuh', penuh);
  gambarMenu();
  if (pindah || nama === 'kata') { scrollTo(0, 0); layar.focus({ preventScroll: true }); }
}
function segar() { const n = $('.naskah')?.scrollTop, g = $('.temuan .geser')?.scrollLeft, a = $('.temuan .geser')?.scrollTop, y = scrollY; layar.innerHTML = LAYAR[kini](); if (n) $('.naskah').scrollTop = n; if (g && $('.temuan .geser')) $('.temuan .geser').scrollLeft = g; if (a && $('.temuan .geser')) $('.temuan .geser').scrollTop = a; scrollTo(0, y); }

function bukaLembar(judul, ket, nilaiAwal, tombol, contoh, selesai) {
  lembar.innerHTML = `<form method="dialog"><label for="isian">${judul}</label><p>${ket}</p><textarea id="isian" maxlength="50000" placeholder="Tempel di sini" spellcheck="false" autocapitalize="none">${aman(nilaiAwal)}</textarea><button class="tbl" value="ya">${tombol}</button><div class="berdua" style="margin-top:8px"><button type="button" class="tbl lembut" data-contoh>Isi contoh</button><button type="button" class="tbl lembut" data-kosong>Kosongkan</button></div></form>`;
  $('[data-contoh]', lembar).onclick = () => { $('#isian').value = contoh; };
  $('[data-kosong]', lembar).onclick = () => { $('#isian').value = ''; $('#isian').focus(); };
  lembar.onclose = () => { if (lembar.returnValue === 'ya') selesai($('#isian').value); };
  lembar.returnValue = ''; lembar.showModal();
}
lembar.addEventListener('click', (e) => { if (e.target === lembar) lembar.close(''); });

const AKSI = {
  lewati() { simpan('kenal', true); pergi('beranda'); },
  kenal() { if (halaman === 2) { halaman = 0; AKSI.lewati(); } else { halaman++; segar(); } },
  tab(d) { tabKata = d.k; henti(); langkah = 0; $('#isiKata').innerHTML = isiKata(); $(`[data-k=${d.k}]`).focus({ preventScroll: true }); },
  awalan(d) { K.c = K.pilihan[d.i]; langkah = 0; henti(); $('#kereta').innerHTML = kereta(K.c); $('#tetes').innerHTML = tetes(); $('#isiKata').innerHTML = isiKata(); },
  async salinKata() { beriKabar(await salinTeks(K.c.kata || K.c.hasil) ? 'Kata tersalin' : 'Belum bisa menyalin di peramban ini'); },
  langkah(d) { henti(); langkah = +d.i; segarPanel(); },
  maju() { henti(); langkah++; segarPanel(); }, mundur() { henti(); langkah--; segarPanel(); },
  putar() {
    if (putar) henti(); else {
      const n = K.c.jejak.b.length; if (langkah === n) langkah = 0;
      putar = setInterval(() => { langkah++; if (langkah >= n) henti(); segarPanel(); }, 1100);
    }
    segarPanel();
  },
  pilih(d) { pilih = +d.n; segar(); $(`.kartu[data-n="${d.n}"]`)?.scrollIntoView({ inline: 'center', block: 'nearest' }); },
  abai(d) { const x = urai().temu[d.n], w = x.t.toLowerCase(); abaikan.add(w); segar(); beriKabar(`${x.t} diabaikan`, () => { abaikan.delete(w); segar(); }); },
  terima(d) { const { potong, temu } = urai(), x = temu[d.n], b = samakan(x.t, x.r.kata); potong[x.i] = b; pilih = +d.n; gantiTeks(potong.join(''), `${x.t} jadi ${b}`); },
  semua() { const { potong, temu } = urai(), s = temu.filter((x) => x.r.status === 'koreksi'); s.forEach((x) => { potong[x.i] = samakan(x.t, x.r.kata); }); pilih = 0; gantiTeks(potong.join(''), `${s.length} kata dibetulkan`); },
  async salinTeks() { beriKabar(teks && await salinTeks(teks) ? 'Teks tersalin' : 'Belum ada teks yang disalin'); },
  ubahTeks() { bukaLembar('Ubah teks', 'Tempel tulisanmu. Teks tidak dikirim ke mana pun.', teks, 'Periksa', CONTOH_TEKS, (v) => { abaikan.clear(); pilih = 0; gantiTeks(v); }); },
  tempel() { bukaLembar('Tempel jawaban siswa', 'Satu baris satu jawaban, misalnya: program, peN, pemrogram. Untuk esai atau paragraf, pakai Periksa teks.', kelas === CONTOH_KELAS ? '' : kelas, 'Periksa jawaban', CONTOH_KELAS, (v) => { if (!v.trim() && kelas === CONTOH_KELAS) return; const t = tulisanDi(v); if (t) { bukaTulisan(t); return; } kelas = v; simpan('kelas', v); saring = 'semua'; segar(); }); },
  csv() { unduhCSV(); beriKabar('Berkas CSV diunduh'); },
  saring(d) { saring = d.k; segar(); },
  jenis(d) { jenis = +d.i; segar(); $(`[data-aksi=jenis][data-i="${d.i}"]`).focus({ preventScroll: true }); },
  banyak(d) { banyak = +d.n; segar(); $(`[data-aksi=banyak][data-n="${d.n}"]`).focus({ preventScroll: true }); },
  mulai() { mulai(acak(ACUAN).slice(0, banyak).map((r, i) => soalBaru(r, jenis === 3 ? i % 3 : jenis))); },
  ulangSalah() { mulai(Q.S.filter((_, i) => !Q.jawab[i].ok).map((s) => soalBaru(s.r, s.t))); },
  jawab(d) { const s = Q.S[Q.i], v = s.opsi[d.i], ok = v === s.kunci; Q.jawab[Q.i] = { v, ok }; catatSoal(s.c.kaidah, ok); segar(); $('[data-aksi=lanjutKuis]').focus({ preventScroll: true }); },
  lanjutKuis() { Q.i++; segar(); scrollTo(0, 0); layar.focus({ preventScroll: true }); },
  hari(d) { hariPilih = +d.i; segar(); },
  hapus() { if (confirm('Hapus riwayat kata, hasil latihan, teks, dan jawaban kelas dari perangkat ini?')) { hapusSemua(); teks = CONTOH_TEKS; kelas = CONTOH_KELAS; segar(); beriKabar('Data di perangkat ini sudah dihapus'); } },
};
document.addEventListener('click', (e) => { const t = e.target.closest('[data-aksi]'); if (t && !t.disabled) AKSI[t.dataset.aksi](t.dataset); });
document.addEventListener('submit', (e) => {
  if (e.target.matches('[data-cari]')) {
    e.preventDefault(); const w = e.target.kata.value.trim().toLowerCase(); if (!w) return;
    if (/^[a-z]+$/.test(w)) pergi('kata/' + w); else if (w.split(/\s+/).length > 2) bukaTulisan(e.target.kata.value.trim()); else { siapkanKata(w); tabKata = 'susun'; if (kini === 'kata') { $('#kereta').innerHTML = $('#tetes').innerHTML = ''; $('#isiKata').innerHTML = isiKata(); } else pergi('kata'); }
  }
  if (e.target.matches('[data-simulasi]')) {
    e.preventDefault(); const k = e.target.k.value.trim().toLowerCase(), c = bentuk(e.target.a.value, k), dikenal = kamus.ada(k);
    K = { w: k, r: { status: 'dasar' }, c, pilihan: dikenal ? periksa(k).bentuk : [bentuk('meN', k), bentuk('peN', k)] }; K.c = K.pilihan.find((x) => x.awalan === c.awalan) || c; langkah = 0; henti();
    $('#kereta').innerHTML = kereta(K.c); $('#tetes').innerHTML = tetes(); $('#isiKata').innerHTML = isiKata(); $('#k1').value = k;
  }
});
addEventListener('hashchange', tampil);

// ---------- mulai ----------
async function siapkan() {
  const ambil = async (f) => { const r = await fetch(new URL(`../data/${f}.txt`, import.meta.url)); if (!r.ok) throw Error(f); return (await r.text()).split(/\r?\n/).filter(Boolean); };
  try {
    kamus = buatKamus([...await ambil('kata-dasar'), ...await ambil('tambahan')]);
  } catch {
    layar.innerHTML = '<section class="maju"><h1>Kamus belum terunduh</h1><p style="margin:0 6px 16px">Periksa koneksi internetmu, lalu coba lagi. Setelah sekali terbuka, aplikasi bisa dipakai tanpa internet.</p><button class="tbl" onclick="location.reload()">Coba lagi</button></section>';
    return;
  }
  const frekuensi = await ambil('frekuensi').catch(() => []);
  periksa = buatPemeriksa(kamus, new Map(frekuensi.map((b) => b.split(' ')).map(([w, n]) => [w, +n])));
  teks = baca('teks') ?? CONTOH_TEKS; kelas = baca('kelas') ?? CONTOH_KELAS;
  if (tulisanDi(kelas)) { kelas = CONTOH_KELAS; simpan('kelas', null); }
  tampil();
  if ('serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => {});
}
siapkan();
