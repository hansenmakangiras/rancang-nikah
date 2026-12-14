# Product Requirements Document (PRD) — RancangNikah (MVP v1.0)

- **Nama Produk:** RancangNikah _(Opsional: SaroNikah / TataHari)_
- **Versi:** 1.0 (MVP)
- **Platform:** Web Application / Progressive Web App (PWA — Mobile-First & Desktop Responsive)
- **Target Rilis:** Fase 1 (Preset: Adat Bugis-Makassar, Modern/Nasional, & Hybrid)

---

## 1. Ringkasan Eksekutif & Latar Belakang

### 1.1 Masalah (_Problem Statement_)

Calon pengantin dan panitia keluarga sering mengalami stres dan kewalahan saat mempersiapkan pernikahan karena banyaknya variabel yang dikelola secara terpisah:

1. Perhitungan anggaran acara dan takaran belanja bahan dapur (untuk sistem masak sendiri/_saro_/_rewang_) maupun pembagian porsi katering (_buffet_ vs. gubukan).
2. Penyusunan jadwal acara (_rundown_) dan draf naskah MC yang sesuai dengan tata cara adat maupun konsep modern.
3. Pembuatan undangan digital dan undangan cetak fisik yang sering mengalami revisi berulang (salah gelar adat, perubahan jam, atau daftar _turut mengundang_) dengan biaya tambahan di percetakan.

### 1.2 Solusi (_Value Proposition_)

**RancangNikah** adalah platform perencanaan pernikahan berbasis _Single Source of Truth_ (sekali input data mempelai, jadwal, dan jumlah tamu) yang secara otomatis menghasilkan:

- Kalkulasi anggaran dan rincian daftar belanja pasar / pembagian porsi katering.
- Generator _rundown_ acara jam per jam beserta draf _Cue Card_ MC dinamis.
- Undangan digital responsif dengan RSVP dan generator file **Undangan Cetak Siap Print (PDF)** dalam satu ekosistem terpadu.

### 1.3 Target Pengguna & Model Bisnis

1. **B2C (Calon Pengantin & Panitia Keluarga):**
    - **Freemium:** Akses gratis kalkulator anggaran, kalkulator porsi dapur/katering, dan preview _rundown_.
    - **Paket Komplit (Sekali Bayar per Acara — Rp 79.000 – Rp 99.000):** Buka kunci ekspor PDF belanja pasar, generator teks MC, Undangan Digital + RSVP, dan Undangan Cetak Siap _Print_ tanpa batas revisi.
2. **B2B (Mitra Vendor Lokal — Rp 149.000/bulan):**
    - MUA/Perias Adat (_Indo Botting_), WO skala kecil, dan percetakan digital/fotokopian lokal untuk mengelola banyak proyek klien setiap bulan.

---

## 2. Arsitektur Konsep Acara (Multi-Concept Engine)

Aplikasi mendukung 3 mode perencanaan yang dapat dipilih saat _onboarding_:

1. **Mode Adat Penuh (Peluncuran Awal: Adat Bugis-Makassar):**
    - Mendukung opsi penggabungan prosesi (misal: _Mappettu Ada + Mappenre Dui_, atau _Akad + Resepsi + Mapparola Simbolis_ dalam satu hari di rumah mempelai wanita).
    - Kalkulator konsumsi menggunakan **Sistem Masak Sendiri (_Saro_)** dengan konversi bahan baku pasar otomatis.
    - Mendukung pencatatan dana khusus adat (_Uang Panai / Dui Menre_, _Sompa_, _Erang-erang_, dan buku sumbangan tamu/_Passolo_).
2. **Mode Modern / Nasional:**
    - Kalkulator konsumsi menggunakan **Sistem Katering** (rasio _Buffet Utama_ vs. _Gubukan / Stall_).
    - Pelacak pembayaran vendor (_Booking Fee/DP_, termin, pelunasan).
    - Desain undangan minimalis/botanical dan _rundown_ resepsi modern.
3. **Mode Hybrid (Kombinasi Adat & Modern):**
    - Menggabungkan prosesi adat pada sesi akad/pagi hari dengan jamuan katering modern pada sesi resepsi.

---

## 3. Spesifikasi Fungsional Modul MVP

### Modul 1: Onboarding & Data Induk (_Single Source of Truth_)

- **Wizard Form Bertahap:**
    - **Langkah 1 (Konsep):** Pilih Mode (`Adat`, `Modern`, `Hybrid`) dan Preset Budaya (`Bugis-Makassar`, `Nasional/Umum`).
    - **Langkah 2 (Mempelai & Keluarga):** Nama lengkap, panggilan, gelar adat/akademik (contoh: _Andi_, _Haji_, _Petta_), nama kedua orang tua, serta daftar _Turut Mengundang_.
    - **Langkah 3 (Jadwal & Lokasi):** Tanggal & jam tiap sesi acara, alamat lengkap rumah/gedung, dan tautan Google Maps.
    - **Langkah 4 (Parameter Tamu):** Jumlah undangan disebar dan faktor pengali tamu (default `2.5x` untuk acara rumahan/adat, `2x` untuk modern).
- **Autosave:** Penyimpanan otomatis ke _local storage_ dan database pada setiap perpindahan langkah.

### Modul 2: Kalkulator Anggaran, Porsi & Belanja Dapur/Katering

- **Sub-modul Masak Sendiri (_Saro_):**
    - Input jumlah porsi target dan pilih menu khas (contoh: _Toppalada Daging_, _Nasu Likku Ayam_, _Mie Goreng_, _Acar Kuning_, _Kue Bosara_).
    - Kalkulasi otomatis kebutuhan bahan baku dalam satuan pasar (`kg`, `ekor`, `butir`, `ikat`, `liter`) beserta estimasi harga lokal.
    - Pengelompokan otomatis jadwal belanja: **Bahan Kering (H-2)** dan **Bahan Basah & Segar (H-1)**.
- **Sub-modul Katering Modern:**
    - Input jumlah tamu dan rasio hidangan (default `60% Buffet Utama : 40% Gubukan/Stall`).
    - Rekomendasi pembagian porsi per item menu gubukan dan estimasi total biaya.
- **Pelacak Keuangan & Buku Tamu (_Passolo_):**
    - Input pemasukan (termasuk _Dui Menre_), pencatatan pengeluaran aktual vs. anggaran, dan pencatatan sumbangan amplop/barang tamu.
- **Output:** Ekspor PDF Daftar Belanja Pasar & Ringkasan Anggaran, serta tombol _Share to WhatsApp_ (format teks rapi untuk grup panitia keluarga).

### Modul 3: Generator _Rundown_ & Naskah MC Otomatis

- **Auto-Generate Schedule:** Membuat susunan acara otomatis berdasarkan rangkaian prosesi yang diaktifkan pengguna.
- **Kustomisasi Interaktif:** Pengguna dapat menggeser jam, menambah/menghapus sesi, dan mengisi daftar nama keluarga yang bertugas (contoh: daftar pemangku adat _Mappacci_ atau pemberi _Passio_).
- **Dynamic MC Script Generator:** Menghasilkan draf teks MC lengkap yang otomatis menyisipkan nama mempelai, orang tua, lokasi, dan urutan acara.
- **Output:** Ekspor PDF _Rundown_ Panitia dan PDF _Cue Card_ MC.

### Modul 4: Generator Undangan Cetak (Siap _Print_) & Undangan Digital

- **Undangan Cetak (_Print-Ready PDF Generator_):**
    - Koleksi template visual terkurasi:
        - _Kategori Adat Bugis-Makassar:_ Ornamen _Lipak Sabbe_ (Sarung Sutra), Aksara Lontara, palet warna Marun-Emas, Hijau Botol-Emas, dan Krem Klasik.
        - _Kategori Modern:_ Minimalis, Monokrom, Botanical, dan Rustic.
    - Pilihan format cetak: **Single Card (A5 / A6)** dan **Layout 2-Up (2 undangan dalam 1 lembar A4/F4)** lengkap dengan margin aman (_bleed_) dan garis potong (_crop marks_).
    - Auto-generate **QR Code Google Maps** dan **QR Code RSVP Digital** pada bagian bawah undangan cetak.
    - Bebas edit teks dan unduh ulang PDF resolusi tinggi (300 DPI) tanpa batas.
- **Undangan Digital (Public Web Link):**
    - URL unik (`rancangnikah.id/nama-mempelai`).
    - Fitur: Sampul pembuka (_cover_), hitung mundur waktu acara, tombol navigasi Google Maps, informasi rekening/amplop digital, dan formulir **RSVP (Konfirmasi Kehadiran & Jumlah Tamu)** yang langsung terhubung ke dasbor kalkulator porsi.

---

## 4. Skema Database Inti (High-Level ERD)

1. `users`: `id`, `name`, `email`, `phone`, `role` (`couple`, `vendor_b2b`, `admin`), `subscription_tier`.
2. `weddings`: `id`, `user_id`, `slug`, `concept_type` (`adat`, `modern`, `hybrid`), `cultural_preset_id`, `groom_data` (JSON), `bride_data` (JSON), `family_co_hosts` (JSON), `invitation_count`, `guest_multiplier`, `is_paid`.
3. `cultural_presets`: `id`, `name` (`Bugis-Makassar`, `Nasional`), `custom_terms` (JSON: istilah mahar, uang belanja, sumbangan).
4. `wedding_events`: `id`, `wedding_id`, `event_type` (`mappettu_ada`, `mappacci`, `akad`, `resepsi`, `mapparola`), `event_date`, `start_time`, `end_time`, `venue_name`, `venue_address`, `gmaps_url`.
5. `budget_items`: `id`, `wedding_id`, `category`, `item_name`, `estimated_cost`, `actual_cost`, `status`.
6. `menu_presets` & `menu_ingredients`: Master resep dan rumus takaran bahan per 100 porsi beserta kategori belanja (`dry_h2`, `wet_h1`).
7. `wedding_rundowns`: `id`, `wedding_id`, `event_id`, `time_slot`, `activity_title`, `pic_names`, `mc_script_text`, `sort_order`.
8. `invitation_templates`: `id`, `name`, `category` (`adat_bugis`, `modern`), `type` (`print_pdf`, `digital_web`), `layout_config` (JSON).
9. `rsvps_and_gifts`: `id`, `wedding_id`, `guest_name`, `attendance_status`, `pax_count`, `gift_type` (`cash`, `item`), `gift_amount_or_note`.

---

## 5. Non-Functional Requirements & Guardrails

- **Performa PDF:** Rendering file PDF undangan cetak harus selesai di bawah 5 detik dengan tipografi tajam (vektor) dan posisi _QR Code_ yang presisi.
- **Aksesibilitas Pengguna Daerah:** Antarmuka menggunakan bahasa Indonesia yang lugas, ukuran font yang mudah dibaca oleh pengguna non-teknis/orang tua, serta tombol aksi utama yang jelas.
- **Keamanan Data:** Data pribadi mempelai, informasi rekening amplop digital, dan catatan sumbangan _passolo_ hanya dapat diakses oleh pemilik proyek pernikahan terkait.
