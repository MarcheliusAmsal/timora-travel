import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import {
  ArrowRight,
  Compass,
  Heart,
  MapPin,
  Quote,
  Search,
  Star,
} from 'lucide-react'
import { FadeInView, ParallaxSection, StaggerGrid, StaggerItem } from '@/components/motion'
import { TripCard } from '@/components/common/TripCard'
import { GuideCard } from '@/components/common/GuideCard'
import { Button } from '@/components/ui/button'
import { useWishlist } from '@/context/WishlistContext'
import { destinations } from '@/data/destinations'
import { trips } from '@/data/trips'
import { guides } from '@/data/guides'
import { testimonials } from '@/data/testimonials'
import { cn } from '@/lib/utils'

const CINEMATIC_EASE = [0.22, 1, 0.36, 1]

const HERO_POSTCARDS = [
  {
    img: '/images/hero_padar_island.jpg',
    alt: 'Panorama Pulau Padar di Labuan Bajo, NTT',
    title: 'Pulau Padar & Komodo',
    meta: 'Labuan Bajo, Flores Barat • 3H2M',
    price: 'Mulai Rp 1,8jt',
    to: '/destinasi/labuan-bajo-komodo',
  },
  {
    img: '/images/dest_danau_kelimutu.jpg',
    alt: 'Danau Kelimutu Tiga Warna di Ende, Flores',
    title: 'Danau Kelimutu',
    meta: 'Ende, Flores • 2H1M',
    price: 'Mulai Rp 450rb',
    to: '/destinasi/danau-kelimutu',
  },
  {
    img: '/images/dest_laguna_weekuri.jpg',
    alt: 'Laguna Weekuri di Sumba Barat Daya',
    title: 'Laguna Weekuri',
    meta: 'Sumba Barat Daya • 3H2M',
    price: 'Mulai Rp 1,2jt',
    to: '/destinasi/laguna-weekuri',
  },
]

const WHY_TIMORA_STEPS = [
  {
    number: '01',
    title: 'Jelajah Rute Terkurasi',
    description: 'Bandingkan rute open trip di Flores, Sumba, dan Alor dalam satu tempat.',
    metaLabel: 'Cakupan',
    metaValue: '8+ Destinasi',
  },
  {
    number: '02',
    title: 'Cek Estimasi Biaya',
    description: 'Lihat perkiraan anggaran dan durasi trip yang sesuai dengan rencana liburanmu.',
    metaLabel: 'Kisaran',
    metaValue: 'Transparan',
  },
  {
    number: '03',
    title: 'Akses Tanpa Login',
    description: 'Baca panduan musim terbaik dan rincian lokasi langsung tanpa perlu akun.',
    metaLabel: 'Akses',
    metaValue: '100% Instan',
  },
  {
    number: '04',
    title: 'Susun Daftar Wishlist',
    description: 'Simpan destinasi impianmu dan rapikan rencana perjalanan bersama rombongan.',
    metaLabel: 'Daftar',
    metaValue: 'Siap Simpan',
  },
]

function WishlistHeartButton({ saved, label, onClick, size = 'md', className }) {
  const iconSize = size === 'sm' ? 'w-[18px] h-[18px]' : 'w-5 h-5'
  const btnSize = size === 'sm' ? 'w-9 h-9' : 'w-10 h-10'

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.84 }}
      onClick={onClick}
      aria-label={label}
      aria-pressed={saved}
      className={cn(
        'inline-flex items-center justify-center rounded-full bg-surface-card/95 shadow-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-accent cursor-pointer',
        btnSize,
        saved ? 'text-primary' : 'text-on-surface-muted hover:text-primary',
        className,
      )}
    >
      <motion.span
        key={saved ? 'saved' : 'unsaved'}
        initial={{ scale: saved ? 0.68 : 1 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 460, damping: 16 }}
        className="inline-flex"
      >
        <Heart className={cn(iconSize, saved && 'fill-primary text-primary')} aria-hidden="true" />
      </motion.span>
    </motion.button>
  )
}

export function Home() {
  const shouldReduceMotion = useReducedMotion()
  const { isWishlisted, toggleWishlist } = useWishlist()

  const [activePostcard, setActivePostcard] = useState(0)
  const [heroSearch, setHeroSearch] = useState('')
  const [regionFilter, setRegionFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')

  const homeDestinations = useMemo(
    () => destinations.filter((item) => item.featured),
    [],
  )

  const isFiltered =
    regionFilter !== 'all' || categoryFilter !== 'all' || searchQuery.trim() !== ''

  const filteredDestinations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return homeDestinations.filter((item) => {
      const matchRegion = regionFilter === 'all' || item.filterRegion === regionFilter
      const matchCategory = categoryFilter === 'all' || item.filterCategory === categoryFilter
      const haystack = `${item.name} ${item.regionLabel} ${item.category} ${item.summary}`.toLowerCase()
      const matchQuery = !q || haystack.includes(q)
      return matchRegion && matchCategory && matchQuery
    })
  }, [homeDestinations, regionFilter, categoryFilter, searchQuery])

  const heroCard = homeDestinations.find((item) => item.bentoSlot === 'hero')
  const stackCards = homeDestinations.filter((item) => item.bentoSlot === 'stack')
  const row2Cards = homeDestinations.filter((item) => item.bentoSlot === 'row2')
  const row3Cards = homeDestinations.filter((item) => item.bentoSlot === 'row3')

  const featuredTrips = useMemo(() => trips.slice(0, 3), [])
  const featuredGuides = useMemo(() => guides.slice(0, 3), [])
  const currentPostcard = HERO_POSTCARDS[activePostcard]

  const scrollToDestinations = () => {
    const target = document.getElementById('destinasi')
    if (target) target.scrollIntoView({ behavior: 'smooth' })
  }

  const handleHeroSearchSubmit = (event) => {
    event.preventDefault()
    setSearchQuery(heroSearch)
    scrollToDestinations()
  }

  const handleHeroRegionTag = (region) => {
    setRegionFilter(region)
    setCategoryFilter('all')
    setSearchQuery('')
    setHeroSearch('')
    scrollToDestinations()
  }

  const handleQuickFilterSubmit = (event) => {
    event.preventDefault()
    scrollToDestinations()
  }

  const resetFilters = () => {
    setRegionFilter('all')
    setCategoryFilter('all')
    setSearchQuery('')
    setHeroSearch('')
  }

  const mountMotion = (delay = 0) => ({
    initial: shouldReduceMotion ? false : { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: {
      duration: shouldReduceMotion ? 0 : 0.65,
      delay: shouldReduceMotion ? 0 : delay,
      ease: CINEMATIC_EASE,
    },
  })

  return (
    <div className="flex flex-col">
      {/* 1. Hero Section: Danau Kelimutu Parallax Panorama + Layered Postcards */}
      <ParallaxSection
        src="/images/dest_danau_kelimutu.jpg"
        alt="Panorama tiga danau kawah vulkanik Danau Kelimutu di Ende, Flores"
        strength={38}
        scale={1.1}
        className="overflow-x-clip bg-surface pt-14 pb-24 lg:pt-20 lg:pb-28"
        overlay={
          <>
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-surface via-surface/88 lg:via-surface/55 to-transparent"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-surface/70 via-transparent to-surface/20"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 leading-none"
              aria-hidden="true"
            >
              <svg
                className="w-full h-10 md:h-14"
                viewBox="0 0 1440 48"
                fill="none"
                preserveAspectRatio="none"
              >
                <path
                  d="M0 24C240 48 480 0 720 20C960 40 1200 4 1440 24V48H0V24Z"
                  className="fill-surface"
                />
              </svg>
            </div>
          </>
        }
      >
        <div id="beranda" className="relative z-10 max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Column (5 cols): Editorial Copy + Search Pill (mount animation) */}
            <div className="lg:col-span-5 flex flex-col items-start gap-4">
              <motion.span
                {...mountMotion(0)}
                className="font-script text-script-lg text-primary leading-none"
              >
                Destinasi Wisata Tanah Timur
              </motion.span>

              <motion.h1
                {...mountMotion(0.08)}
                className="font-display text-display-lg-mobile md:text-display-lg text-ink text-balance"
              >
                Jelajahi <span className="text-primary italic">Pesona Wisata</span> Nusa Tenggara Timur
              </motion.h1>

              <motion.p
                {...mountMotion(0.16)}
                className="font-body text-body-lg text-on-surface-muted text-pretty max-w-md"
              >
                Referensi wisata &amp; open trip Nusa Tenggara Timur untuk semua wisatawan.
                Jelajahi rute dari Flores hingga Alor, filter destinasi, cek estimasi biaya,
                dan simpan rencana perjalanan ke wishlist tanpa perlu akun.
              </motion.p>

              {/* Clean Search Pill */}
              <motion.form
                {...mountMotion(0.24)}
                onSubmit={handleHeroSearchSubmit}
                className="w-full max-w-md rounded-full bg-surface-card/95 border border-outline-subtle shadow-md p-1.5 flex items-center gap-2 mt-2 focus-within:border-primary transition-colors duration-150"
              >
                <Search className="w-5 h-5 text-primary ml-3 shrink-0" aria-hidden="true" />
                <input
                  type="search"
                  value={heroSearch}
                  onChange={(event) => setHeroSearch(event.target.value)}
                  placeholder="Cari Pulau Padar, Kelimutu, Sumba..."
                  aria-label="Cari destinasi NTT"
                  className="flex-1 min-w-0 bg-transparent border-0 py-2 font-body text-body-md text-on-surface placeholder:text-on-surface-muted focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1.5 rounded-full bg-primary hover:bg-primary-hover text-on-primary px-5 py-2.5 font-label text-label-lg transition-colors duration-150 shrink-0 cursor-pointer"
                >
                  <span>Jelajahi</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </motion.form>

              {/* Quick Region Tags */}
              <motion.div
                {...mountMotion(0.32)}
                className="flex flex-wrap items-center gap-2 pt-1"
              >
                <span className="font-label text-label-md text-on-surface-muted mr-1">
                  Populer:
                </span>
                {[
                  { label: 'Flores', value: 'flores' },
                  { label: 'Sumba', value: 'sumba' },
                  { label: 'Alor', value: 'alor' },
                ].map((tag) => (
                  <button
                    key={tag.value}
                    type="button"
                    onClick={() => handleHeroRegionTag(tag.value)}
                    className="rounded-full bg-soft-mist/90 text-on-soft-mist px-3.5 py-1 font-label text-label-md hover:bg-primary hover:text-on-primary transition-colors duration-150 cursor-pointer"
                  >
                    {tag.label}
                  </button>
                ))}
              </motion.div>
            </div>

            {/* Right Column (7 cols): Interactive Layered Postcard Showcase */}
            <motion.div
              {...mountMotion(0.2)}
              className="lg:col-span-7 relative flex flex-col items-center justify-center py-4"
            >
              <div className="relative w-full max-w-lg">
                {/* Back Card Left: Danau Kelimutu */}
                <button
                  type="button"
                  onClick={() => setActivePostcard(1)}
                  aria-label="Lihat kartu pos Danau Kelimutu"
                  className="hidden sm:block absolute -left-12 top-8 w-56 aspect-[4/3] rounded-lg overflow-hidden border-4 border-surface-card shadow-lg -rotate-12 hover:-rotate-6 hover:scale-105 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] bg-surface-tint cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <img
                    src="/images/dest_danau_kelimutu.jpg"
                    alt="Danau Kelimutu, Ende"
                    className="w-full h-full object-cover"
                  />
                </button>

                {/* Back Card Right: Laguna Weekuri */}
                <button
                  type="button"
                  onClick={() => setActivePostcard(2)}
                  aria-label="Lihat kartu pos Laguna Weekuri"
                  className="hidden sm:block absolute -right-10 bottom-10 w-56 aspect-[4/3] rounded-lg overflow-hidden border-4 border-surface-card shadow-lg rotate-12 hover:rotate-6 hover:scale-105 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] bg-surface-tint cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <img
                    src="/images/dest_laguna_weekuri.jpg"
                    alt="Laguna Weekuri, Sumba"
                    className="w-full h-full object-cover"
                  />
                </button>

                {/* Foreground Hero Postcard */}
                <Link
                  to={currentPostcard.to}
                  className="block relative z-10 rounded-xl overflow-hidden border-[6px] border-surface-card shadow-2xl bg-surface-card group"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-surface-tint">
                    <motion.img
                      key={currentPostcard.img}
                      src={currentPostcard.img}
                      alt={currentPostcard.alt}
                      initial={{ opacity: shouldReduceMotion ? 1 : 0.45 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: shouldReduceMotion ? 0 : 0.35, ease: CINEMATIC_EASE }}
                      className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="px-5 py-4 flex items-center justify-between gap-3 bg-surface-card">
                    <div className="flex flex-col">
                      <span className="font-title text-title-md text-ink">
                        {currentPostcard.title}
                      </span>
                      <span className="font-label text-label-md text-on-surface-muted">
                        {currentPostcard.meta}
                      </span>
                    </div>
                    <span className="rounded-full bg-surface-tint text-primary px-3.5 py-1.5 font-label text-label-md font-semibold tabular-nums shrink-0">
                      {currentPostcard.price}
                    </span>
                  </div>
                </Link>
              </div>

              {/* Postcard Selector Dots */}
              <div
                className="relative z-10 flex items-center gap-2 mt-5 rounded-full bg-surface-card/90 px-3 py-1.5 shadow-sm"
                role="tablist"
                aria-label="Pilih kartu pos destinasi"
              >
                {HERO_POSTCARDS.map((card, index) => {
                  const isActive = index === activePostcard
                  return (
                    <button
                      key={card.title}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={card.title}
                      onClick={() => setActivePostcard(index)}
                      className={cn(
                        'h-2.5 rounded-full transition-[width,background-color] duration-200 ease-out cursor-pointer',
                        isActive ? 'w-7 bg-primary' : 'w-2.5 bg-outline hover:bg-primary/60',
                      )}
                    />
                  )
                })}
              </div>
            </motion.div>
          </div>
        </div>
      </ParallaxSection>

      {/* 2. Floating Quick Filter Bar (overlapping hero bottom edge) */}
      <section
        aria-label="Pencarian Cepat Destinasi"
        className="relative z-20 w-full max-w-6xl mx-auto px-6 -mt-8 md:-mt-10"
      >
        <form
          onSubmit={handleQuickFilterSubmit}
          className="bg-surface-card border border-outline-subtle rounded-lg lg:rounded-full shadow-[var(--shadow-filter)] p-3 md:p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center"
        >
          <label className="md:col-span-3 flex items-center gap-2 rounded-full bg-surface border border-outline-subtle px-4 py-2.5">
            <MapPin className="w-[18px] h-[18px] text-primary shrink-0" aria-hidden="true" />
            <span className="sr-only">Wilayah</span>
            <select
              value={regionFilter}
              onChange={(event) => setRegionFilter(event.target.value)}
              className="w-full bg-transparent border-0 p-0 font-body text-body-md text-on-surface focus:outline-none cursor-pointer"
            >
              <option value="all">Semua Wilayah</option>
              <option value="flores">Flores</option>
              <option value="sumba">Sumba</option>
              <option value="alor">Alor</option>
            </select>
          </label>

          <label className="md:col-span-3 flex items-center gap-2 rounded-full bg-surface border border-outline-subtle px-4 py-2.5">
            <Compass className="w-[18px] h-[18px] text-primary shrink-0" aria-hidden="true" />
            <span className="sr-only">Kategori</span>
            <select
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
              className="w-full bg-transparent border-0 p-0 font-body text-body-md text-on-surface focus:outline-none cursor-pointer"
            >
              <option value="all">Semua Kategori</option>
              <option value="bahari">Bahari</option>
              <option value="gunung">Gunung</option>
              <option value="budaya">Budaya</option>
              <option value="pantai">Pantai</option>
            </select>
          </label>

          <label className="md:col-span-4 relative flex items-center">
            <span className="sr-only">Cari Destinasi</span>
            <Search
              className="w-[18px] h-[18px] text-primary absolute left-4 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Cari Labuan Bajo, Kelimutu..."
              className="w-full rounded-full border border-outline-subtle bg-surface pl-11 pr-4 py-2.5 font-body text-body-md text-on-surface placeholder:text-on-surface-muted focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </label>

          <div className="md:col-span-2">
            <Button type="submit" className="w-full">
              Cari
            </Button>
          </div>
        </form>
      </section>

      {/* 3. Kenapa Memilih Timora (Symmetrical Timeline Flow) */}
      <section aria-label="Keunggulan Timora" className="w-full max-w-7xl mx-auto px-6 pt-12 pb-12">
        <div className="bg-gradient-to-br from-surface-tint via-surface-tint/75 to-soft-mist/45 rounded-[28px] p-8 md:p-10 border border-outline-subtle shadow-sm">
          <FadeInView className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-9">
            <div>
              <span className="font-script text-2xl text-primary leading-none">
                Alur Perencanaan Praktis
              </span>
              <h2 className="font-display text-3xl md:text-4xl font-bold text-ink mt-1">
                Kenapa Memilih <span className="text-primary italic">Timora</span>
              </h2>
            </div>
            <span className="bg-gradient-to-r from-primary to-sky-accent shadow-sm self-start md:self-auto px-5 py-2 rounded-full font-label text-xs font-semibold uppercase tracking-[0.14em] text-on-primary">
              Dari Cari hingga Wishlist
            </span>
          </FadeInView>

          <div className="relative pt-6">
            {/* Horizontal connector track */}
            <div
              className="hidden lg:block absolute top-6 -translate-y-1/2 left-12 right-12 h-2.5 rounded-full bg-soft-mist border border-outline-subtle/70 p-0.5 z-0"
              aria-hidden="true"
            >
              <div className="w-full h-full rounded-full bg-gradient-to-r from-primary/75 via-sky-accent/85 to-primary/75" />
            </div>

            <StaggerGrid className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
              {WHY_TIMORA_STEPS.map((step) => (
                <StaggerItem key={step.number} className="h-full">
                  <article className="bg-surface-card rounded-3xl border border-outline-subtle shadow-sm p-6 pt-9 flex flex-col justify-between gap-5 relative h-full">
                    <span className="bg-gradient-to-br from-primary to-sky-accent shadow-sm absolute -top-6 left-6 w-12 h-12 rounded-full flex items-center justify-center font-display text-xl font-bold text-on-primary border-2 border-surface-card">
                      {step.number}
                    </span>
                    <div>
                      <h3 className="font-title text-title-md font-semibold text-ink">
                        {step.title}
                      </h3>
                      <p className="font-body text-body-md text-on-surface-muted mt-1.5 leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                    <div className="bg-surface-tint/80 border border-outline-subtle/80 rounded-xl px-3.5 py-2.5 flex items-center justify-between">
                      <span className="font-label text-xs font-medium text-on-surface-muted">
                        {step.metaLabel}
                      </span>
                      <span className="font-label text-xs font-bold text-primary">
                        {step.metaValue}
                      </span>
                    </div>
                  </article>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        </div>
      </section>

      {/* 4. Destinasi Populer Nusa Tenggara Timur (Asymmetric Bento Editorial) */}
      <section id="destinasi" className="w-full max-w-7xl mx-auto px-6 py-14">
        <FadeInView className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="flex flex-col gap-2">
            <span className="font-script text-script-lg text-primary leading-none">
              Pilihan Terbaik Pesona Timur
            </span>
            <h2 className="font-display text-display-lg-mobile md:text-headline-lg text-ink">
              Destinasi Populer Nusa Tenggara Timur
            </h2>
            <p className="font-body text-body-lg text-on-surface-muted max-w-2xl">
              Delapan rute open trip dan destinasi ikonik favorit mahasiswa serta pelancong lokal
              dengan tampilan visual yang lebih leluasa.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <p className="font-label text-label-md text-primary tabular-nums">
              Menampilkan {filteredDestinations.length} destinasi
            </p>
            <Link
              to="/destinasi"
              className="font-label text-label-lg text-ink hover:text-primary transition-colors whitespace-nowrap"
            >
              Semua Destinasi →
            </Link>
          </div>
        </FadeInView>

        {filteredDestinations.length === 0 ? (
          <FadeInView className="mt-4 rounded-lg bg-surface-card border border-outline-subtle p-10 text-center flex flex-col items-center gap-3">
            <Compass className="w-10 h-10 text-primary" aria-hidden="true" />
            <p className="font-title text-title-md text-ink">Destinasi belum ditemukan</p>
            <p className="font-body text-body-md text-on-surface-muted">
              Coba ubah filter wilayah, kategori, atau kata kunci pencarianmu.
            </p>
            <Button variant="secondary" onClick={resetFilters} className="mt-2">
              Tampilkan Semua Destinasi
            </Button>
          </FadeInView>
        ) : isFiltered ? (
          <div className="flex flex-col gap-6">
            <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredDestinations.map((dest) => {
                const saved = isWishlisted(dest.id)
                return (
                  <StaggerItem key={dest.id}>
                    <article className="group rounded-lg bg-surface-card border border-outline-subtle overflow-hidden shadow-[var(--shadow-coastal)] flex flex-col justify-between h-full transition-transform duration-150 ease-out hover:-translate-y-1">
                      <div>
                        <div className="relative aspect-[16/10] overflow-hidden bg-surface-tint">
                          <img
                            src={dest.image}
                            alt={dest.imageAlt}
                            loading="lazy"
                            className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                          />
                          <WishlistHeartButton
                            size="sm"
                            saved={saved}
                            onClick={() => toggleWishlist(dest.id)}
                            label={saved ? `Hapus ${dest.name} dari Wishlist` : `Simpan ${dest.name} ke Wishlist`}
                            className="absolute top-3 right-3"
                          />
                        </div>
                        <div className="p-5 flex flex-col gap-1.5">
                          <p className="font-label text-label-md text-primary tabular-nums">
                            {dest.metaLine}
                          </p>
                          <h3 className="font-headline text-headline-md text-ink">{dest.name}</h3>
                        </div>
                      </div>
                      <div className="px-5 pb-4 pt-3 border-t border-outline-subtle flex items-center justify-between">
                        <Link
                          to={`/destinasi/${dest.slug}`}
                          className="inline-flex items-center gap-1 font-label text-label-lg text-primary hover:underline"
                        >
                          <span>Lihat Detail</span>
                          <ArrowRight className="w-4 h-4" aria-hidden="true" />
                        </Link>
                      </div>
                    </article>
                  </StaggerItem>
                )
              })}
            </StaggerGrid>
            <div className="flex justify-center">
              <Button variant="outline" size="sm" onClick={resetFilters}>
                Reset Filter
              </Button>
            </div>
          </div>
        ) : (
          <>
            {/* Row 1: Asymmetric Bento (7 cols Hero + 5 cols Stack of 2) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
              {heroCard && (
                <FadeInView className="lg:col-span-7">
                  <article className="group relative rounded-xl overflow-hidden bg-surface-card border border-outline-subtle shadow-md min-h-[420px] lg:min-h-[480px] h-full flex flex-col justify-end">
                    <img
                      src={heroCard.image}
                      alt={heroCard.imageAlt}
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                    />
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-on-surface/90 via-on-surface/35 to-transparent"
                      aria-hidden="true"
                    />

                    <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
                      <span className="rounded-full bg-primary text-on-primary px-3.5 py-1 font-label text-label-md shadow-sm">
                        Sorotan Utama • {heroCard.regionLabel}
                      </span>
                      <WishlistHeartButton
                        saved={isWishlisted(heroCard.id)}
                        onClick={() => toggleWishlist(heroCard.id)}
                        label={
                          isWishlisted(heroCard.id)
                            ? `Hapus ${heroCard.name} dari Wishlist`
                            : `Simpan ${heroCard.name} ke Wishlist`
                        }
                      />
                    </div>

                    <div className="relative z-10 p-6 md:p-8 flex flex-col gap-3">
                      <p className="font-label text-label-md text-soft-mist tabular-nums">
                        {heroCard.metaLine}
                      </p>
                      <h3 className="font-display text-headline-lg text-on-primary leading-tight">
                        {heroCard.name}
                      </h3>
                      <p className="font-body text-body-md text-on-primary/90 max-w-xl">
                        {heroCard.summary}
                      </p>
                      <div className="pt-1">
                        <Link
                          to={`/destinasi/${heroCard.slug}`}
                          className="inline-flex items-center gap-2 rounded-full bg-surface-card text-ink px-5 py-2.5 font-label text-label-lg hover:bg-soft-mist transition-colors duration-150"
                        >
                          <span>Lihat Detail</span>
                          <ArrowRight className="w-4 h-4" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </article>
                </FadeInView>
              )}

              <StaggerGrid className="lg:col-span-5 flex flex-col gap-6">
                {stackCards.map((dest) => {
                  const saved = isWishlisted(dest.id)
                  return (
                    <StaggerItem key={dest.id} className="flex-1 flex">
                      <article className="flex-1 group relative rounded-xl overflow-hidden bg-surface-card border border-outline-subtle shadow-sm min-h-[228px] flex flex-col justify-end">
                        <img
                          src={dest.image}
                          alt={dest.imageAlt}
                          loading="lazy"
                          className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                        />
                        <div
                          className="absolute inset-0 bg-gradient-to-t from-on-surface/90 via-on-surface/25 to-transparent"
                          aria-hidden="true"
                        />
                        <WishlistHeartButton
                          size="sm"
                          saved={saved}
                          onClick={() => toggleWishlist(dest.id)}
                          label={saved ? `Hapus ${dest.name} dari Wishlist` : `Simpan ${dest.name} ke Wishlist`}
                          className="absolute top-3.5 right-3.5"
                        />
                        <div className="relative z-10 p-5 flex items-end justify-between gap-3">
                          <div>
                            <p className="font-label text-label-md text-soft-mist tabular-nums">
                              {dest.metaLine}
                            </p>
                            <h3 className="font-headline text-headline-md text-on-primary mt-0.5">
                              {dest.name}
                            </h3>
                          </div>
                          <Link
                            to={`/destinasi/${dest.slug}`}
                            className="rounded-full bg-surface-card/95 text-ink px-4 py-1.5 font-label text-label-md hover:bg-soft-mist transition-colors shrink-0"
                          >
                            Detail →
                          </Link>
                        </div>
                      </article>
                    </StaggerItem>
                  )
                })}
              </StaggerGrid>
            </div>

            {/* Row 2: 3 Generous Landscape Cards (16:10) */}
            <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              {row2Cards.map((dest) => {
                const saved = isWishlisted(dest.id)
                return (
                  <StaggerItem key={dest.id}>
                    <article className="group rounded-lg bg-surface-card border border-outline-subtle overflow-hidden shadow-[var(--shadow-coastal)] flex flex-col justify-between h-full transition-transform duration-150 ease-out hover:-translate-y-1">
                      <div>
                        <div className="relative aspect-[16/10] overflow-hidden bg-surface-tint">
                          <img
                            src={dest.image}
                            alt={dest.imageAlt}
                            loading="lazy"
                            className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                          />
                          <WishlistHeartButton
                            size="sm"
                            saved={saved}
                            onClick={() => toggleWishlist(dest.id)}
                            label={saved ? `Hapus ${dest.name} dari Wishlist` : `Simpan ${dest.name} ke Wishlist`}
                            className="absolute top-3 right-3"
                          />
                        </div>
                        <div className="p-5 flex flex-col gap-1.5">
                          <p className="font-label text-label-md text-primary tabular-nums">
                            {dest.metaLine}
                          </p>
                          <h3 className="font-headline text-headline-md text-ink">{dest.name}</h3>
                        </div>
                      </div>
                      <div className="px-5 pb-4 pt-3 border-t border-outline-subtle flex items-center justify-between">
                        <Link
                          to={`/destinasi/${dest.slug}`}
                          className="inline-flex items-center gap-1 font-label text-label-lg text-primary hover:underline"
                        >
                          Lihat Detail →
                        </Link>
                      </div>
                    </article>
                  </StaggerItem>
                )
              })}
            </StaggerGrid>

            {/* Row 3: 2 Extra-Wide Panorama Cards (16:9) */}
            <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {row3Cards.map((dest) => {
                const saved = isWishlisted(dest.id)
                return (
                  <StaggerItem key={dest.id}>
                    <article className="group rounded-lg bg-surface-card border border-outline-subtle overflow-hidden shadow-[var(--shadow-coastal)] flex flex-col justify-between transition-transform duration-150 ease-out hover:-translate-y-1">
                      <div className="relative aspect-[16/9] overflow-hidden bg-surface-tint">
                        <img
                          src={dest.image}
                          alt={dest.imageAlt}
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                        />
                        <WishlistHeartButton
                          size="sm"
                          saved={saved}
                          onClick={() => toggleWishlist(dest.id)}
                          label={saved ? `Hapus ${dest.name} dari Wishlist` : `Simpan ${dest.name} ke Wishlist`}
                          className="absolute top-3.5 right-3.5"
                        />
                      </div>
                      <div className="p-5 flex items-center justify-between gap-4">
                        <div>
                          <p className="font-label text-label-md text-primary tabular-nums">
                            {dest.metaLine}
                          </p>
                          <h3 className="font-headline text-headline-md text-ink mt-1">
                            {dest.name}
                          </h3>
                        </div>
                        <Link
                          to={`/destinasi/${dest.slug}`}
                          className="rounded-full bg-surface-tint text-primary px-4 py-2 font-label text-label-lg hover:bg-soft-mist transition-colors shrink-0"
                        >
                          Lihat Detail →
                        </Link>
                      </div>
                    </article>
                  </StaggerItem>
                )
              })}
            </StaggerGrid>
          </>
        )}
      </section>

      {/* 5. Paket Open Trip Pilihan */}
      <section className="w-full bg-surface-tint/45 border-y border-outline-subtle/70 py-16">
        <div className="max-w-7xl mx-auto px-6">
          <FadeInView className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="flex flex-col gap-2">
              <span className="font-script text-script-lg text-primary leading-none">
                Jadwal Terdekat
              </span>
              <h2 className="font-display text-display-lg-mobile md:text-headline-lg text-ink">
                Paket Open Trip Pilihan
              </h2>
              <p className="font-body text-body-lg text-on-surface-muted max-w-2xl">
                Rute gabungan populer dengan titik kumpul jelas, durasi terukur, dan kisaran harga
                transparan untuk solo traveler maupun rombongan kecil.
              </p>
            </div>
            <Link
              to="/open-trip"
              className="inline-flex items-center gap-1.5 font-label text-label-lg text-primary hover:underline whitespace-nowrap"
            >
              <span>Lihat Semua Jadwal</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </FadeInView>

          <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredTrips.map((trip) => (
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
        </div>
      </section>

      {/* 6. Panduan Wisata NTT */}
      <section className="w-full max-w-7xl mx-auto px-6 py-16">
        <FadeInView className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="flex flex-col gap-2">
            <span className="font-script text-script-lg text-primary leading-none">
              Catatan Lapangan
            </span>
            <h2 className="font-display text-display-lg-mobile md:text-headline-lg text-ink">
              Panduan Wisata NTT
            </h2>
            <p className="font-body text-body-lg text-on-surface-muted max-w-2xl">
              Tips rute, perbandingan biaya, daftar perlengkapan, serta etika berkunjung ke desa
              adat sebelum berangkat.
            </p>
          </div>
          <Link
            to="/panduan"
            className="inline-flex items-center gap-1.5 font-label text-label-lg text-primary hover:underline whitespace-nowrap"
          >
            <span>Semua Panduan</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </FadeInView>

        <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredGuides.map((guide) => (
            <StaggerItem key={guide.id} className="h-full">
              <GuideCard guide={guide} className="h-full" />
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>

      {/* 7. Testimoni Ringkas */}
      <section className="w-full max-w-7xl mx-auto px-6 pb-16">
        <FadeInView className="flex flex-col items-center text-center gap-2 mb-10">
          <span className="font-script text-script-lg text-primary leading-none">
            Cerita Perjalanan
          </span>
          <h2 className="font-display text-display-lg-mobile md:text-headline-lg text-ink">
            Kata Wisatawan &amp; Mahasiswa
          </h2>
        </FadeInView>

        <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((item) => (
            <StaggerItem key={item.id} className="h-full">
              <article className="h-full rounded-xl bg-surface-card border border-outline-subtle p-6 shadow-[var(--shadow-coastal)] flex flex-col justify-between gap-5">
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <Quote className="w-6 h-6 text-sky-accent" aria-hidden="true" />
                    <div className="flex items-center gap-0.5" aria-label={`Rating ${item.rating} dari 5`}>
                      {Array.from({ length: item.rating }).map((_, idx) => (
                        <Star
                          key={idx}
                          className="w-3.5 h-3.5 fill-amber-400 text-amber-400"
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                  </div>
                  <p className="font-body text-body-md text-on-surface leading-relaxed">
                    “{item.quote}”
                  </p>
                </div>

                <div className="pt-4 border-t border-outline-subtle">
                  <p className="font-title text-title-md text-ink">{item.name}</p>
                  <p className="font-label text-label-md text-on-surface-muted">{item.role}</p>
                  <p className="font-label text-label-md text-primary mt-1">{item.trip}</p>
                </div>
              </article>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>

      {/* 8. Quote Banner & Triptych Collage (Stitch Opsi 4: Cakrawala Lembut) */}
      <section
        id="panduan"
        className="relative overflow-x-clip bg-gradient-to-b from-surface via-surface-tint to-soft-mist/85 py-16 lg:py-20"
      >
        <div
          className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[760px] h-72 rounded-full bg-surface-card/70 blur-3xl"
          aria-hidden="true"
        />

        <FadeInView className="relative max-w-5xl mx-auto px-6 text-center flex flex-col items-center gap-7">
          <div className="flex items-center justify-center -space-x-4 sm:-space-x-5 pt-1" aria-hidden="true">
            <div className="w-28 sm:w-36 aspect-[4/3] rounded-lg overflow-hidden border-4 border-surface-card shadow-md -rotate-6 bg-surface-card">
              <img src="/images/dest_pink_beach.jpg" alt="" className="w-full h-full object-cover" />
            </div>
            <div className="relative z-10 w-36 sm:w-44 aspect-[4/3] rounded-lg overflow-hidden border-4 border-surface-card shadow-lg -translate-y-2 bg-surface-card">
              <img src="/images/hero_padar_island.jpg" alt="" className="w-full h-full object-cover" />
            </div>
            <div className="w-28 sm:w-36 aspect-[4/3] rounded-lg overflow-hidden border-4 border-surface-card shadow-md rotate-6 bg-surface-card">
              <img src="/images/dest_laguna_weekuri.jpg" alt="" className="w-full h-full object-cover" />
            </div>
          </div>

          <div className="flex flex-col items-center gap-3">
            <span className="font-script text-script-lg text-primary leading-none">
              Pesona Tanah Timur
            </span>
            <blockquote className="font-display text-display-lg-mobile md:text-display-lg text-ink max-w-3xl text-balance">
              “Timur selalu punya cara untuk membuatmu pulang dengan{' '}
              <span className="italic text-primary">cerita baru</span>”
            </blockquote>
          </div>
        </FadeInView>
      </section>

      {/* 9. Wide Parallax CTA Banner */}
      <section className="w-full max-w-7xl mx-auto px-6 py-16">
        <ParallaxSection
          src="/images/hero_padar_island.jpg"
          alt="Panorama gugusan pulau di Taman Nasional Komodo saat pagi hari"
          strength={32}
          scale={1.1}
          mediaClassName="rounded-[24px]"
          overlayClassName="bg-gradient-to-r from-ink/88 via-ink/70 to-primary/45 rounded-[24px]"
          className="rounded-[24px]"
        >
          <FadeInView className="px-8 py-14 md:px-14 md:py-20 flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div className="max-w-xl flex flex-col gap-3">
              <span className="font-script text-2xl text-soft-mist leading-none">
                Mulai Susun Rute
              </span>
              <h2 className="font-display text-headline-lg md:text-[40px] md:leading-[48px] text-white text-balance">
                Sudah siap menjelajahi Nusa Tenggara Timur?
              </h2>
              <p className="font-body text-body-lg text-white/85">
                Bandingkan jadwal open trip terbaru atau simpan destinasi favoritmu ke Wishlist
                untuk dibahas bersama rombongan.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to="/open-trip"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-surface-card text-ink hover:bg-soft-mist px-6 py-3 font-label text-label-lg font-semibold shadow-sm transition-colors duration-150"
              >
                <span>Lihat Jadwal Trip</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                to="/wishlist"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/45 bg-white/10 backdrop-blur-sm text-white hover:bg-white/20 px-6 py-3 font-label text-label-lg font-semibold transition-colors duration-150"
              >
                <span>Buka Wishlist</span>
              </Link>
            </div>
          </FadeInView>
        </ParallaxSection>
      </section>
    </div>
  )
}

export default Home
