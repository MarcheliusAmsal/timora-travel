import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

const AUTOPLAY_MS = 3800
const CAROUSEL_EASE = [0.32, 0.72, 0, 1]
const CAROUSEL_DURATION = 0.72

function getCircularOffset(index, activeIndex, total) {
  let diff = index - activeIndex
  if (diff > total / 2) diff -= total
  if (diff < -total / 2) diff += total
  return diff
}

function getShortPriceLabel(priceLabel) {
  if (typeof priceLabel !== 'string' || !priceLabel.trim()) return 'Lihat Detail'
  const match = priceLabel.match(/Rp\s*([\d.]+)/i)
  if (match && match[1]) {
    const amount = Number.parseInt(match[1].replace(/\./g, ''), 10)
    if (Number.isFinite(amount)) {
      if (amount >= 1000000) {
        const jt = (amount / 1000000).toFixed(amount % 1000000 === 0 ? 0 : 1).replace('.', ',')
        return `Mulai Rp ${jt}jt`
      }
      if (amount >= 1000) {
        return `Mulai Rp ${Math.round(amount / 1000)}rb`
      }
    }
  }
  return priceLabel
}

export function HeroCarousel({ destinations = [] }) {
  const navigate = useNavigate()
  const shouldReduceMotion = useReducedMotion()

  const items = useMemo(() => {
    const valid = (Array.isArray(destinations) ? destinations : []).filter(
      (item) => item && item.image && item.slug && item.name,
    )
    const preferredOrder = [
      'labuan-bajo-komodo',
      'laguna-weekuri',
      'bukit-warinding',
      'desa-adat-wae-rebo',
      'kepulauan-alor',
      'danau-kelimutu',
    ]
    const ordered = []
    for (const slug of preferredOrder) {
      const found = valid.find((item) => item.slug === slug)
      if (found) ordered.push(found)
    }
    for (const item of valid) {
      if (!ordered.some((existing) => existing.slug === item.slug)) {
        ordered.push(item)
      }
    }
    return ordered.slice(0, 6)
  }, [destinations])

  const total = items.length

  const [slideState, setSlideState] = useState({
    activeIndex: 0,
    prevIndex: total > 1 ? total - 1 : 0,
    direction: 1,
    tick: 0,
  })
  const [isPaused, setIsPaused] = useState(false)
  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window === 'undefined') return false
    return window.matchMedia('(max-width: 639px)').matches
  })

  const touchStartXRef = useRef(null)

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)')
    const onChange = (event) => setIsMobile(event.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const goToIndex = useCallback(
    (targetIndex, explicitDirection) => {
      if (total <= 1) return
      setSlideState((prev) => {
        const normalized = ((targetIndex % total) + total) % total
        if (normalized === prev.activeIndex) return prev
        const dir =
          typeof explicitDirection === 'number'
            ? explicitDirection
            : getCircularOffset(normalized, prev.activeIndex, total) >= 0
              ? 1
              : -1
        return {
          activeIndex: normalized,
          prevIndex: prev.activeIndex,
          direction: dir,
          tick: prev.tick + 1,
        }
      })
    },
    [total],
  )

  const handleNext = useCallback(() => {
    if (total <= 1) return
    setSlideState((prev) => ({
      activeIndex: (prev.activeIndex + 1) % total,
      prevIndex: prev.activeIndex,
      direction: 1,
      tick: prev.tick + 1,
    }))
  }, [total])

  const handlePrev = useCallback(() => {
    if (total <= 1) return
    setSlideState((prev) => ({
      activeIndex: (prev.activeIndex - 1 + total) % total,
      prevIndex: prev.activeIndex,
      direction: -1,
      tick: prev.tick + 1,
    }))
  }, [total])

  useEffect(() => {
    if (isPaused || shouldReduceMotion || total <= 1) return undefined
    const timer = window.setInterval(() => {
      setSlideState((prev) => ({
        activeIndex: (prev.activeIndex + 1) % total,
        prevIndex: prev.activeIndex,
        direction: 1,
        tick: prev.tick + 1,
      }))
    }, AUTOPLAY_MS)
    return () => window.clearInterval(timer)
  }, [isPaused, shouldReduceMotion, total, slideState.tick])

  const handleTouchStart = (event) => {
    if (event.touches && event.touches.length > 0) {
      touchStartXRef.current = event.touches[0].clientX
    }
  }

  const handleTouchEnd = (event) => {
    if (touchStartXRef.current === null) return
    const endX =
      event.changedTouches && event.changedTouches.length > 0
        ? event.changedTouches[0].clientX
        : touchStartXRef.current
    const delta = endX - touchStartXRef.current
    touchStartXRef.current = null
    if (Math.abs(delta) >= 42) {
      if (delta < 0) handleNext()
      else handlePrev()
    }
  }

  if (total === 0) return null

  const peekX = isMobile ? '18%' : '27%'

  return (
    <div
      className="w-full max-w-[580px] mx-auto flex flex-col items-center gap-5 select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Symmetric 3-Slot Upright Carousel Stage */}
      <div className="relative w-full h-[300px] sm:h-[365px] md:h-[390px] flex items-center justify-center">
        {items.map((item, index) => {
          const offset = getCircularOffset(index, slideState.activeIndex, total)
          const isActive = offset === 0
          const isLeft = offset === -1
          const isRight = offset === 1
          const isPrev = index === slideState.prevIndex

          let targetX = '0%'
          let targetScale = 0.68
          let targetOpacity = 0
          let zIndex = 5

          if (isActive) {
            targetX = '0%'
            targetScale = 1
            targetOpacity = 1
            zIndex = 30
          } else if (isLeft) {
            targetX = `-${peekX}`
            targetScale = 0.8
            targetOpacity = 0.88
            zIndex = isPrev && slideState.direction === 1 ? 20 : 15
          } else if (isRight) {
            targetX = peekX
            targetScale = 0.8
            targetOpacity = 0.88
            zIndex = isPrev && slideState.direction === -1 ? 20 : 15
          }

          const isVisibleSlot = isActive || isLeft || isRight

          return (
            <motion.div
              key={item.id || item.slug}
              initial={false}
              animate={{
                x: targetX,
                scale: targetScale,
                opacity: targetOpacity,
                rotate: 0,
              }}
              transition={
                shouldReduceMotion
                  ? { duration: 0.15 }
                  : { duration: CAROUSEL_DURATION, ease: CAROUSEL_EASE }
              }
              style={{ zIndex }}
              className={cn(
                'absolute w-[74%] sm:w-[72%] will-change-transform',
                !isVisibleSlot && 'pointer-events-none',
              )}
            >
              <button
                type="button"
                onClick={() => {
                  if (isActive) {
                    navigate(`/destinasi/${item.slug}`)
                  } else if (isLeft) {
                    goToIndex(index, -1)
                  } else if (isRight) {
                    goToIndex(index, 1)
                  }
                }}
                aria-label={
                  isActive
                    ? `Buka detail destinasi ${item.name}`
                    : `Tampilkan destinasi ${item.name}`
                }
                tabIndex={isVisibleSlot ? 0 : -1}
                className={cn(
                  'group relative block w-full text-left rounded-2xl overflow-hidden border-[5px] sm:border-[6px] border-surface-card bg-surface-card transition-shadow duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer',
                  isActive
                    ? 'shadow-[0_22px_50px_-14px_rgba(15,41,66,0.28)]'
                    : 'shadow-[0_14px_32px_-12px_rgba(15,41,66,0.18)]',
                )}
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-surface-tint">
                  <img
                    src={item.image}
                    alt={item.imageAlt || item.name}
                    draggable={false}
                    className={cn(
                      'w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
                      isActive && 'group-hover:scale-[1.04]',
                    )}
                  />
                </div>

                <div className="px-4 sm:px-5 py-3.5 sm:py-4 flex items-center justify-between gap-3 bg-surface-card">
                  <div className="min-w-0 flex flex-col">
                    <span className="font-headline text-[16px] sm:text-[18px] leading-snug font-bold text-ink truncate">
                      {item.shortName || item.name}
                    </span>
                    <span className="font-label text-[11.5px] sm:text-[12px] text-on-surface-muted truncate">
                      {item.regionLabel} • {item.duration}
                    </span>
                  </div>
                  <span className="rounded-full bg-surface-tint text-primary px-3 py-1.5 font-label text-[11.5px] sm:text-[12px] font-semibold tabular-nums shrink-0">
                    {getShortPriceLabel(item.priceLabel)}
                  </span>
                </div>

                {/* Soft white atmospheric veil on side peeking cards */}
                <span
                  aria-hidden="true"
                  className={cn(
                    'pointer-events-none absolute inset-0 bg-white/25 transition-opacity duration-500',
                    isActive ? 'opacity-0' : 'opacity-100',
                  )}
                />
              </button>
            </motion.div>
          )
        })}

        {/* Aesthetic Transparent Frosted Glass Arrow Controls */}
        {total > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Destinasi sebelumnya"
              className="absolute left-0 sm:left-1 top-1/2 -translate-y-1/2 z-40 w-10 h-10 md:w-11 md:h-11 rounded-full bg-white/30 hover:bg-white/60 backdrop-blur-md border border-white/60 text-slate-800 shadow-[0_8px_24px_rgba(15,40,75,0.12)] flex items-center justify-center transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Destinasi berikutnya"
              className="absolute right-0 sm:right-1 top-1/2 -translate-y-1/2 z-40 w-10 h-10 md:w-11 md:h-11 rounded-full bg-white/30 hover:bg-white/60 backdrop-blur-md border border-white/60 text-slate-800 shadow-[0_8px_24px_rgba(15,40,75,0.12)] flex items-center justify-center transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <ChevronRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      {/* Minimalist Pagination Dots */}
      {total > 1 && (
        <div
          className="relative z-20 flex items-center gap-2 rounded-full bg-white/45 backdrop-blur-md border border-white/60 px-3 py-1.5 shadow-sm"
          role="tablist"
          aria-label="Pilih destinasi unggulan"
        >
          {items.map((item, index) => {
            const isActive = index === slideState.activeIndex
            return (
              <button
                key={item.slug}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Tampilkan ${item.shortName || item.name}`}
                onClick={() => goToIndex(index)}
                className={cn(
                  'h-2 rounded-full transition-all duration-300 ease-out cursor-pointer',
                  isActive
                    ? 'w-7 bg-primary'
                    : 'w-2 bg-white/80 hover:bg-primary/60 border border-slate-300/50',
                )}
              />
            )
          })}
        </div>
      )}
    </div>
  )
}
