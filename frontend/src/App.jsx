import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import { MainLayout } from '@/components/layout/MainLayout'
import { ScrollToTop } from '@/components/motion'
import { WishlistProvider } from '@/context/WishlistContext'
import { Home } from '@/pages/Home'
import { OpenTrip } from '@/pages/OpenTrip'
import { OpenTripDetail } from '@/pages/OpenTripDetail'
import { Guides } from '@/pages/Guides'
import { Wishlist } from '@/pages/Wishlist'
import { About } from '@/pages/About'
import { Destinations } from '@/pages/Destinations'
import { DestinationDetail } from '@/pages/DestinationDetail'
import { GuideDetail } from '@/pages/GuideDetail'
import { Booking } from '@/pages/Booking'
import { Faq } from '@/pages/Faq'
import { Terms } from '@/pages/Terms'
import { NotFound } from '@/pages/NotFound'

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <WishlistProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/destinasi" element={<Destinations />} />
          <Route path="/destinasi/:slug" element={<DestinationDetail />} />
          <Route path="/open-trip" element={<OpenTrip />} />
          <Route path="/open-trip/:slug" element={<OpenTripDetail />} />
          <Route path="/booking" element={<Booking />} />
          <Route path="/booking/:slug" element={<Booking />} />
          <Route path="/panduan" element={<Guides />} />
          <Route path="/panduan/:slug" element={<GuideDetail />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/tentang" element={<About />} />
          <Route path="/faq" element={<Faq />} />
          <Route path="/syarat-ketentuan" element={<Terms mode="terms" />} />
          <Route path="/kebijakan-privasi" element={<Terms mode="privacy" />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        </Routes>
        </BrowserRouter>
      </WishlistProvider>
    </MotionConfig>
  )
}
