# Product Requirements Document (PRD) — RancangNikah (MVP v1.0)

- **Nama Produk:** RancangNikah *(Opsional: SaroNikah / TataHari)*
- **Versi:** 1.0 (MVP)
- **Platform:** Web Application / Progressive Web App (PWA — Mobile-First & Desktop Responsive)
- **Target Rilis:** Fase 1 (Preset: Adat Bugis-Makassar, Modern/Nasional, & Hybrid)

---

## 1. Ringkasan Eksekutif & Latar Belakang

### 1.1 Masalah (*Problem Statement*)
Calon pengantin dan panitia keluarga sering mengalami stres dan kewalahan saat mempersiapkan pernikahan karena banyaknya variabel yang dikelola secara terpisah:
1. Perhitungan anggaran acara dan takaran belanja bahan dapur (untuk sistem masak sendiri/*saro*/*rewang*) maupun pembagian porsi katering (*buffet* vs. gubukan).
2. Penyusunan jadwal acara (*rundown*) dan draf naskah MC yang sesuai dengan tata cara adat maupun konsep modern.
3. Pembuatan undangan digital dan undangan cetak fisik yang sering mengalami revisi berulang (salah gelar adat, perubahan jam, atau daftar *turut mengundang*) dengan biaya tambahan di percetakan.

### 1.2 Solusi (*Value Proposition*)
**RancangNikah** adalah platform perencanaan pernikahan berbasis *Single Source of Truth* (sekali input data mempelai, jadwal, dan jumlah tamu) yang secara otomatis menghasilkan:
- Kalkulasi anggaran dan rincian daftar belanja pasar / pembagian porsi katering.
- Generator *rundown* acara jam per jam beserta draf *Cue Card* MC dinamis.
- Undangan digital responsif dengan RSVP dan generator file **Undangan Cetak Siap Print (PDF)** dalam satu ekosistem terpadu.

### 1.3 Target Pengguna & Model Bisnis
1. **B2C (Calon Pengantin & Panitia Keluarga):**
   - **Freemium:** Akses gratis kalkulator anggaran, kalkulator porsi dapur/katering, dan preview *rundown*.
   - **Paket Komplit (Sekali Bayar per Acara — Rp 79.000 – Rp 99.000):** Buka kunci ekspor PDF belanja pasar, generator teks MC, Undangan Digital + RSVP, dan Undangan Cetak Siap *Print* tanpa batas revisi.
2. **B2B (Mitra Vendor Lokal — Rp 149.000/bulan):**
   - MUA/Perias Adat (*Indo Botting*), WO skala kecil, dan percetakan digital/fotokopian lokal untuk mengelola banyak proyek klien setiap bulan.

---

## 2. Arsitektur Konsep Acara (Multi-Concept Engine)

Aplikasi mendukung 3 mode perencanaan yang dapat dipilih saat *onboarding*:
1. **Mode Adat Penuh (Peluncuran Awal: Adat Bugis-Makassar):**
   - Mendukung opsi penggabungan prosesi (misal: *Mappettu Ada + Mappenre Dui*, atau *Akad + Resepsi + Mapparola Simbolis* dalam satu hari di rumah mempelai wanita).
   - Kalkulator konsumsi menggunakan **Sistem Masak Sendiri (*Saro*)** dengan konversi bahan baku pasar otomatis.
   - Mendukung pencatatan dana khusus adat (*Uang Panai / Dui Menre*, *Sompa*, *Erang-erang*, dan buku sumbangan tamu/*Passolo*).
2. **Mode Modern / Nasional:**
   - Kalkulator konsumsi menggunakan **Sistem Katering** (rasio *Buffet Utama* vs. *Gubukan / Stall*).
   - Pelacak pembayaran vendor (*Booking Fee/DP*, termin, pelunasan).
   - Desain undangan minimalis/botanical dan *rundown* resepsi modern.
3. **Mode Hybrid (Kombinasi Adat & Modern):**
   - Menggabungkan prosesi adat pada sesi akad/pagi hari dengan jamuan katering modern pada sesi resepsi.

---

## 3. Spesifikasi Fungsional Modul MVP

### Modul 1: Onboarding & Data Induk (*Single Source of Truth*)
- **Wizard Form Bertahap:**
  - **Langkah 1 (Konsep):** Pilih Mode (`Adat`, `Modern`, `Hybrid`) dan Preset Budaya (`Bugis-Makassar`, `Nasional/Umum`).
  - **Langkah 2 (Mempelai & Keluarga):** Nama lengkap, panggilan, gelar adat/akademik (contoh: *Andi*, *Haji*, *Petta*), nama kedua orang tua, serta daftar *Turut Mengundang*.
  - **Langkah 3 (Jadwal & Lokasi):** Tanggal & jam tiap sesi acara, alamat lengkap rumah/gedung, dan tautan Google Maps.
  - **Langkah 4 (Parameter Tamu):** Jumlah undangan disebar dan faktor pengali tamu (default `2.5x` untuk acara rumahan/adat, `2x` untuk modern).
- **Autosave:** Penyimpanan otomatis ke *local storage* dan database pada setiap perpindahan langkah.

### Modul 2: Kalkulator Anggaran, Porsi & Belanja Dapur/Katering
- **Sub-modul Masak Sendiri (*Saro*):**
  - Input jumlah porsi target dan pilih menu khas (contoh: *Toppalada Daging*, *Nasu Likku Ayam*, *Mie Goreng*, *Acar Kuning*, *Kue Bosara*).
  - Kalkulasi otomatis kebutuhan bahan baku dalam satuan pasar (`kg`, `ekor`, `butir`, `ikat`, `liter`) beserta estimasi harga lokal.
  - Pengelompokan otomatis jadwal belanja: **Bahan Kering (H-2)** dan **Bahan Basah & Segar (H-1)**.
- **Sub-modul Katering Modern:**
  - Input jumlah tamu dan rasio hidangan (default `60% Buffet Utama : 40% Gubukan/Stall`).
  - Rekomendasi pembagian porsi per item menu gubukan dan estimasi total biaya.
- **Pelacak Keuangan & Buku Tamu (*Passolo*):**
  - Input pemasukan (termasuk *Dui Menre*), pencatatan pengeluaran aktual vs. anggaran, dan pencatatan sumbangan amplop/barang tamu.
- **Output:** Ekspor PDF Daftar Belanja Pasar & Ringkasan Anggaran, serta tombol *Share to WhatsApp* (format teks rapi untuk grup panitia keluarga).

### Modul 3: Generator *Rundown* & Naskah MC Otomatis
- **Auto-Generate Schedule:** Membuat susunan acara otomatis berdasarkan rangkaian prosesi yang diaktifkan pengguna.
- **Kustomisasi Interaktif:** Pengguna dapat menggeser jam, menambah/menghapus sesi, dan mengisi daftar nama keluarga yang bertugas (contoh: daftar pemangku adat *Mappacci* atau pemberi *Passio*).
- **Dynamic MC Script Generator:** Menghasilkan draf teks MC lengkap yang otomatis menyisipkan nama mempelai, orang tua, lokasi, dan urutan acara.
- **Output:** Ekspor PDF *Rundown* Panitia dan PDF *Cue Card* MC.

### Modul 4: Generator Undangan Cetak (Siap *Print*) & Undangan Digital
- **Undangan Cetak (*Print-Ready PDF Generator*):**
  - Koleksi template visual terkurasi:
    - *Kategori Adat Bugis-Makassar:* Ornamen *Lipak Sabbe* (Sarung Sutra), Aksara Lontara, palet warna Marun-Emas, Hijau Botol-Emas, dan Krem Klasik.
    - *Kategori Modern:* Minimalis, Monokrom, Botanical, dan Rustic.
  - Pilihan format cetak: **Single Card (A5 / A6)** dan **Layout 2-Up (2 undangan dalam 1 lembar A4/F4)** lengkap dengan margin aman (*bleed*) dan garis potong (*crop marks*).
  - Auto-generate **QR Code Google Maps** dan **QR Code RSVP Digital** pada bagian bawah undangan cetak.
  - Bebas edit teks dan unduh ulang PDF resolusi tinggi (300 DPI) tanpa batas.
- **Undangan Digital (Public Web Link):**
  - URL unik (`rancangnikah.id/nama-mempelai`).
  - Fitur: Sampul pembuka (*cover*), hitung mundur waktu acara, tombol navigasi Google Maps, informasi rekening/amplop digital, dan formulir **RSVP (Konfirmasi Kehadiran & Jumlah Tamu)** yang langsung terhubung ke dasbor kalkulator porsi.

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
- **Performa PDF:** Rendering file PDF undangan cetak harus selesai di bawah 5 detik dengan tipografi tajam (vektor) dan posisi *QR Code* yang presisi.
- **Aksesibilitas Pengguna Daerah:** Antarmuka menggunakan bahasa Indonesia yang lugas, ukuran font yang mudah dibaca oleh pengguna non-teknis/orang tua, serta tombol aksi utama yang jelas.
- **Keamanan Data:** Data pribadi mempelai, informasi rekening amplop digital, dan catatan sumbangan *passolo* hanya dapat diakses oleh pemilik proyek pernikahan terkait.