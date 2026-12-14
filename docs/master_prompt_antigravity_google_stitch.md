# Master Prompt — Antigravity & Google Stitch

Dokumen ini berisi dua bagian prompt siap pakai:

1. **Bagian 1:** Prompt untuk **Google Stitch** (untuk menghasilkan desain UI/UX lengkap mulai dari Landing Page hingga Dasbor Aplikasi).
2. **Bagian 2:** System / Master Prompt untuk **Antigravity** (untuk membangun _codebase_ full-stack aplikasi berdasarkan desain dan PRD).

---

## BAGIAN 1: Prompt UI/UX untuk Google Stitch

_Salin dan tempelkan prompt berikut ke **Google Stitch** (Anda dapat menjalankannya secara bertahap per halaman atau sekaligus sesuai kebutuhan layar di Stitch)._

### 1.1 Prompt Desain Landing Page (`Landing Page`)

> **Prompt:**
> Design a modern, warm, and trustworthy SaaS web application landing page for **"RancangNikah"** — an all-in-one wedding planning platform tailored for both Indonesian Traditional (_Adat_, starting with Bugis-Makassar) and Modern weddings.
>
> **Visual Style & Color Palette:**
>
> - Aesthetic: Warm cultural elegance meets clean modern SaaS.
> - Primary Color: Deep Emerald Green (`#0F5132`) or Rich Maroon (`#7A1C24`) paired with Warm Champagne Gold (`#C5A059`) accents.
> - Background: Soft Warm Ivory (`#FAF8F5`) and crisp White (`#FFFFFF`) cards with subtle traditional geometric borders (_Lipak Sabbe_ / silk weave pattern watermark).
> - Typography: Elegant Serif (_Playfair Display_ or _Cormorant Garamond_) for headings, paired with clean Sans-Serif (_Plus Jakarta Sans_ or _Inter_) for UI and body text.
>
> **Sections to Include:**
>
> 1. **Navbar:** Logo "RancangNikah", links (_Fitur Utama_, _Kalkulator Gratis_, _Template Undangan_, _Harga_), and CTAs (_Masuk_ & _Mulai Rencanakan Gratis_).
> 2. **Hero Section:** Headline _"Rencanakan Pernikahan Adat & Modern Tanpa Pusing Hitung Ulang"_, subheadline explaining single-input automation for kitchen/catering portions, rundowns, and print-ready + digital invitations. Primary CTA button _"Coba Kalkulator Porsi Gratis"_ and a rich dashboard UI preview mockup showing a wedding budget & kitchen shopping list card.
> 3. **Interactive Feature Highlight (3 Pillars):**
>     - Card 1: **Kalkulator Dapur (_Saro_) & Katering** (Auto-calculate market ingredients for 300+ guests or buffet/stall splits).
>     - Card 2: **Generator Rundown & Teks MC Otomatis** (Pre-built flows for _Mappettu Ada_, _Mappacci_, _Akad_, _Resepsi_, and Modern receptions).
>     - Card 3: **Undangan Cetak Siap Print (PDF) & Digital** (One-click 2-up A4 print layout with QR Maps + mobile web invitation).
> 4. **Concept Switcher Preview:** Interactive tabs showing how the app adapts between _"Adat Bugis-Makassar"_, _"Modern / Nasional"_, and _"Hybrid"_.
> 5. **Pricing Section (Simple & Transparent):**
>     - _Gratis (Rp 0)_: Kalkulator Anggaran & Porsi Dapur.
>     - _Paket Komplit (Rp 89.000 / Sekali Bayar)_: Ekspor PDF Belanja, Teks MC, Undangan Digital + Undangan Cetak Unlimited Revisi (Highlighted as Best Value).
>     - _Mitra Vendor B2B (Rp 149.000 / Bulan)_: Untuk MUA / _Indo Botting_ & Percetakan Lokal.
> 6. **Footer:** Clean footer with cultural motif divider, quick links, and WhatsApp support badge.

---

### 1.2 Prompt Desain Halaman Onboarding Wizard (`Onboarding Wizard`)

> **Prompt:**
> Design a clean, distraction-free multi-step onboarding wizard screen for **"RancangNikah"** with a top progress stepper (`1. Konsep Acara` -> `2. Data Mempelai` -> `3. Jadwal & Lokasi` -> `4. Estimasi Tamu`).
>
> - Warm Ivory background (`#FAF8F5`) with a centered white card (`max-width: 720px`), soft shadow, and gold accent borders.
> - **Step 1 View:** Three selectable visual cards with icons for choosing Wedding Concept: **"Adat Penuh (Bugis-Makassar)"**, **"Modern / Nasional"**, and **"Hybrid (Adat + Modern)"**, plus a toggle for Consumption Mode (**"Masak Sendiri / Gotong Royong"** vs. **"Katering / Gedung"**).
> - Include a sticky bottom bar with _"Kembali"_ and primary emerald/gold button _"Simpan & Lanjut"_, plus a subtle _"Tersimpan otomatis"_ indicator.

---

### 1.3 Prompt Desain Dasbor Utama & Kalkulator Dapur/Katering (`Main Dashboard & Kitchen Calculator`)

> **Prompt:**
> Design the main authenticated SaaS dashboard for **"RancangNikah"** using a clean left sidebar navigation (_Ringkasan_, _Anggaran & Kas_, _Kalkulator Dapur/Katering_, _Rundown & Teks MC_, _Undangan Cetak & Digital_, _Buku Tamu / Passolo_) and a spacious main workspace.
>
> - **Top Summary KPI Cards (4 cards):** Total Anggaran (_Dui Menre_ / Dana Pesta), Target Porsi Tamu (`300 Porsi` dari `120 Undangan`), Status Rundown, and RSVP Terkonfirmasi.
> - **Main Interactive Widget (Kalkulator Belanja Dapur Masak Sendiri):**
>     - Menu selector pills (_Toppalada Daging_, _Nasu Likku Ayam_, _Mie Goreng_, _Kue Bosara_).
>     - Structured two-tab shopping list table: **"Belanja Bahan Kering (H-2)"** and **"Belanja Bahan Basah (H-1)"** showing Item Name, Auto-calculated Market Quantity (`18 kg`, `25 ekor`, `5 kg`), and Estimated Cost in Rupiah.
>     - Top-right action buttons: **"Unduh PDF Belanja Pasar"** (Primary) and **"Kirim ke WhatsApp Panitia"** (Green WhatsApp outline button).

---

### 1.4 Prompt Desain Generator Undangan Cetak & Digital (`Invitation Builder & Print Preview`)

> **Prompt:**
> Design a split-screen Invitation Builder screen for **"RancangNikah"**.
>
> - **Left Panel (Controls & Templates):**
>     - Template category tabs: _"Adat Bugis (Lipak Sabbe & Lontara)"_ and _"Modern Minimalis"_.
>     - Thumbnail grid of invitation designs.
>     - Toggle switch between **"Versi Cetak (PDF Siap Print)"** and **"Versi Digital (Web Link)"**.
>     - Paper layout selector for print: **"Single Card (A5)"** vs. **"Hemat Kertas: 2-Up dalam 1 Lembar A4 (Dengan Garis Potong)"**.
>     - Quick edit accordion for _"Turut Mengundang"_ list and Google Maps link.
> - **Right Panel (Live Print-Ready Preview Canvas):**
>     - Realistic paper sheet preview showing two side-by-side traditional Bugis wedding invitations on an A4 sheet with dashed crop marks, gold silk border ornaments, serif typography, and a generated **QR Code Lokasi** at the bottom.
>     - Floating primary CTA button at top right: **"Unduh PDF Siap Cetak (300 DPI)"**.

---

## BAGIAN 2: Master Prompt untuk Antigravity (Full-Stack Development)

_Salin dan tempelkan prompt ini ke **Antigravity** sebagai instruksi utama pembangunan aplikasi setelah desain UI siap._

```text
You are an expert Full-Stack Software Architect and Senior Product Engineer. Build the MVP v1.0 of "RancangNikah", an all-in-one SaaS wedding planning web application supporting Traditional Indonesian (starting with Bugis-Makassar), Modern, and Hybrid weddings.

### 1. CORE ARCHITECTURE & TECH STACK
- Framework: Next.js (App Router) with TypeScript and Tailwind CSS (or Laravel + Inertia/React if configured, default to Next.js + Prisma + PostgreSQL/Supabase).
- Styling: Match the UI design system (Warm Ivory #FAF8F5 background, Deep Emerald #0F5132 / Maroon #7A1C24 primary, Champagne Gold #C5A059 accents, Playfair Display headings, Plus Jakarta Sans body).
- PDF Generation: Use `@react-pdf/renderer` or Puppeteer/Playwright server-side rendering to generate crisp, high-resolution, print-ready PDFs (with exact mm dimensions, crop marks, and embedded QR codes using `qrcode`).
- State & Persistence: Implement autosave on multi-step forms so users never lose progress.

### 2. MODULAR MULTI-CULTURE DATA ARCHITECTURE
Design the database schema to be modular so new regional traditions (Jawa, Sunda, Minang) can be added via database presets without rewriting core logic:
- `CulturalPreset`: stores culture name (`Bugis-Makassar`, `Nasional`), custom terminology JSON (`Dui Menre`, `Sompa`, `Mappacci`, `Passolo`), and default ritual templates.
- `Wedding`: stores `conceptType` (`ADAT`, `MODERN`, `HYBRID`), `consumptionMode` (`SELF_COOK`, `CATERING`), bride/groom details (including traditional titles like *Andi*, *Haji*, *Petta*), parent names, `coHosts` (Turut Mengundang), `invitationCount`, `guestMultiplier` (default 2.5 for Adat, 2.0 for Modern), and `isPaid` status.
- `MenuPreset` & `MenuIngredient`: stores recipes with base quantities per 100 portions, market units (`kg`, `ekor`, `butir`, `ikat`, `liter`), estimated unit prices, and shopping schedule tags (`DRY_H2` vs `WET_H1`).
- `WeddingRundown`: stores time-slotted activities, PIC names, and dynamic MC script templates with variable placeholders (`{{groom_name}}`, `{{bride_name}}`, `{{venue}}`).
- `GuestRsvpAndGift`: stores digital RSVP responses (updating expected guest counts) and digital gift/Passolo records.

### 3. KEY FEATURES TO IMPLEMENT (MVP)
1. **Free Lead-Magnet Calculator & Onboarding Wizard:**
   - Allow users to calculate wedding budgets and kitchen/catering portions immediately without hard paywalls.
   - **Self-Cook Engine (`SELF_COOK`):** Multiply `invitationCount * guestMultiplier` to get `targetPortions`. Scale all selected menu ingredients proportionally, round up to practical market units, separate into "Belanja Kering (H-2)" and "Belanja Basah (H-1)", and generate a formatted WhatsApp share message.
   - **Catering Engine (`CATERING`):** Split `targetPortions` into `60% Buffet` and `40% Stall/Gubukan` across selected stall items.
2. **Dynamic Rundown & MC Script Generator:**
   - Pre-populate schedule templates based on selected options (e.g., Combined *Mappettu Ada + Mappenre Dui*, Single-day *Akad + Resepsi + Symbolic Mapparola* at the bride's home, or Modern Reception).
   - Auto-inject couple and parent names into formal/traditional MC scripts.
3. **Single-Source-of-Truth Print & Digital Invitation Builder:**
   - Reuse data from the `Wedding` profile automatically—zero double data entry.
   - **Print-Ready PDF Generator:** Support `Single Card (A5)` and `2-Up A4 Sheet` (two invitations side-by-side on one A4 page with dashed crop marks and safe bleed margins). Embed a scannable QR Code for Google Maps location and Digital RSVP URL. Offer traditional Bugis (*Lipak Sabbe* & Lontara motif) and Modern Minimalist templates.
   - **Public Digital Invitation Page (`/u/[slug]`):** Mobile-first public page with countdown timer, Google Maps deep link, digital envelope/bank details, and live RSVP form.
4. **Freemium & Pay-Per-Event Gate:**
   - Free users can view all calculations and preview watermarks.
   - Unlocking high-res print PDF exports (no watermark), MC script PDFs, and custom public digital invitation links requires upgrading to the One-Time Event Pass (or B2B Vendor subscription).

### 4. EXECUTION STEPS
1. Set up the Prisma schema and seed initial data for **Bugis-Makassar** presets (traditional menus like *Toppalada*, *Nasu Likku*, *Kue Bosara*, and traditional rundown stages) plus **Modern/National** presets.
2. Build the responsive Landing Page and Multi-Step Onboarding Wizard.
3. Build the Dashboard with interactive Kitchen/Catering Calculator, Budget/Passolo Tracker, Rundown/MC Editor, and Split-Screen Invitation Builder.
4. Implement the 2-Up A4 Print PDF export engine and test QR code rendering.
```
