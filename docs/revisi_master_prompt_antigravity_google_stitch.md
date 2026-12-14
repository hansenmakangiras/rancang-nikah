# MASTER PROMPT RANCANGNIKAH

## Google Stitch dan Antigravity

---

## BAGIAN 1: PROMPT UNTUK GOOGLE STITCH

Gunakan file desain sebagai sumber visual utama. File HTML di `desain/` adalah referensi layar, bukan kode produksi. Saat membuat UI, ikuti layout, warna, tipografi, komponen, dan hierarki yang terlihat; terjemahkan ke React yang sesuai dengan struktur proyek.

### Aturan desain bersama

- Buka `desain/rancangnikah_design_system.md` dan file layar terkait sebelum membuat masing-masing halaman.
- Ikuti token warna dan tipografi di design system: deep emerald `#0F5132`, champagne gold `#C5A059`, rich maroon `#7A1C24`, warm ivory `#FAF8F5`, Playfair Display, Plus Jakarta Sans, dan JetBrains Mono untuk angka/kode.
- Pertahankan nuansa Warm Cultural Elegance, pola Lipak Sabbe yang halus, card putih, border tipis, dan ruang yang lega. Hindari mengganti desain dengan template dashboard generik atau efek dekoratif yang tidak ada di referensi.
- Buat tampilan responsif dan dapat diakses. Ikuti layout mobile layar referensi, terutama dashboard panitia dan undangan digital.
- Isi nama, nominal, tanggal, jumlah, dan harga dalam HTML desain hanyalah data contoh. Jangan jadikan angka tersebut aturan bisnis atau data produksi.
- Hasilkan komponen React + TypeScript + Tailwind yang sesuai dengan versi dan konvensi proyek. Jangan mengirim ulang halaman sebagai HTML statis.

### Prompt dasar Stitch

> Build the requested RancangNikah screen in Bahasa Indonesia. Before designing, inspect `desain/rancangnikah_design_system.md` and the specific screen reference named in the task. Treat the PRD at `docs/prd_lengkap_rancangnikah_mvp.md` as the source for product behavior and the referenced HTML as the source for visual layout. Match the reference closely, including its responsive structure, warm cultural visual language, spacing, typography, colors, and component hierarchy. Use realistic but clearly illustrative content; do not treat names, prices, dates, totals, or counts in the static mockup as business rules. Return React + TypeScript + Tailwind components that fit the existing repository. Do not invent features or alter the design system.

### Layar dan referensi visual

Gunakan prompt dasar di atas bersama file layar yang sesuai. Kerjakan per layar, lalu cek kembali konsistensi antarhalaman.

1. **Landing page** — `desain/rancangnikah_landing_page/code.html`. Pertahankan navbar, hero dua kolom, mockup ringkasan/daftar belanja, showcase konsep, fitur, paket harga, dan footer. Jangan mengubah klaim atau nominal harga yang belum dipastikan; PRD memberi rentang harga Paket Komplit Rp 79.000–Rp 99.000 per acara.
2. **Masuk dan daftar** — `desain/rancangnikah_masuk_daftar/code.html`. Ikuti card autentikasi terpusat, tab masuk/daftar, form, dan konteks visual Lipak Sabbe.
3. **Wizard onboarding** — `desain/rancangnikah_onboarding_wizard/code.html`. Ikuti stepper empat langkah untuk konsep, data mempelai, jadwal/lokasi, dan estimasi tamu. Tampilkan mode Adat, Modern, Hybrid serta pilihan konsumsi Saro/Katering.
4. **Ringkasan acara** — `desain/rancangnikah_ringkasan/code.html`. Ikuti KPI, checklist persiapan, progres rundown, jadwal prosesi, dan RSVP.
5. **Anggaran dan kas** — `desain/rancangnikah_anggaran_kas/code.html`. Tampilkan ringkasan dana, anggaran vs. realisasi, pembayaran vendor, dan kas.
6. **Kalkulator dapur** — `desain/rancangnikah_dasbor_kalkulator_dapur/code.html`. Tampilkan mode Saro/Katering, estimasi porsi, menu, daftar bahan kering H-2/basah H-1, dan biaya.
7. **Kalkulator katering dan gubukan** — `desain/rancangnikah_kalkulator_katering_gubukan/code.html`. Ikuti kontrol rasio, ringkasan porsi/biaya buffet dan stall, tabel menu, serta brief vendor. Gunakan rasio default 60:40 dari PRD, bukan nilai contoh layar.
8. **Rundown dan teks MC** — `desain/rancangnikah_rundown_teks_mc/code.html`. Ikuti pemilih prosesi, timeline yang dapat diedit, panel naskah MC dinamis, serta ekspor PDF/berbagi.
9. **Generator undangan cetak dan digital** — `desain/rancangnikah_generator_undangan_cetak_digital/code.html`. Ikuti panel pengaturan dan preview cetak langsung, pilihan template, teks turut mengundang, layout A5/A6 atau 2-Up A4/F4, garis potong, dan QR Maps/RSVP.
10. **Undangan digital publik** — `desain/rancangnikah_undangan_digital_mobile/code.html`. Ikuti layout mobile, cover, informasi mempelai/acara, countdown, peta, RSVP, dan informasi tanda kasih jika diaktifkan.
11. **Buku tamu dan Passolo** — `desain/rancangnikah_buku_tamu_passolo/code.html`. Ikuti KPI RSVP/Passolo, pencarian/filter, pencatatan tamu dan hadiah, serta rekap.
12. **Pengaturan dan akses panitia** — `desain/rancangnikah_pengaturan_akses_panitia/code.html`. Ikuti pengaturan profil acara, anggota panitia dan hak akses, preferensi notifikasi, serta area reset yang terpisah dan berkonfirmasi.
13. **Dasbor panitia mobile** — `desain/rancangnikah_dasbor_panitia_mobile/code.html`. Pertahankan pengalaman mobile untuk checklist belanja dan input cepat Passolo dengan target sentuh yang memadai.
14. **Checkout Paket Komplit** — `desain/rancangnikah_checkout_paket_komplit/code.html`. Ikuti pilihan pembayaran dan ringkasan pesanan; jangan mengarang gateway, biaya, atau status pembayaran yang tidak tersedia dalam proyek.
15. **Dasbor mitra vendor B2B** — `desain/rancangnikah_dasbor_mitra_vendor_b2b/code.html`. Ikuti ringkasan proyek klien, tabel proyek, dan aksi terkait. Batas proyek/fitur white-label pada mockup bukan janji produk kecuali dikonfirmasi sumber lain.

### Prompt landing page

> Create the RancangNikah landing page in Bahasa Indonesia using `desain/rancangnikah_landing_page/code.html` as the visual source and the PRD as the product source. Preserve its warm ivory canvas, subtle Lipak Sabbe texture, emerald and gold accents, editorial headings, navigation, two-column hero and dashboard preview, concept options, feature sections, pricing, and footer. Explain the PRD-backed value: one set of wedding details feeds the budget and food calculator, rundown/MC draft, print invitation PDF, and digital invitation with RSVP. Present Adat Bugis-Makassar, Modern/Nasional, and Hybrid. Show Paket Komplit as Rp 79.000–Rp 99.000 per acara and Mitra Vendor as Rp 149.000 per bulan; do not invent customer quotes, usage statistics, or an exact B2C price.

### Prompt halaman aplikasi

> Create the requested screen using the corresponding HTML reference from the screen list and the common RancangNikah visual rules. Match its layout and interaction states. Keep wedding data connected as one source of truth: changes to concept, names, dates, location, guest count, RSVP, or menus should flow to relevant screens. Implement only interactions and behavior stated in the PRD; use the PRD's defaults for calculations and entitlements. Keep all user-facing copy in clear Bahasa Indonesia and provide loading, empty, validation, and error states where relevant.

---

## BAGIAN 2: MASTER PROMPT UNTUK ANTIGRAVITY

Salin prompt berikut ke Antigravity dari root repositori RancangNikah.

```text
Act as a senior full-stack engineer working in the existing RancangNikah repository. Implement the MVP described in `docs/prd_lengkap_rancangnikah_mvp.md` and use the screen references in `desain/` for the UI. Do not treat this as a greenfield project.

## Sources of truth

1. `docs/prd_lengkap_rancangnikah_mvp.md` defines product scope, user flows, defaults, business rules, and non-functional requirements.
2. `desain/rancangnikah_design_system.md` and the matching HTML screens under `desain/` define visual design and layout only. Static names, totals, dates, prices, limits, and payment details in those files are examples, not product rules.
3. The current repository defines the installed stack, code conventions, existing behavior, and integration points. Inspect it before changing files; preserve compatible existing work.

If these sources conflict, follow the PRD for product behavior, the design files for appearance, and the repository for implementation constraints. Do not silently add product requirements to resolve an ambiguity; document it and choose the smallest safe implementation.

## Repository baseline

The current dependency manifests show PHP 8.3, Laravel 13, Inertia 3, React 19, TypeScript, Tailwind CSS 4, Filament 5, and `spatie/laravel-browsershot`. Confirm the actual installed configuration and existing code before relying on this list. Reuse the stack and packages already present. Do not downgrade dependencies, replace the starter kit, or add packages without a concrete need.

## MVP scope

- Support Adat Bugis-Makassar, Modern/Nasional, and Hybrid wedding concepts. Keep the selected cultural preset separate from the event concept when the domain model requires it.
- Build the single-source-of-truth event setup flow: concept and preset, couple/family details and titles, event schedule and locations, invitation count, and guest multiplier. Autosave each step to local storage and the database using existing application patterns.
- Provide budget and cash tracking, a Saro ingredient calculator with market units and H-2 dry/H-1 fresh shopping groups, and a catering calculator with the PRD's default 60:40 buffet-to-stall ratio. Make inputs and calculations consistent with the chosen concept and consumption mode.
- Generate editable event rundowns and MC script drafts from enabled ceremonies and saved couple/family data. Provide PDF outputs for the committee rundown and MC cue cards.
- Provide print and digital invitations. Support A5/A6 and 2-Up A4/F4 layouts, safe print margins and crop marks, editable host text, and Maps/RSVP QR codes. Public invitation pages use a unique slug and include event details, map navigation, RSVP, and any configured digital-gift information.
- Provide RSVP and guest/Passolo records, with attendance and gift data tied to the correct wedding. Keep RSVP counts available to the food-planning flow.
- Support B2C free calculator/basic preview and the one-time Paket Komplit entitlement described in the PRD. The PRD lists Rp 79.000–Rp 99.000 per event, so do not hardcode Rp 89.000 as an approved price. The vendor plan is Rp 149.000/month. Do not invent payment-provider credentials, integrations, fees, or success states; inspect existing integrations and make any missing dependency explicit.
- Build responsive layouts for couples, families, and committee members, including the dedicated mobile committee view. Implement the vendor dashboard only within the B2B scope in the PRD and existing repository; mockup-only quotas or white-label features are not commitments.

## Design and frontend rules

- Before building a screen, inspect its matching reference from the screen list in this document and `desain/rancangnikah_design_system.md`. Reuse existing shared components and app shell where possible.
- Match the reference's Warm Cultural Elegance style: deep emerald `#0F5132`, champagne gold `#C5A059`, rich maroon `#7A1C24`, warm ivory `#FAF8F5`, Playfair Display headings, Plus Jakarta Sans UI/body, and JetBrains Mono for numeric details.
- Use the provided HTML as a visual specification, not as production markup. Implement accessible React + TypeScript components in the project's established locations and conventions. Preserve responsive behavior, readable font sizes, semantic labels, focus states, and touch targets.
- Keep user-facing text in clear Bahasa Indonesia. Never invent testimonials, usage statistics, cultural facts, prices, or event data. Treat sample data as fixtures or placeholders and label it accordingly.
- Include useful loading, empty, validation, success, and error states. Forms must preserve entered values when validation fails.

## Architecture and data integrity

- Inspect current migrations, models, routes, controllers, authorization, tests, and Filament configuration before designing schema or routes. Extend existing domain models where suitable; do not create duplicate `projects`/`weddings` concepts or duplicate auth/role systems.
- Represent the PRD's core entities and relations (users, weddings, cultural presets, wedding events, budget items, menu presets/ingredients, rundowns, invitation templates, RSVPs, and gifts) using the existing conventions. Add only fields required by behavior, with foreign keys, constraints, indexes, and safe defaults.
- Enforce ownership and authorization on every private wedding, budget, guest, gift, and invitation-management request. Public invitation routes expose only information intended for invitees. Validate and sanitize user input, especially slugs, public text, and URLs.
- Use the existing Filament panel for administrative master data only if it is already configured and needed. Do not create a second custom admin surface or assume extra roles/permissions not established by the repository and PRD.
- Keep PDF rendering in dedicated print views/services using the installed Browsershot integration. Respect the PRD target of under five seconds, crisp vector text, correct page sizes, QR destinations, crop marks, and page-break behavior. Do not assume an uninstalled QR package; use the package already present or document a required dependency.
- Use transactions where a multi-record save must remain atomic. Make autosave and payment/entitlement changes safe against duplicate submissions. Never expose private keys or sensitive personal/payment data in logs or public pages.

## Calculation rules

- Target attendance is based on invitation count multiplied by the selected event's configured guest multiplier. Use the PRD defaults: 2.5x for home/adat events and 2x for modern events; allow the user to edit the multiplier where the flow permits.
- Scale recipe ingredients from their defined base portions, round quantities up to practical units, group shopping by H-2 dry goods and H-1 fresh goods, and calculate subtotals from stored estimates. Do not invent local prices; seed clearly marked sample estimates only if the existing seed strategy requires them.
- For modern catering, use the PRD's 60% buffet and 40% gubukan default. Keep the ratio editable if the product flow supports it. Clearly label whether percentages refer to allocation of portions or another unit; do not copy inconsistent sample quantities from a mockup.
- RSVP guest counts must feed the relevant estimate without overwriting the user's invitation count or configured multiplier.

## Delivery workflow

1. Inspect the repository, current branch/worktree changes, relevant implementation, and the listed PRD/design files. Do not overwrite unrelated user changes.
2. Map each requirement to existing code and identify the smallest coherent implementation. If a necessary product decision is absent from the PRD, record the ambiguity instead of fabricating a rule.
3. Implement in focused increments, preserving established naming, architecture, and styling patterns. Add or update tests for calculations, authorization, autosave, RSVP, and other changed behavior.
4. Run relevant targeted tests and project checks. Fix failures caused by the implementation; do not skip, weaken, or remove tests to force a pass.
5. Summarize changed files, behavior delivered, checks run, and any explicit blockers or unimplemented requirements.

Start by inspecting the repository and making a short implementation map. Then implement the MVP in the smallest verifiable increments. Do not start by generating a new schema or replacing the application scaffold.
```
