import { Link } from 'react-router-dom'
import { ArrowRight, Compass, Home, Map } from 'lucide-react'
import { FadeInView, ParallaxSection } from '@/components/motion'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

export function NotFound() {
  return (
    <div className="bg-surface overflow-x-clip">
      <ParallaxSection
        src="/images/dest_pulau_padar.jpg"
        alt="Lanskap tenang perbukitan dan laut Pulau Padar, NTT"
        strength={26}
        scale={1.08}
        mobileStrengthFactor={0}
        className="w-full min-h-[calc(100vh-200px)] flex items-center justify-center py-16 md:py-24"
        overlay={
          <div
            className="absolute inset-0 bg-gradient-to-b from-ink/75 via-ink/60 to-ink/80"
            aria-hidden="true"
          />
        }
      >
        <div className="max-w-3xl mx-auto px-6">
          <FadeInView duration={0.5}>
            <div className="rounded-xl bg-white/94 backdrop-blur-md border border-white/60 p-8 sm:p-12 md:p-14 shadow-[var(--shadow-filter)] text-center flex flex-col items-center gap-5">
              <Badge variant="mist" className="px-3.5 py-1.5">
                <Compass className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                Halaman Tidak Ditemukan
              </Badge>

              <p className="font-watermark font-black text-[76px] sm:text-[104px] leading-none tracking-[-0.04em] text-primary tabular-nums">
                404
              </p>

              <h1 className="font-headline text-headline-lg text-ink text-balance">
                Sepertinya rute yang kamu tuju sedang tidak tersedia
              </h1>

              <p className="font-body text-body-lg text-on-surface-muted max-w-xl leading-relaxed">
                Halaman yang kamu cari mungkin sudah berpindah atau tautannya belum tepat.
                Tenang, masih banyak destinasi dan jadwal open trip Nusa Tenggara Timur yang
                bisa kamu jelajahi.
              </p>

              <p className="font-script text-2xl sm:text-[28px] leading-snug pr-1 font-semibold text-primary">
                “Arah baru sering membawa pemandangan yang lebih baik.”
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Link to="/">
                  <Button size="lg">
                    <Home className="w-4 h-4" aria-hidden="true" />
                    <span>Kembali ke Beranda</span>
                  </Button>
                </Link>
                <Link to="/destinasi">
                  <Button variant="secondary" size="lg">
                    <Map className="w-4 h-4" aria-hidden="true" />
                    <span>Jelajah Destinasi</span>
                  </Button>
                </Link>
                <Link to="/open-trip">
                  <Button variant="outline" size="lg">
                    <span>Jadwal Open Trip</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Button>
                </Link>
              </div>
            </div>
          </FadeInView>
        </div>
      </ParallaxSection>
    </div>
  )
}
