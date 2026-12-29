import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { cn } from '@/lib/utils'

function useIsMobile(breakpoint = 768) {
  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window === 'undefined') return false
    return window.matchMedia(`(max-width: ${breakpoint - 1}px)`).matches
  })

  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${breakpoint - 1}px)`)
    const onChange = (event) => setIsMobile(event.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [breakpoint])

  return isMobile
}

export function ParallaxSection({
  src,
  alt = '',
  children,
  className,
  mediaClassName,
  imgClassName,
  overlayClassName,
  overlay,
  strength = 44,
  scale = 1.1,
  mobileStrengthFactor = 0,
}) {
  const wrapperRef = useRef(null)
  const shouldReduceMotion = useReducedMotion()
  const isMobile = useIsMobile(768)

  const { scrollYProgress } = useScroll({
    target: wrapperRef,
    offset: ['start end', 'end start'],
  })

  const effectiveStrength = shouldReduceMotion
    ? 0
    : isMobile
      ? strength * mobileStrengthFactor
      : strength

  const y = useTransform(scrollYProgress, [0, 1], [-effectiveStrength, effectiveStrength])

  return (
    <div ref={wrapperRef} className={cn('relative', className)}>
      {/* overflow-hidden strictly wraps the media layer, never sticky page wrappers */}
      <div className={cn('pointer-events-none absolute inset-0 overflow-hidden', mediaClassName)}>
        <motion.img
          src={src}
          alt={alt}
          style={{
            y,
            scale: shouldReduceMotion || (isMobile && mobileStrengthFactor === 0) ? 1 : scale,
          }}
          className={cn('h-full w-full object-cover object-center will-change-transform', imgClassName)}
        />
        {overlayClassName && <div className={cn('absolute inset-0', overlayClassName)} aria-hidden="true" />}
        {overlay}
      </div>

      {children && <div className="relative z-10">{children}</div>}
    </div>
  )
}
