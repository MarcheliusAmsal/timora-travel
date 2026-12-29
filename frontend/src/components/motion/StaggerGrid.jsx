import { motion, useReducedMotion } from 'framer-motion'
import { cn } from '@/lib/utils'

export function StaggerGrid({
  children,
  staggerDelay = 0.08,
  delayChildren = 0.04,
  className,
  as = 'div',
}) {
  const shouldReduceMotion = useReducedMotion()
  const Component = motion[as] || motion.div

  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: shouldReduceMotion ? 0 : staggerDelay,
        delayChildren: shouldReduceMotion ? 0 : delayChildren,
      },
    },
  }

  return (
    <Component
      variants={containerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.12 }}
      className={cn(className)}
    >
      {children}
    </Component>
  )
}
