# Halaman detail: studi kasus proyek berbentuk deck

Tanggal: 2026-11-27
Pemilik: Wahyu Satrio Nugroho
Status: menunggu persetujuan pemilik
Mockup acuan (satu file, buka langsung di browser): [assets/project-deck-mockup.html](assets/project-deck-mockup.html)
Melanjutkan: [2026-11-26-dashboard-redesign-design.md](2026-11-26-dashboard-redesign-design.md) (beranda dashboard, sudah tayang)

Mockup adalah acuan tampilan dan perilaku, bukan kode produksi. Slide di dalamnya adalah contoh berlabel. Kalau dokumen ini dan mockup berbeda, tanyakan ke pemilik, jangan menebak.

## 1. Maksud dan alasan

Setelah beranda dashboard tayang, pemilik membuka artikel dan proyek, lalu menemukan halaman detailnya masih memakai template lama (bilah atas, kolom teks, footer). Beranda sudah bercerita lewat data yang bergerak, jadi halaman detail terasa seperti situs lain.

Yang diminta pemilik:

- Tema halaman detail setara dengan beranda dan condong ke storytelling.
- Untuk proyek, **output yang dihasilkan** harus ikut tampil, bukan hanya prosesnya.
- Bentuknya mirip **slideshow presentasi**, dibuat dari **deck kerja yang sudah ada** (versi anonim), **maksimal 5 slide**.

Alasan memilih bentuk ini:

- Pemilik analis dan project manager yang terbiasa membawakan temuan dalam bentuk deck, jadi perekrut dan klien langsung paham formatnya.
- Beranda sudah berupa slider, sehingga membuka proyek terasa masuk lebih dalam, bukan pindah situs.
- Slide dari deck yang sudah ada jauh lebih murah daripada merancang visual khusus per proyek.
- Perekrut sering hanya punya beberapa puluh detik, jadi hasil jadi harus terlihat tanpa menggulir jauh.

## 2. Tujuan, bukan-tujuan, dan hal yang harus dihindari

### Tujuan

1. Halaman proyek menampilkan studi kasus sebagai deck **sampai 5 slide** dengan catatan pemilik di samping tiap slide.
2. Satu layar tanpa gulir di desktop, seperti beranda. Pembaca berpindah slide lewat keyboard, gambar kecil, atau klik di tepi slide.
3. Tiap slide punya alamat sendiri (`#1` sampai `#5`) yang bisa dikirim ke perekrut.
4. Tanpa JavaScript, di ponsel, dan saat dicetak, slide menjadi halaman biasa: gambar lalu catatannya, berurutan.
5. Halaman artikel dan halaman proyek memakai bingkai yang sama dengan beranda (bilah atas kecil, kotak putih di atas latar `#EBF0F8`).
6. Semua jujur: slide yang belum ada diberi label, dan anonimisasi klien dinyatakan di halaman.

### Bukan-tujuan

- Alat untuk membuat slide di situs, atau konversi otomatis PDF ke gambar saat build. Pemilik mengekspor gambarnya sendiri dari aplikasi deck.
- Penampil PDF di dalam halaman. PDF hanya tautan unduh.
- Animasi di dalam slide, geser otomatis, komentar, dan pelacakan per slide.
- Mendesain ulang halaman daftar `/projects/` dan `/blog/` (hanya pindah ke bingkai baru bila murah, bagian 7).
- Tampilan ponsel yang matang. Pada layar sempit cukup susunan bertumpuk (bagian 5.4).
- Bagian "Read next" pada artikel (baru ada satu artikel).
- Dua bahasa pada tampilan situs.

### Hal yang harus dihindari (anti-goals)

- Slide, angka, nama klien, atau hasil yang dikarang. Contoh pada mockup hanya untuk menunjukkan bentuk.
- Gambar slide yang memuat nama klien, logo, atau data sensitif. Situs tidak bisa memeriksanya, jadi ini tanggung jawab pemilik (bagian 8).
- Tampilan "PowerPoint kantor": judul slide berupa topik, banyak teks, banyak poin.
- Tombol panah kiri dan kanan di layar, tombol putar atau jeda, dan geser otomatis (keputusan pemilik di beranda, dan pembaca deck mengatur tempo sendiri).

## 3. Pendekatan yang dipertimbangkan

Lima ide sudah dibahas dengan wireframe sebelum bentuk deck dipilih:

| Ide | Isi singkat | Alasan tidak dijadikan kerangka utama |
|---|---|---|
| 1. Output dulu | Hasil jadi di bingkai besar, tiga angka, lima langkah, tiga keputusan | Bagus, tetapi sudah termuat sebagai slide 4 dan 5 pada deck |
| 2. Sebelum dan sesudah | Garis geser antara keadaan awal dan hasil | Butuh bahan "sebelum" yang nyata dan boleh ditampilkan |
| 3. Garis waktu artefak | Titik per minggu, tiap titik membuka artefak | Butuh daftar artefak per minggu |
| 4. Gulir lima bab dengan kanvas menempel | Teks bab di kiri, grafik asli di kanan | Paling mahal: lima visual khusus per proyek, dan hasil baru terlihat jauh di bawah |
| 5. Dashboard proyek satu layar | Tata letak beranda untuk satu proyek | Ruang terbatas untuk penjelasan |
| **Deck dari deck yang sudah ada (dipilih)** | Slide dari deck anonim, catatan per slide, satu layar | Murah, familier, dan menampung ide 1, 2, 3, dan 5 sebagai jenis slide |

Dua cara membangun deck dipertimbangkan:

| Cara | Kelebihan | Kekurangan |
|---|---|---|
| **A. Gambar per slide yang diekspor pemilik (dipilih)** | Tanpa dependensi baru, tampilan identik dengan deck asli, halaman tetap statis dan cepat | Teks di dalam gambar tidak terbaca pembaca layar, jadi catatan wajib memuat intinya |
| B. Slide dibangun ulang sebagai HTML | Teks terbaca mesin, bisa diperbarui | Pekerjaan desain per proyek, dan menjauh dari "deck yang sudah ada" |
| C. PDF ditanam di halaman | Paling sedikit pekerjaan | Tampilan tidak seragam antar browser, tidak ada alamat per slide, berat |

Pilihan A adalah keputusan saya (pemilik menyerahkan cara teknis kepada saya), bukan sesuatu yang ia setujui secara eksplisit.

## 4. Konten dan model data

Satu proyek = satu berkas di `src/content/projects/`, seperti sekarang. Skema `projects` (`src/content/config.ts`) mendapat dua tambahan opsional:

```
slides: array maksimal 5 item, tiap item:
  image:  string   // jalur gambar slide (rasio 16:9)
  alt:    string   // wajib, ringkasan isi slide dalam 1 sampai 2 kalimat
  title:  string   // label pendek untuk gambar kecil dan ringkasan, contoh "Finding"
  notes:  array maksimal 3 item: { label: string, text: string, tone?: "problem" | "result" }
pdf:      string   // jalur berkas PDF, opsional
anonymized: boolean (bawaan false)  // true menampilkan "client details anonymized"
role:     string   // peran pemilik, contoh "analyst and project manager"
year:     number
```

Aturan:

- Proyek **tanpa** `slides` tetap berfungsi: halaman menampilkan isi markdown seperti sekarang, di dalam bingkai baru. Ini jalur pengaman, bukan target utama.
- `alt` wajib untuk setiap slide. Tanpa itu build gagal (validasi skema), karena tulisan di dalam gambar tidak terbaca pembaca layar.
- Lebih dari 5 slide ditolak oleh skema.
- `notes[].tone`: `problem` memakai warna oranye (konteks masalah), `result` memakai biru (keputusan dan hasil), kosong memakai warna netral. Aturan ini sama dengan beranda: oranye = masalah, biru = hasil.
- Bentuk lima slide yang disarankan (panduan penulisan, bukan batasan teknis): Title, Problem (Define), Finding (Measure dan Analyze), Output (Improve), Result (Control). Judul tiap slide berupa kesimpulan ("75 dari 99 keterlambatan terjadi di gudang"), bukan topik ("Analisis"). Satu pesan per slide, kurang dari 25 kata di gambar.
- Gambar disajikan dalam format web (WebP atau AVIF) dengan bobot masing-masing sekitar 150 KB atau kurang. Cara pengoptimalan diserahkan kepada pembangun (bagian 10). `width` dan `height` ditetapkan agar tidak ada loncatan tata letak, dan slide pertama tidak dimuat malas.

## 5. Halaman proyek dan perilaku penampil

URL tetap `/projects/<slug>/`. Dibuka dari kotak Projects di beranda dan dari `/projects/`.

### 5.1 Tata letak desktop (satu layar, `100dvh`, tanpa gulir)

Empat baris: bilah atas, kotak judul, area utama, baris gambar kecil.

```
← Back to dashboard      [Mockup banner hanya di mockup]      Projects · Writing · Contact
+----------------------------------------------------------------------------------------+
| [Category]  Project title                          [Overview Esc] [Copy link] [PDF]     |
| year · my role: ... · client details anonymized                                          |
+--------------------------------------------------------+-------------------------------+
|  SLIDE 16:9 (area klik kiri dan kanan 14%)             |  My notes                      |
|                                                        |  Context  ...                  |
|  garis kemajuan                                        |  My role  ...                  |
|                                                        |  Decision ...                  |
+--------------------------------------------------------+-------------------------------+
| 1 Title | 2 Problem | 3 Finding | 4 Output | 5 Result                         <-/-> keys |
+----------------------------------------------------------------------------------------+
```

- Kolom: slide `1fr`, catatan `clamp(260px, 24vw, 340px)`. Slide memakai rasio 16:9 dan lebar maksimum `(100dvh - 290px) * 16/9` agar muat tanpa gulir.
- Gaya kotak, radius, huruf, dan palet sama dengan beranda (lihat spesifikasi beranda bagian 5).
- Banner kuning "Mockup" pada mockup tidak dibawa ke situs.

### 5.2 Navigasi dan perilaku

- **Keyboard:** panah kiri dan kanan berpindah (berputar dari slide terakhir ke pertama), `Home` dan `End` ke ujung, angka `1` sampai `5` melompat, `Esc` membuka atau menutup ringkasan. Tombol dari kolom isian (`input`, `textarea`) diabaikan.
- **Pointer:** klik gambar kecil, klik 14% di tepi kiri atau kanan slide (kursor `w-resize` dan `e-resize`, tidak masuk urutan Tab dan disembunyikan dari pembaca layar), klik kotak pada ringkasan.
- **Tidak ada** tombol panah kiri dan kanan, tombol putar atau jeda, dan geser otomatis.
- **Alamat per slide:** slide aktif ditulis ke `location.hash` (`#1` sampai `#5`) dengan `history.replaceState`. Membuka halaman dengan `#3` langsung menampilkan slide 3; hash tidak valid atau di luar rentang memakai slide 1. Perubahan hash (`hashchange`) ikut memindahkan slide.
- **Copy link:** menyalin alamat dengan hash slide aktif ke papan klip. Bila gagal, tampilkan alamatnya sebagai teks pada tombol sebentar.
- **Ringkasan (Esc atau tombol Overview):** kisi kotak untuk kelima slide (nomor besar, judul kesimpulan). Klik satu kotak melompat ke slide itu dan menutup ringkasan. Fokus pindah ke kotak pertama saat dibuka dan kembali ke tombol Overview saat ditutup.
- **Transisi:** slide berganti dengan efek pudar 0,35 detik. Di bawah mode gerak minimal tidak ada transisi.
- **PDF:** bila `pdf` ada, tombol menjadi tautan unduh. Bila tidak, tampil sebagai "PDF coming soon" (bergaris putus-putus, `aria-disabled`, seperti CV di beranda).

### 5.3 Aksesibilitas

- Tiap slide adalah `section` dengan `aria-roledescription="slide"` dan `aria-label` "N of M: judul". Slide tidak aktif memakai `inert` dan disembunyikan secara visual.
- Pembaca layar hanya mendengar slide yang dipilih pengunjung lewat satu wilayah `role="status"`: "Slide 3 of 5: Finding. ..." (judul dan catatan pertama). Perpindahan yang tidak dipicu pengunjung tidak diumumkan (tidak ada geser otomatis, jadi hampir tidak terjadi).
- Kontrol memakai elemen asli, punya nama aksesibel, `cursor: pointer`, dan cincin fokus 3px biru (aturan sama dengan beranda).
- Kontras: teks 4,5:1, komponen non-teks 3:1. Warna `.dots` dan angka daftar pada beranda sudah diperbaiki; token yang sama dipakai di sini.
- Catatan per slide wajib memuat inti isi slide, karena gambar tidak terbaca mesin. `alt` wajib dan dicek oleh skema.
- Bahasa dokumen `en`. Isi catatan mengikuti bahasa yang ditulis pemilik (bila Indonesia, elemennya diberi `lang="id"`).

### 5.4 Fallback: tanpa JavaScript, layar sempit, cetak

- HTML dari server memuat semua slide sebagai artikel berurutan: gambar, lalu catatannya. Itu tampilan bawaan.
- JavaScript meningkatkannya menjadi penampil satu layar (menambah kelas pada akar, memindahkan catatan ke panel kanan, membangun gambar kecil dan ringkasan).
- Pada lebar di bawah 900px atau tinggi di bawah 560px, penampil tidak diaktifkan (tetap bertumpuk) dan tombol Overview disembunyikan.
- Saat dicetak: susunan bertumpuk, tombol disembunyikan.

## 6. Halaman artikel (keputusan saya, belum dikonfirmasi pemilik)

Pemilik membahas halaman proyek secara rinci. Untuk artikel saya mengusulkan versi kecil yang konsisten:

- Bingkai yang sama: bilah atas kecil, lalu satu kotak putih berisi artikel, lebar baca sekitar 68 karakter.
- Kepala artikel: kategori, tanggal (`May 1, 2026`), waktu baca (`3 min read`), judul besar.
- **Indikator baca dari kotak-kotak:** baris sekitar 24 kotak kecil di bagian atas kotak. Di awal artikel kotak-kotak itu berserakan, makin ke bawah makin tersusun rapi, dan di akhir artikel tersusun penuh. Ini menggemakan cerita beranda ("berantakan lalu terukur"). Dekoratif (`aria-hidden`), mengikuti gulir pembaca, dan di bawah mode gerak minimal berubah tanpa easing.
- Badan artikel dari markdown, diberi `lang` sesuai bahasanya (artikel yang ada berbahasa Indonesia).
- Di akhir: tautan "← All writing". Tanpa "Read next".
- Bila pemilik tidak setuju, bagian ini dilepas dari rencana kerja tanpa memengaruhi halaman proyek.

## 7. Bingkai bersama halaman dalam

Komponen baru dipakai oleh halaman detail proyek dan artikel:

- `PageBar`: tautan "← Back to dashboard" di kiri, "Projects", "Writing", "Contact" di kanan. Tanpa footer.
- Gaya kotak, huruf (Schibsted Grotesk), dan palet dari `dashboard.css` (beranda). Pembangun memutuskan apakah gaya dibagi lewat berkas CSS bersama atau diulang (bagian 10), tetapi tampilannya harus sama dengan beranda.
- Transisi antar halaman: bila murah, gunakan View Transitions bawaan Astro agar membuka proyek terasa seperti membuka kotak. Ini opsional; bila rumit, dilewati.
- Halaman daftar `/projects/` dan `/blog/` dan halaman `/contact/` tidak termasuk, kecuali memakai `PageBar` yang sama bila hanya satu baris perubahan.

## 8. Tanggung jawab pemilik: anonimisasi

Situs tidak dapat memeriksa isi gambar. Sebelum satu deck dipublikasikan, pemilik memastikan:

1. Tidak ada nama klien atau perusahaan, logo, nama orang, atau nomor internal di gambar, catatan, `alt`, dan metadata berkas.
2. Angka sensitif sudah diubah atau dibulatkan sehingga tidak dapat ditelusuri.
3. Ia berhak membagikan deck itu (kebijakan perusahaan atau persetujuan atasan).
4. Berkas PDF (bila ada) sudah dibersihkan dari metadata dan komentar.

Halaman menuliskan "client details anonymized" bila `anonymized: true`. Menyatakan itu tanpa melakukannya adalah klaim palsu, jadi bendera ini hanya boleh diaktifkan setelah daftar di atas selesai.

## 9. Batasan

- Tetap di Astro 4, Tailwind 3 (hanya halaman lama), MDX, koleksi konten, dan deploy GitHub Pages yang sudah ada.
- Tanpa dependensi baru untuk penampil. Boleh ada satu dependensi pengolah gambar bila pembangun memilih `astro:assets` (cek apakah sudah termasuk dalam Astro 4 yang terpasang).
- Tanpa sumber pihak ketiga yang memblokir render.
- Logika yang dapat diuji tanpa browser (indeks, hash, pemetaan tombol) ditulis sebagai modul murni dengan tes `node --test`, seperti beranda.
- Tanpa em dash pada teks yang tampil, tanpa angka atau klien yang dikarang.

## 10. Diserahkan kepada pembangun

- Cara membagi komponen (`DeckViewer`, `PageBar`, dan lainnya) dan berkas skrip.
- Cara membagi gaya antara beranda dan halaman dalam.
- Cara mengoptimalkan gambar slide (format, ukuran, `astro:assets` atau berkas statis) selama bobot per slide tetap sekitar 150 KB atau kurang.
- Cara menangani animasi pudar dan mode gerak minimal selama perilakunya sesuai bagian 5.
- Cara menandai `hashchange` tanpa loop.
- Apakah View Transitions dipakai.

## 11. Bahan yang dibutuhkan dari pemilik

Tanpa ini halaman berjalan dengan placeholder berlabel:

1. **Satu proyek nyata** sebagai contoh pertama, dengan deck yang aman dianonimkan.
2. **Lima gambar slide** (16:9) dari deck itu, atau kurang dari lima.
3. **Catatan per slide:** hingga tiga baris (konteks, peran saya, keputusan atau angka kunci) dan `alt` per slide yang memuat inti isi slide.
4. **Judul, bidang, tahun, peran**, dan keterangan satu baris.
5. **Berkas PDF** (opsional).
6. **Konfirmasi rasio slide 16:9** (dasar mockup; bila 4:3, ukuran penampil disesuaikan).
7. **Keputusan tentang bagian 6** (halaman artikel): setuju, diubah, atau ditunda.

## 12. Risiko dan kompromi yang diketahui

- **Kerahasiaan:** deck kerja hampir selalu memuat data klien. Anonimisasi sepenuhnya di tangan pemilik (bagian 8).
- **Teks di dalam gambar** tidak terbaca pembaca layar dan mesin pencari. Mitigasi: `alt` wajib dan catatan memuat inti slide. Halaman proyek karenanya kurang kuat untuk pencarian dibanding teks biasa.
- **Tanpa kontrol jeda dan tanpa geser otomatis.** Pembaca mengatur tempo sendiri, sehingga tidak ada gerak yang berjalan lebih dari 5 detik kecuali efek pudar singkat.
- **Beranda menautkan ke proyek yang belum ada.** Selama belum ada proyek unggulan, beranda memakai placeholder berlabel dan halaman detail belum ada. Halaman ini baru bernilai setelah pemilik menyediakan proyek pertama.
- **Satu layar tanpa gulir** berarti catatan harus pendek (maksimal tiga item per slide). Catatan panjang akan memicu gulir di dalam panel catatan.
- Mockup memakai efek pudar berbasis CSS dan satuan `cqw` (container query units). Browser lama yang tidak mendukungnya tampil dengan ukuran huruf slide yang salah. Pembangun memeriksa dukungan sebelum memakainya.

## 13. Kriteria selesai

Dianggap selesai bila semuanya benar:

1. Halaman proyek dengan 5 slide tidak menggulir dan tidak meluber pada 1280 x 720, 1366 x 650, 1440 x 860, dan 1920 x 1080.
2. Navigasi keyboard (panah, `Home`, `End`, `1` sampai `5`, `Esc`), gambar kecil, dan klik tepi slide bekerja, dan alamat `#N` sinkron dengan slide aktif, termasuk saat halaman dibuka dengan hash.
3. Tidak ada tombol panah, putar, atau jeda di layar, dan tidak ada geser otomatis.
4. Tanpa JavaScript dan pada lebar 390 px, slide bertumpuk dengan catatannya dan tidak ada yang meluber ke samping.
5. Di bawah mode gerak minimal, tidak ada transisi.
6. Skema menolak proyek dengan lebih dari 5 slide atau slide tanpa `alt`, dan tes logika (indeks, hash, pemetaan tombol, skema) lolos.
7. Teks lolos kontras 4,5:1 dan komponen 3:1 (dihitung). Semua kontrol dapat dijangkau dengan keyboard dan punya cincin fokus.
8. Proyek tanpa `slides` tetap tampil di bingkai baru, dan beranda menautkannya dengan benar.
9. Halaman artikel (bila disetujui) memakai bingkai yang sama, indikator baca bekerja, dan tidak ada error di konsol.
10. `npm test` dan `npm run build` lolos, deploy GitHub Pages hijau.
11. Slide, catatan, angka, dan klaim anonimisasi nyata atau berlabel placeholder. Tidak ada yang dikarang.
12. Pemilik sudah menonton hasilnya di browser biasa dan menyetujuinya.
