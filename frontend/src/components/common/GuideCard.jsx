import { Link } from 'react-router-dom'
import { ArrowRight, Clock } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

export function GuideCard({ guide, className }) {
  return (
    <article
      className={cn(
        'group rounded-2xl bg-surface-card border border-slate-200/75 overflow-hidden flex flex-col h-full shadow-[0_6px_24px_rgba(15,40,75,0.05)] hover:shadow-[0_14px_32px_rgba(15,40,75,0.09)] transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-1',
        className,
      )}
    >
      <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-surface-tint">
        <img
          src={guide.image}
          alt={guide.imageAlt || guide.title}
          loading="lazy"
          className="w-full h-full object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
        />
        <Badge
          variant="outline"
          className="absolute top-3.5 left-3.5 bg-white/92 backdrop-blur-sm border-white/85 text-ink font-semibold shadow-sm"
        >
          {guide.category}
        </Badge>
      </div>

      <div className="p-5 flex-1 flex flex-col gap-2.5">
        <p className="inline-flex items-center gap-1.5 font-label text-label-md text-on-surface-muted">
          <Clock className="w-3.5 h-3.5 text-primary shrink-0" aria-hidden="true" />
          <span>{guide.readTime}</span>
          <span aria-hidden="true">·</span>
          <span>{guide.updatedAt}</span>
        </p>

        <h3 className="font-headline text-[20px] leading-[28px] font-semibold text-ink line-clamp-2">
          <Link to={`/panduan/${guide.slug}`} className="hover:text-primary transition-colors">
            {guide.title}
          </Link>
        </h3>

        <p className="font-body text-body-md text-on-surface-muted line-clamp-2">
          {guide.excerpt}
        </p>
      </div>

      <div className="mt-auto px-5 pb-4 pt-3 border-t border-slate-100">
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
