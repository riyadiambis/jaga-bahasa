# JAGA Bahasa

Aplikasi web untuk memeriksa dan mempelajari kata berimbuhan meN- dan peN-. Berjalan di peramban HP dan komputer, bisa dipasang di layar utama, dan tetap bisa dipakai tanpa internet setelah sekali dibuka.

Situs: https://riyadiambis.github.io/jaga-bahasa/

## Isi aplikasi

- **Kata**: ketik kata jadi atau kata dasar. Hasilnya bentuk baku, alasannya, dan susunan katanya.
- **Jejak mesin**: ikuti DFA, FST A, dan FST B langkah demi langkah, lengkap dengan diagramnya.
- **Teks**: tempel tulisan, lihat kata yang perlu dikoreksi, lalu terima atau abaikan satu per satu.
- **Kelas**: tempel jawaban siswa (`program, peN, pemrogram`), lihat kaidah yang masih lemah, unduh CSV.
- **Latihan**: empat jenis soal dengan 5, 10, atau 15 soal.
- **Kemajuan**: jumlah soal, ketepatan, dan penguasaan kaidah. Disimpan di perangkat pengguna saja.

Alamat lama `#kuis`, `#artikel`, dan `#automata` tetap berlaku.

## Cara kerja

1. **DFA** menghitung vokal kata dasar untuk mengenali kata bersuku satu.
2. **FST A** membaca dua huruf awal, memilih awalan, dan menentukan huruf awal luluh (L) atau tetap (T). K, P, S, T luluh di depan vokal. Pada peN-, P juga luluh di depan R (pemrogram, pemrosesan).
3. **FST B** menulis kata jadinya huruf demi huruf.
4. **Kamus automata** (DFA minimal) menyimpan kata dasar. Pemeriksa menelusurinya dari kata jadi kembali ke kata dasar, lalu membentuk ulang tiap calon dengan mesin di atas.

Kata yang kata dasarnya tidak dikenal tidak pernah dinyatakan salah.

## Susunan berkas

```
mesin/      automata.js (pembentuk), kamus.js (DFA kamus), periksa.js (pemeriksa)
data/       acuan.js (203 pasangan), kata-dasar.txt, tambahan.txt
tampilan/   layar aplikasi
gaya/       token.css (warna, huruf), aplikasi.css
uji/        uji otomatis dan pengukuran korpus
```

## Menjalankan dan menguji

```
python3 -m http.server        # lalu buka http://localhost:8000
npm run uji                   # butuh Node 20 atau lebih baru, tanpa memasang paket
node uji/ukur.mjs <folder UD_Indonesian-GSD>
```

## Hasil uji mesin 6.1

| Data | Cocok |
|---|---|
| Pasangan acuan | 203 dari 203 |
| UD Indonesian-GSD, bagian test (data pengembangan) | 115 dari 117 |
| UD Indonesian-GSD, bagian dev (data pengembangan) | 84 dari 86 |
| UD Indonesian-GSD, bagian train (kata baru) | 253 dari 260 (97,31%) |

Bagian train tidak dipakai saat menyusun mesin pembentuk kata. Daftar kata utuh dan kosakata tambahan pada pemeriksa disusun setelah melihat kata di korpus ini, jadi angka cakupan pemeriksa perlu diuji lagi pada korpus lain.

## Batas

Hanya meN- dan peN- dengan akhiran -kan, -i, -an, serta -nya, -lah, -kah, -pun, -ku, -mu. Aplikasi tidak membaca arti kalimat. Kata yang tidak ditandai belum tentu benar, jadi periksa bentuk yang meragukan di KBBI.

## Sumber dan lisensi

- Kaidah: *Tata Bahasa Baku Bahasa Indonesia* edisi keempat, dan KBBI Daring.
- `data/kata-dasar.txt`: daftar kata dasar Kateglo melalui [Sastrawi](https://github.com/sastrawi/sastrawi), CC BY-NC-SA 3.0. Berkas ini hanya boleh dipakai untuk keperluan nonkomersial dengan atribusi dan lisensi yang sama.
- `data/frekuensi.txt`: jumlah kemunculan kata dasar di UD Indonesian-GSD r2.17, CC BY-SA 4.0. Dipakai memilih kata dasar yang wajar bila ada dua kemungkinan.
- Huruf Bricolage Grotesque dan Instrument Sans: SIL Open Font License 1.1.
