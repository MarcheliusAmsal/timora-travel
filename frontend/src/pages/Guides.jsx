import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  ArrowRight,
  Calendar,
  Check,
  CheckSquare,
  Clock,
  Compass,
  RotateCcw,
  Search,
  Sparkles,
  Sun,
  Wallet,
  X,
} from 'lucide-react'
import {
  FadeInView,
  ParallaxSection,
  StaggerGrid,
  StaggerItem,
} from '@/components/motion'
import { GuideCard } from '@/components/common/GuideCard'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { guides } from '@/data/guides'
import { cn } from '@/lib/utils'

const CINEMATIC_EASE = [0.22, 1, 0.36, 1]

const CATEGORY_OPTIONS = [
  'Semua',
  'Persiapan & Waktu Terbaik',
  'Transportasi & Rute',
  'Budget & Biaya',
  'Packing List',
  'Kuliner & Budaya Lokal',
]

const CATEGORY_PARAM_MAP = {
  persiapan: 'Persiapan & Waktu Terbaik',
  waktu: 'Persiapan & Waktu Terbaik',
  transportasi: 'Transportasi & Rute',
  rute: 'Transportasi & Rute',
  budget: 'Budget & Biaya',
  biaya: 'Budget & Biaya',
  packing: 'Packing List',
  kuliner: 'Kuliner & Budaya Lokal',
  budaya: 'Kuliner & Budaya Lokal',
}

const SEASONAL_TIPS = [
  {
    icon: Sun,
    title: 'Pilih Jendela Musim Kering',
    meta: 'April – Oktober',
    description:
      'Gelombang laut di Selat Komodo dan Alor cenderung lebih tenang, langit sunrise Kelimutu jernih, dan bukit sabana Sumba perlahan berubah keemasan.',
  },
  {
    icon: Wallet,
    title: 'Pisahkan Bujet Tiket & Darat',
    meta: 'Ramah Mahasiswa',
    description:
      'Pantau tiket pesawat ke LBJ, ENE, TMC, atau ARD lebih awal, lalu gunakan sistem open trip untuk menghemat biaya sewa kapal dan mobil lintas pulau.',
  },
  {
    icon: Compass,
    title: 'Hormati Adat & Konservasi',
    meta: 'Etika Lapangan',
    description:
      'Gunakan tabir surya ramah terumbu karang, bawa pulang sampah pribadi, serta minta izin sebelum memotret warga di desa adat seperti Wae Rebo dan Takpala.',
  },
]

const CHECKLIST_GROUPS = [
  {
    id: 'sailing',
    label: 'Sailing & Pulau',
    items: [
      { id: 'sail-1', label: 'Dry bag 10–15L untuk ponsel dan kamera saat turun sekoci' },
      { id: 'sail-2', label: 'Tabir surya ramah terumbu karang (reef-safe) dan kacamata hitam' },
      { id: 'sail-3', label: 'Sepatu atau sandal trekking dengan grip kuat untuk Pulau Padar' },
      { id: 'sail-4', label: 'Handuk mikrofiber cepat kering dan pakaian renang cadangan' },
      { id: 'sail-5', label: 'Obat anti mabuk laut serta kantong kedap air untuk pakaian basah' },
      { id: 'sail-6', label: 'Topi lebar dan botol minum isi ulang selama di dek kapal' },
    ],
  },
  {
    id: 'gunung',
    label: 'Trekking & Darat',
    items: [
      { id: 'mnt-1', label: 'Jaket tahan angin atau fleece hangat (suhu subuh Kelimutu 10–14°C)' },
      { id: 'mnt-2', label: 'Senter kecil atau headlamp untuk berjalan menuju titik sunrise' },
      { id: 'mnt-3', label: 'Botol minum isi ulang (tumbler) untuk mengurangi plastik sekali pakai' },
      { id: 'mnt-4', label: 'Powerbank berkapasitas besar untuk rute darat lintas kabupaten' },
      { id: 'mnt-5', label: 'Jas hujan ponco ringan sebagai antisipasi gerimis pegunungan' },
      { id: 'mnt-6', label: 'Sepatu trekking anti slip dan kaus kaki panjang cadangan' },
    ],
  },
  {
    id: 'budaya',
    label: 'Umum & Etika',
    items: [
      { id: 'clt-1', label: 'Pakaian sopan menutup bahu dan lutut saat memasuki area upacara' },
      { id: 'clt-2', label: 'Uang tunai pecahan kecil untuk kopi lokal, tenun, dan donasi adat' },
      { id: 'clt-3', label: 'Tas kecil (daypack) 20–30L untuk trekking ringan ke Wae Rebo' },
      { id: 'clt-4', label: 'Salinan KTP digital dan perlengkapan mandi ukuran perjalanan' },
      { id: 'clt-5', label: 'Kantong khusus sampah pribadi selama berada di desa dan jalur hutan' },
      { id: 'clt-6', label: 'Obat pribadi, plester luka, serta tisu basah non-alkohol' },
    ],
  },
]

function resolveCategoryFromParam(rawParam) {
  if (!rawParam) return 'Semua'
  const normalized = rawParam.trim().toLowerCase()
  if (CATEGORY_PARAM_MAP[normalized]) return CATEGORY_PARAM_MAP[normalized]
  const exactMatch = CATEGORY_OPTIONS.find(
    (option) => option.toLowerCase() === normalized,
  )
  return exactMatch || 'Semua'
}

export function Guides() {
  const [searchParams, setSearchParams] = useSearchParams()
  const shouldReduceMotion = useReducedMotion()

  const [activeCategory, setActiveCategory] = useState(() =>
    resolveCategoryFromParam(searchParams.get('kategori')),
  )
  const [query, setQuery] = useState('')
  const [activeChecklistTab, setActiveChecklistTab] = useState('sailing')
  const [checkedIds, setCheckedIds] = useState(() => ['sail-1', 'mnt-1'])

  const featuredGuide = useMemo(
    () => guides.find((item) => item.featured) || guides[0],
    [],
  )

  const handleCategoryChange = (nextCategory) => {
    setActiveCategory(nextCategory)
    const nextParams = new URLSearchParams(searchParams)
    if (nextCategory === 'Semua') {
      nextParams.delete('kategori')
    } else {
      const paramKey = Object.entries(CATEGORY_PARAM_MAP).find(
        ([, val]) => val === nextCategory,
      )?.[0]
      nextParams.set('kategori', paramKey || nextCategory)
    }
    setSearchParams(nextParams, { replace: true })
  }

  const handleResetFilters = () => {
    setActiveCategory('Semua')
    setQuery('')
    const nextParams = new URLSearchParams(searchParams)
    nextParams.delete('kategori')
    setSearchParams(nextParams, { replace: true })
  }

  const isFiltering = activeCategory !== 'Semua' || query.trim().length > 0

  const filteredGuides = useMemo(() => {
    const keyword = query.trim().toLowerCase()
    return guides.filter((guide) => {
      const matchCategory =
        activeCategory === 'Semua' || guide.category === activeCategory
      const matchQuery =
        keyword.length === 0 ||
        guide.title.toLowerCase().includes(keyword) ||
        guide.excerpt.toLowerCase().includes(keyword) ||
        guide.category.toLowerCase().includes(keyword)
      return matchCategory && matchQuery
    })
  }, [activeCategory, query])

  const gridGuides = useMemo(() => {
    if (isFiltering || !featuredGuide) return filteredGuides
    return filteredGuides.filter((item) => item.id !== featuredGuide.id)
  }, [filteredGuides, featuredGuide, isFiltering])

  const activeGroup = useMemo(
    () =>
      CHECKLIST_GROUPS.find((group) => group.id === activeChecklistTab) ||
      CHECKLIST_GROUPS[0],
    [activeChecklistTab],
  )

  const activeCheckedCount = activeGroup.items.filter((item) =>
    checkedIds.includes(item.id),
  ).length
  const checklistProgress =
    activeGroup.items.length > 0
      ? activeCheckedCount / activeGroup.items.length
      : 0

  const toggleCheckItem = (id) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    )
  }

  const resetActiveChecklist = () => {
    const groupIds = new Set(activeGroup.items.map((item) => item.id))
    setCheckedIds((prev) => prev.filter((id) => !groupIds.has(id)))
  }

  return (
    <div className="bg-surface overflow-x-clip flex flex-col">
      <section className="bg-surface pt-10 pb-8 md:pt-14 md:pb-10 border-b border-outline-subtle/70">
        <div className="max-w-7xl mx-auto px-6 flex flex-col gap-5">
          <FadeInView duration={0.5} className="flex flex-col gap-3 max-w-3xl">
            <span className="font-script text-xl md:text-2xl text-primary leading-snug pr-1">
              Bekal sebelum berangkat
            </span>
            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-ink">
              Panduan Wisata NTT
            </h1>

            <p className="font-body text-body-lg text-on-surface-muted leading-relaxed text-pretty">
              Kumpulan catatan perjalanan praktis untuk mahasiswa dan wisatawan lokal—mulai
              dari pilihan musim paling cerah, akses dari bandara, perkiraan bujet di luar
              tiket pesawat, hingga checklist perlengkapan lapangan.
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <Badge variant="soft" className="px-3.5 py-1.5">
                <Sparkles className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                {guides.length} Artikel Terkurasi
              </Badge>
              <Badge variant="outline" className="px-3.5 py-1.5 text-ink">
                <Calendar className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                Diperbarui Desember 2026
              </Badge>
              <Badge variant="outline" className="px-3.5 py-1.5 text-ink">
                <CheckSquare className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                Termasuk Checklist Packing
              </Badge>
            </div>
          </FadeInView>
        </div>
      </section>

      {featuredGuide && !isFiltering && (
        <section className="max-w-7xl mx-auto w-full px-6 pt-8 md:pt-10">
          <FadeInView duration={0.55}>
            <article className="rounded-xl bg-surface-card border border-outline-subtle shadow-[var(--shadow-coastal)] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-7 min-h-[260px] sm:min-h-[320px] lg:min-h-[380px] relative">
                <ParallaxSection
                  src={featuredGuide.image}
                  alt={featuredGuide.imageAlt || featuredGuide.title}
                  strength={24}
                  scale={1.08}
                  mobileStrengthFactor={0}
                  className="w-full h-full min-h-[260px] sm:min-h-[320px] lg:min-h-[380px]"
                  overlay={
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-ink/45 via-transparent to-ink/10"
                      aria-hidden="true"
                    />
                  }
                >
                  <div className="p-5 flex items-start justify-between gap-2">
                    <Badge variant="default" className="shadow-sm">
                      Panduan Utama
                    </Badge>
                  </div>
                </ParallaxSection>
              </div>

              <div className="lg:col-span-5 p-6 sm:p-8 lg:p-9 flex flex-col justify-between gap-6">
                <div className="flex flex-col gap-3.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Badge variant="soft">{featuredGuide.category}</Badge>
                    <span className="inline-flex items-center gap-1.5 font-label text-label-md text-on-surface-muted">
                      <Clock className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                      <span>{featuredGuide.readTime}</span>
                      <span aria-hidden="true">·</span>
                      <span>{featuredGuide.updatedAt}</span>
                    </span>
                  </div>

                  <h2 className="font-headline text-headline-md sm:text-headline-lg text-ink text-balance">
                    {featuredGuide.title}
                  </h2>

                  <p className="font-body text-body-lg text-on-surface-muted leading-relaxed">
                    {featuredGuide.excerpt}
                  </p>
                </div>

                <div className="pt-4 border-t border-outline-subtle flex flex-wrap items-center justify-between gap-3">
                  <Link to={`/panduan/${featuredGuide.slug}`}>
                    <Button>
                      <span>Baca Panduan Utama</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Button>
                  </Link>
                  <a
                    href="#checklist-packing"
                    className="font-label text-label-lg text-primary hover:underline"
                  >
                    Lihat Checklist →
                  </a>
                </div>
              </div>
            </article>
          </FadeInView>
        </section>
      )}

      <section className="max-w-7xl mx-auto w-full px-6 pt-8 pb-14 flex flex-col gap-8">
        <FadeInView duration={0.45}>
          <div className="rounded-xl bg-surface-card border border-outline-subtle p-4 md:p-5 shadow-[var(--shadow-coastal)] flex flex-col gap-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="relative flex-1 max-w-xl">
                <Search
                  className="w-4 h-4 text-ink-muted absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Cari panduan: Kelimutu, budget, packing, Sumba..."
                  aria-label="Cari artikel panduan wisata NTT"
                  className="w-full rounded-full border border-outline-subtle bg-surface pl-11 pr-10 py-2.5 font-body text-body-md text-ink placeholder:text-ink-muted/80 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
                {query.trim().length > 0 && (
                  <button
                    type="button"
                    aria-label="Hapus kata kunci pencarian"
                    onClick={() => setQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full hover:bg-surface-hover text-ink-muted hover:text-ink flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="flex items-center justify-between md:justify-end gap-3">
                <span className="font-label text-label-md text-on-surface-muted tabular-nums">
                  Menampilkan{' '}
                  <strong className="text-ink font-semibold">
                    {filteredGuides.length}
                  </strong>{' '}
                  dari {guides.length} panduan
                </span>
                {isFiltering && (
                  <Button variant="ghost" size="sm" onClick={handleResetFilters}>
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Reset</span>
                  </Button>
                )}
              </div>
            </div>

            <div
              role="tablist"
              aria-label="Filter kategori panduan"
              className="flex flex-wrap items-center gap-2 pt-1 border-t border-outline-subtle/70"
            >
              {CATEGORY_OPTIONS.map((categoryOption) => {
                const isActive = activeCategory === categoryOption
                return (
                  <button
                    key={categoryOption}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleCategoryChange(categoryOption)}
                    className={cn(
                      'rounded-full px-4 py-1.5 font-label text-label-md transition-colors duration-150 cursor-pointer border',
                      isActive
                        ? 'bg-primary text-on-primary border-primary shadow-sm'
                        : 'bg-surface text-ink-muted border-outline-subtle hover:border-primary/40 hover:text-ink hover:bg-surface-hover',
                    )}
                  >
                    {categoryOption}
                  </button>
                )
              })}
            </div>
          </div>
        </FadeInView>

        <AnimatePresence mode="wait">
          {gridGuides.length > 0 ? (
            <motion.div
              key={`${activeCategory}-${query.trim().toLowerCase()}`}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: CINEMATIC_EASE }}
              className="flex flex-col gap-6"
            >
              <div className="flex items-end justify-between gap-4">
                <div className="flex flex-col gap-1">
                  <span className="font-label text-label-md uppercase tracking-[0.08em] text-primary font-semibold">
                    {isFiltering ? 'Hasil Pencarian' : 'Koleksi Artikel'}
                  </span>
                  <h2 className="font-headline text-headline-lg text-ink">
                    {isFiltering
                      ? `Panduan: ${activeCategory}`
                      : 'Catatan Rute, Budget & Budaya'}
                  </h2>
                </div>
              </div>

              <StaggerGrid
                staggerDelay={0.06}
                delayChildren={0.02}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                {gridGuides.map((guide) => (
                  <StaggerItem key={guide.id}>
                    <GuideCard guide={guide} className="h-full" />
                  </StaggerItem>
                ))}
              </StaggerGrid>
            </motion.div>
          ) : (
            <motion.div
              key="guides-empty"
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
                Artikel panduan belum ditemukan
              </h2>
              <p className="font-body text-body-md text-on-surface-muted max-w-md">
                Tidak ada panduan yang cocok dengan kata kunci atau kategori yang dipilih.
                Coba kata kunci lain atau tampilkan semua panduan.
              </p>
              <Button variant="secondary" onClick={handleResetFilters}>
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Reset Filter</span>
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      <section
        id="checklist-packing"
        className="bg-surface-tint/60 border-y border-outline-subtle py-14 md:py-16"
      >
        <div className="max-w-7xl mx-auto px-6 flex flex-col gap-8">
          <FadeInView className="flex flex-col gap-2 max-w-2xl">
            <span className="font-label text-label-md uppercase tracking-[0.08em] text-primary font-semibold">
              Checklist Lapangan Interaktif
            </span>
            <h2 className="font-headline text-headline-lg text-ink">
              Daftar Perlengkapan Sebelum Berangkat
            </h2>
            <p className="font-body text-body-md text-on-surface-muted">
              Tandai barang bawaan sesuai jenis perjalananmu di NTT agar tidak ada
              perlengkapan penting yang tertinggal.
            </p>
          </FadeInView>

          <FadeInView delay={0.05} className="flex flex-col gap-4">
            <div className="flex flex-nowrap items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              {CHECKLIST_GROUPS.map((group) => {
                const active = group.id === activeChecklistTab
                return (
                  <button
                    key={group.id}
                    type="button"
                    onClick={() => setActiveChecklistTab(group.id)}
                    className={cn(
                      'whitespace-nowrap shrink-0 rounded-full px-4 py-2 font-label text-label-md font-semibold transition-colors cursor-pointer border',
                      active
                        ? 'bg-primary text-white border-primary shadow-sm'
                        : 'bg-surface-card text-ink-muted border-outline-subtle hover:border-primary/40 hover:text-ink',
                    )}
                  >
                    {group.label}
                  </button>
                )
              })}
            </div>

            <div className="rounded-3xl bg-surface-card border border-slate-200/80 p-6 md:p-8 shadow-[0_10px_30px_rgba(15,40,75,0.06)] flex flex-col gap-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-col gap-1">
                  <h3 className="font-title text-title-lg text-ink">
                    {activeGroup.label}
                  </h3>
                  <p className="font-label text-label-md text-on-surface-muted tabular-nums">
                    {activeCheckedCount} dari {activeGroup.items.length} perlengkapan siap
                  </p>
                </div>

                <button
                  type="button"
                  onClick={resetActiveChecklist}
                  className="inline-flex items-center gap-1.5 font-label text-label-md text-ink-muted hover:text-primary cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reset Centang</span>
                </button>
              </div>

              <div className="w-full h-2 rounded-full bg-surface-tint overflow-hidden">
                <motion.div
                  aria-hidden="true"
                  className="h-full w-full bg-primary origin-left rounded-full"
                  initial={false}
                  animate={{ scaleX: checklistProgress }}
                  transition={{ duration: 0.25, ease: CINEMATIC_EASE }}
                />
              </div>

              <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {activeGroup.items.map((item) => {
                  const checked = checkedIds.includes(item.id)
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={checked}
                        onClick={() => toggleCheckItem(item.id)}
                        className={cn(
                          'w-full rounded-lg border px-4 py-3.5 flex items-start gap-3 text-left transition-colors duration-150 cursor-pointer',
                          checked
                            ? 'bg-surface-tint/70 border-primary/35'
                            : 'bg-surface border-outline-subtle hover:border-primary/30',
                        )}
                      >
                        <span
                          className={cn(
                            'w-5 h-5 rounded-sm border shrink-0 mt-0.5 flex items-center justify-center transition-colors',
                            checked
                              ? 'bg-primary border-primary text-white'
                              : 'bg-white border-outline',
                          )}
                        >
                          {checked && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                        </span>
                        <span
                          className={cn(
                            'font-body text-body-md transition-colors',
                            checked ? 'text-ink-muted line-through' : 'text-ink',
                          )}
                        >
                          {item.label}
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          </FadeInView>
        </div>
      </section>

      <section className="max-w-7xl mx-auto w-full px-6 py-14 md:py-16 flex flex-col gap-8">
        <FadeInView className="flex flex-col gap-1.5 max-w-2xl">
          <span className="font-label text-label-md uppercase tracking-[0.08em] text-primary font-semibold">
            Ringkasan Cepat
          </span>
          <h2 className="font-headline text-headline-lg text-ink">
            Tips Dasar Sebelum Menjelajah NTT
          </h2>
        </FadeInView>

        <StaggerGrid
          staggerDelay={0.07}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          {SEASONAL_TIPS.map((tip) => {
            const Icon = tip.icon
            return (
              <StaggerItem key={tip.title}>
                <article className="h-full rounded-xl bg-surface-card border border-outline-subtle p-6 shadow-[var(--shadow-coastal)] flex flex-col gap-3.5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="w-10 h-10 rounded-full bg-soft-mist text-primary flex items-center justify-center">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <Badge variant="soft">{tip.meta}</Badge>
                  </div>
                  <h3 className="font-title text-title-lg text-ink">{tip.title}</h3>
                  <p className="font-body text-body-md text-on-surface-muted leading-relaxed">
                    {tip.description}
                  </p>
                </article>
              </StaggerItem>
            )
          })}
        </StaggerGrid>
      </section>

      <section className="max-w-7xl mx-auto w-full px-6 pb-16">
        <ParallaxSection
          src="/images/dest_pulau_padar.jpg"
          alt="Pemandangan bukit sabana dan gugusan laut Pulau Padar"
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
                Siap menyusun perjalanan?
              </p>
              <h2 className="font-headline text-headline-lg text-white">
                Cocokkan Panduan dengan Jadwal Open Trip Terdekat
              </h2>
              <p className="font-body text-body-lg text-white/90">
                Lihat paket keberangkatan mingguan lengkap dengan titik kumpul, sisa kursi,
                dan estimasi biaya yang transparan.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link to="/open-trip">
                <Button size="lg">
                  <span>Lihat Jadwal Open Trip</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Button>
              </Link>
              <Link to="/destinasi">
                <Button
                  size="lg"
                  variant="outline"
                  className="bg-white/25 border-white/75 text-white hover:bg-white hover:text-ink backdrop-blur-sm shadow-sm"
                >
                  Jelajahi Destinasi
                </Button>
              </Link>
            </div>
          </div>
        </ParallaxSection>
      </section>
    </div>
  )
}
