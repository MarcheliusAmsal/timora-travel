import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  ArrowRight,
  Heart,
  MapPin,
  Plane,
  RotateCcw,
  Search,
  Sun,
  X,
} from 'lucide-react'
import {
  FadeInView,
  ParallaxSection,
  StaggerGrid,
  StaggerItem,
} from '@/components/motion'
import { DestinationCard } from '@/components/common/DestinationCard'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useWishlist } from '@/context/WishlistContext'
import { destinations } from '@/data/destinations'
import { cn } from '@/lib/utils'

const CINEMATIC_EASE = [0.22, 1, 0.36, 1]

const REGION_OPTIONS = [
  { value: 'all', label: 'Semua Wilayah' },
  { value: 'labuan-bajo', label: 'Labuan Bajo & Komodo' },
  { value: 'kelimutu-ende', label: 'Kelimutu & Ende' },
  { value: 'flores', label: 'Seluruh Flores' },
  { value: 'adonara', label: 'Adonara' },
  { value: 'sumba', label: 'Sumba' },
  { value: 'alor', label: 'Alor' },
  { value: 'kupang-rote', label: 'Kupang & Rote' },
]

const CATEGORY_OPTIONS = [
  { value: 'all', label: 'Semua Kategori' },
  { value: 'bahari', label: 'Bahari & Sailing' },
  { value: 'gunung', label: 'Gunung & Alam' },
  { value: 'pantai', label: 'Pantai & Sabana' },
  { value: 'budaya', label: 'Budaya' },
]

const REGION_ALIAS_MAP = {
  flores: 'flores',
  'labuan-bajo': 'labuan-bajo',
  'flores-barat': 'labuan-bajo',
  komodo: 'labuan-bajo',
  'kelimutu-ende': 'kelimutu-ende',
  kelimutu: 'kelimutu-ende',
  ende: 'kelimutu-ende',
  'flores-tengah': 'kelimutu-ende',
  adonara: 'adonara',
  'flores timur': 'adonara',
  meko: 'adonara',
  'pasir timbul': 'adonara',
  sumba: 'sumba',
  alor: 'alor',
  'kupang-rote': 'kupang-rote',
  kupang: 'kupang-rote',
  rote: 'kupang-rote',
}

const CATEGORY_ALIAS_MAP = {
  bahari: 'bahari',
  sailing: 'bahari',
  'bawah laut': 'bahari',
  gunung: 'gunung',
  alam: 'gunung',
  pantai: 'pantai',
  sabana: 'pantai',
  budaya: 'budaya',
}

const REGION_GUIDE_CARDS = [
  {
    key: 'labuan-bajo',
    title: 'Labuan Bajo & Komodo',
    gateway: 'LBJ',
    season: 'Apr – Okt',
    summary: 'Sailing phinisi Pulau Padar, Pink Beach, Manta Point, dan habitat komodo.',
  },
  {
    key: 'kelimutu-ende',
    title: 'Kelimutu & Ende',
    gateway: 'ENE',
    season: 'Mei – Sep',
    summary: 'Sunrise kawah tiga warna Danau Kelimutu, Desa Moni, dan Wae Rebo.',
  },
  {
    key: 'adonara',
    title: 'Pulau Adonara',
    gateway: 'LKA',
    season: 'Apr – Okt',
    summary: 'Gosong pasir timbul Meko dan hamparan batu vulkanik hitam di Pantai Watotena.',
  },
  {
    key: 'sumba',
    title: 'Sumba',
    gateway: 'WGP / TMC',
    season: 'Mei – Okt',
    summary: 'Hamparan sabana Bukit Warinding, air jernih Laguna Weekuri, dan budaya megalitik.',
  },
  {
    key: 'alor',
    title: 'Kepulauan Alor',
    gateway: 'ARD',
    season: 'Mar – Nov',
    summary: 'Taman laut tenang dengan terumbu karang sehat serta tradisi tenun Desa Takpala.',
  },
  {
    key: 'kupang-rote',
    title: 'Kupang & Pulau Rote',
    gateway: 'KOE',
    season: 'Apr – Okt',
    summary: 'Pesisir pasir putih Nembrala, Bukit Mando’o, dan kuliner khas ujung selatan.',
  },
]

function normalizeRegion(raw) {
  if (!raw) return 'all'
  const key = raw.trim().toLowerCase()
  return REGION_ALIAS_MAP[key] || 'all'
}

function normalizeCategory(raw) {
  if (!raw) return 'all'
  const key = raw.trim().toLowerCase()
  return CATEGORY_ALIAS_MAP[key] || 'all'
}

export function Destinations() {
  const [searchParams, setSearchParams] = useSearchParams()
  const shouldReduceMotion = useReducedMotion()
  const { isWishlisted, toggleWishlist } = useWishlist()

  const activeRegion = normalizeRegion(searchParams.get('wilayah'))
  const activeCategory = normalizeCategory(searchParams.get('kategori'))
  const [query, setQuery] = useState('')
  const [sortBy, setSortBy] = useState('featured')

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams)
    if (!value || value === 'all') {
      next.delete(key)
    } else {
      next.set(key, value)
    }
    setSearchParams(next, { replace: true })
  }

  const handleResetFilters = () => {
    setQuery('')
    setSortBy('featured')
    const next = new URLSearchParams(searchParams)
    next.delete('wilayah')
    next.delete('kategori')
    setSearchParams(next, { replace: true })
  }

  const filteredDestinations = useMemo(() => {
    const keyword = query.trim().toLowerCase()
    const matches = destinations.filter((dest) => {
      const matchRegion =
        activeRegion === 'all' ||
        (activeRegion === 'labuan-bajo'
          ? dest.region === 'flores-barat'
          : activeRegion === 'kelimutu-ende'
            ? dest.region === 'kelimutu-ende' || dest.region === 'flores-tengah'
            : dest.filterRegion === activeRegion)
      const matchCategory =
        activeCategory === 'all' || dest.filterCategory === activeCategory
      const matchQuery =
        keyword.length === 0 ||
        dest.name.toLowerCase().includes(keyword) ||
        dest.shortName.toLowerCase().includes(keyword) ||
        dest.regionLabel.toLowerCase().includes(keyword) ||
        dest.summary.toLowerCase().includes(keyword) ||
        dest.category.toLowerCase().includes(keyword) ||
        dest.highlights.some((h) => h.toLowerCase().includes(keyword))

      return matchRegion && matchCategory && matchQuery
    })

    if (sortBy === 'trips') {
      return [...matches].sort((a, b) => b.tripCount - a.tripCount)
    }
    if (sortBy === 'alpha') {
      return [...matches].sort((a, b) => a.name.localeCompare(b.name, 'id'))
    }
    return [...matches].sort((a, b) => Number(b.featured) - Number(a.featured))
  }, [activeRegion, activeCategory, query, sortBy])

  const hasActiveFilter =
    activeRegion !== 'all' ||
    activeCategory !== 'all' ||
    query.trim().length > 0 ||
    sortBy !== 'featured'

  const regionCount = REGION_GUIDE_CARDS.length

  return (
    <div className="bg-surface overflow-x-clip flex flex-col">
      <section className="bg-surface pt-10 pb-8 md:pt-12 md:pb-9 border-b border-outline-subtle/70">
        <div className="max-w-7xl mx-auto px-6">
          <FadeInView duration={0.48} className="flex flex-col gap-3 max-w-3xl">
            <span className="font-script text-xl md:text-2xl text-primary leading-snug pr-1">
              Jelajahi Kepulauan Timur
            </span>

            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-ink">
              Destinasi Wisata NTT
            </h1>

            <p className="font-body text-body-lg text-on-surface-muted leading-relaxed text-pretty">
              Jelajahi pilihan gugus pulau, kawah vulkanik, sabana, laguna, dan desa adat
              di Nusa Tenggara Timur lengkap dengan gerbang bandara, musim terbaik, serta
              estimasi anggaran lokal.
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <Badge variant="soft" className="px-3.5 py-1.5 tabular-nums">
                <MapPin className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                {destinations.length} Destinasi Terkurasi
              </Badge>
              <Badge variant="outline" className="px-3.5 py-1.5 text-ink tabular-nums">
                <Plane className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                {regionCount} Gugus Wilayah
              </Badge>
              <Badge variant="outline" className="px-3.5 py-1.5 text-ink">
                <Sun className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                Musim Terbaik Apr–Okt
              </Badge>
            </div>
          </FadeInView>
        </div>
      </section>

      <section id="katalog-destinasi" className="max-w-7xl mx-auto w-full px-6 pt-8 pb-14 flex flex-col gap-8">
        <FadeInView duration={0.45} delay={0.04}>
          <div className="rounded-xl bg-surface-card border border-outline-subtle p-4 md:p-5 shadow-[var(--shadow-coastal)] flex flex-col gap-4">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end">
              <label className="md:col-span-5 flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface-muted">
                  Cari Destinasi
                </span>
                <div className="relative">
                  <Search
                    className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Pulau Padar, Kelimutu, Wae Rebo, Sumba..."
                    className="w-full rounded-full border border-outline-subtle bg-surface pl-10 pr-9 py-2 font-body text-body-md text-ink placeholder:text-ink-muted/80 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                  {query.trim().length > 0 && (
                    <button
                      type="button"
                      aria-label="Hapus pencarian"
                      onClick={() => setQuery('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full hover:bg-surface-hover text-ink-muted hover:text-ink flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </label>

              <label className="md:col-span-4 flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface-muted">
                  Wilayah
                </span>
                <select
                  value={activeRegion}
                  onChange={(event) => updateParam('wilayah', event.target.value)}
                  className="w-full rounded-full border border-outline-subtle bg-surface px-3.5 py-2 font-body text-body-md text-ink focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary cursor-pointer"
                >
                  {REGION_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="md:col-span-3 flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface-muted">
                  Urutkan
                </span>
                <select
                  value={sortBy}
                  onChange={(event) => setSortBy(event.target.value)}
                  className="w-full rounded-full border border-outline-subtle bg-surface px-3.5 py-2 font-body text-body-md text-ink focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary cursor-pointer"
                >
                  <option value="featured">Unggulan</option>
                  <option value="trips">Paket Open Trip Terbanyak</option>
                  <option value="alpha">Nama A–Z</option>
                </select>
              </label>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-outline-subtle/70">
              <div
                role="tablist"
                aria-label="Filter kategori destinasi"
                className="flex flex-wrap items-center gap-2"
              >
                {CATEGORY_OPTIONS.map((option) => {
                  const isActive = activeCategory === option.value
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => updateParam('kategori', option.value)}
                      className={cn(
                        'rounded-full px-4 py-1.5 font-label text-label-md border transition-colors duration-150 cursor-pointer',
                        isActive
                          ? 'bg-primary text-on-primary border-primary shadow-sm'
                          : 'bg-surface text-ink-muted border-outline-subtle hover:border-primary/40 hover:text-ink hover:bg-surface-hover',
                      )}
                    >
                      {option.label}
                    </button>
                  )
                })}
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                <span className="font-label text-label-md text-on-surface-muted tabular-nums">
                  Menampilkan{' '}
                  <strong className="text-ink font-semibold">
                    {filteredDestinations.length}
                  </strong>{' '}
                  dari {destinations.length} destinasi
                </span>
                {hasActiveFilter && (
                  <Button variant="ghost" size="sm" onClick={handleResetFilters}>
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Reset Filter</span>
                  </Button>
                )}
              </div>
            </div>
          </div>
        </FadeInView>

        <AnimatePresence mode="wait">
          {filteredDestinations.length > 0 ? (
            <motion.div
              key={`${activeRegion}-${activeCategory}-${sortBy}-${query.trim().toLowerCase()}`}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: CINEMATIC_EASE }}
            >
              <StaggerGrid
                staggerDelay={0.055}
                delayChildren={0.02}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                {filteredDestinations.map((destination) => {
                  const saved = isWishlisted(destination.id)
                  return (
                    <StaggerItem key={destination.id}>
                      <div className="relative h-full">
                        <DestinationCard destination={destination} className="h-full" />
                        <motion.button
                          type="button"
                          whileTap={shouldReduceMotion ? undefined : { scale: 0.85 }}
                          onClick={() => toggleWishlist(destination.id)}
                          aria-pressed={saved}
                          aria-label={
                            saved
                              ? `Hapus ${destination.name} dari Wishlist`
                              : `Simpan ${destination.name} ke Wishlist`
                          }
                          className="absolute top-3.5 right-3.5 z-10 w-9 h-9 rounded-full bg-white/92 backdrop-blur-sm text-on-surface hover:text-primary flex items-center justify-center shadow-sm transition-colors duration-150 cursor-pointer"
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
                    </StaggerItem>
                  )
                })}
              </StaggerGrid>
            </motion.div>
          ) : (
            <motion.div
              key="dest-empty"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="rounded-xl bg-surface-card border border-outline-subtle p-10 md:p-14 text-center shadow-[var(--shadow-coastal)] flex flex-col items-center gap-4"
            >
              <span className="w-12 h-12 rounded-full bg-soft-mist text-primary flex items-center justify-center">
                <Search className="w-5 h-5" aria-hidden="true" />
              </span>
              <h2 className="font-headline text-headline-md text-ink">
                Destinasi belum ditemukan
              </h2>
              <p className="font-body text-body-md text-on-surface-muted max-w-md">
                Tidak ada destinasi yang sesuai dengan kombinasi pencarian, wilayah, atau
                kategori yang kamu pilih. Reset filter untuk menampilkan seluruh katalog.
              </p>
              <Button variant="secondary" onClick={handleResetFilters}>
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Reset Filter</span>
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      <section className="bg-surface-tint/55 border-y border-outline-subtle py-14">
        <div className="max-w-7xl mx-auto px-6 flex flex-col gap-7">
          <FadeInView className="flex flex-col gap-1.5 max-w-2xl">
            <span className="font-label text-label-md uppercase tracking-[0.08em] text-primary font-semibold">
              Panduan Cepat Wilayah
            </span>
            <h2 className="font-headline text-headline-lg text-ink">
              Pilih Kawasan Sesuai Gerbang Penerbangan
            </h2>
          </FadeInView>

          <StaggerGrid
            staggerDelay={0.06}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            {REGION_GUIDE_CARDS.map((card) => {
              const isSelected = activeRegion === card.key
              return (
                <StaggerItem key={card.key}>
                  <button
                    type="button"
                    onClick={() => {
                      updateParam('wilayah', isSelected ? 'all' : card.key)
                      const section = document.getElementById('katalog-destinasi')
                      section?.scrollIntoView({ behavior: 'smooth' })
                    }}
                    className={cn(
                      'w-full h-full text-left rounded-xl border p-5 shadow-[var(--shadow-coastal)] transition-colors duration-150 flex flex-col justify-between gap-3 cursor-pointer',
                      isSelected
                        ? 'bg-surface-card border-primary ring-1 ring-primary/25'
                        : 'bg-surface-card border-outline-subtle hover:border-primary/40',
                    )}
                  >
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant={isSelected ? 'default' : 'soft'}>
                          {card.gateway}
                        </Badge>
                        <span className="font-label text-label-md text-ink-muted">
                          {card.season}
                        </span>
                      </div>
                      <h3 className="font-headline text-headline-md text-ink">
                        {card.title}
                      </h3>
                      <p className="font-body text-body-md text-on-surface-muted leading-relaxed">
                        {card.summary}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 font-label text-label-md font-semibold text-primary pt-1">
                      <span>{isSelected ? 'Menampilkan wilayah ini' : 'Filter wilayah'}</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </button>
                </StaggerItem>
              )
            })}
          </StaggerGrid>
        </div>
      </section>

      <section className="max-w-7xl mx-auto w-full px-6 py-14 md:py-16">
        <ParallaxSection
          src="/images/hero_padar_island.jpg"
          alt="Panorama matahari terbit di Pulau Padar, Taman Nasional Komodo"
          strength={24}
          scale={1.08}
          mobileStrengthFactor={0}
          className="rounded-xl overflow-hidden shadow-[var(--shadow-coastal)] border border-outline-subtle"
          overlay={
            <div
              className="absolute inset-0 bg-gradient-to-r from-ink/85 via-ink/65 to-ink/40"
              aria-hidden="true"
            />
          }
        >
          <div className="px-6 py-12 md:px-12 md:py-14 flex flex-col lg:flex-row lg:items-center justify-between gap-6 text-white">
            <div className="flex flex-col gap-2.5 max-w-2xl">
              <p className="font-script text-2xl md:text-3xl text-soft-mist leading-snug pr-1">
                Sudah menentukan tujuan?
              </p>
              <h2 className="font-headline text-headline-lg text-white">
                Cocokkan Destinasi Favorit dengan Jadwal Open Trip
              </h2>
              <p className="font-body text-body-lg text-white/90">
                Bandingkan tanggal keberangkatan mingguan, sisa kursi, dan estimasi biaya
                paket tanpa perlu repot menyusun logistik dari nol.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link to="/open-trip">
                <Button size="lg">
                  <span>Lihat Jadwal Open Trip</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Button>
              </Link>
              <Link to="/panduan">
                <Button
                  size="lg"
                  variant="outline"
                  className="bg-white/15 border-white/35 text-white hover:bg-white hover:text-ink backdrop-blur-sm"
                >
                  Baca Panduan NTT
                </Button>
              </Link>
            </div>
          </div>
        </ParallaxSection>
      </section>
    </div>
  )
}
