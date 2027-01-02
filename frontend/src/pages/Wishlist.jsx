import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  ArrowRight,
  Check,
  Compass,
  Copy,
  Info,
  MapPin,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react'
import { FadeInView } from '@/components/motion'
import { useWishlist } from '@/context/WishlistContext'
import { destinations } from '@/data/destinations'
import { trips } from '@/data/trips'
import { cn } from '@/lib/utils'

const CINEMATIC_EASE = [0.22, 1, 0.36, 1]
const STORAGE_KEY = 'timora_wishlist_ids'

const SEGMENT_COLORS = [
  '#286CB0',
  '#3B82C4',
  '#5A96D3',
  '#5DA9FF',
  '#0F766E',
  '#1F5A96',
  '#7CB7EC',
  '#3F7CAC',
]

function readStorageSafely() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return []
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .map((entry) => {
        if (typeof entry === 'string') return entry.trim()
        if (entry && typeof entry === 'object') {
          if (typeof entry.id === 'string') return entry.id.trim()
          if (typeof entry.slug === 'string') return entry.slug.trim()
        }
        return ''
      })
      .filter((item) => item.length > 0)
  } catch {
    return []
  }
}

function parseDays(durationText) {
  if (typeof durationText !== 'string') return 1
  const match = durationText.match(/(\d+)\s*H/i)
  if (match && match[1]) {
    const parsed = Number.parseInt(match[1], 10)
    if (!Number.isNaN(parsed) && parsed > 0) return parsed
  }
  return 1
}

function parsePriceAmount(item, type) {
  if (type === 'trip') {
    const numeric = Number(item?.price)
    return Number.isFinite(numeric) && numeric > 0 ? numeric : 0
  }
  const label = typeof item?.priceLabel === 'string' ? item.priceLabel : ''
  const match = label.match(/Rp\s*([\d.]+)/i)
  if (match && match[1]) {
    const numeric = Number.parseInt(match[1].replace(/\./g, ''), 10)
    return Number.isFinite(numeric) && numeric > 0 ? numeric : 0
  }
  return 0
}

function formatIdr(amount) {
  const safe = Number(amount)
  if (!Number.isFinite(safe) || safe <= 0) return 'Rp 0'
  return `Rp ${Math.round(safe).toLocaleString('id-ID')}`
}

function normalizeToken(value) {
  if (typeof value === 'string') return value.trim()
  if (value && typeof value === 'object') {
    if (typeof value.id === 'string') return value.id.trim()
    if (typeof value.slug === 'string') return value.slug.trim()
  }
  return ''
}

function padTwo(num) {
  return String(num).padStart(2, '0')
}

export function Wishlist() {
  const shouldReduceMotion = useReducedMotion()
  const { wishlistIds, toggleWishlist, clearWishlist } = useWishlist()

  const [toastMessage, setToastMessage] = useState('')
  const [confirmClear, setConfirmClear] = useState(false)
  const toastTimerRef = useRef(null)

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current)
      }
    }
  }, [])

  const safeWishlistIds = useMemo(() => {
    const source = Array.isArray(wishlistIds) ? wishlistIds : readStorageSafely()
    const seen = new Set()
    const cleaned = []
    for (const rawEntry of source) {
      const token = normalizeToken(rawEntry)
      if (token && !seen.has(token)) {
        seen.add(token)
        cleaned.push(token)
      }
    }
    return cleaned
  }, [wishlistIds])

  const { savedItems, unknownIds } = useMemo(() => {
    const safeDestinations = Array.isArray(destinations) ? destinations : []
    const safeTrips = Array.isArray(trips) ? trips : []

    const destLookup = new Map()
    for (const item of safeDestinations) {
      if (item?.id) destLookup.set(item.id, item)
      if (item?.slug) destLookup.set(item.slug, item)
    }

    const tripLookup = new Map()
    for (const item of safeTrips) {
      if (item?.id) tripLookup.set(item.id, item)
      if (item?.slug) tripLookup.set(item.slug, item)
    }

    const resolved = []
    const missing = []
    const addedKeys = new Set()

    for (const token of safeWishlistIds) {
      if (destLookup.has(token)) {
        const data = destLookup.get(token)
        if (addedKeys.has(data.id)) continue
        addedKeys.add(data.id)
        const priceAmount = parsePriceAmount(data, 'destination')
        resolved.push({
          key: token,
          id: data.id,
          type: 'destination',
          title: data.name || data.shortName || 'Destinasi NTT',
          regionLabel: data.regionLabel || 'NTT',
          duration: data.duration || '2H1M',
          days: parseDays(data.duration),
          priceAmount,
          priceDisplay:
            priceAmount > 0
              ? formatIdr(priceAmount)
              : data.priceLabel || 'Estimasi Menyesuaikan',
          image: data.image || '/images/dest_labuan_bajo.jpg',
          imageAlt: data.imageAlt || data.name || 'Destinasi wisata NTT',
          href: `/destinasi/${data.slug}`,
        })
      } else if (tripLookup.has(token)) {
        const data = tripLookup.get(token)
        if (addedKeys.has(data.id)) continue
        addedKeys.add(data.id)
        const priceAmount = parsePriceAmount(data, 'trip')
        resolved.push({
          key: token,
          id: data.id,
          type: 'trip',
          title: data.title || 'Paket Open Trip NTT',
          regionLabel: data.region || 'NTT',
          duration: data.duration || '3H2N',
          days: parseDays(data.duration),
          priceAmount,
          priceDisplay:
            priceAmount > 0 ? formatIdr(priceAmount) : 'Hubungi Penyelenggara',
          image: data.image || '/images/dest_labuan_bajo.jpg',
          imageAlt: data.imageAlt || data.title || 'Paket open trip NTT',
          href: `/open-trip/${data.slug}`,
        })
      } else {
        missing.push(token)
      }
    }

    return { savedItems: resolved, unknownIds: missing }
  }, [safeWishlistIds])

  const uniqueRegions = useMemo(() => {
    const regions = []
    const seen = new Set()
    for (const item of savedItems) {
      const label = item.regionLabel || 'NTT'
      if (!seen.has(label)) {
        seen.add(label)
        regions.push(label)
      }
    }
    return regions
  }, [savedItems])

  const totalDays = useMemo(
    () => savedItems.reduce((sum, item) => sum + (item.days || 0), 0),
    [savedItems],
  )

  const totalBudget = useMemo(
    () => savedItems.reduce((sum, item) => sum + (item.priceAmount || 0), 0),
    [savedItems],
  )

  const budgetSegments = useMemo(() => {
    if (savedItems.length === 0) return []
    if (totalBudget <= 0) {
      const equalPct = 100 / savedItems.length
      return savedItems.map((item, idx) => ({
        id: item.id,
        label: item.title,
        pct: equalPct,
        color: SEGMENT_COLORS[idx % SEGMENT_COLORS.length],
      }))
    }
    return savedItems
      .filter((item) => item.priceAmount > 0)
      .map((item, idx) => ({
        id: item.id,
        label: item.title,
        pct: Math.max((item.priceAmount / totalBudget) * 100, 6),
        color: SEGMENT_COLORS[idx % SEGMENT_COLORS.length],
      }))
  }, [savedItems, totalBudget])

  const showToast = (message) => {
    setToastMessage(message)
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current)
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage('')
      toastTimerRef.current = null
    }, 2800)
  }

  const handleCopyForWhatsApp = async () => {
    const lines = [
      'Halo! Ini daftar Wishlist rencana perjalanan NTT saya dari Timora:',
      '',
    ]

    savedItems.forEach((item, idx) => {
      lines.push(
        `${padTwo(idx + 1)}. ${item.title} (${item.regionLabel} • ${item.duration} • ${item.priceDisplay})`,
      )
    })

    lines.push(
      '',
      `Total Destinasi/Trip: ${savedItems.length} item`,
      `Estimasi Total Durasi: ± ${totalDays} Hari`,
      `Total Estimasi Budget: ${totalBudget > 0 ? formatIdr(totalBudget) : 'Menyesuaikan jadwal'} / orang`,
      '*Belum termasuk tiket pesawat dari kota asal.',
    )

    try {
      await navigator.clipboard.writeText(lines.join('\n'))
      showToast('Daftar berhasil disalin untuk WhatsApp!')
    } catch {
      showToast('Gagal menyalin otomatis. Silakan coba lagi.')
    }
  }

  const handleRemoveItem = (item) => {
    toggleWishlist(item.key)
    if (item.key !== item.id) {
      toggleWishlist(item.id)
    }
  }

  const handleClearAll = () => {
    clearWishlist()
    setConfirmClear(false)
    showToast('Wishlist berhasil dikosongkan.')
  }

  const handleCleanUnknown = () => {
    unknownIds.forEach((id) => toggleWishlist(id))
    showToast('Item lama berhasil dibersihkan.')
  }

  return (
    <div className="bg-white overflow-x-clip flex flex-col">
      {/* 1. Header Editorial with Soft Atmospheric Nature Backdrop */}
      <section className="relative w-full pt-8 pb-8 md:pt-12 md:pb-10">
        <div
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
          aria-hidden="true"
        >
          <img
            src="/images/hero_padar_island.jpg"
            alt=""
            className="w-full h-full object-cover object-center opacity-55 saturate-[0.9]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-white/55 via-white/80 to-white" />
        </div>

        <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6">
          <FadeInView duration={0.5}>
            <div className="rounded-2xl md:rounded-3xl bg-white/85 backdrop-blur-md border border-white/90 shadow-sm p-6 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
              <div className="lg:col-span-7 flex flex-col gap-2.5">
                <span className="font-script text-[24px] md:text-[26px] leading-snug pr-1 text-primary">
                  Jurnal Perjalanan NTT
                </span>
                <h1 className="font-display text-[30px] leading-[1.18] sm:text-[36px] md:text-[42px] font-bold text-ink tracking-[-0.02em]">
                  Wishlist Perjalanan Saya
                </h1>
                <p className="font-body text-[14.5px] sm:text-[15.5px] leading-relaxed text-on-surface-muted max-w-xl">
                  Daftar destinasi impian di NTT yang tersimpan otomatis di browser
                  kamu. Bagikan ke teman untuk merencanakan open trip bersama.
                </p>
              </div>

              <div className="lg:col-span-5">
                <div className="rounded-2xl bg-slate-50/90 border border-slate-200/70 p-4 flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-muted">
                      RUTE TERSIMPAN
                    </span>
                    <span className="inline-flex items-center rounded-full bg-surface-tint text-primary border border-primary/15 px-2.5 py-0.5 font-label text-[11px] font-semibold tabular-nums">
                      {uniqueRegions.length} Pulau / Kawasan
                    </span>
                  </div>

                  {uniqueRegions.length > 0 ? (
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2 min-w-fit">
                        {uniqueRegions.map((region, idx) => (
                          <div key={region} className="inline-flex items-center gap-2">
                            <span className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-slate-200/80 px-2.5 py-1.5 shadow-[0_2px_8px_rgba(15,40,75,0.04)]">
                              <span className="inline-flex items-center justify-center w-5 h-5 rounded-md bg-primary text-white font-label text-[10px] font-bold tabular-nums shrink-0">
                                {padTwo(idx + 1)}
                              </span>
                              <span className="font-label text-[12px] font-medium text-ink">
                                {region}
                              </span>
                            </span>
                            {idx < uniqueRegions.length - 1 && (
                              <ArrowRight
                                className="w-3.5 h-3.5 text-primary/60 shrink-0"
                                aria-hidden="true"
                              />
                            )}
                          </div>
                        ))}
                      </div>
                      {uniqueRegions.length === 1 && (
                        <Link
                          to="/destinasi"
                          className="font-label text-[11.5px] font-medium text-primary hover:underline"
                        >
                          Tambah pulau lain untuk merangkai rute →
                        </Link>
                      )}
                    </div>
                  ) : (
                    <p className="font-body text-[13px] text-ink-muted">
                      Belum ada kawasan tersimpan. Tambahkan destinasi atau paket open
                      trip untuk membentuk rute perjalananmu.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </FadeInView>
        </div>
      </section>

      {/* 2. Main Content */}
      <section className="max-w-[1200px] mx-auto w-full px-4 sm:px-6 pt-4 pb-16 md:pb-24 flex flex-col gap-6">
        {unknownIds.length > 0 && (
          <div className="rounded-2xl bg-surface-tint/70 border border-primary/15 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <p className="inline-flex items-center gap-2 font-body text-[13.5px] text-ink-muted">
              <Info className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
              <span>
                Ditemukan {unknownIds.length} item lama yang sudah tidak ada di
                katalog saat ini.
              </span>
            </p>
            <button
              type="button"
              onClick={handleCleanUnknown}
              className="font-label text-[12.5px] font-semibold text-primary hover:underline cursor-pointer"
            >
              Bersihkan Item Lama
            </button>
          </div>
        )}

        {savedItems.length === 0 ? (
          /* 3. Empty State */
          <FadeInView duration={0.45}>
            <div className="max-w-2xl mx-auto rounded-3xl bg-white border border-slate-200/80 shadow-[0_12px_36px_rgba(15,40,75,0.06)] p-8 sm:p-12 text-center flex flex-col items-center gap-5">
              <div className="w-16 h-16 rounded-full bg-surface-tint border border-primary/15 flex items-center justify-center text-primary">
                <Compass className="w-8 h-8" strokeWidth={1.6} aria-hidden="true" />
              </div>

              <div className="flex flex-col gap-2 max-w-md">
                <h2 className="font-headline text-[26px] sm:text-[30px] leading-tight font-bold text-ink">
                  Wishlist kamu masih kosong
                </h2>
                <p className="font-body text-[15px] leading-relaxed text-on-surface-muted">
                  Simpan destinasi impian atau paket open trip NTT pilihanmu dengan
                  menekan ikon hati. Semua daftar akan tersimpan otomatis di perangkat
                  ini.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <Link
                  to="/destinasi"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-primary hover:bg-primary-hover text-white font-label text-[14px] font-semibold px-6 py-3 shadow-sm transition-colors duration-150"
                >
                  <MapPin className="w-4 h-4" aria-hidden="true" />
                  <span>Jelajahi Destinasi</span>
                </Link>
                <Link
                  to="/open-trip"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-white hover:bg-slate-50 border border-slate-200 text-ink font-label text-[14px] font-medium px-6 py-3 transition-colors duration-150"
                >
                  <span>Lihat Jadwal Open Trip</span>
                  <ArrowRight className="w-4 h-4 text-primary" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </FadeInView>
        ) : (
          /* Asymmetric 2-column layout: ~65% Left List + ~35% Right Sticky Summary */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-9 items-start">
            {/* A. Left Column — Compact Horizontal Timeline List */}
            <div className="lg:col-span-8 flex flex-col gap-4">
              <div className="relative flex flex-col gap-3.5">
                <AnimatePresence initial={false} mode="popLayout">
                  {savedItems.map((item, idx) => {
                    const isLast = idx === savedItems.length - 1
                    return (
                      <motion.div
                        key={item.id}
                        layout
                        initial={
                          shouldReduceMotion
                            ? { opacity: 1 }
                            : { opacity: 0, y: 12 }
                        }
                        animate={{ opacity: 1, y: 0 }}
                        exit={
                          shouldReduceMotion
                            ? { opacity: 0, transition: { duration: 0.14 } }
                            : {
                                opacity: 0,
                                y: -8,
                                scale: 0.98,
                                transition: { duration: 0.2, ease: CINEMATIC_EASE },
                              }
                        }
                        transition={{ duration: 0.26, ease: CINEMATIC_EASE }}
                        className="relative flex items-center gap-3 sm:gap-4"
                      >
                        {/* Timeline number + thin vertical connector */}
                        <div className="relative flex flex-col items-center self-stretch shrink-0 w-7 justify-center">
                          {idx > 0 && (
                            <span
                              className="w-px bg-slate-200 absolute top-0 bottom-1/2 -translate-y-3"
                              aria-hidden="true"
                            />
                          )}
                          <span className="relative z-10 w-7 h-7 rounded-full bg-primary text-white text-[11px] font-bold flex items-center justify-center shadow-sm tabular-nums">
                            {padTwo(idx + 1)}
                          </span>
                          {!isLast && (
                            <span
                              className="w-px bg-slate-200 absolute top-1/2 bottom-0 translate-y-3"
                              aria-hidden="true"
                            />
                          )}
                        </div>

                        {/* Compact horizontal wishlist card */}
                        <article className="group flex-1 min-w-0 bg-white border border-slate-200/80 rounded-2xl p-3.5 md:p-4 shadow-[0_4px_20px_rgba(15,40,75,0.04)] hover:shadow-md transition-all duration-200 flex items-center justify-between gap-3 sm:gap-4">
                          <Link
                            to={item.href}
                            className="w-28 h-20 sm:w-36 sm:h-24 rounded-xl overflow-hidden bg-surface-tint shrink-0 block"
                          >
                            <img
                              src={item.image}
                              alt={item.imageAlt}
                              loading="lazy"
                              className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                            />
                          </Link>

                          <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="inline-flex items-center rounded-full bg-surface-tint text-primary border border-primary/15 px-2.5 py-0.5 font-label text-[11px] font-semibold">
                                {item.regionLabel}
                              </span>
                              <span className="inline-flex items-center rounded-full bg-slate-50 text-ink-muted border border-slate-200/80 px-2.5 py-0.5 font-label text-[11px] font-medium tabular-nums">
                                {item.duration} • {item.priceDisplay}
                              </span>
                            </div>

                            <h2 className="font-headline text-[17px] sm:text-[19px] leading-snug font-bold text-ink line-clamp-1">
                              <Link
                                to={item.href}
                                className="hover:text-primary transition-colors"
                              >
                                {item.title}
                              </Link>
                            </h2>

                            <Link
                              to={item.href}
                              className="inline-flex items-center gap-1 font-label text-[12.5px] font-semibold text-primary hover:underline w-fit"
                            >
                              <span>Lihat Detail</span>
                              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                            </Link>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleRemoveItem(item)}
                            aria-label={`Hapus ${item.title} dari wishlist`}
                            className="w-9 h-9 rounded-xl border border-slate-300/80 text-slate-500 hover:text-red-500 hover:border-red-200 hover:bg-red-50 flex items-center justify-center shrink-0 transition-colors duration-150 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </article>
                      </motion.div>
                    )
                  })}
                </AnimatePresence>
              </div>

              {/* Bottom right clear action */}
              <div className="flex justify-end pt-1">
                {confirmClear ? (
                  <div className="inline-flex items-center gap-2 rounded-full bg-red-50 border border-red-200 px-3.5 py-1.5">
                    <span className="font-label text-[12.5px] font-medium text-red-600">
                      Kosongkan semua?
                    </span>
                    <button
                      type="button"
                      onClick={handleClearAll}
                      className="rounded-full bg-red-600 text-white px-3 py-1 font-label text-[12px] font-semibold hover:bg-red-700 cursor-pointer"
                    >
                      Ya
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClear(false)}
                      className="rounded-full bg-white border border-slate-200 text-ink px-3 py-1 font-label text-[12px] font-medium hover:bg-slate-50 cursor-pointer"
                    >
                      Batal
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmClear(true)}
                    className="inline-flex items-center gap-1.5 font-label text-[12.5px] font-medium text-ink-muted hover:text-red-600 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Kosongkan Semua Wishlist</span>
                  </button>
                )}
              </div>
            </div>

            {/* B. Right Column — Sticky Glassmorphism Summary Card */}
            <aside className="lg:col-span-4 lg:sticky lg:top-24 self-start w-full">
              <div className="rounded-3xl bg-white/80 backdrop-blur-xl border border-slate-200/80 shadow-[0_12px_36px_rgba(15,40,75,0.07)] p-5 md:p-6">
                <h2 className="font-headline text-[22px] sm:text-[24px] leading-tight font-bold text-ink">
                  Ringkasan Rencana Trip
                </h2>

                <div className="grid grid-cols-2 gap-3 mt-4">
                  <div className="rounded-2xl bg-slate-50/90 border border-slate-200/70 p-3.5 flex flex-col gap-0.5">
                    <span className="font-label text-[11px] font-medium text-ink-muted">
                      Destinasi
                    </span>
                    <span className="font-title text-[16px] font-bold text-ink tabular-nums">
                      {savedItems.length} Destinasi
                    </span>
                  </div>

                  <div className="rounded-2xl bg-slate-50/90 border border-slate-200/70 p-3.5 flex flex-col gap-0.5">
                    <span className="font-label text-[11px] font-medium text-ink-muted">
                      Total Durasi
                    </span>
                    <span className="font-title text-[16px] font-bold text-ink tabular-nums">
                      ± {totalDays} Hari
                    </span>
                  </div>
                </div>

                <div className="bg-blue-50/75 border border-blue-100/90 rounded-2xl p-4 mt-3 flex flex-col gap-2">
                  <span className="font-label text-[12px] font-medium text-ink-muted">
                    Total Estimasi Budget
                  </span>
                  <p className="font-headline text-[28px] leading-tight font-bold text-primary tabular-nums">
                    {totalBudget > 0 ? formatIdr(totalBudget) : 'Termasuk Paket'}
                  </p>

                  {budgetSegments.length > 0 && (
                    <div
                      className="flex h-2 w-full rounded-full overflow-hidden bg-blue-100/80 gap-0.5 mt-0.5"
                      role="img"
                      aria-label="Proporsi estimasi biaya antar destinasi"
                    >
                      {budgetSegments.map((seg) => (
                        <span
                          key={seg.id}
                          title={seg.label}
                          style={{
                            width: `${seg.pct}%`,
                            backgroundColor: seg.color,
                          }}
                          className={cn(
                            'h-full rounded-full transition-all duration-300',
                          )}
                        />
                      ))}
                    </div>
                  )}

                  <p className="font-body text-[11.5px] leading-relaxed text-ink-muted">
                    *Estimasi gabungan biaya open trip per orang, belum termasuk
                    tiket pesawat
                  </p>
                  {savedItems.some((item) => item.priceAmount === 0) && (
                    <p className="font-label text-[11px] leading-relaxed text-primary/90 bg-white/75 border border-blue-100 rounded-lg px-2.5 py-1.5">
                      Item berlabel &ldquo;Termasuk Sailing&rdquo; sudah masuk dalam
                      durasi rute dan tidak menambah nominal dua kali.
                    </p>
                  )}
                </div>

                <div className="mt-5 flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={handleCopyForWhatsApp}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary hover:bg-primary-hover text-white py-3 px-5 font-label text-[14px] font-medium shadow-[0_8px_20px_-6px_rgba(40,108,176,0.4)] transition-all duration-150 cursor-pointer"
                  >
                    <Copy className="w-4 h-4" aria-hidden="true" />
                    <span>Salin Daftar untuk WhatsApp</span>
                  </button>

                  <Link
                    to="/destinasi"
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-white border border-slate-200 text-slate-700 py-2.5 px-5 font-label text-[14px] font-medium hover:bg-slate-50 transition-colors duration-150"
                  >
                    <Plus className="w-4 h-4 text-primary" aria-hidden="true" />
                    <span>Tambah Destinasi Lain</span>
                  </Link>
                </div>

                <p className="mt-4 pt-3.5 border-t border-slate-200/70 flex items-start gap-2 font-body text-[11.5px] text-ink-muted leading-snug">
                  <Info className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Tersimpan lokal di perangkatmu tanpa akun.</span>
                </p>
              </div>
            </aside>
          </div>
        )}
      </section>

      {/* Lightweight Toast Feedback */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            key="wishlist-toast"
            role="status"
            aria-live="polite"
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
            transition={{ duration: 0.22, ease: CINEMATIC_EASE }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[65] inline-flex items-center gap-2 rounded-full bg-ink text-white px-5 py-2.5 font-label text-[13.5px] font-medium shadow-lg"
          >
            <Check className="w-4 h-4 text-soft-mist" aria-hidden="true" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
