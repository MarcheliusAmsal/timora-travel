import { Link } from 'react-router-dom'
import { ArrowRight, Compass } from 'lucide-react'
import { DestinationCard } from '@/components/common/DestinationCard'
import { TripCard } from '@/components/common/TripCard'
import { GuideCard } from '@/components/common/GuideCard'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { destinations } from '@/data/destinations'
import { trips } from '@/data/trips'
import { guides } from '@/data/guides'

export function FoundationPreviewPage() {
  return (
    <div className="max-w-7xl mx-auto px-6 py-12 flex flex-col gap-16">
      <section className="rounded-xl bg-surface-card border border-outline-subtle p-8 md:p-10 shadow-[var(--shadow-coastal)] flex flex-col gap-5">
        <Badge variant="mist" className="w-fit">
          <Compass className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
          Fondasi Frontend Aktif — Tahap 1
        </Badge>
        <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-ink max-w-3xl">
          Jelajahi Pesona Wisata Nusa Tenggara Timur
        </h1>
        <p className="font-body text-body-lg text-on-surface-muted max-w-2xl">
          Kerangka Vite + React (JavaScript <code>.jsx</code>) + Tailwind CSS v4 + shadcn/ui (
          <code>tsx: false</code>) + React Router + <code>lucide-react</code> telah terpasang
          mengikuti token <code>DESIGN.md</code>. Halaman penuh akan dibangun pada tahap
          berikutnya.
        </p>
        <p className="font-script text-script-lg text-primary">
          “Rute tenang, biaya transparan, pesona timur tak terlupakan.”
        </p>
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Link to="/open-trip">
            <Button>
              <span>Jelajahi Open Trip</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Button>
          </Link>
          <Link to="/destinasi">
            <Button variant="secondary">Lihat Semua Destinasi</Button>
          </Link>
        </div>
      </section>

      <section className="flex flex-col gap-6">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-headline text-headline-lg text-ink">
            Preview <code>DestinationCard</code>
          </h2>
          <Link to="/destinasi" className="font-label text-label-lg text-primary hover:underline">
            Semua →
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {destinations.slice(0, 3).map((dest) => (
            <DestinationCard key={dest.id} destination={dest} />
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-6">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-headline text-headline-lg text-ink">
            Preview <code>TripCard</code>
          </h2>
          <Link to="/open-trip" className="font-label text-label-lg text-primary hover:underline">
            Semua →
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {trips.slice(0, 3).map((trip, index) => (
            <TripCard key={trip.id} trip={trip} wishlisted={index === 0} />
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-6">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-headline text-headline-lg text-ink">
            Preview <code>GuideCard</code>
          </h2>
          <Link to="/panduan" className="font-label text-label-lg text-primary hover:underline">
            Semua →
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {guides.slice(0, 3).map((guide) => (
            <GuideCard key={guide.id} guide={guide} />
          ))}
        </div>
      </section>
    </div>
  )
}

export function PlaceholderPage({ title, route, description }) {
  return (
    <div className="max-w-4xl mx-auto px-6 py-16">
      <div className="rounded-xl bg-surface-card border border-outline-subtle p-8 md:p-10 shadow-[var(--shadow-coastal)] flex flex-col gap-4">
        <Badge variant="soft" className="w-fit">
          Placeholder Route: {route}
        </Badge>
        <h1 className="font-headline text-headline-lg text-ink">{title}</h1>
        <p className="font-body text-body-lg text-on-surface-muted">{description}</p>
        <div className="pt-2">
          <Link to="/">
            <Button variant="secondary">Kembali ke Beranda</Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
