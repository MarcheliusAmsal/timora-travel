import { Link } from 'react-router-dom'
import { ArrowRight, Plane, Sun } from 'lucide-react'
import { cn } from '@/lib/utils'

export function DestinationCard({ destination, className }) {
  return (
    <article
      className={cn(
        'group rounded-lg bg-surface-card border border-outline-subtle overflow-hidden flex flex-col justify-between shadow-[var(--shadow-coastal)] transition-transform duration-150 ease-out hover:-translate-y-1',
        className,
      )}
    >
      <div>
        <div className="relative aspect-[16/10] overflow-hidden bg-surface-tint">
          <img
            src={destination.image}
            alt={destination.imageAlt || destination.name}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
          />
          <span className="absolute top-3.5 left-3.5 inline-flex items-center px-2.5 py-1 rounded-full bg-white/92 backdrop-blur-sm text-ink font-label text-label-md shadow-sm">
            {destination.regionLabel}
          </span>
        </div>

        <div className="p-5 flex flex-col gap-2.5">
          <h3 className="font-headline text-headline-md text-ink">
            {destination.name}
          </h3>
          <p className="font-body text-body-md text-on-surface-muted line-clamp-2">
            {destination.summary}
          </p>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-ink-muted font-label text-label-md">
            <span className="inline-flex items-center gap-1.5">
              <Sun className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
              {destination.bestSeason}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Plane className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
              {destination.gateway}
            </span>
          </div>
        </div>
      </div>

      <div className="px-5 pb-4 pt-3 border-t border-outline-subtle flex items-center justify-between gap-2">
        <span className="font-label text-label-md text-primary font-semibold">
          {destination.tripCount} Paket Open Trip
        </span>
        <Link
          to={`/destinasi/${destination.slug}`}
          className="inline-flex items-center gap-1 font-label text-label-lg text-primary hover:underline"
        >
          <span>Lihat Destinasi</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>
    </article>
  )
}
