<p align="center">
  <a href="https://riyadiambis.github.io/jaga-bahasa/"><img src="docs/sampul.jpg" alt="JAGA Bahasa, pemeriksa kata berimbuhan berbasis finite state automata" width="100%"></a>
</p>

# JAGA Bahasa

**Aplikasi web yang memeriksa kata berimbuhan meN- dan peN- dengan finite state automata, lalu menunjukkan alasannya huruf demi huruf.**

[**Buka aplikasi**](https://riyadiambis.github.io/jaga-bahasa/) · [Coba Jejak mesin](https://riyadiambis.github.io/jaga-bahasa/#automata) · [Galeri](#galeri) · [Hasil uji](#hasil-uji) · [Cara menjalankan](#menjalankan-dan-menguji)

## Ringkasan

Bentuk seperti *mempesona* dan *mengkonsumsi* masih sering dipakai, padahal bentuk bakunya *memesona* dan *mengonsumsi*. Model bahasa pun bisa keliru: dalam pengujian proyek ini, Gemini 3.5 Flash-Lite salah pada 66 dari 597 jawaban.

JAGA Bahasa memeriksa kata tersebut dengan mesin kaidah, bukan tebakan. Aplikasi ini ditujukan untuk pelajar, guru, dan penulis.

| | |
|---|---|
| **Jenis** | Aplikasi web progresif (PWA) untuk ponsel dan komputer |
| **Teknologi** | HTML, CSS, JavaScript (ES modules), Service Worker, Node.js untuk pengujian |
| **Inti sistem** | DFA penghitung vokal, dua FST berantai, dan kamus berbentuk DFA minimal |
| **Kamus** | 29.613 kata dasar dalam 15.362 keadaan |
| **Ketepatan pada kata baru** | 97,31% (253 dari 260 pasangan) |

## Keunggulan

- **Alasannya terlihat.** Setiap bentuk disertai kaidah dan jalur mesin yang menghasilkannya.
- **Hasilnya tetap.** Masukan yang sama selalu menghasilkan bentuk yang sama.
- **Teks tidak dikirim keluar.** Mesin dan kamus berjalan di perangkat pengguna, tanpa server.
- **Bisa tanpa internet.** Setelah sekali dibuka, aplikasi dapat dipasang di layar utama dan dipakai luring.
- **Hati-hati menilai.** Kata yang kata dasarnya tidak dikenal ditandai "belum dikenali", bukan salah.

## Galeri

| Beranda | Periksa kata | Jejak mesin |
|:---:|:---:|:---:|
| <img src="docs/layar/hp-beranda.webp" width="250" alt="Beranda dengan kotak pencarian kata dan pintasan fitur"> | <img src="docs/layar/hp-kata.webp" width="250" alt="Hasil koreksi mempengaruhi menjadi memengaruhi"> | <img src="docs/layar/hp-jejak.webp" width="250" alt="Diagram FST B untuk kata memesona"> |
| **Periksa teks** | **Kelas** | **Latihan** |
| <img src="docs/layar/hp-teks.webp" width="250" alt="Lima kata yang perlu koreksi dalam satu paragraf"> | <img src="docs/layar/hp-kelas.webp" width="250" alt="Rekap jawaban siswa menurut kaidah"> | <img src="docs/layar/hp-latihan.webp" width="250" alt="Pilihan jenis dan jumlah soal"> |

**Tampilan komputer**

![Periksa teks di layar komputer](docs/layar/komputer-teks.webp)

![Rekap kelas di layar komputer](docs/layar/komputer-kelas.webp)

![Jejak mesin di layar komputer](docs/layar/komputer-jejak.webp)

Isi pada gambar merupakan contoh, bukan data siswa sebenarnya.

## Fitur

| Fitur | Pengguna | Kegunaan |
|---|---|---|
| Kata | Pelajar | Memeriksa satu kata atau membentuk kata dari kata dasar |
| Jejak mesin | Pelajar | Mengikuti DFA, FST A, dan FST B langkah demi langkah |
| Teks | Penulis | Menemukan kata yang perlu dikoreksi dalam tulisan, lalu menerima atau mengabaikannya |
| Kelas | Guru | Memeriksa jawaban siswa, melihat kaidah yang masih lemah, dan mengunduh CSV |
| Latihan | Pelajar | Mengerjakan empat jenis soal dalam paket 5, 10, atau 15 soal |
| Kemajuan | Pelajar | Melihat ketepatan dan penguasaan kaidah, disimpan di perangkat sendiri |

## Cara kerja

**Membentuk kata**

1. **DFA** menghitung vokal pada kata dasar untuk mengenali kata bersuku satu.
2. **FST A** membaca huruf awal, memilih bentuk awalan, dan menentukan apakah huruf awal luluh atau tetap.
3. **FST B** menulis kata jadinya huruf demi huruf.

Contoh: `meN- + pesona` menjadi `memesona`, karena huruf p luluh di depan vokal.

**Memeriksa kata yang sudah jadi**

Imbuhan dilepas, calon kata dasarnya ditelusuri pada kamus yang disusun sebagai DFA minimal, lalu kata dibentuk ulang dan dibandingkan dengan masukan.

![Pemeriksaan mundur pada kata mempengaruhi](docs/pemeriksaan-mundur.webp)

## Tantangan dan penyelesaian

| Tantangan | Penyelesaian |
|---|---|
| Pengguna mengetik kata jadi, sedangkan mesin bekerja dari kata dasar | Pemeriksaan mundur melalui kamus automata, lalu kata dibentuk ulang dan dibandingkan |
| Satu kata dapat berasal dari beberapa kata dasar, seperti *mengubah* dari *ubah* atau *kubah* | Kata dasar dipilih menurut frekuensi kemunculannya di korpus |
| *Pemrosesan* sempat ditandai keliru saat aplikasi diuji pada esai 2.820 kata | Pengecualian diganti dengan kaidah umum untuk peN- di depan gugus pr, dan tuduhan keliru pada esai itu menjadi nol |
| Pelajar perlu tahu alasan, bukan hanya jawaban | Setiap langkah mesin ditampilkan sebagai diagram yang dapat diikuti |

## Hasil uji

Mesin pembentuk kata versi 6.1:

| Data | Cocok |
|---|---|
| Pasangan acuan | 203 dari 203 |
| UD Indonesian-GSD, bagian test (data pengembangan) | 115 dari 117 |
| UD Indonesian-GSD, bagian dev (data pengembangan) | 84 dari 86 |
| UD Indonesian-GSD, bagian train (kata baru) | **253 dari 260 (97,31%)** |

Pemeriksaan 1.194 jawaban Gemini tanpa mengetahui soal asalnya:

| Ukuran | Versi berbasis daftar | Versi automata |
|---|---|---|
| Koreksi tepat pada jawaban keliru | 26 dari 67 | **48 dari 67** |
| Jawaban benar yang keliru ditandai | 0 dari 1.127 | 0 dari 1.127 |

Bagian train tidak dipakai saat menyusun mesin pembentuk kata. Sebagian kosakata pemeriksa dilengkapi setelah melihat data uji, jadi kemampuan pemeriksa masih perlu diuji pada korpus lain. Aplikasi ini juga belum diuji bersama pelajar dan guru.

## Menjalankan dan menguji

Aplikasi ditulis dengan HTML, CSS, dan JavaScript tanpa kerangka kerja, jadi tidak ada paket yang perlu dipasang.

```bash
git clone https://github.com/riyadiambis/jaga-bahasa.git
cd jaga-bahasa
python3 -m http.server        # buka http://localhost:8000
```

Uji otomatis membutuhkan Node.js 20 atau lebih baru:

```bash
npm run uji
node uji/ukur.mjs <folder UD_Indonesian-GSD>    # ukur ulang pada korpus
```

## Susunan berkas

```
mesin/      automata.js (pembentuk), kamus.js (DFA kamus), periksa.js (pemeriksa)
data/       pasangan acuan, kata dasar, kosakata tambahan, frekuensi
tampilan/   layar aplikasi
gaya/       warna, huruf, dan tata letak
uji/        uji otomatis dan pengukuran korpus
docs/       gambar untuk halaman ini
```

## Batasan

Hanya meN- dan peN- dengan akhiran -kan, -i, -an, serta -nya, -lah, -kah, -pun, -ku, -mu. Aplikasi tidak membaca arti kalimat. Kata yang tidak ditandai belum tentu benar, jadi periksa bentuk yang meragukan di KBBI.

## Sumber dan lisensi

- Kaidah: *Tata Bahasa Baku Bahasa Indonesia* edisi keempat, dan KBBI Daring.
- `data/kata-dasar.txt`: daftar kata dasar Kateglo melalui [Sastrawi](https://github.com/sastrawi/sastrawi), CC BY-NC-SA 3.0. Berkas ini hanya boleh dipakai untuk keperluan nonkomersial dengan atribusi dan lisensi yang sama.
- `data/frekuensi.txt`: jumlah kemunculan kata dasar di UD Indonesian-GSD r2.17, CC BY-SA 4.0. Dipakai memilih kata dasar yang wajar bila ada dua kemungkinan.
- Huruf Bricolage Grotesque dan Instrument Sans: SIL Open Font License 1.1.
- Kode program: belum memakai lisensi terbuka. Hubungi pengembang sebelum memakainya kembali.

## Pengembang

Dikembangkan oleh [Rahmat Riyadi](https://github.com/riyadiambis), Informatika, Universitas Mulawarman.
