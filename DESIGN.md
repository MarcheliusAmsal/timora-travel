---
name: "Timora — Coastal Editorial Design System"
projectId: "projects/10912494203859089877"
source: "Stitch DESIGN_V2 (Read-Only Extraction)"
description: "An airy, sky-blue coastal editorial design system for Timora, a curated NTT travel reference and open-trip catalog for university students and local travelers."
---

# Timora — Design System & Arsitektur Proyek

> Dokumen ini diekstrak secara **read-only** dari proyek Stitch **Timora NTT Travel Guide** (`projects/10912494203859089877`), mencakup file `DESIGN.md`, `tailwind.config.js`, 5 file komponen (`components/*.html`), serta 13 layar aktif pada canvas. Seluruh karakter visual editorial pesisir dipertahankan persis sesuai referensi aslinya.

---

## 1. Aturan Tech Stack Proyek (Terkunci)

### Frontend (`frontend/`)
- **Framework:** React + Vite
- **Bahasa:** **JavaScript (`.jsx` / `.js`) — BUKAN TypeScript** (dilarang membuat file `.ts` / `.tsx`)
- **Styling:** Tailwind CSS (mengikuti token pada Bagian 2–6 dokumen ini)
- **Komponen UI:** `shadcn/ui` dengan konfigurasi **`tsx: false`**
- **Routing:** React Router (`react-router-dom`)
- **Ikon:** `lucide-react` (menggantikan `Material Symbols Outlined` & inline SVG generik; pengecualian untuk logo Phinisi SVG kustom)

### Backend (`backend/` — dikerjakan setelah frontend selesai)
- **Runtime / Framework:** Express.js (JavaScript)
- **Database:** PostgreSQL (**Neon**)
- **Driver:** `pg`

### Urutan Pengerjaan
1. Verifikasi daftar layar & `DESIGN.md` (tahap saat ini — belum menulis kode).
2. Implementasi penuh `frontend/` dengan data lokal/mock sesuai struktur halaman & komponen.
3. Implementasi `backend/` (`Express.js` + `Neon PostgreSQL` via `pg`) setelah frontend selesai dan disetujui.

---

## 2. Identitas & Nuansa Visual

- **Karakter:** *Breezy, sunlit coastal editorial* — lapang, terang, bersih, hangat untuk mahasiswa dan wisatawan lokal penjelajah Nusa Tenggara Timur (NTT).
- **Bahasa:** Bahasa Indonesia (`id`) untuk seluruh navigasi, judul, metadata, filter, dan aksi.
- **Nada suara:** Hangat, informatif, praktis, bebas jargon korporat.
- **Kapitalisasi:** *Title Case* untuk nama destinasi & item navigasi; *sentence case* untuk subjudul, deskripsi, dan tips.
- **Format budget & durasi:** `Wilayah | Durasi | Estimasi Budget` (contoh: `Flores Barat | 3H2M | Rp 1.800.000` atau `Termasuk Sailing`).

---

## 3. Palet Warna (Hex)

### A. Token Semantik Kanonis (`DESIGN.md` & `tailwind.config.js` di Stitch)

| Token | Hex | Kegunaan |
| :--- | :--- | :--- |
| `primary` | `#286CB0` | Tombol CTA utama, indikator tab/nav aktif, badge wishlist, aksen brand |
| `on-primary` | `#FFFFFF` | Teks & ikon di atas `primary` |
| `sky-accent` | `#5DA9FF` | Aksen pesisir dekoratif, gradasi atmosfer footer, pembagi gelombang |
| `soft-mist` | `#CFE9FF` | Badge ikon lembut, latar banner musim, hover lembut |
| `on-soft-mist` | `#0F2942` | Teks kontras tinggi di atas `soft-mist` |
| `surface` | `#F8FAFC` | Latar kanvas halaman utama (*Cloud White*) |
| `surface-card` | `#FFFFFF` | Kartu terangkat, filter bar, popover, watermark `TIMORA` |
| `surface-tint` | `#EAF1FF` | Permukaan biru sangat lembut untuk highlight/section alternatif |
| `on-surface` | `#0F2942` | Teks heading utama (*Deep Coastal Navy*) |
| `on-surface-muted` | `#414750` | Teks sekunder, metadata, deskripsi |
| `outline` | `#C1C7D2` | Border default, dot non-aktif |
| `outline-subtle` | `#DDE3EE` | Border tipis `1px` kartu, pembatas baris/header/footer |
| `error` / `on-error` | `#BA1A1A` / `#FFFFFF` | Status error & validasi form |
| `success` / `on-success` | `#0F766E` / `#FFFFFF` | Status berhasil / *Pasti Berangkat* |
| `warning` / `on-warning` | `#B45309` / `#FFFFFF` | Peringatan / kuota terbatas |

### B. Nilai Hex Tambahan yang Dominan Dipakai pada HTML Layar Aktif (Wajib Dipertahankan)

Dalam implementasi layar Stitch (terutama Navbar, kartu editorial, dan state hover), nilai berikut dipakai sangat dominan dan menjadi bagian penting dari *taste* visual asli:

| Peran Visual | Nilai Asli di Stitch | Frekuensi Pemakaian |
| :--- | :--- | :--- |
| Navy tinta editorial (navbar wordmark, heading, tautan aktif) | `#102A43` | 401 kemunculan |
| Slate muted (tautan navbar non-aktif, subteks, ikon halus) | `#486581` | 252 kemunculan |
| Primary hover (tombol CTA pill `Cari Trip`) | `#1F5A96` | 43 kemunculan |
| Soft sky hover/active tint (dropdown & drawer mobile) | `#EAF3FE` | 105 kemunculan |
| Layar sekunder Phinisi (ikon logo SVG) | `#5A96D3` | 14 kemunculan |
| Kaca navbar (*glassmorphism*) | `rgba(255, 255, 255, 0.78)` | Semua 13 layar |
| Border bawah navbar & divider hairline | `rgba(40, 108, 176, 0.14)` / `rgba(40, 108, 176, 0.15)` | Semua 13 layar |

> **Catatan implementasi:** Daftarkan token semantik **dan** helper warna di atas pada `tailwind.config.js` / CSS variables agar `#102A43`, `#486581`, `#1F5A96`, `#5A96D3`, dan `#EAF3FE` tidak hilang atau diratakan ke `#0F2942`/`#414750`.

---

## 4. Font & Hierarki Tipografi

### Keluarga Font
- **Display & Headline:** `Playfair Display` (weight `600`, `700`) — judul editorial, hero, wordmark navbar & footer.
- **Title / Body / Label (UI):** `Inter` (weight `400`, `500`, `600`, `700`) — navigasi, metadata, filter, isi artikel, tombol.
- **Script / Aksen Kutipan:** `Dancing Script` (weight `600`) — khusus kutipan atmosfer pendek & tagline musiman.
- **Watermark Footer:** `Outfit` (weight `800`, `900`) — khusus teks raksasa `TIMORA` di bagian bawah footer editorial.
- *(Catatan referensi: beberapa layar Stitch juga memuat `Cormorant Garamond` di `<link>` Google Fonts, namun seluruh token tipografi aktif mengacu ke 4 keluarga di atas.)*

### Skala Tipografi (`tailwind.config.js`)

| Token | Font Family | Size | Weight | Line Height | Letter Spacing |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `display-lg` | `Playfair Display` | `48px` | `700` | `56px` | `-0.5px` |
| `display-lg-mobile` | `Playfair Display` | `32px` | `700` | `40px` | `-0.25px` |
| `headline-lg` | `Playfair Display` | `32px` | `700` | `40px` | `-0.25px` |
| `headline-md` | `Playfair Display` | `24px` | `600` | `32px` | `0px` |
| `title-lg` | `Inter` | `18px` | `600` | `26px` | `0px` |
| `title-md` | `Inter` | `16px` | `600` | `24px` | `0px` |
| `body-lg` | `Inter` | `16px` | `400` | `26px` | `0px` |
| `body-md` | `Inter` | `14px` | `400` | `22px` | `0px` |
| `label-lg` | `Inter` | `14px` | `600` | `20px` | `0px` |
| `label-md` | `Inter` | `12px` | `500` | `16px` | `0.2px` |
| `script-lg` | `Dancing Script` | `32px` | `600` | `42px` | `0px` |

Detail tipografi khusus pada komponen shell:
- **Wordmark Navbar:** `Playfair Display`, `700`, `25px`, `leading-none`, `tracking-[0.01em]`, warna `#102A43`.
- **Link Navigasi Navbar:** `Inter`, `14.5px`, `font-semibold` (aktif) / `font-medium` (non-aktif).
- **Badge Angka Wishlist:** `Inter`, `11px`, `font-semibold`, `leading-[18px]`, `tabular-nums`.
- **Watermark Footer `TIMORA`:** `Outfit`, `900`, `uppercase`, `text-[22vw] lg:text-[275px]`, `tracking-[-0.03em]`, `leading-[0.82]`.

---

## 5. Layout, Spacing, Shape & Elevation

### Grid & Spacing (skala 8px, half-step 4px)
- **Container utama konten & footer:** `max-w-7xl` (`1280px`), `mx-auto`, margin horizontal `24px` (`page-margin`).
- **Container navbar:** `max-w-[1200px]`, `mx-auto`, `px-5 sm:px-6`.
- **Container booking form:** `max-w-[1160px]`, `mx-auto`, `px-5 sm:px-6`.
- **Token spacing:**
  - `gutter-xs`: `4px`
  - `gutter-sm`: `8px`
  - `gutter-md`: `16px`
  - `gutter-lg`: `24px`
  - `gutter-xl`: `32px`
  - `section`: `64px`
  - `page-margin`: `24px`
- **Ritme seksi:** Bergantian antara momen full-bleed atmosfer (hero dengan wave SVG / banner mist-blue) dan grid kartu terstruktur (4 kolom / 3 kolom).

### Border Radius (`rounded`)
- `sm`: `6px`
- `DEFAULT` / `md`: `12px` (thumbnail dalam, kotak tips, dropdown menu `rounded-xl` = `12px`)
- `lg`: `16px` (seluruh kartu destinasi & fitur)
- `xl`: `24px` (kontainer menonjol / card showcase besar)
- `full`: `9999px` (floating quick filter bar, tombol wishlist bulat, tombol CTA pill `Cari Trip`)
- *(Pada HTML layar tertentu juga muncul `rounded-2xl` / `rounded-[28px]` untuk panel showcase hero/kartu khusus.)*

### Elevation, Shadow & Glassmorphism
- **Navbar sticky glass:** `background: rgba(255, 255, 255, 0.78)`, `backdrop-filter: blur(12px)`, `border-bottom: 1px solid rgba(40, 108, 176, 0.14)`, `box-shadow: 0 4px 20px rgba(16, 42, 67, 0.05)`.
- **Dropdown & Mobile Drawer:** `bg-white/95`, `backdrop-blur-md`, `border border-[#286CB0]/15`, `shadow-lg`.
- **Kartu konten:** Permukaan `#FFFFFF` di atas kanvas `#F8FAFC` + border `1px solid #DDE3EE` (`outline-subtle`) + bayangan ambient pesisir `0 10px 30px -10px rgba(15, 41, 66, 0.08)` (serta kelas Tailwind `shadow-sm` / `shadow-md` pada kontrol, tombol, select).
- **Floating quick filter bar:** Overlap bagian bawah hero dengan elevasi lebih kuat (`shadow-lg` / `shadow-xl`) sebagai jangkar interaksi.

### Motion & Micro-interaction
- `state-change`: `150ms`, `delay: 0ms`, `ease-out` (hover lift kartu, toggle hati wishlist, transisi warna).
- `surface-enter`: `250ms`, `delay: 0ms`, `cubic-bezier(0.2, 0, 0, 1)` (panel masuk, drawer, modal).
- Hanya animasikan properti `transform`, `opacity`, dan `color`.

---

## 6. Standarisasi Navbar & Footer (Konsisten di Semua Halaman)

### A. Navbar Kanonis (`<Navbar />`) — Terbukti Identik di Seluruh 12 Layar Desktop + 1 Mobile Spec
Wajib dipasang sebagai komponen layout bersama di **semua** halaman:
1. **Wadah luar:** `sticky top-0 z-50 w-full`, inline/class glass:
   - `background: rgba(255, 255, 255, 0.78)`
   - `backdrop-filter: blur(12px)`
   - `border-bottom: 1px solid rgba(40, 108, 176, 0.14)`
   - `box-shadow: 0 4px 20px rgba(16, 42, 67, 0.05)`
2. **Tinggi:** `68px` di desktop (`md+`), `60px` di mobile (`< md`), container `max-w-[1200px] mx-auto px-5 sm:px-6`.
3. **Kiri (Brand):** Ikon SVG perahu Phinisi 3-path (`#286CB0` layar kanan, `#5A96D3` layar kiri, `#102A43` lambung) + wordmark `Timora` (`Playfair Display`, `700`, `25px`, `#102A43`). Mengarah ke `/`.
4. **Tengah (Desktop `md:flex h-full gap-10`):**
   - `Beranda` (`/`)
   - `Destinasi` (dropdown popover `w-52 rounded-xl bg-white/95 backdrop-blur-md border-[#286CB0]/15 shadow-lg`): *Semua Destinasi*, *Danau Kelimutu*, *Flores & Komodo*, *Sumba & Alor* (plus link wilayah lain bila relevan).
   - `Open Trip` (`/open-trip`)
   - `Panduan` (`/panduan`)
   - **Finishing link aktif:** `h-full inline-flex items-center font-semibold text-[#102A43] border-b-2 border-[#286CB0]`. Non-aktif: `font-medium text-[#486581] hover:text-[#102A43] border-b-2 border-transparent hover:border-[#286CB0]/30`.
5. **Kanan:**
   - Tombol bulat **Wishlist** (`w-10 h-10 rounded-full border border-[#486581]/25 bg-white/50 text-[#102A43] hover:border-[#286CB0] hover:text-[#286CB0]`) dengan badge counter absolut (`-top-1 -right-1 min-w-[18px] h-[18px] rounded-full bg-[#286CB0] text-white text-[11px] font-semibold tabular-nums`).
   - Hairline divider vertikal (`hidden md:block h-5 w-px bg-[#286CB0]/15`).
   - Tombol pill CTA **`Cari Trip`** (`hidden md:inline-flex rounded-full bg-[#286CB0] hover:bg-[#1F5A96] text-white text-[14px] font-semibold px-6 py-2.5 shadow-sm`).
   - Tombol hamburger mobile (`md:hidden w-10 h-10 rounded-full border border-[#486581]/25 bg-white/50`).
6. **Mobile Navigation:** Drawer/panel penuh mengikuti `Timora — Mobile Beranda & Menu` (header `60px` dengan tombol `close`, accordion `Destinasi`, link `Open Trip` & `Panduan`, dan tombol pill full-width `Cari Trip`).

### B. Footer Kanonis (`<Footer />`) — Editorial Full-Bleed Warinding Horizon
Digunakan secara identik di **11 dari 12 layar desktop** Stitch:
1. **Wadah:** `relative w-full aspect-video min-h-[680px] max-h-[760px] overflow-hidden bg-surface flex flex-col justify-between`.
2. **Backdrop foto full-bleed (66% bagian bawah):** `dest_bukit_warinding.jpg` (`object-cover object-center`) di `z-0`, dilapisi 2 gradient overlay:
   - Atas ke transparan: `h-28 bg-gradient-to-b from-surface via-surface/65 to-transparent`
   - Aksen langit biru lembut: `top-10 h-36 bg-gradient-to-b from-transparent via-sky-accent/30 to-transparent`
3. **Area kolom atas (`z-30 max-w-7xl mx-auto px-page-margin pt-12 pb-2`):**
   - `lg:col-span-4`: Logo bulat + wordmark `Timora` (`Playfair Display` `headline-md`), deskripsi singkat *"Referensi open trip terkurasi di Nusa Tenggara Timur untuk mahasiswa & wisatawan."*, dan 4 ikon sosial (`X`, `Instagram`, `YouTube`, `Globe`).
   - `lg:col-span-8` (`grid-cols-2 sm:grid-cols-4 gap-gutter-lg`):
     - **Destinasi:** Labuan Bajo, Danau Kelimutu, Wae Rebo, Kepulauan Alor
     - **Open Trip:** Jadwal Open Trip, Bahari & Sailing, Daratan & Budaya, Wishlist Saya
     - **Panduan:** Panduan Wisata NTT, Estimasi Budget, Musim Terbaik, Packing List
     - **Timora:** Tentang Kami, FAQ, Syarat & Ketentuan, Kebijakan Privasi
   - Baris hak cipta terpusat di bawah grid: `© 2026 Timora — Referensi Wisata Lokal NTT.`
4. **Centerpiece bawah (`h-[380px] sm:h-[420px] mt-auto`):**
   - Watermark raksasa edge-to-edge **`TIMORA`** (`Outfit`, `font-black`, `uppercase`, `text-surface-card`, `text-[22vw] lg:text-[275px]`, `tracking-[-0.03em] leading-[0.82]`, `drop-shadow-sm`) dengan vertical fade mask:
     ```css
     mask-image: linear-gradient(
       to bottom,
       rgba(0, 0, 0, 1) 0%,
       rgba(0, 0, 0, 0.96) 58%,
       rgba(0, 0, 0, 0.52) 86%,
       rgba(0, 0, 0, 0.18) 100%
     );
     ```
5. **Standarisasi Inkonsistensi Footer yang Ditemukan di Stitch:**
   - Pada `Timora — Booking Trip`, Stitch menampilkan varian **compact white footer** (`border-t border-outline-subtle bg-surface-card`, tinggi kecil dengan logo + copyright + 3 tautan bantuan).
   - **Aturan proyek:** Gunakan **Editorial Full-Bleed Footer** sebagai default di **seluruh** halaman katalog, detail, panduan, wishlist, dan tentang kami. Varian **compact footer** (prop `variant="compact"`) boleh dipakai **hanya** pada alur fokus form pemesanan (`/booking`), atau diseragamkan ke footer editorial penuh sesuai konfirmasi Anda.
   - **Perbaikan navigasi internal footer:** Seluruh tautan di footer harus menggunakan React Router `<Link>` ke route nyata (bukan `../timora-.../*.html`).

### C. Komponen Sticker Sheet Referensi Stitch (`components/*.html`)
- `badge.html` — `badge-numeric`, `badge-dot`
- `button.html` — `button-primary`, `button-primary-disabled`, `button-icon`, `button-with-icon`
- `card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- `input-field.html` — `input-field-text`, `input-field-icon`
- `select.html` — `select-native`, `select-custom`

---

## 7. Inventaris Layar Tersedia vs Halaman yang Masih Kurang

### Layar Tersedia di Canvas Stitch (1 Design System + 13 Artboard)

| # | Nama Artboard Stitch | Node ID | Status Alur | Route Target yang Disarankan |
| :--- | :--- | :--- | :--- | :--- |
| 0 | `Timora — Design System` | `node_7279985290959053742` | Fondasi Token | `DESIGN.md` |
| 1 | `Timora — Beranda Katalog Open Trip NTT` | `node_344496878579906490` | Tersedia | `/` |
| 2 | `Timora — Destinasi` | `node_15587455622692605742` | Tersedia | `/destinasi` |
| 3 | `Timora — Detail Destinasi` | `node_68364398612354904` | Tersedia (Template Labuan Bajo) | `/destinasi/:slug` |
| 4 | `Timora — Detail Destinasi Danau Kelimutu` | `node_5821703964534876703` | Tersedia (Varian Detail Destinasi) | `/destinasi/danau-kelimutu` |
| 5 | `Timora — Jadwal Open Trip NTT` | `node_7255716085739972497` | Tersedia | `/open-trip` |
| 6 | `Timora — Detail Open Trip` | `node_7992300759596489674` | Tersedia | `/open-trip/:slug` |
| 7 | `Timora — Booking Trip` | `node_5715335577219748710` | Tersedia | `/booking/:slug` |
| 8 | `Timora — Panduan Wisata NTT` | `node_13594251537888990835` | Tersedia | `/panduan` |
| 9 | `Timora — Detail Panduan` | `node_16110356559625325589` | Tersedia | `/panduan/:slug` |
| 10 | `Timora - Wishlist` | `node_3092909817833639186` | Tersedia (State Berisi) | `/wishlist` |
| 11 | `Timora — Wishlist Kosong` | `node_10407240552533467905` | Tersedia (State Kosong) | `/wishlist` (empty state) |
| 12 | `Timora — Tentang Kami` | `node_9936448426591833260` | Tersedia | `/tentang` |
| 13 | `Timora — Mobile Beranda & Menu` | `node_10162687434727219787` | Tersedia (Spec Mobile 390px) | Komponen responsif `<Navbar />` + `/` |

### Halaman / State yang Masih Kurang untuk Alur Katalog Wisata & Open Trip
1. **Konfirmasi / Detail Status Pesanan (`/booking/sukses/:kode`) & Cek Pesanan:** Di `Timora — Booking Trip`, selesai pesan hanya memunculkan pesan singkat `#TMR-2027-0148` di halaman form — belum ada halaman penuh konfirmasi booking, rincian instruksi DP, atau form lacak kode booking. *(Hanya diperlukan bila alur Booking tetap diaktifkan.)*
2. **Syarat & Ketentuan / Kebijakan Privasi (`/syarat-ketentuan`, `/kebijakan-privasi`):** Link ada di footer, namun saat ini masih mengarah ke anchor `#sumber-referensi` di halaman Tentang Kami — belum ada halaman legal terpisah.
3. **Halaman / State Pencarian Global & Hasil Kosong (`NotFound / 404`):** Belum ada halaman `404` kustom untuk slug/route tidak ditemukan, maupun state hasil pencarian kosong di `/destinasi` dan `/panduan` (saat ini state kosong hanya didesain untuk `/wishlist` dan `/open-trip`).
4. **Galeri Foto / Lightbox Penuh (untuk `Lihat Semua Foto` di Detail Open Trip):** Tombol sudah ada pada `Timora — Detail Open Trip`, namun tampilan modal/lightbox galeri foto belum memiliki artboard khusus.
5. **Request Custom / Private Trip Rombongan:** Terdapat CTA *"Ingin tanggal fleksibel khusus rombonganmu?"* di `Timora — Jadwal Open Trip NTT`, namun belum ada halaman/modal form pengajuan trip privat.
6. **Admin Dashboard / CMS (opsional tahap Backend):** Karena backend direncanakan memakai `Express.js` + `Neon PostgreSQL`, belum ada layar manajemen destinasi, jadwal open trip, artikel panduan, maupun daftar booking masuk.
7. **Responsive Artboard Mobile untuk halaman dalam:** Saat ini spec mobile 390px baru tersedia untuk Beranda & Menu; halaman tabel jadwal (`/open-trip`), detail (`/open-trip/:slug`), panduan (`/panduan/:slug`), dan form booking (`/booking/:slug`) perlu adaptasi mobile berbasis sistem grid ini.

---

## 8. Catatan Penyelarasan Produk (Perlu Konfirmasi Sebelum Coding)

Terdapat **dua arah produk** di dalam referensi Stitch yang perlu disepakati terlebih dahulu:
1. **Mode Referensi / Non-Transaksi** (tertulis pada `DESIGN.md` Stitch, `Danau Kelimutu Detail`, dan `Tentang Kami`): tanpa login, tanpa checkout, tanpa pembayaran — fokus katalog referensi & wishlist lokal (`Salin Daftar untuk WhatsApp`).
2. **Mode Katalog + Booking Trip** (muncul pada `Detail Open Trip`, `Booking Trip`, dan langkah *"Amankan Kursi (DP)"* di `Jadwal Open Trip`): memiliki alur pilih tanggal, jumlah peserta, pilihan DP 30% / Lunas 100%, kode booking `#TMR-2027-0148`, dan konfirmasi WhatsApp admin.

Kedua gaya visual sudah selaras di atas sistem desain yang sama; cukup pastikan saat masuk ke tahap kode apakah alur **`/booking`** diaktifkan (terhubung ke database Neon nantinya) atau disederhanakan menjadi CTA konsultasi WhatsApp.
