import { cva } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap font-label font-semibold transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer',
  {
    variants: {
      variant: {
        default: 'bg-primary text-on-primary hover:bg-primary-hover shadow-sm',
        secondary: 'bg-surface-tint text-ink border border-outline-subtle hover:bg-soft-mist',
        outline: 'border border-outline-subtle bg-surface-card text-ink hover:border-primary hover:text-primary',
        ghost: 'text-ink-muted hover:bg-surface-hover hover:text-ink',
        link: 'text-primary underline-offset-4 hover:underline p-0 h-auto',
      },
      size: {
        default: 'h-10 px-5 py-2.5 text-[14px] rounded-full',
        sm: 'h-9 px-4 text-[13px] rounded-full',
        lg: 'h-12 px-7 text-[15px] rounded-full',
        icon: 'h-10 w-10 rounded-full',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

export function Button({ className, variant, size, type = 'button', ...props }) {
  return (
    <button
      type={type}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { buttonVariants }
