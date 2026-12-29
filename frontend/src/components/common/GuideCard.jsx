import { Link } from 'react-router-dom'
import { ArrowRight, Clock } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

export function GuideCard({ guide, className }) {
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
            src={guide.image}
            alt={guide.imageAlt || guide.title}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
          />
          <Badge
            variant="soft"
            className="absolute top-3.5 left-3.5 bg-white/92 backdrop-blur-sm border-white/60"
          >
            {guide.category}
          </Badge>
        </div>

        <div className="p-5 flex flex-col gap-2.5">
          <p className="inline-flex items-center gap-1.5 font-label text-label-md text-on-surface-muted">
            <Clock className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
            <span>{guide.readTime}</span>
            <span aria-hidden="true">·</span>
            <span>{guide.updatedAt}</span>
          </p>

          <h3 className="font-headline text-[20px] leading-[28px] font-semibold text-ink line-clamp-2">
            {guide.title}
          </h3>

          <p className="font-body text-body-md text-on-surface-muted line-clamp-3">
            {guide.excerpt}
          </p>
        </div>
      </div>

      <div className="px-5 pb-4 pt-3 border-t border-outline-subtle">
        <Link
          to={`/panduan/${guide.slug}`}
          className="inline-flex items-center gap-1.5 font-label text-label-lg text-primary hover:underline"
        >
          <span>Baca Selengkapnya</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>
    </article>
  )
}
