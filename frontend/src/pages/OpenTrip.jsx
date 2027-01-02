import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion'
import {
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  Clock,
  Heart,
  LayoutGrid,
  List,
  MapPin,
  RotateCcw,
  Search,
  ShieldCheck,
  Star,
  Users,
  X,
} from 'lucide-react'
import { FadeInView, StaggerGrid, StaggerItem } from '@/components/motion'
import { useWishlist } from '@/context/WishlistContext'
import { trips } from '@/data/trips'
import { schedules } from '@/data/schedules'
import { cn, formatRupiah } from '@/lib/utils'

const CINEMATIC_EASE = [0.22, 1, 0.36, 1]

const CATEGORY_PARAM_MAP = {
  sailing: 'Sailing / Island Hopping',
  bahari: 'Sailing / Island Hopping',
  budaya: 'Daratan & Budaya',
  snorkeling: 'Bawah Laut / Snorkeling',
}

const TRUST_BADGES = [
  { icon: BadgeCheck, label: 'Jadwal Pasti Berangkat' },
  { icon: Users, label: 'Pemandu Lokal Berpengalaman' },
  { icon: ShieldCheck, label: 'Kuota Terbatas & Nyaman' },
  { icon: CheckCircle2, label: 'Transparan Tanpa Biaya Tersembunyi' },
]

const BEGINNER_STEPS = [
  {
    number: '01',
    title: 'Pilih Destinasi & Tanggal',
    description: 'Saring rute sesuai waktu luang dan preferensi perjalananmu.',
  },
  {
    number: '02',
    title: 'Cek Kuota & Fasilitas',
    description: 'Lihat titik kumpul, sisa kursi, dan harga per orang secara jelas.',
  },
  {
    number: '03',
    title: 'Amankan Kursi / Simpan Dulu',
    description: 'Klik Booking langsung atau simpan ke Wishlist untuk diskusi bareng teman.',
  },
]

function parseDays(durationStr) {
  if (typeof durationStr !== 'string') return 99
  const match = durationStr.match(/(\d+)\s*H/i)
  if (match && match[1]) {
    const val = Number.parseInt(match[1], 10)
    return Number.isFinite(val) ? val : 99
  }
  return 99
}

function getQuotaStyle(status, remainingSeats, isFull) {
  if (isFull || status === 'Penuh' || remainingSeats === 0) {
    return {
      label: 'Penuh',
      badgeClass: 'bg-slate-900/70 text-white border-white/25',
      barClass: 'bg-slate-400',
    }
  }
  if (
    (typeof remainingSeats === 'number' && remainingSeats <= 3) ||
    status === 'Sisa 3 Kursi' ||
    status === 'Terbatas'
  ) {
    return {
      label:
        typeof remainingSeats === 'number'
          ? `Sisa ${remainingSeats} Kursi`
          : status || 'Kuota Terbatas',
      badgeClass: 'bg-amber-50/92 text-amber-800 border-amber-200/90',
      barClass: 'bg-amber-500',
    }
  }
  return {
    label: status === 'Favorit' ? 'Favorit • Tersedia' : status || 'Tersedia',
    badgeClass: 'bg-emerald-50/92 text-emerald-800 border-emerald-200/90',
    barClass: 'bg-primary',
  }
}

export function OpenTrip() {
  const [searchParams, setSearchParams] = useSearchParams()
  const shouldReduceMotion = useReducedMotion()
  const { isWishlisted, toggleWishlist } = useWishlist()

  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window === 'undefined') return false
    return window.matchMedia('(max-width: 767px)').matches
  })

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)')
    const onChange = (event) => setIsMobile(event.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const heroParallaxRef = useRef(null)
  const scheduleBackdropRef = useRef(null)
  const resultsRef = useRef(null)
  const scheduleSectionRef = useRef(null)

  const disableParallax = shouldReduceMotion || isMobile
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroParallaxRef,
    offset: ['start end', 'end start'],
  })
  const { scrollYProgress: scheduleScroll } = useScroll({
    target: scheduleBackdropRef,
    offset: ['start end', 'end start'],
  })

  const heroY = useTransform(heroScroll, [0, 1], disableParallax ? [0, 0] : [-28, 28])
  const scheduleBgY = useTransform(
    scheduleScroll,
    [0, 1],
    disableParallax ? [0, 0] : [-30, 30],
  )

  const safeTrips = useMemo(() => (Array.isArray(trips) ? trips : []), [])
  const safeSchedules = useMemo(() => (Array.isArray(schedules) ? schedules : []), [])

  const tripLookup = useMemo(() => {
    const lookup = new Map()
    for (const trip of safeTrips) {
      if (trip?.id) lookup.set(trip.id, trip)
    }
    return lookup
  }, [safeTrips])

  const nearestScheduleByTrip = useMemo(() => {
    const lookup = new Map()
    for (const sch of safeSchedules) {
      if (!sch?.tripId) continue
      if (!lookup.has(sch.tripId)) {
        lookup.set(sch.tripId, sch)
      }
    }
    return lookup
  }, [safeSchedules])

  const regionOptions = useMemo(() => {
    const unique = []
    for (const trip of safeTrips) {
      if (trip?.region && !unique.includes(trip.region)) {
        unique.push(trip.region)
      }
    }
    return ['Semua', ...unique]
  }, [safeTrips])

  const monthOptions = useMemo(() => {
    const order = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']
    const seen = new Set()
    for (const trip of safeTrips) {
      if (Array.isArray(trip.months)) {
        trip.months.forEach((m) => seen.add(m))
      }
    }
    for (const sch of safeSchedules) {
      if (sch.month) seen.add(sch.month)
    }
    const sorted = Array.from(seen).sort((a, b) => {
      const ia = order.indexOf(a)
      const ib = order.indexOf(b)
      if (ia === -1 && ib === -1) return a.localeCompare(b)
      if (ia === -1) return 1
      if (ib === -1) return -1
      return ia - ib
    })
    return ['Semua Bulan', ...sorted]
  }, [safeTrips, safeSchedules])

  const durationOptions = useMemo(() => {
    const unique = []
    for (const trip of safeTrips) {
      if (trip?.duration && !unique.includes(trip.duration)) {
        unique.push(trip.duration)
      }
    }
    unique.sort((a, b) => parseDays(a) - parseDays(b))
    return ['Semua Durasi', ...unique]
  }, [safeTrips])

  const scheduleMonthTabs = useMemo(() => {
    const tabs = []
    for (const sch of safeSchedules) {
      if (sch.month && !tabs.includes(sch.month)) {
        tabs.push(sch.month)
      }
    }
    return ['Semua', ...tabs]
  }, [safeSchedules])

  const rawQuery = searchParams.get('q') || ''
  const rawRegion = searchParams.get('region') || searchParams.get('wilayah') || ''
  const rawMonth = searchParams.get('month') || searchParams.get('bulan') || ''
  const rawDuration = searchParams.get('duration') || searchParams.get('durasi') || ''
  const rawCategory = searchParams.get('kategori') || searchParams.get('category') || ''

  const activeRegion =
    regionOptions.find((opt) => opt.toLowerCase() === rawRegion.trim().toLowerCase()) ||
    'Semua'
  const activeMonth =
    monthOptions.find((opt) => opt.toLowerCase() === rawMonth.trim().toLowerCase()) ||
    'Semua Bulan'
  const activeDuration =
    durationOptions.find(
      (opt) => opt.toLowerCase() === rawDuration.trim().toLowerCase(),
    ) || 'Semua Durasi'
  const activeCategory =
    CATEGORY_PARAM_MAP[rawCategory.trim().toLowerCase()] || rawCategory.trim()

  const [draftQuery, setDraftQuery] = useState(rawQuery)
  const [sortBy, setSortBy] = useState('nearest')
  const [viewMode, setViewMode] = useState('cards')
  const [scheduleMonthTab, setScheduleMonthTab] = useState('Semua')

  const [lastSyncedQuery, setLastSyncedQuery] = useState(rawQuery)
  if (lastSyncedQuery !== rawQuery) {
    setLastSyncedQuery(rawQuery)
    setDraftQuery(rawQuery)
  }

  const updateParams = (updates) => {
    const next = new URLSearchParams(searchParams)
    Object.entries(updates).forEach(([key, value]) => {
      if (!value || value === 'Semua' || value === 'Semua Bulan' || value === 'Semua Durasi') {
        next.delete(key)
      } else {
        next.set(key, value)
      }
    })
    if (Object.prototype.hasOwnProperty.call(updates, 'region')) {
      next.delete('wilayah')
    }
    if (Object.prototype.hasOwnProperty.call(updates, 'month')) {
      next.delete('bulan')
    }
    if (Object.prototype.hasOwnProperty.call(updates, 'duration')) {
      next.delete('durasi')
    }
    if (Object.prototype.hasOwnProperty.call(updates, 'kategori')) {
      next.delete('category')
    }
    setSearchParams(next, { replace: true })
  }

  const handleQuickFinderSubmit = (event) => {
    event.preventDefault()
    updateParams({ q: draftQuery.trim() })
    if (resultsRef.current) {
      resultsRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  const resetAllFilters = () => {
    setDraftQuery('')
    setSortBy('nearest')
    setScheduleMonthTab('Semua')
    setSearchParams({}, { replace: true })
  }

  const filteredTrips = useMemo(() => {
    const q = rawQuery.trim().toLowerCase()
    const cat = activeCategory.toLowerCase()

    const list = safeTrips.filter((trip) => {
      const matchRegion = activeRegion === 'Semua' || trip.region === activeRegion
      const matchMonth =
        activeMonth === 'Semua Bulan' ||
        (Array.isArray(trip.months) && trip.months.includes(activeMonth))
      const matchDuration =
        activeDuration === 'Semua Durasi' || trip.duration === activeDuration
      const matchCategory =
        !cat || (trip.category && trip.category.toLowerCase().includes(cat))
      const haystack = `${trip.title || ''} ${trip.region || ''} ${trip.category || ''} ${trip.summary || ''} ${trip.meetingPoint || ''}`.toLowerCase()
      const matchQuery = !q || haystack.includes(q)
      return matchRegion && matchMonth && matchDuration && matchCategory && matchQuery
    })

    if (sortBy === 'cheapest') {
      return [...list].sort((a, b) => (a.price || 0) - (b.price || 0))
    }
    if (sortBy === 'shortest') {
      return [...list].sort((a, b) => parseDays(a.duration) - parseDays(b.duration))
    }
    return list
  }, [safeTrips, rawQuery, activeRegion, activeMonth, activeDuration, activeCategory, sortBy])

  const filteredSchedules = useMemo(() => {
    const q = rawQuery.trim().toLowerCase()
    const cat = activeCategory.toLowerCase()
    const effectiveMonth =
      scheduleMonthTab !== 'Semua'
        ? scheduleMonthTab
        : activeMonth !== 'Semua Bulan'
          ? activeMonth
          : 'Semua'

    const list = safeSchedules
      .map((sch) => ({
        ...sch,
        trip: tripLookup.get(sch.tripId) || null,
      }))
      .filter((item) => {
        const matchMonth =
          effectiveMonth === 'Semua' || item.month === effectiveMonth
        const matchRegion =
          activeRegion === 'Semua' || item.trip?.region === activeRegion
        const matchDuration =
          activeDuration === 'Semua Durasi' || item.trip?.duration === activeDuration
        const matchCategory =
          !cat ||
          (item.trip?.category && item.trip.category.toLowerCase().includes(cat))
        const haystack = `${item.tripTitle || ''} ${item.meetingPoint || ''} ${item.month || ''} ${item.trip?.region || ''}`.toLowerCase()
        const matchQuery = !q || haystack.includes(q)
        return matchMonth && matchRegion && matchDuration && matchCategory && matchQuery
      })

    if (sortBy === 'cheapest') {
      return [...list].sort((a, b) => (a.price || 0) - (b.price || 0))
    }
    if (sortBy === 'shortest') {
      return [...list].sort(
        (a, b) => parseDays(a.trip?.duration) - parseDays(b.trip?.duration),
      )
    }
    return list
  }, [
    safeSchedules,
    tripLookup,
    scheduleMonthTab,
    activeMonth,
    activeRegion,
    activeDuration,
    activeCategory,
    rawQuery,
    sortBy,
  ])

  const hasActiveFilter =
    rawQuery.trim() !== '' ||
    activeRegion !== 'Semua' ||
    activeMonth !== 'Semua Bulan' ||
    activeDuration !== 'Semua Durasi' ||
    activeCategory !== '' ||
    sortBy !== 'nearest' ||
    scheduleMonthTab !== 'Semua'

  const handleViewModeChange = (mode) => {
    setViewMode(mode)
    if (mode === 'list' && scheduleSectionRef.current) {
      window.setTimeout(() => {
        scheduleSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 60)
    }
  }

  return (
    <div className="bg-surface overflow-x-clip flex flex-col">
      {/* 1. Inspiring Hero Banner + Floating Glass Quick Finder */}
      <section
        ref={heroParallaxRef}
        className="relative w-full rounded-b-[2rem] md:rounded-b-[2.5rem] overflow-hidden bg-ink"
      >
        <div
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
          aria-hidden="true"
        >
          <motion.img
            src="/images/hero_padar_island.jpg"
            alt=""
            style={{
              y: heroY,
              scale: disableParallax ? 1.02 : 1.1,
            }}
            className="w-full h-full object-cover object-center will-change-transform"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-ink/75 via-ink/55 to-ink/80" />
        </div>

        <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 pt-12 pb-10 md:pt-16 md:pb-12 flex flex-col gap-7 md:gap-9">
          <FadeInView duration={0.55} className="max-w-3xl flex flex-col gap-3">
            <span className="font-script text-xl md:text-2xl text-soft-mist leading-snug pr-1">
              Perjalanan terkurasi tanpa ribet
            </span>
            <h1 className="font-display text-[32px] leading-[1.15] sm:text-[42px] md:text-[50px] font-bold text-white tracking-[-0.02em] text-balance">
              Jelajahi Keajaiban NTT Tanpa Ribet Menyusun Rute
            </h1>

            <p className="font-body text-[15.5px] sm:text-[17px] leading-relaxed text-white/90 max-w-2xl">
              Rute, penginapan, dan pemandu lokal sudah tertata rapi — kamu cukup pilih
              tanggal, cek kuota, dan siap berangkat bersama rombongan.
            </p>
          </FadeInView>

          {/* Glass Quick Finder inside normal document flow (zero negative margin collision) */}
          <FadeInView duration={0.5} delay={0.08}>
            <form
              onSubmit={handleQuickFinderSubmit}
              className="rounded-2xl md:rounded-3xl bg-white/88 backdrop-blur-xl border border-white/90 shadow-[0_14px_40px_rgba(15,40,75,0.16)] p-4 md:p-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
            >
              <label className="md:col-span-5 flex flex-col gap-1.5">
                <span className="font-label text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-muted px-1">
                  Cari Destinasi / Trip
                </span>
                <div className="relative">
                  <Search
                    className="pointer-events-none w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={draftQuery}
                    onChange={(event) => {
                      setDraftQuery(event.target.value)
                      if (event.target.value === '' && rawQuery !== '') {
                        updateParams({ q: '' })
                      }
                    }}
                    placeholder="Komodo, Kelimutu, Sumba, Alor..."
                    className="w-full h-11 rounded-full bg-white border border-slate-200/90 pl-10 pr-4 font-body text-[14px] text-ink placeholder:text-ink-muted/70 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </div>
              </label>

              <label className="md:col-span-3 flex flex-col gap-1.5">
                <span className="font-label text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-muted px-1">
                  Bulan Berangkat
                </span>
                <select
                  value={activeMonth}
                  onChange={(event) => {
                    setScheduleMonthTab('Semua')
                    updateParams({ month: event.target.value })
                  }}
                  className="w-full h-11 rounded-full bg-white border border-slate-200/90 px-4 font-body text-[14px] text-ink focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 cursor-pointer"
                >
                  {monthOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </label>

              <label className="md:col-span-2 flex flex-col gap-1.5">
                <span className="font-label text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-muted px-1">
                  Durasi
                </span>
                <select
                  value={activeDuration}
                  onChange={(event) => updateParams({ duration: event.target.value })}
                  className="w-full h-11 rounded-full bg-white border border-slate-200/90 px-4 font-body text-[14px] text-ink focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 cursor-pointer"
                >
                  {durationOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </label>

              <div className="md:col-span-2">
                <button
                  type="submit"
                  className="w-full h-11 rounded-full bg-primary hover:bg-primary-hover text-white font-label text-[14px] font-semibold shadow-sm transition-colors duration-150 inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Cari Trip</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </form>
          </FadeInView>
        </div>
      </section>

      {/* Trust Micro-Badges Row */}
      <section className="bg-white border-b border-slate-200/70">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {TRUST_BADGES.map((item) => {
            const Icon = item.icon
            return (
              <div
                key={item.label}
                className="flex items-center gap-2.5 text-ink/90 font-label text-[13px] font-medium"
              >
                <Icon className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </div>
            )
          })}
        </div>
      </section>

      {/* 2. Beginner 3-Step Strip */}
      <section className="bg-surface py-8 md:py-10">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 flex flex-col gap-4">
          <FadeInView duration={0.45}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-headline text-[20px] sm:text-[22px] font-bold text-ink">
                Baru Pertama Ikut Open Trip?
              </h2>
              <span className="font-label text-[12.5px] text-ink-muted">
                Cukup 3 langkah sederhana sebelum berangkat
              </span>
            </div>
          </FadeInView>

          <StaggerGrid
            staggerDelay={0.05}
            className="grid grid-cols-1 md:grid-cols-3 gap-4"
          >
            {BEGINNER_STEPS.map((step) => (
              <StaggerItem key={step.number}>
                <div className="h-full rounded-2xl bg-white/85 backdrop-blur-sm border border-slate-200/75 p-4 flex items-start gap-3.5 shadow-[0_4px_16px_rgba(15,40,75,0.03)]">
                  <span className="w-8 h-8 rounded-full bg-primary text-white font-label text-[12px] font-bold flex items-center justify-center shrink-0 tabular-nums shadow-sm">
                    {step.number}
                  </span>
                  <div className="flex flex-col gap-1 min-w-0">
                    <h3 className="font-title text-[14.5px] font-semibold text-ink">
                      {step.title}
                    </h3>
                    <p className="font-body text-[13px] leading-relaxed text-on-surface-muted">
                      {step.description}
                    </p>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* 3. Sticky Compact Filter & View Toggle Bar */}
      <div
        ref={resultsRef}
        className="sticky top-[60px] md:top-[68px] z-30 bg-white/88 backdrop-blur-lg border-y border-slate-200/75 shadow-[0_4px_18px_rgba(15,40,75,0.04)] scroll-mt-[68px]"
      >
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-3 flex flex-col gap-2.5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            {/* One-click region pills with subtle right fade mask */}
            <div className="relative min-w-0 flex-1 lg:pr-4">
              <div
                role="group"
                aria-label="Filter wilayah open trip"
                className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0 pr-6"
              >
                {regionOptions.map((region) => {
                  const isActive = activeRegion === region
                  return (
                    <button
                      key={region}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => updateParams({ region })}
                      className={cn(
                        'whitespace-nowrap rounded-full px-3.5 py-1.5 font-label text-[12.5px] font-semibold border transition-colors duration-150 shrink-0 cursor-pointer',
                        isActive
                          ? 'bg-primary text-white border-primary shadow-sm'
                          : 'bg-white text-ink-muted border-slate-200 hover:border-primary/40 hover:text-ink',
                      )}
                    >
                      {region}
                    </button>
                  )
                })}
              </div>
              <div
                className="pointer-events-none hidden lg:block absolute inset-y-0 right-4 w-8 bg-gradient-to-l from-white/95 to-transparent"
                aria-hidden="true"
              />
            </div>

            {/* Right controls: Sort + View Mode + Reset */}
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <select
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
                aria-label="Urutkan open trip"
                className="h-9 rounded-full bg-white border border-slate-200 px-3.5 font-label text-[12.5px] font-medium text-ink focus:outline-none focus:border-primary cursor-pointer"
              >
                <option value="nearest">Jadwal Terdekat</option>
                <option value="cheapest">Harga Terendah</option>
                <option value="shortest">Durasi Singkat</option>
              </select>

              <div
                role="group"
                aria-label="Pilih mode tampilan"
                className="inline-flex items-center rounded-full bg-slate-100 border border-slate-200/80 p-0.5"
              >
                <button
                  type="button"
                  aria-pressed={viewMode === 'cards'}
                  onClick={() => handleViewModeChange('cards')}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-label text-[12px] font-semibold transition-colors cursor-pointer',
                    viewMode === 'cards'
                      ? 'bg-white text-primary shadow-sm'
                      : 'text-ink-muted hover:text-ink',
                  )}
                >
                  <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Kartu</span>
                </button>
                <button
                  type="button"
                  aria-pressed={viewMode === 'list'}
                  onClick={() => handleViewModeChange('list')}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-label text-[12px] font-semibold transition-colors cursor-pointer',
                    viewMode === 'list'
                      ? 'bg-white text-primary shadow-sm'
                      : 'text-ink-muted hover:text-ink',
                  )}
                >
                  <List className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Daftar Jadwal</span>
                </button>
              </div>

              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="inline-flex items-center gap-1 font-label text-[12.5px] font-semibold text-primary hover:underline cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reset Filter</span>
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[12.5px] font-label text-ink-muted">
            <span className="tabular-nums">
              Menampilkan{' '}
              <strong className="text-ink font-semibold">
                {viewMode === 'cards' ? filteredTrips.length : filteredSchedules.length}
              </strong>{' '}
              {viewMode === 'cards'
                ? 'perjalanan siap berangkat'
                : 'jadwal keberangkatan'}
            </span>

            {rawQuery.trim() !== '' && (
              <button
                type="button"
                onClick={() => {
                  setDraftQuery('')
                  updateParams({ q: '' })
                }}
                className="inline-flex items-center gap-1 rounded-full bg-surface-tint text-primary border border-primary/20 px-2.5 py-0.5 text-[11.5px] font-semibold cursor-pointer"
              >
                <span>&ldquo;{rawQuery.trim()}&rdquo;</span>
                <X className="w-3 h-3" aria-hidden="true" />
              </button>
            )}

            {activeCategory !== '' && (
              <button
                type="button"
                onClick={() => updateParams({ kategori: '' })}
                className="inline-flex items-center gap-1 rounded-full bg-surface-tint text-primary border border-primary/20 px-2.5 py-0.5 text-[11.5px] font-semibold cursor-pointer"
              >
                <span>{activeCategory}</span>
                <X className="w-3 h-3" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 4. Section A — Popular Open Trip Cards Grid */}
      <AnimatePresence mode="wait">
        {viewMode === 'cards' && (
          <motion.section
            key="trip-cards-section"
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.24, ease: CINEMATIC_EASE }}
            className="bg-surface py-10 md:py-14"
          >
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6 flex flex-col gap-6">
              {filteredTrips.length === 0 ? (
                <div className="rounded-3xl bg-white/85 backdrop-blur-md border border-slate-200/80 p-8 sm:p-12 text-center shadow-[0_10px_30px_rgba(15,40,75,0.05)] flex flex-col items-center gap-4 max-w-2xl mx-auto">
                  <div className="w-14 h-14 rounded-full bg-surface-tint border border-primary/15 flex items-center justify-center text-primary">
                    <Search className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <h3 className="font-headline text-[24px] font-bold text-ink">
                      Belum ada paket yang cocok
                    </h3>
                    <p className="font-body text-[14.5px] text-on-surface-muted max-w-md">
                      Coba ubah kata kunci, bulan keberangkatan, atau pilih salah satu
                      wilayah populer di bawah ini.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="rounded-full bg-primary hover:bg-primary-hover text-white font-label text-[14px] font-semibold px-6 py-2.5 shadow-sm transition-colors cursor-pointer"
                  >
                    Reset Semua Filter
                  </button>
                  <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                    {regionOptions.slice(1, 4).map((region) => (
                      <button
                        key={region}
                        type="button"
                        onClick={() => {
                          setDraftQuery('')
                          setSearchParams({ region }, { replace: true })
                        }}
                        className="rounded-full bg-slate-50 hover:bg-surface-tint border border-slate-200 hover:border-primary/30 px-3.5 py-1.5 font-label text-[12.5px] font-medium text-ink cursor-pointer transition-colors"
                      >
                        {region}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                (() => {
                  const hasFeaturedAdonara =
                    filteredTrips.length === 7 &&
                    filteredTrips.some((t) => t.id === 'trip-adonara-3h2n')
                  const gridTrips = hasFeaturedAdonara
                    ? filteredTrips.filter((t) => t.id !== 'trip-adonara-3h2n')
                    : filteredTrips
                  const featuredTrip = hasFeaturedAdonara
                    ? filteredTrips.find((t) => t.id === 'trip-adonara-3h2n')
                    : null

                  return (
                    <div className="flex flex-col gap-7">
                      <StaggerGrid
                        key={`${rawQuery}-${activeRegion}-${activeMonth}-${activeDuration}-${activeCategory}-${sortBy}`}
                        staggerDelay={0.04}
                        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-7"
                      >
                        {gridTrips.map((trip) => {
                          const saved = isWishlisted(trip.id)
                          const nearest = nearestScheduleByTrip.get(trip.id) || null
                          const isFull = trip.status === 'Penuh' || Boolean(nearest?.isFull)
                          const quota = getQuotaStyle(
                            trip.status,
                            nearest?.remainingSeats,
                            isFull,
                          )
                          const bookingHref = nearest
                            ? `/booking/${trip.slug}?jadwal=${encodeURIComponent(nearest.id)}`
                            : `/booking/${trip.slug}`

                          return (
                            <StaggerItem key={trip.id} className="h-full">
                              <article className="group h-full bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-[0_6px_24px_rgba(15,40,75,0.05)] hover:shadow-[0_14px_36px_rgba(15,40,75,0.10)] hover:-translate-y-0.5 transition-[transform,box-shadow] duration-200 flex flex-col">
                                <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-surface-tint">
                                  <Link
                                    to={`/open-trip/${trip.slug}`}
                                    className="block w-full h-full"
                                    aria-label={`Lihat detail ${trip.title}`}
                                  >
                                    <img
                                      src={trip.image}
                                      alt={trip.imageAlt || trip.title}
                                      loading="lazy"
                                      className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                                    />
                                    <span
                                      className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-ink/35 to-transparent"
                                      aria-hidden="true"
                                    />
                                  </Link>

                                  <span
                                    className={cn(
                                      'absolute top-3.5 left-3.5 inline-flex items-center rounded-full backdrop-blur-md border px-3 py-1 font-label text-[11.5px] font-semibold shadow-sm',
                                      quota.badgeClass,
                                    )}
                                  >
                                    {quota.label}
                                  </span>

                                  <motion.button
                                    type="button"
                                    whileTap={shouldReduceMotion ? undefined : { scale: 0.85 }}
                                    onClick={() => toggleWishlist(trip.id)}
                                    aria-pressed={saved}
                                    aria-label={
                                      saved
                                        ? `Hapus ${trip.title} dari Wishlist`
                                        : `Simpan ${trip.title} ke Wishlist`
                                    }
                                    className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-white/90 hover:bg-white backdrop-blur-md text-ink hover:text-primary flex items-center justify-center shadow-sm transition-colors cursor-pointer"
                                  >
                                    <motion.span
                                      key={saved ? 'saved' : 'unsaved'}
                                      initial={shouldReduceMotion ? false : { scale: 0.72 }}
                                      animate={{ scale: 1 }}
                                      transition={{
                                        type: 'spring',
                                        stiffness: 460,
                                        damping: 18,
                                      }}
                                      className="inline-flex"
                                    >
                                      <Heart
                                        className={cn(
                                          'w-4 h-4',
                                          saved && 'text-primary fill-primary',
                                        )}
                                        aria-hidden="true"
                                      />
                                    </motion.span>
                                  </motion.button>
                                </div>

                                <div className="p-5 flex-1 flex flex-col gap-3">
                                  <div className="flex items-center justify-between gap-2 font-label text-[12px] text-ink-muted">
                                    <span className="inline-flex items-center rounded-full bg-surface-tint text-primary border border-primary/15 px-2.5 py-0.5 font-semibold truncate">
                                      {trip.region} • {trip.duration}
                                    </span>
                                    {trip.reviewCount > 0 && trip.rating > 0 && (
                                      <span className="inline-flex items-center gap-1 text-ink shrink-0 tabular-nums">
                                        <Star
                                          className="w-3.5 h-3.5 fill-amber-400 text-amber-400"
                                          aria-hidden="true"
                                        />
                                        <span className="font-semibold">
                                          {trip.rating.toFixed(1)}
                                        </span>
                                      </span>
                                    )}
                                  </div>

                                  <h3 className="font-headline text-[19px] leading-snug font-bold text-ink line-clamp-2">
                                    <Link
                                      to={`/open-trip/${trip.slug}`}
                                      className="hover:text-primary transition-colors"
                                    >
                                      {trip.title}
                                    </Link>
                                  </h3>

                                  <div className="flex flex-col gap-1.5 font-body text-[13px] text-on-surface-muted">
                                    <p className="inline-flex items-center gap-2">
                                      <MapPin
                                        className="w-3.5 h-3.5 text-primary shrink-0"
                                        aria-hidden="true"
                                      />
                                      <span className="truncate">Start {trip.meetingPoint}</span>
                                    </p>
                                    <p className="inline-flex items-center gap-2">
                                      <CalendarDays
                                        className="w-3.5 h-3.5 text-primary shrink-0"
                                        aria-hidden="true"
                                      />
                                      <span className="truncate">
                                        {nearest ? nearest.dateLabel : trip.scheduleSummary}
                                      </span>
                                    </p>
                                  </div>

                                  <div className="mt-auto pt-4 border-t border-slate-100 flex items-end justify-between gap-3">
                                    <div className="min-w-0">
                                      <p className="font-label text-[11px] text-ink-muted">
                                        Mulai dari
                                      </p>
                                      <p className="font-title text-[18px] leading-tight font-bold text-primary tabular-nums">
                                        {formatRupiah(trip.price)}
                                        <span className="font-body text-[12px] font-normal text-ink-muted">
                                          {' '}
                                          / peserta
                                        </span>
                                      </p>
                                    </div>

                                    <div className="flex items-center gap-2 shrink-0">
                                      <Link
                                        to={`/open-trip/${trip.slug}`}
                                        className="font-label text-[13px] font-semibold text-ink-muted hover:text-primary px-2 py-2 transition-colors"
                                      >
                                        Detail
                                      </Link>
                                      <Link
                                        to={isFull ? `/open-trip/${trip.slug}` : bookingHref}
                                        className={cn(
                                          'inline-flex items-center justify-center rounded-full px-4 py-2 font-label text-[13px] font-semibold transition-colors shadow-sm',
                                          isFull
                                            ? 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                                            : 'bg-primary hover:bg-primary-hover text-white',
                                        )}
                                      >
                                        {isFull ? 'Penuh' : 'Booking'}
                                      </Link>
                                    </div>
                                  </div>
                                </div>
                              </article>
                            </StaggerItem>
                          )
                        })}
                      </StaggerGrid>

                      {/* Featured full-width horizontal card for Adonara (avoids orphan 7th card) */}
                      {featuredTrip && (() => {
                        const saved = isWishlisted(featuredTrip.id)
                        const nearest = nearestScheduleByTrip.get(featuredTrip.id) || null
                        const isFull =
                          featuredTrip.status === 'Penuh' || Boolean(nearest?.isFull)
                        const quota = getQuotaStyle(
                          featuredTrip.status,
                          nearest?.remainingSeats,
                          isFull,
                        )
                        const bookingHref = nearest
                          ? `/booking/${featuredTrip.slug}?jadwal=${encodeURIComponent(nearest.id)}`
                          : `/booking/${featuredTrip.slug}`

                        return (
                          <FadeInView duration={0.5}>
                            <article className="group bg-white border border-slate-200/80 rounded-3xl overflow-hidden shadow-[0_8px_28px_rgba(15,40,75,0.06)] hover:shadow-[0_14px_36px_rgba(15,40,75,0.10)] transition-[box-shadow] duration-200 grid grid-cols-1 lg:grid-cols-12">
                              <div className="lg:col-span-5 relative aspect-[16/10] lg:aspect-auto lg:min-h-[280px] overflow-hidden bg-surface-tint">
                                <Link
                                  to={`/open-trip/${featuredTrip.slug}`}
                                  className="block w-full h-full"
                                  aria-label={`Lihat detail ${featuredTrip.title}`}
                                >
                                  <img
                                    src={featuredTrip.image}
                                    alt={featuredTrip.imageAlt || featuredTrip.title}
                                    loading="lazy"
                                    className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                                  />
                                </Link>
                                <span
                                  className={cn(
                                    'absolute top-4 left-4 inline-flex items-center rounded-full backdrop-blur-md border px-3 py-1 font-label text-[11.5px] font-semibold shadow-sm',
                                    quota.badgeClass,
                                  )}
                                >
                                  {quota.label}
                                </span>
                                <motion.button
                                  type="button"
                                  whileTap={shouldReduceMotion ? undefined : { scale: 0.85 }}
                                  onClick={() => toggleWishlist(featuredTrip.id)}
                                  aria-pressed={saved}
                                  aria-label={
                                    saved
                                      ? `Hapus ${featuredTrip.title} dari Wishlist`
                                      : `Simpan ${featuredTrip.title} ke Wishlist`
                                  }
                                  className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/90 hover:bg-white backdrop-blur-md text-ink hover:text-primary flex items-center justify-center shadow-sm transition-colors cursor-pointer"
                                >
                                  <Heart
                                    className={cn(
                                      'w-4 h-4',
                                      saved && 'text-primary fill-primary',
                                    )}
                                    aria-hidden="true"
                                  />
                                </motion.button>
                              </div>

                              <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-5">
                                <div className="flex flex-col gap-3">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="inline-flex items-center rounded-full bg-surface-tint text-primary border border-primary/15 px-3 py-1 font-label text-[11.5px] font-semibold">
                                      Rute Unggulan • {featuredTrip.region}
                                    </span>
                                    <span className="inline-flex items-center rounded-full bg-slate-50 text-ink-muted border border-slate-200/80 px-3 py-1 font-label text-[11.5px] font-medium">
                                      {featuredTrip.category} · {featuredTrip.duration}
                                    </span>
                                  </div>

                                  <h3 className="font-headline text-[24px] sm:text-[28px] leading-tight font-bold text-ink">
                                    <Link
                                      to={`/open-trip/${featuredTrip.slug}`}
                                      className="hover:text-primary transition-colors"
                                    >
                                      {featuredTrip.title}
                                    </Link>
                                  </h3>

                                  <p className="font-body text-[14.5px] leading-relaxed text-on-surface-muted max-w-2xl">
                                    {featuredTrip.summary}
                                  </p>

                                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-body text-[13.5px] text-on-surface-muted pt-1">
                                    <span className="inline-flex items-center gap-2">
                                      <MapPin
                                        className="w-4 h-4 text-primary shrink-0"
                                        aria-hidden="true"
                                      />
                                      Start {featuredTrip.meetingPoint}
                                    </span>
                                    <span className="inline-flex items-center gap-2">
                                      <CalendarDays
                                        className="w-4 h-4 text-primary shrink-0"
                                        aria-hidden="true"
                                      />
                                      {nearest
                                        ? nearest.dateLabel
                                        : featuredTrip.scheduleSummary}
                                    </span>
                                  </div>
                                </div>

                                <div className="pt-4 border-t border-slate-100 flex flex-wrap items-end justify-between gap-4">
                                  <div>
                                    <p className="font-label text-[11px] text-ink-muted">
                                      Mulai dari
                                    </p>
                                    <p className="font-title text-[22px] leading-tight font-bold text-primary tabular-nums">
                                      {formatRupiah(featuredTrip.price)}
                                      <span className="font-body text-[12.5px] font-normal text-ink-muted">
                                        {' '}
                                        / peserta
                                      </span>
                                    </p>
                                  </div>

                                  <div className="flex items-center gap-3">
                                    <Link
                                      to={`/open-trip/${featuredTrip.slug}`}
                                      className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-ink px-5 py-2.5 font-label text-[13.5px] font-semibold transition-colors"
                                    >
                                      Detail
                                    </Link>
                                    <Link
                                      to={isFull ? `/open-trip/${featuredTrip.slug}` : bookingHref}
                                      className="inline-flex items-center justify-center gap-1.5 rounded-full bg-primary hover:bg-primary-hover text-white px-6 py-2.5 font-label text-[13.5px] font-semibold shadow-sm transition-colors"
                                    >
                                      <span>{isFull ? 'Penuh' : 'Booking'}</span>
                                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                                    </Link>
                                  </div>
                                </div>
                              </div>
                            </article>
                          </FadeInView>
                        )
                      })()}
                    </div>
                  )
                })()
              )}
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* 5. Section B — Upcoming Departure Schedules (Atmospheric Glassmorphism Band) */}
      <section
        id="jadwal-bulanan"
        ref={(node) => {
          scheduleBackdropRef.current = node
          scheduleSectionRef.current = node
        }}
        className="relative w-full py-14 md:py-20 scroll-mt-[128px]"
      >
        <div
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
          aria-hidden="true"
        >
          <motion.img
            src="/images/dest_bukit_warinding.jpg"
            alt=""
            style={{
              y: scheduleBgY,
              scale: disableParallax ? 1.03 : 1.1,
            }}
            className="w-full h-full object-cover object-center opacity-[0.26] saturate-[0.85] will-change-transform"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-white via-white/75 to-white" />
        </div>

        <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 flex flex-col gap-6">
          <FadeInView duration={0.5}>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="flex flex-col gap-1.5">
                <span className="font-label text-[11.5px] font-semibold uppercase tracking-[0.1em] text-primary">
                  Kalender Keberangkatan
                </span>
                <h2 className="font-headline text-[26px] sm:text-[32px] leading-tight font-bold text-ink">
                  Jadwal Keberangkatan Terdekat
                </h2>
                <p className="font-body text-[14.5px] text-on-surface-muted">
                  Pilih tanggal yang paling pas — status kuota diperbarui per batch
                  keberangkatan.
                </p>
              </div>

              {scheduleMonthTabs.length > 2 && (
                <div
                  role="tablist"
                  aria-label="Filter bulan jadwal keberangkatan"
                  className="flex flex-wrap items-center gap-1.5"
                >
                  {scheduleMonthTabs.map((tab) => {
                    const isActive = scheduleMonthTab === tab
                    return (
                      <button
                        key={tab}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => setScheduleMonthTab(tab)}
                        className={cn(
                          'rounded-full px-3.5 py-1.5 font-label text-[12.5px] font-semibold border transition-colors cursor-pointer',
                          isActive
                            ? 'bg-primary text-white border-primary shadow-sm'
                            : 'bg-white/80 backdrop-blur-sm text-ink-muted border-slate-200/80 hover:border-primary/40 hover:text-ink',
                        )}
                      >
                        {tab}
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          </FadeInView>

          {filteredSchedules.length === 0 ? (
            <div className="rounded-2xl bg-white/80 backdrop-blur-md border border-slate-200/75 p-8 text-center shadow-[0_6px_24px_rgba(15,40,75,0.05)] flex flex-col items-center gap-3">
              <CalendarDays className="w-8 h-8 text-primary" aria-hidden="true" />
              <p className="font-title text-[16px] font-semibold text-ink">
                Tidak ada jadwal keberangkatan pada kombinasi filter ini
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="rounded-full bg-primary hover:bg-primary-hover text-white font-label text-[13px] font-semibold px-5 py-2 cursor-pointer transition-colors"
              >
                Tampilkan Semua Jadwal
              </button>
            </div>
          ) : (
            <StaggerGrid staggerDelay={0.04} className="flex flex-col gap-3.5">
              {filteredSchedules.map((sch) => {
                const trip = sch.trip
                const maxQuota = trip?.maxQuota || 12
                const remaining = typeof sch.remainingSeats === 'number' ? sch.remainingSeats : 0
                const quotaPct = sch.isFull
                  ? 100
                  : Math.min(Math.max(((maxQuota - remaining) / maxQuota) * 100, 12), 95)
                const quota = getQuotaStyle(sch.statusLabel, remaining, sch.isFull)
                const bookingHref = `/booking/${sch.tripSlug}?jadwal=${encodeURIComponent(sch.id)}`

                return (
                  <StaggerItem key={sch.id}>
                    <article className="bg-white/80 backdrop-blur-md border border-slate-200/75 rounded-2xl shadow-[0_6px_24px_rgba(15,40,75,0.05)] p-4 md:p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center transition-all duration-200 hover:shadow-[0_10px_28px_rgba(15,40,75,0.08)]">
                      {/* Thumbnail + Title + Region */}
                      <div className="lg:col-span-4 flex items-center gap-3.5 min-w-0">
                        <Link
                          to={`/open-trip/${sch.tripSlug}`}
                          className="w-20 h-14 rounded-xl overflow-hidden bg-surface-tint shrink-0 block"
                        >
                          <img
                            src={trip?.image || '/images/dest_labuan_bajo.jpg'}
                            alt={trip?.imageAlt || sch.tripTitle}
                            loading="lazy"
                            className="w-full h-full object-cover"
                          />
                        </Link>
                        <div className="min-w-0 flex flex-col gap-1">
                          {trip?.region && (
                            <span className="w-fit inline-flex items-center rounded-full bg-surface-tint text-primary border border-primary/15 px-2.5 py-0.5 font-label text-[10.5px] font-semibold">
                              {trip.region}
                            </span>
                          )}
                          <h3 className="font-headline text-[16px] leading-snug font-bold text-ink line-clamp-2">
                            <Link
                              to={`/open-trip/${sch.tripSlug}`}
                              className="hover:text-primary transition-colors"
                            >
                              {sch.tripTitle}
                            </Link>
                          </h3>
                        </div>
                      </div>

                      {/* Date + Duration */}
                      <div className="lg:col-span-2 flex flex-row lg:flex-col items-center lg:items-start gap-x-4 gap-y-1 text-[13px]">
                        <span className="inline-flex items-center gap-1.5 font-title font-semibold text-ink">
                          <CalendarDays className="w-3.5 h-3.5 text-primary shrink-0" aria-hidden="true" />
                          {sch.dateLabel}
                        </span>
                        <span className="inline-flex items-center gap-1.5 font-label text-[12px] text-ink-muted">
                          <Clock className="w-3.5 h-3.5 text-primary shrink-0" aria-hidden="true" />
                          {trip?.duration || '3H2N'}
                        </span>
                      </div>

                      {/* Meeting Point */}
                      <div className="lg:col-span-2 flex items-center gap-1.5 font-body text-[13px] text-on-surface-muted min-w-0">
                        <MapPin className="w-3.5 h-3.5 text-primary shrink-0" aria-hidden="true" />
                        <span className="truncate">{sch.meetingPoint}</span>
                      </div>

                      {/* Quota + Thin Progress Bar */}
                      <div className="lg:col-span-2 flex flex-col gap-1.5">
                        <div className="flex items-center justify-between gap-2 text-[12px] font-label">
                          <span
                            className={cn(
                              'font-semibold',
                              sch.isFull
                                ? 'text-slate-500'
                                : remaining <= 3
                                  ? 'text-amber-700'
                                  : 'text-ink',
                            )}
                          >
                            {sch.statusLabel}
                          </span>
                          <span className="text-ink-muted tabular-nums">
                            {remaining}/{maxQuota}
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-slate-200/80 overflow-hidden">
                          <span
                            style={{ width: `${quotaPct}%` }}
                            className={cn('block h-full rounded-full', quota.barClass)}
                          />
                        </div>
                      </div>

                      {/* Price + Actions */}
                      <div className="lg:col-span-2 flex flex-wrap lg:flex-col items-center lg:items-end justify-between gap-2 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                        <span className="font-title text-[16px] font-bold text-primary tabular-nums">
                          {formatRupiah(sch.price)}
                        </span>
                        <div className="flex items-center gap-2">
                          <Link
                            to={`/open-trip/${sch.tripSlug}`}
                            className="font-label text-[12.5px] font-semibold text-ink-muted hover:text-primary transition-colors"
                          >
                            Detail
                          </Link>
                          <Link
                            to={sch.isFull ? `/open-trip/${sch.tripSlug}` : bookingHref}
                            className={cn(
                              'inline-flex items-center justify-center rounded-full px-4 py-1.5 font-label text-[12.5px] font-semibold transition-colors shadow-sm',
                              sch.isFull
                                ? 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                                : 'bg-primary hover:bg-primary-hover text-white',
                            )}
                          >
                            {sch.isFull ? 'Penuh' : 'Booking'}
                          </Link>
                        </div>
                      </div>
                    </article>
                  </StaggerItem>
                )
              })}
            </StaggerGrid>
          )}
        </div>
      </section>

      {/* 6. Beginner Help Glass Banner */}
      <section className="bg-white py-12 md:py-16 border-t border-slate-200/70">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <FadeInView duration={0.5}>
            <div className="relative overflow-hidden rounded-3xl bg-surface-tint/65 border border-slate-200/80 shadow-[0_12px_36px_rgba(15,40,75,0.06)] p-7 sm:p-10 md:p-12">
              <div
                className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
                aria-hidden="true"
              >
                <img
                  src="/images/dest_labuan_bajo.jpg"
                  alt=""
                  className="w-full h-full object-cover object-right opacity-[0.18] saturate-[0.9]"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/85 to-white/55" />
              </div>

              <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="flex flex-col gap-2 max-w-xl">
                  <span className="font-script text-[24px] leading-tight text-primary">
                    Masih ragu memulai?
                  </span>
                  <h2 className="font-headline text-[26px] sm:text-[32px] leading-tight font-bold text-ink">
                    Masih Bingung Memilih Rute Pertama?
                  </h2>
                  <p className="font-body text-[15px] leading-relaxed text-on-surface-muted">
                    Pelajari rekomendasi musim terbaik, estimasi anggaran, dan daftar
                    perlengkapan dari panduan pemula sebelum menentukan jadwalmu.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <Link
                    to="/panduan"
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-primary hover:bg-primary-hover text-white font-label text-[14px] font-semibold px-6 py-3 shadow-sm transition-colors"
                  >
                    <span>Baca Panduan Pemula</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                  <Link
                    to="/destinasi"
                    className="inline-flex items-center justify-center rounded-full bg-white/90 hover:bg-white border border-slate-200 text-ink font-label text-[14px] font-medium px-6 py-3 transition-colors"
                  >
                    Jelajahi Semua Destinasi
                  </Link>
                </div>
              </div>
            </div>
          </FadeInView>
        </div>
      </section>
    </div>
  )
}
