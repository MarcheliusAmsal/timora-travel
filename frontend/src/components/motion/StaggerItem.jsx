import { motion, useReducedMotion } from 'framer-motion'
import { cn } from '@/lib/utils'

const CINEMATIC_EASE = [0.22, 1, 0.36, 1]

export function StaggerItem({
  children,
  duration = 0.6,
  yOffset = 20,
  className,
  as = 'div',
}) {
  const shouldReduceMotion = useReducedMotion()
  const Component = motion[as] || motion.div

  const itemVariants = {
    hidden: {
      opacity: shouldReduceMotion ? 1 : 0,
      y: shouldReduceMotion ? 0 : yOffset,
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: shouldReduceMotion ? 0 : duration,
        ease: CINEMATIC_EASE,
      },
    },
  }

  return (
    <Component variants={itemVariants} className={cn(className)}>
      {children}
    </Component>
  )
}
