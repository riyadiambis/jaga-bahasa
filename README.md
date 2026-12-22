# JAGA Bahasa

**Pemeriksa kata berimbuhan meN- dan peN- berbasis finite state automata.**

[Buka aplikasi](https://riyadiambis.github.io/jaga-bahasa/) · [Coba Jejak mesin](https://riyadiambis.github.io/jaga-bahasa/#automata) · [Hasil uji](#hasil-uji) · [Cara menjalankan](#menjalankan-dan-menguji)

JAGA Bahasa memeriksa apakah sebuah kata berimbuhan sudah sesuai kaidah, memberi bentuk yang disarankan, dan menunjukkan alasannya huruf demi huruf. Aplikasi ini dibuat untuk pelajar, guru, dan penulis, termasuk untuk memeriksa imbuhan pada jawaban model bahasa seperti Gemini.

![Tampilan JAGA Bahasa: pemeriksaan kata, pemeriksaan teks, dan rekap jawaban kelas](docs/tampilan.webp)

## Keunggulan

- **Alasannya terlihat.** Setiap bentuk disertai kaidah dan jalur mesin yang menghasilkannya.
- **Hasilnya tetap.** Masukan yang sama selalu menghasilkan bentuk yang sama.
- **Teks tidak dikirim keluar.** Mesin dan kamus berjalan di perangkat pengguna, tanpa server.
- **Bisa tanpa internet.** Setelah sekali dibuka, aplikasi dapat dipasang di layar utama dan dipakai luring.
- **Hati-hati menilai.** Kata yang kata dasarnya tidak dikenal ditandai "belum dikenali", bukan salah.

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
