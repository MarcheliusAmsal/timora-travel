import { Link } from 'react-router-dom'
import { ArrowRight, Plane, Sun } from 'lucide-react'
import { cn } from '@/lib/utils'

export function DestinationCard({ destination, className }) {
  return (
    <article
      className={cn(
        'group rounded-2xl bg-surface-card border border-slate-200/75 overflow-hidden flex flex-col h-full shadow-[0_6px_24px_rgba(15,40,75,0.05)] hover:shadow-[0_14px_32px_rgba(15,40,75,0.09)] transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-1',
        className,
      )}
    >
      <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-surface-tint">
        <img
          src={destination.image}
          alt={destination.imageAlt || destination.name}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
        />
        <span className="absolute top-3.5 left-3.5 inline-flex items-center px-2.5 py-1 rounded-full bg-surface-tint/95 text-primary border border-primary/15 backdrop-blur-sm font-label text-label-md font-semibold shadow-sm">
          {destination.regionLabel}
        </span>
      </div>

      <div className="p-5 flex-1 flex flex-col gap-2.5">
        <h3 className="font-headline text-[21px] leading-[29px] font-semibold text-ink line-clamp-2">
          {destination.name}
        </h3>
        <p className="font-body text-body-md text-on-surface-muted line-clamp-2">
          {destination.summary}
        </p>

        <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-2 text-ink-muted font-label text-label-md">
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

      <div className="mt-auto px-5 pb-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
        <span className="font-label text-label-md text-primary font-semibold tabular-nums">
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
