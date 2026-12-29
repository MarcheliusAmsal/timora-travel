# PROGRESS.md — Timora Frontend

## 1. Stack Wajib (Terkunci)
- React `^19.3.1` + Vite `^8.4.5` (`frontend/`)
- JavaScript murni (`.jsx` / `.js`, **TANPA TypeScript** `.ts`/`.tsx`)
- Tailwind CSS v4 (`tailwindcss ^4.3.5`, `@tailwindcss/vite ^4.3.5`)
- shadcn/ui (`style: "new-york"`, **`tsx: false`**, alias `@/* -> ./src/*`)
- Routing: `react-router-dom ^7.18.8`
- Ikon: `lucide-react ^1.96.0` (pengecualian SVG Phinisi di `TimoraLogo.jsx`)
- Animasi: `framer-motion ^15.0.3` (`<MotionConfig reducedMotion="user">`)

## 2. Komponen Global Terkunci (File & Nama Prop EXACT)
### Layout (`src/components/layout/`)
- `Navbar.jsx`: `Navbar({ wishlistCount })`
- `Footer.jsx`: `Footer({ variant = 'editorial' })` (`'editorial'` | `'compact'`)
- `MainLayout.jsx`: `MainLayout()` (`ScrollProgress` + `Navbar` + `Outlet` + `Footer`)

### Common (`src/components/common/`)
- `TimoraLogo.jsx`: `TimoraLogo({ className, iconClassName, textClassName })`
- `DestinationCard.jsx`: `DestinationCard({ destination, className })`
- `TripCard.jsx`: `TripCard({ trip, wishlisted = false, onToggleWishlist, className })`
- `GuideCard.jsx`: `GuideCard({ guide, className })`

### Motion (`src/components/motion/` — semua ada, diekspor via `index.js`)
- `FadeInView.jsx`: `FadeInView({ children, direction = 'up', distance, delay = 0, duration = 0.65, className, as = 'div' })`
- `ParallaxSection.jsx`: `ParallaxSection({ src, alt = '', children, className, mediaClassName, imgClassName, overlayClassName, overlay, strength = 44, scale = 1.1, mobileStrengthFactor = 0 })`
- `ScrollProgress.jsx`: `ScrollProgress()`
- `ScrollToTop.jsx`: `ScrollToTop()`
- `StaggerGrid.jsx`: `StaggerGrid({ children, staggerDelay = 0.08, delayChildren = 0.04, className, as = 'div' })`
- `StaggerItem.jsx`: `StaggerItem({ children, duration = 0.6, yOffset = 20, className, as = 'div' })`

### Context & UI Pendukung
- `src/context/WishlistContext.jsx`: `WishlistProvider({ children })`, `useWishlist()`
- `src/components/ui/badge.jsx`, `src/components/ui/button.jsx` (shadcn/ui JSX)

## 3. Skema Ringkas `src/data/*.js` (Key/Field Asli)
- `destinations.js`: `id`, `slug`, `name`, `shortName`, `region`, `filterRegion`, `regionLabel`, `category`, `filterCategory`, `duration`, `priceLabel`, `metaLine`, `bestSeason`, `gateway`, `timezone`, `tripCount`, `image`, `imageAlt`, `summary`, `highlights`, `estimatedBudget`, `bentoSlot`, `featured`
- `trips.js`: `id`, `slug`, `destinationId`, `title`, `region`, `duration`, `category`, `status`, `rating`, `reviewCount`, `scheduleSummary`, `months`, `meetingPoint`, `price`, `maxQuota`, `physicalLevel`, `image`, `imageAlt`, `summary`, `gallery`
- `schedules.js`: `id`, `tripId`, `tripSlug`, `tripTitle`, `dateLabel`, `month`, `meetingPoint`, `remainingSeats`, `statusLabel`, `price`, `isFull`
- `guides.js`: `id`, `slug`, `category`, `readTime`, `updatedAt`, `featured`, `image`, `imageAlt`, `title`, `excerpt`
- `testimonials.js`: `id`, `name`, `role`, `trip`, `rating`, `quote`

## 4. Artboard Stitch `projects/10912494203859089877`
> Catatan: StitchMCP tidak tersedia di environment ini; daftar berikut diambil dari ekstraksi read-only `DESIGN.md` (belum diverifikasi ulang live via StitchMCP; `projects/15892350990492191820` tidak dibaca).
- 0. `Timora — Design System` (`node_7279985290959053742`) — Fondasi Token
- 1. `Timora — Beranda Katalog Open Trip NTT` (`node_344496878579906490`) — Beranda (`/`)
- 2. `Timora — Destinasi` (`node_15587455622692605742`) — Indeks Destinasi (`/destinasi`)
- 3. `Timora — Detail Destinasi` (`node_68364398612354904`) — **Detail Destinasi** (Template Labuan Bajo)
- 4. `Timora — Detail Destinasi Danau Kelimutu` (`node_5821703964534876703`) — **Detail Destinasi** (Varian Danau Kelimutu)
- 5. `Timora — Jadwal Open Trip NTT` (`node_7255716085739972497`) — Indeks & Jadwal Open Trip (`/open-trip`)
- 6. `Timora — Detail Open Trip` (`node_7992300759596489674`) — **Detail Open Trip** (`/open-trip/:slug`)
- 7. `Timora — Booking Trip` (`node_5715335577219748710`) — Form Booking (`/booking/:slug`)
- 8. `Timora — Panduan Wisata NTT` (`node_13594251537888990835`) — Indeks Panduan (`/panduan`)
- 9. `Timora — Detail Panduan` (`node_16110356559625325589`) — **Detail Panduan** (`/panduan/:slug`)
- 10. `Timora - Wishlist` (`node_3092909817833639186`) — Wishlist state berisi (`/wishlist`)
- 11. `Timora — Wishlist Kosong` (`node_10407240552533467905`) — Wishlist state kosong (`/wishlist`)
- 12. `Timora — Tentang Kami` (`node_9936448426591833260`) — Profil, sumber data & etika (`/tentang`)
- 13. `Timora — Mobile Beranda & Menu` (`node_10162687434727219787`) — Spec Mobile 390px (`<Navbar />` + `/`)
- Klasifikasi layar `Timora — Det...`: #3 & #4 = **Detail Destinasi**, #6 = **Detail Open Trip**, #9 = **Detail Panduan**.

## 5. Checklist Halaman Frontend (`src/App.jsx`)
- [x] `/` → `src/pages/Home.jsx` (selesai, 1005 baris)
- [x] `/open-trip` → `src/pages/OpenTrip.jsx` (selesai, 622 baris)
- [x] `/open-trip/:slug` → `src/pages/OpenTripDetail.jsx` (selesai — berdasarkan artboard #6 **Detail Open Trip** dari `DESIGN.md`)
- [x] `/destinasi` → `src/pages/Destinations.jsx` (selesai — selaras `Home.jsx` & `OpenTrip.jsx`)
- [x] `/destinasi/:slug` → `src/pages/DestinationDetail.jsx` (selesai — seragam dengan `OpenTripDetail.jsx` & artboard #3/#4 dari `DESIGN.md`)
- [x] `/booking` & `/booking/:slug` → `src/pages/Booking.jsx` (selesai — simulasi frontend, artboard #7 `Timora — Booking Trip` dari `DESIGN.md`)
- [x] `/panduan` → `src/pages/Guides.jsx` (selesai — berdasarkan artboard #8 `Timora — Panduan Wisata NTT` dari `DESIGN.md`)
- [x] `/panduan/:slug` → `src/pages/GuideDetail.jsx` (selesai — artboard #9 `Timora — Detail Panduan`; checklist `localStorage` key: `'timora_guide_checklist_v1'`)
- [x] `/wishlist` → `src/pages/Wishlist.jsx` (selesai — artboard #10 `Timora - Wishlist` & #11 `Timora — Wishlist Kosong` dari `DESIGN.md`; `localStorage` key: `'timora_wishlist_ids'`)
- [x] `/tentang` → `src/pages/About.jsx` (selesai — berdasarkan artboard #12 `Timora — Tentang Kami` dari `DESIGN.md`)
- [x] `/faq` → `src/pages/Faq.jsx` (selesai — accordion interaktif + filter/pencarian)
- [x] `/syarat-ketentuan` & `/kebijakan-privasi` → `src/pages/Terms.jsx` (selesai — kolom baca rapi + navigasi seksi sticky)
- [x] `*` (404) → `src/pages/NotFound.jsx` (selesai — halaman 404 bahari/NTT selaras `DESIGN.md`)

## 6. Aturan Visual & Animasi
- Ikuti 100% token warna (`#286CB0`, `#1F5A96`, `#5DA9FF`, `#5A96D3`, `#CFE9FF`, `#F8FAFC`, `#FFFFFF`, `#EAF1FF`, `#EAF3FE`, `#0F2942`, `#414750`, `#102A43`, `#486581`, `#C1C7D2`, `#DDE3EE`, `#BA1A1A`, `#0F766E`, `#B45309`), font (`Playfair Display`, `Inter`, `Dancing Script`, `Outfit`), radius (`6/12/16/24/9999px`), shadow (`--shadow-coastal`, `--shadow-navbar`, `--shadow-filter`), glass (`rgba(255,255,255,0.78)` + `blur(12px)`), dan grid spacing 8px dari `DESIGN.md`.
- Animasi hanya properti `transform` dan `opacity` (menghormati `useReducedMotion`).
- Hero/banner parallax wajib memakai `scale` pengaman (`scale = 1.1` default pada `ParallaxSection`).
- Parent halaman wajib `overflow-x: clip` (bukan `overflow-hidden`) agar elemen `sticky` tetap aktif (`html`/`body` sudah memakai `overflow-x: clip`; `overflow-hidden` hanya pada wrapper media parallax).
- Dilarang menulis komentar placeholder seperti `// ...` atau `TODO`.

## 7. Status Keseluruhan: SELESAI
- Seluruh halaman frontend Timora (`/` sampai `*` 404, plus `/faq`, `/syarat-ketentuan`, `/kebijakan-privasi`, dan `/booking`) telah selesai, terhubung, dan aktif di `src/App.jsx` tanpa `PlaceholderPage`.
- Penyimpanan lokal: Wishlist tersinkron global via `src/context/WishlistContext.jsx` (`localStorage` key `'timora_wishlist_ids'`), checklist artikel panduan memakai `'timora_guide_checklist_v1'`.
- Audit final selesai: badge Wishlist `Navbar.jsx` memiliki animasi pop ringan (`useReducedMotion`-aware), pencarian Hero `Home.jsx` meneruskan query params ke `/open-trip?q=...` yang langsung memfilter paket (`?q=`, `?wilayah=`, `?bulan=`, `?durasi=`, `?kategori=`), `ScrollToTop` dan `MotionConfig reducedMotion="user"` aktif, `0` file `.ts`/`.tsx`, `0` komentar `TODO`/`// ...`, `0` gambar hilang, dan `overflow-x: clip` aktif pada `html`/`body`.
- Catatan visual: audit token warna/tipografi/radius/shadow mengacu pada `DESIGN.md` karena StitchMCP tidak tersedia di environment ini (Duplicate `projects/15892350990492191820` tidak pernah dibaca).
