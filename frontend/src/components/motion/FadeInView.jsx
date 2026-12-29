import { motion, useReducedMotion } from 'framer-motion'
import { cn } from '@/lib/utils'

const CINEMATIC_EASE = [0.22, 1, 0.36, 1]

const DIRECTION_OFFSETS = {
  up: { x: 0, y: 24 },
  down: { x: 0, y: -24 },
  left: { x: 24, y: 0 },
  right: { x: -24, y: 0 },
  none: { x: 0, y: 0 },
}

export function FadeInView({
  children,
  direction = 'up',
  distance,
  delay = 0,
  duration = 0.65,
  className,
  as = 'div',
}) {
  const shouldReduceMotion = useReducedMotion()
  const Component = motion[as] || motion.div

  const baseOffset = DIRECTION_OFFSETS[direction] || DIRECTION_OFFSETS.up
  const scaleFactor = typeof distance === 'number' && direction !== 'none' ? distance / 24 : 1
  const initialX = shouldReduceMotion ? 0 : baseOffset.x * scaleFactor
  const initialY = shouldReduceMotion ? 0 : baseOffset.y * scaleFactor

  return (
    <Component
      initial={{ opacity: shouldReduceMotion ? 1 : 0, x: initialX, y: initialY }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: shouldReduceMotion ? 0 : duration,
        delay: shouldReduceMotion ? 0 : delay,
        ease: CINEMATIC_EASE,
      }}
      className={cn(className)}
    >
      {children}
    </Component>
  )
}
