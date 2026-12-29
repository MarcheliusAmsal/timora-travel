import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  BadgeCheck,
  CalendarDays,
  ChevronDown,
  Compass,
  MessageCircle,
  RotateCcw,
  Users,
} from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { FadeInView, StaggerGrid, StaggerItem } from '@/components/motion'
import { TripCard } from '@/components/common/TripCard'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useWishlist } from '@/context/WishlistContext'
import { trips } from '@/data/trips'
import { schedules } from '@/data/schedules'
import { cn, formatRupiah } from '@/lib/utils'

const CINEMATIC_EASE = [0.22, 1, 0.36, 1]

const REGION_OPTIONS = [
  'Semua Wilayah',
  'Labuan Bajo',
  'Kelimutu & Ende',
  'Sumba',
  'Alor',
  'Flores Tengah',
  'Kupang & Rote',
]

const MONTH_OPTIONS = ['Semua Bulan', 'Januari', 'Februari', 'Maret', 'April']
const DURATION_OPTIONS = ['Semua Durasi', '2H1N', '3H2N', '4H3N']
const CATEGORY_OPTIONS = [
  'Semua Kategori',
  'Sailing / Island Hopping',
  'Daratan & Budaya',
  'Bawah Laut / Snorkeling',
]
const PRICE_OPTIONS = [
  { label: 'Semua Harga', value: 'all' },
  { label: 'Di bawah Rp 2 Jt', value: 'under-2m' },
  { label: 'Rp 2 Jt – Rp 3,5 Jt', value: '2m-3.5m' },
  { label: 'Di atas Rp 3,5 Jt', value: 'over-3.5m' },
]

const SCHEDULE_MONTH_TABS = ['Semua', 'Januari', 'Februari', 'Maret', 'April']

const HOW_TO_JOIN_STEPS = [
  {
    number: '01',
    title: 'Pilih Paket & Jadwal',
    description:
      'Tentukan destinasi, durasi, dan tanggal keberangkatan yang sesuai dengan kalender liburanmu.',
  },
  {
    number: '02',
    title: 'Amankan Kursi (DP)',
    description:
      'Konfirmasi ketersediaan kursi ke admin lalu amankan slot keberangkatan dengan uang muka ringan.',
  },
  {
    number: '03',
    title: 'Gabung Grup Peserta',
    description:
      'H-7 keberangkatan kamu akan masuk grup koordinasi untuk info titik kumpul, perlengkapan, dan perkenalan.',
  },
  {
    number: '04',
    title: 'Berangkat',
    description:
      'Temui pemandu lokal di titik kumpul yang disepakati dan nikmati perjalanan menyusuri NTT.',
  },
]

const FAQ_ITEMS = [
  {
    id: 'faq-solo',
    question: 'Apakah bisa ikut open trip jika daftar sendiri (solo traveler)?',
    answer:
      'Tentu bisa. Mayoritas peserta open trip Timora mendaftar secara individu (1 orang). Kamu akan langsung digabungkan ke dalam rombongan berkapasitas 8–14 peserta dengan pembagian kamar atau kabin yang nyaman sesuai jenis kelamin.',
  },
  {
    id: 'faq-kuota',
    question: 'Bagaimana jika kuota rombongan tidak penuh pada tanggal yang dipilih?',
    answer:
      'Paket berstatus Pasti Berangkat tetap jalan sesuai jadwal meski kuota tidak penuh tanpa biaya tambahan. Jika jadwal tertentu belum memenuhi kuota minimal, kamu bebas memilih pindah ke tanggal terdekat atau pengembalian DP 100%.',
  },
  {
    id: 'faq-refund',
    question: 'Bagaimana kebijakan pembatalan, refund, dan reschedule?',
    answer:
      'Reschedule jadwal gratis hingga H-14 sebelum keberangkatan. Untuk pembatalan lebih dari H-21, DP dikembalikan 50% atau dapat dialihkan ke peserta pengganti yang kamu tunjuk tanpa potongan.',
  },
  {
    id: 'faq-include',
    question: 'Apa saja yang sudah termasuk dan belum termasuk dalam harga paket?',
    answer:
      'Harga paket sudah termasuk transportasi lokal / kapal phinisi selama trip, penginapan, makan sesuai itinerary, tiket masuk wisata domestik, alat snorkeling (untuk rute bahari), dan pemandu lokal. Harga belum termasuk tiket pesawat dari kota asal menuju titik kumpul di NTT serta pengeluaran pribadi.',
  },
]

const CATEGORY_PARAM_MAP = {
  sailing: 'Sailing / Island Hopping',
  bahari: 'Sailing / Island Hopping',
  budaya: 'Daratan & Budaya',
  snorkeling: 'Bawah Laut / Snorkeling',
}

function getInitialCategory(paramValue) {
  if (!paramValue) return 'Semua Kategori'
  return CATEGORY_PARAM_MAP[paramValue.toLowerCase()] || 'Semua Kategori'
}

function getQuotaBadgeVariant(schedule) {
  if (schedule.isFull) return 'error'
  if (schedule.remainingSeats <= 3) return 'warning'
  return 'soft'
}

export function OpenTrip() {
  const [searchParams] = useSearchParams()
  const shouldReduceMotion = useReducedMotion()
  const { isWishlisted, toggleWishlist } = useWishlist()

  const [region, setRegion] = useState('Semua Wilayah')
  const [month, setMonth] = useState('Semua Bulan')
  const [duration, setDuration] = useState('Semua Durasi')
  const [category, setCategory] = useState(() =>
    getInitialCategory(searchParams.get('kategori')),
  )
  const [priceRange, setPriceRange] = useState('all')
  const [sortBy, setSortBy] = useState('nearest')
  const [scheduleMonth, setScheduleMonth] = useState('Semua')
  const [openFaqId, setOpenFaqId] = useState(FAQ_ITEMS[0].id)

  const filteredTrips = useMemo(() => {
    const result = trips.filter((trip) => {
      const matchRegion = region === 'Semua Wilayah' || trip.region === region
      const matchMonth = month === 'Semua Bulan' || trip.months.includes(month)
      const matchDuration = duration === 'Semua Durasi' || trip.duration === duration
      const matchCategory = category === 'Semua Kategori' || trip.category === category

      let matchPrice = true
      if (priceRange === 'under-2m') matchPrice = trip.price < 2000000
      else if (priceRange === '2m-3.5m')
        matchPrice = trip.price >= 2000000 && trip.price <= 3500000
      else if (priceRange === 'over-3.5m') matchPrice = trip.price > 3500000

      return matchRegion && matchMonth && matchDuration && matchCategory && matchPrice
    })

    if (sortBy === 'cheapest') {
      return [...result].sort((a, b) => a.price - b.price)
    }
    if (sortBy === 'popular') {
      return [...result].sort((a, b) => b.reviewCount - a.reviewCount)
    }
    return result
  }, [region, month, duration, category, priceRange, sortBy])

  const filteredSchedules = useMemo(() => {
    if (scheduleMonth === 'Semua') return schedules
    return schedules.filter((item) => item.month === scheduleMonth)
  }, [scheduleMonth])

  const hasActiveFilter =
    region !== 'Semua Wilayah' ||
    month !== 'Semua Bulan' ||
    duration !== 'Semua Durasi' ||
    category !== 'Semua Kategori' ||
    priceRange !== 'all' ||
    sortBy !== 'nearest'

  const resetFilters = () => {
    setRegion('Semua Wilayah')
    setMonth('Semua Bulan')
    setDuration('Semua Durasi')
    setCategory('Semua Kategori')
    setPriceRange('all')
    setSortBy('nearest')
  }

  return (
    <div className="flex flex-col">
      {/* 1. Editorial Page Header */}
      <section className="bg-surface pt-10 pb-8 border-b border-outline-subtle/70">
        <div className="max-w-7xl mx-auto px-6">
          <FadeInView duration={0.5} className="flex flex-col gap-4 max-w-3xl">
            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-ink">
              Jadwal Open Trip NTT
            </h1>
            <p className="font-body text-body-lg text-on-surface-muted text-pretty">
              Keberangkatan rutin setiap minggu dengan sistem gabung rombongan bisa daftar sendiri
              (solo traveler) maupun bersama teman.
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <Badge variant="soft" className="px-3.5 py-1.5">
                <Users className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                Bisa Daftar 1 Orang
              </Badge>
              <Badge variant="mist" className="px-3.5 py-1.5">
                <BadgeCheck className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                Pasti Berangkat
              </Badge>
              <Badge variant="outline" className="px-3.5 py-1.5 text-ink">
                <CalendarDays className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                Update Mingguan
              </Badge>
            </div>
          </FadeInView>
        </div>
      </section>

      {/* 2. Filter Bar + Open Trip Catalog Grid */}
      <section id="bar-filter" className="bg-surface pt-7 pb-14">
        <div className="max-w-7xl mx-auto px-6 flex flex-col gap-7">
          <FadeInView duration={0.5} delay={0.05}>
            <div className="rounded-xl bg-surface-card border border-outline-subtle p-4 md:p-5 shadow-[var(--shadow-coastal)] flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-on-surface-muted">
                    Wilayah / Destinasi
                  </span>
                  <select
                    value={region}
                    onChange={(event) => setRegion(event.target.value)}
                    className="w-full rounded-full border border-outline-subtle bg-surface px-3.5 py-2 font-body text-body-md text-ink focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary cursor-pointer"
                  >
                    {REGION_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-on-surface-muted">
                    Bulan Keberangkatan
                  </span>
                  <select
                    value={month}
                    onChange={(event) => setMonth(event.target.value)}
                    className="w-full rounded-full border border-outline-subtle bg-surface px-3.5 py-2 font-body text-body-md text-ink focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary cursor-pointer"
                  >
                    {MONTH_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-on-surface-muted">Durasi</span>
                  <select
                    value={duration}
                    onChange={(event) => setDuration(event.target.value)}
                    className="w-full rounded-full border border-outline-subtle bg-surface px-3.5 py-2 font-body text-body-md text-ink focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary cursor-pointer"
                  >
                    {DURATION_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-on-surface-muted">Kategori</span>
                  <select
                    value={category}
                    onChange={(event) => setCategory(event.target.value)}
                    className="w-full rounded-full border border-outline-subtle bg-surface px-3.5 py-2 font-body text-body-md text-ink focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary cursor-pointer"
                  >
                    {CATEGORY_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-on-surface-muted">
                    Rentang Harga
                  </span>
                  <select
                    value={priceRange}
                    onChange={(event) => setPriceRange(event.target.value)}
                    className="w-full rounded-full border border-outline-subtle bg-surface px-3.5 py-2 font-body text-body-md text-ink focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary cursor-pointer"
                  >
                    {PRICE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-on-surface-muted">Urutkan</span>
                  <select
                    value={sortBy}
                    onChange={(event) => setSortBy(event.target.value)}
                    className="w-full rounded-full border border-outline-subtle bg-surface px-3.5 py-2 font-body text-body-md text-ink focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary cursor-pointer"
                  >
                    <option value="nearest">Terdekat</option>
                    <option value="cheapest">Termurah</option>
                    <option value="popular">Terpopuler</option>
                  </select>
                </label>
              </div>

              <div className="pt-3 border-t border-outline-subtle flex flex-wrap items-center justify-between gap-3">
                <p className="font-label text-label-md text-on-surface-muted tabular-nums">
                  Menampilkan <span className="font-semibold text-ink">{filteredTrips.length}</span>{' '}
                  paket open trip tersedia
                </p>

                <button
                  type="button"
                  onClick={resetFilters}
                  disabled={!hasActiveFilter}
                  className="inline-flex items-center gap-1.5 font-label text-label-md text-primary hover:underline disabled:opacity-45 disabled:no-underline disabled:cursor-not-allowed cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reset Filter</span>
                </button>
              </div>
            </div>
          </FadeInView>

          {filteredTrips.length === 0 ? (
            <FadeInView className="rounded-xl bg-surface-card border border-outline-subtle p-10 text-center flex flex-col items-center gap-3 shadow-sm">
              <Compass className="w-10 h-10 text-primary" aria-hidden="true" />
              <h3 className="font-title text-title-lg text-ink">Belum ada paket yang cocok</h3>
              <p className="font-body text-body-md text-on-surface-muted max-w-md">
                Coba longgarkan pilihan wilayah, bulan, durasi, atau rentang harga untuk melihat
                paket open trip lainnya.
              </p>
              <Button variant="secondary" onClick={resetFilters} className="mt-2">
                Tampilkan Semua Paket
              </Button>
            </FadeInView>
          ) : (
            <StaggerGrid
              key={`${region}-${month}-${duration}-${category}-${priceRange}-${sortBy}`}
              staggerDelay={0.06}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {filteredTrips.map((trip) => (
                <StaggerItem key={trip.id} className="h-full">
                  <TripCard
                    trip={trip}
                    wishlisted={isWishlisted(trip.id)}
                    onToggleWishlist={toggleWishlist}
                    className="h-full"
                  />
                </StaggerItem>
              ))}
            </StaggerGrid>
          )}
        </div>
      </section>

      {/* 3. Monthly Departure Schedule Table */}
      <section
        id="jadwal-bulanan"
        className="bg-surface-card py-14 border-y border-outline-subtle"
      >
        <div className="max-w-7xl mx-auto px-6 flex flex-col gap-7">
          <FadeInView
            duration={0.5}
            className="flex flex-col md:flex-row md:items-end justify-between gap-4"
          >
            <div className="flex flex-col gap-1.5">
              <span className="font-script text-script-lg text-primary leading-none">
                Kalender Keberangkatan
              </span>
              <h2 className="font-display text-headline-lg text-ink">Daftar Jadwal per Bulan</h2>
            </div>

            <div
              className="flex flex-wrap items-center gap-2"
              role="tablist"
              aria-label="Filter bulan jadwal"
            >
              {SCHEDULE_MONTH_TABS.map((tab) => {
                const isActive = tab === scheduleMonth
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setScheduleMonth(tab)}
                    className={cn(
                      'rounded-full px-4 py-1.5 font-label text-label-md transition-colors duration-150 cursor-pointer',
                      isActive
                        ? 'bg-primary text-on-primary shadow-sm'
                        : 'bg-surface border border-outline-subtle text-ink-muted hover:text-ink hover:border-primary/40',
                    )}
                  >
                    {tab}
                  </button>
                )
              })}
            </div>
          </FadeInView>

          <FadeInView duration={0.5} delay={0.05}>
            <div className="rounded-xl border border-outline-subtle overflow-hidden bg-surface-card shadow-[var(--shadow-coastal)]">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left border-collapse">
                  <thead className="bg-surface-tint/75 border-b border-outline-subtle">
                    <tr>
                      <th className="py-3.5 px-5 font-label text-label-md font-semibold text-ink">
                        Tanggal
                      </th>
                      <th className="py-3.5 px-5 font-label text-label-md font-semibold text-ink">
                        Nama Trip
                      </th>
                      <th className="py-3.5 px-5 font-label text-label-md font-semibold text-ink">
                        Titik Kumpul
                      </th>
                      <th className="py-3.5 px-5 font-label text-label-md font-semibold text-ink">
                        Sisa Kuota
                      </th>
                      <th className="py-3.5 px-5 font-label text-label-md font-semibold text-ink text-right">
                        Harga / Pax
                      </th>
                      <th className="py-3.5 px-5 font-label text-label-md font-semibold text-ink text-right">
                        Aksi
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-subtle">
                    {filteredSchedules.map((row) => (
                      <tr
                        key={row.id}
                        className="hover:bg-surface-hover/40 transition-colors duration-150"
                      >
                        <td className="py-4 px-5 font-body text-body-md text-ink whitespace-nowrap tabular-nums">
                          {row.dateLabel}
                        </td>
                        <td className="py-4 px-5">
                          <Link
                            to={`/open-trip/${row.tripSlug}`}
                            className="font-title text-[15px] font-semibold text-ink hover:text-primary transition-colors"
                          >
                            {row.tripTitle}
                          </Link>
                        </td>
                        <td className="py-4 px-5 font-body text-body-md text-on-surface-muted">
                          {row.meetingPoint}
                        </td>
                        <td className="py-4 px-5">
                          <Badge variant={getQuotaBadgeVariant(row)}>{row.statusLabel}</Badge>
                        </td>
                        <td className="py-4 px-5 font-title text-[15px] font-semibold text-ink text-right whitespace-nowrap tabular-nums">
                          {formatRupiah(row.price)}
                        </td>
                        <td className="py-4 px-5 text-right whitespace-nowrap">
                          {row.isFull ? (
                            <Button size="sm" disabled>
                              Penuh
                            </Button>
                          ) : (
                            <Link to={`/booking/${row.tripSlug}`}>
                              <Button size="sm">Daftar</Button>
                            </Link>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </FadeInView>
        </div>
      </section>

      {/* 4. Cara Ikut Open Trip Timora */}
      <section className="bg-surface py-14">
        <div className="max-w-7xl mx-auto px-6">
          <FadeInView duration={0.5} className="flex flex-col gap-1.5 mb-10 max-w-2xl">
            <span className="font-script text-script-lg text-primary leading-none">
              Panduan Singkat
            </span>
            <h2 className="font-display text-headline-lg text-ink">Cara Ikut Open Trip Timora</h2>
            <p className="font-body text-body-lg text-on-surface-muted">
              Empat langkah sederhana dari memilih rute hingga berangkat bersama rombongan.
            </p>
          </FadeInView>

          <StaggerGrid
            staggerDelay={0.07}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {HOW_TO_JOIN_STEPS.map((step) => (
              <StaggerItem key={step.number} className="h-full">
                <article className="h-full rounded-xl bg-surface-card border border-outline-subtle p-6 shadow-[var(--shadow-coastal)] flex flex-col gap-4">
                  <span className="w-11 h-11 rounded-full bg-surface-tint text-primary border border-outline-subtle inline-flex items-center justify-center font-display text-[18px] font-bold">
                    {step.number}
                  </span>
                  <div className="flex flex-col gap-1.5">
                    <h3 className="font-title text-title-md font-semibold text-ink">
                      {step.title}
                    </h3>
                    <p className="font-body text-body-md text-on-surface-muted leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </article>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* 5. FAQ Open Trip NTT */}
      <section id="faq" className="bg-surface-card py-14 border-t border-outline-subtle">
        <div className="max-w-4xl mx-auto px-6">
          <FadeInView duration={0.5} className="flex flex-col items-center text-center gap-1.5 mb-9">
            <span className="font-script text-script-lg text-primary leading-none">
              Pertanyaan Umum
            </span>
            <h2 className="font-display text-headline-lg text-ink">FAQ Open Trip NTT</h2>
          </FadeInView>

          <div className="flex flex-col gap-3">
            {FAQ_ITEMS.map((item) => {
              const isOpen = openFaqId === item.id
              return (
                <div
                  key={item.id}
                  className="rounded-xl border border-outline-subtle bg-surface-card overflow-hidden shadow-sm"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-surface-hover/40 transition-colors duration-150 cursor-pointer"
                  >
                    <span className="font-title text-title-md font-semibold text-ink">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={cn(
                        'w-5 h-5 text-primary shrink-0 transition-transform duration-200 ease-out',
                        isOpen && 'rotate-180',
                      )}
                      aria-hidden="true"
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: shouldReduceMotion ? 1 : 0, y: shouldReduceMotion ? 0 : -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: shouldReduceMotion ? 0 : -4 }}
                        transition={{
                          duration: shouldReduceMotion ? 0 : 0.22,
                          ease: CINEMATIC_EASE,
                        }}
                        className="px-5 pb-5 pt-1 border-t border-outline-subtle/70"
                      >
                        <p className="font-body text-body-md text-on-surface-muted leading-relaxed">
                          {item.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* 6. Private Trip CTA */}
      <section id="private-trip-cta" className="bg-surface py-12">
        <div className="max-w-7xl mx-auto px-6">
          <FadeInView duration={0.5}>
            <div className="rounded-xl bg-gradient-to-br from-surface-tint via-surface-tint/80 to-soft-mist/60 border border-outline-subtle p-8 md:p-10 shadow-[var(--shadow-coastal)] flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="max-w-2xl flex flex-col gap-2">
                <span className="font-label text-label-md font-semibold text-primary uppercase tracking-[0.12em]">
                  Alternatif Rombongan Sendiri
                </span>
                <h2 className="font-headline text-headline-lg text-ink">
                  Ingin tanggal fleksibel khusus rombonganmu?
                </h2>
                <p className="font-body text-body-md text-on-surface-muted">
                  Untuk liburan keluarga, komunitas, atau rombongan kampus, kamu bisa memesan
                  Private Trip dengan rute dan jadwal keberangkatan yang disesuaikan penuh.
                </p>
              </div>

              <a
                href="https://wa.me/6281234567890?text=Halo%20Timora%2C%20saya%20ingin%20konsultasi%20Private%20Trip%20NTT"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-primary hover:bg-primary-hover text-on-primary px-6 py-3 font-label text-label-lg font-semibold shadow-sm transition-colors duration-150 shrink-0"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Konsultasi Private Trip</span>
              </a>
            </div>
          </FadeInView>
        </div>
      </section>
    </div>
  )
}

export default OpenTrip
