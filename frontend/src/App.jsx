import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import { MainLayout } from '@/components/layout/MainLayout'
import { ScrollToTop } from '@/components/motion'
import { WishlistProvider } from '@/context/WishlistContext'
import { Home } from '@/pages/Home'
import { OpenTrip } from '@/pages/OpenTrip'
import { PlaceholderPage } from '@/pages/PlaceholderPage'

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <WishlistProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route
            path="/destinasi"
            element={
              <PlaceholderPage
                title="Destinasi Wisata NTT"
                route="/destinasi"
                description="Halaman indeks seluruh destinasi (Labuan Bajo, Kelimutu, Sumba, Alor, Kupang & Rote, Flores Tengah) siap dibangun mengikuti artboard Timora — Destinasi."
              />
            }
          />
          <Route
            path="/destinasi/:slug"
            element={
              <PlaceholderPage
                title="Detail Destinasi"
                route="/destinasi/:slug"
                description="Halaman detail destinasi (metadata akses, musim terbaik, daya tarik, tips lokal, serta paket open trip terkait) siap dibangun mengikuti artboard Timora — Detail Destinasi."
              />
            }
          />
          <Route path="/open-trip" element={<OpenTrip />} />
          <Route
            path="/open-trip/:slug"
            element={
              <PlaceholderPage
                title="Detail Paket Open Trip"
                route="/open-trip/:slug"
                description="Halaman detail paket open trip (galeri, itinerary harian, fasilitas, info kapal, ulasan, dan pilihan peserta) siap dibangun mengikuti artboard Timora — Detail Open Trip."
              />
            }
          />
          <Route
            path="/booking/:slug"
            element={
              <PlaceholderPage
                title="Booking Open Trip"
                route="/booking/:slug"
                description="Halaman formulir pemesanan dengan footer compact siap dibangun mengikuti artboard Timora — Booking Trip."
              />
            }
          />
          <Route
            path="/panduan"
            element={
              <PlaceholderPage
                title="Panduan Wisata NTT"
                route="/panduan"
                description="Halaman indeks panduan lapangan, tips dasar, filter kategori, dan checklist siap dibangun mengikuti artboard Timora — Panduan Wisata NTT."
              />
            }
          />
          <Route
            path="/panduan/:slug"
            element={
              <PlaceholderPage
                title="Detail Panduan"
                route="/panduan/:slug"
                description="Halaman artikel panduan lengkap dengan daftar isi dan rekomendasi panduan lain siap dibangun mengikuti artboard Timora — Detail Panduan."
              />
            }
          />
          <Route
            path="/wishlist"
            element={
              <PlaceholderPage
                title="Wishlist Perjalanan"
                route="/wishlist"
                description="Halaman Wishlist (state berisi & state kosong) siap dibangun mengikuti artboard Timora - Wishlist dan Timora — Wishlist Kosong."
              />
            }
          />
          <Route
            path="/tentang"
            element={
              <PlaceholderPage
                title="Tentang Timora"
                route="/tentang"
                description="Halaman profil Timora, sumber data rute, catatan estimasi harga, dan etika wisata NTT siap dibangun mengikuti artboard Timora — Tentang Kami."
              />
            }
          />
          <Route
            path="*"
            element={
              <PlaceholderPage
                title="Halaman Tidak Ditemukan (404)"
                route="*"
                description="Maaf, halaman yang kamu cari tidak tersedia. Gunakan navigasi di atas atau kembali ke Beranda."
              />
            }
          />
        </Route>
        </Routes>
        </BrowserRouter>
      </WishlistProvider>
    </MotionConfig>
  )
}
