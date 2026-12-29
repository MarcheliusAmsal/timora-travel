import { cn } from '@/lib/utils'

export function TimoraLogo({ className, iconClassName, textClassName }) {
  return (
    <span className={cn('inline-flex items-center gap-3 shrink-0', className)}>
      <svg
        width="30"
        height="28"
        viewBox="0 0 30 28"
        fill="none"
        aria-hidden="true"
        className={cn('shrink-0', iconClassName)}
      >
        <path d="M15 3.5C18.8 7.6 21 12.8 21.5 18.5H15V3.5Z" fill="#286CB0" />
        <path d="M13 7.5C9.8 11 8.2 14.6 7.8 18.5H13V7.5Z" fill="#5A96D3" />
        <path d="M3.5 20.5H26.5C25.2 22.8 23.1 24 20.2 24H9.8C6.9 24 4.8 22.8 3.5 20.5Z" fill="#102A43" />
      </svg>
      <span
        className={cn(
          'font-headline font-bold text-[25px] leading-none tracking-[0.01em] text-ink',
          textClassName,
        )}
      >
        Timora
      </span>
    </span>
  )
}
