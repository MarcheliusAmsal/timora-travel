import { cva } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full font-label text-label-md whitespace-nowrap',
  {
    variants: {
      variant: {
        default: 'bg-primary text-on-primary px-2.5 py-1',
        soft: 'bg-surface-tint text-primary px-2.5 py-1 border border-outline-subtle',
        mist: 'bg-soft-mist text-on-soft-mist px-2.5 py-1',
        success: 'bg-success text-on-success px-2.5 py-1 shadow-sm',
        warning: 'bg-warning text-on-warning px-2.5 py-1 shadow-sm',
        error: 'bg-error text-on-error px-2.5 py-1 shadow-sm',
        outline: 'bg-surface-card text-ink-muted px-2.5 py-1 border border-outline-subtle',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

export function Badge({ className, variant, ...props }) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />
}

export { badgeVariants }
