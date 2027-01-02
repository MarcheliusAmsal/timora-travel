import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Calendar, Heart, MapPin, Star } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { cn, formatRupiah } from '@/lib/utils'

const STATUS_VARIANTS = {
  'Pasti Berangkat': 'success',
  Favorit: 'default',
  'Sisa 3 Kursi': 'warning',
  Terbatas: 'warning',
  Penuh: 'error',
}

export function TripCard({ trip, wishlisted = false, onToggleWishlist, className }) {
  const badgeVariant = STATUS_VARIANTS[trip.status] || 'soft'

  return (
    <article
      className={cn(
        'group rounded-2xl bg-surface-card border border-slate-200/75 overflow-hidden shadow-[0_6px_24px_rgba(15,40,75,0.05)] hover:shadow-[0_14px_32px_rgba(15,40,75,0.09)] transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-1 flex flex-col h-full',
        className,
      )}
    >
      <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-surface-tint">
        <img
          src={trip.image}
          alt={trip.imageAlt || trip.title}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
        />

        {trip.status && (
          <Badge variant={badgeVariant} className="absolute top-3.5 left-3.5">
            {trip.status}
          </Badge>
        )}

        <motion.button
          type="button"
          whileTap={{ scale: 0.85 }}
          onClick={() => onToggleWishlist?.(trip.id)}
          aria-pressed={wishlisted}
          aria-label={
            wishlisted
              ? `Hapus ${trip.title} dari Wishlist`
              : `Simpan ${trip.title} ke Wishlist`
          }
          className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-white/90 backdrop-blur-sm text-on-surface hover:text-primary flex items-center justify-center shadow-sm transition-colors duration-150 cursor-pointer"
        >
          <motion.span
            key={wishlisted ? 'saved' : 'unsaved'}
            initial={{ scale: wishlisted ? 0.72 : 1 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 460, damping: 18 }}
            className="inline-flex"
          >
            <Heart
              className={cn('w-4 h-4', wishlisted && 'text-primary fill-primary')}
              aria-hidden="true"
            />
          </motion.span>
        </motion.button>
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 font-label text-label-md text-on-surface-muted mb-2">
          <span className="text-primary font-semibold">{trip.category}</span>
          {trip.reviewCount > 0 && (
            <span className="inline-flex items-center gap-1 text-ink tabular-nums">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
              <span className="font-semibold">{trip.rating.toFixed(1)}</span>
              <span className="text-on-surface-muted">({trip.reviewCount})</span>
            </span>
          )}
        </div>

        <h3 className="font-headline text-[20px] leading-[28px] font-semibold text-ink mb-3 line-clamp-2">
          {trip.title}
        </h3>

        <div className="flex flex-col gap-1.5 text-on-surface-muted font-body text-body-md mb-4">
          <p className="inline-flex items-center gap-2">
            <Calendar className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
            <span>{trip.scheduleSummary}</span>
          </p>
          <p className="inline-flex items-center gap-2">
            <MapPin className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
            <span>Meeting point {trip.meetingPoint}</span>
          </p>
        </div>

        <div className="mt-auto pt-3 border-t border-outline-subtle flex items-end justify-between gap-3">
          <div>
            <p className="font-label text-label-md text-on-surface-muted">Mulai dari</p>
            <p className="font-title text-title-lg font-bold text-primary tabular-nums">
              {formatRupiah(trip.price)}
              <span className="font-body text-label-md text-on-surface-muted font-normal">
                {' '}
                / peserta
              </span>
            </p>
          </div>
          <Link
            to={`/open-trip/${trip.slug}`}
            className="inline-flex items-center justify-center rounded-full bg-primary hover:bg-primary-hover text-white font-label text-label-md font-semibold px-4 py-2 transition-colors duration-150"
          >
            Detail Trip
          </Link>
        </div>
      </div>
    </article>
  )
}
