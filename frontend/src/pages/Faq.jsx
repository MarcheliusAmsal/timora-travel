import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  ArrowRight,
  ChevronDown,
  HelpCircle,
  RotateCcw,
  Search,
  X,
} from 'lucide-react'
import { FadeInView } from '@/components/motion'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const CINEMATIC_EASE = [0.22, 1, 0.36, 1]

const FAQ_CATEGORIES = [
  { id: 'all', label: 'Semua Topik' },
  { id: 'pemesanan', label: 'Pemesanan' },
  { id: 'jadwal', label: 'Jadwal & Kuota' },
  { id: 'perlengkapan', label: 'Perlengkapan' },
  { id: 'cuaca', label: 'Pembatalan & Cuaca NTT' },
]

const FAQ_GROUPS = [
  {
    id: 'pemesanan',
    title: 'Pemesanan',
    items: [
      {
        id: 'book-solo',
        question: 'Apakah saya bisa mendaftar open trip sendiri (solo traveler)?',
        answer:
          'Bisa. Mayoritas peserta open trip Timora mendaftar 1 orang dan langsung digabungkan ke dalam rombongan berkapasitas 8–14 peserta dengan pengaturan kamar atau kabin sharing yang nyaman.',
      },
      {
        id: 'book-simulasi',
        question: 'Apakah formulir booking di situs ini langsung memotong saldo?',
        answer:
          'Belum. Saat ini halaman booking berfungsi sebagai simulasi antarmuka frontend untuk menyusun rencana peserta, pilihan tanggal, dan estimasi biaya (DP 30% atau Lunas 100%) tanpa pembayaran online langsung.',
      },
      {
        id: 'book-pesawat',
        question: 'Apakah harga paket sudah termasuk tiket pesawat dari kota asal?',
        answer:
          'Belum termasuk. Semua harga paket di Timora dihitung mulai dari titik kumpul di NTT (misalnya Bandara LBJ, ENE, TMC, atau Pelabuhan Tenau) agar lebih fleksibel bagi peserta dari berbagai kota.',
      },
    ],
  },
  {
    id: 'jadwal',
    title: 'Jadwal & Kuota',
    items: [
      {
        id: 'sch-pasti',
        question: 'Apa arti label "Pasti Berangkat" pada jadwal open trip?',
        answer:
          'Paket berlabel Pasti Berangkat tetap dijalankan pada tanggal tersebut tanpa tambahan biaya meskipun jumlah pendaftar belum mencapai kuota maksimal.',
      },
      {
        id: 'sch-penuh',
        question: 'Bagaimana jika jadwal yang saya inginkan berstatus Penuh?',
        answer:
          'Kamu dapat memilih tanggal keberangkatan lain di bulan berikutnya pada halaman Jadwal Open Trip atau menyimpan paket favorit ke Wishlist untuk dipantau kembali.',
      },
      {
        id: 'sch-private',
        question: 'Bisakah mengajukan tanggal khusus untuk rombongan kampus atau kantor?',
        answer:
          'Sangat disarankan menyalin ringkasan rute dan jumlah peserta lewat fitur WhatsApp pada halaman Detail Trip atau Wishlist agar lebih mudah mencocokkan tanggal privat.',
      },
    ],
  },
  {
    id: 'perlengkapan',
    title: 'Perlengkapan',
    items: [
      {
        id: 'gear-snorkeling',
        question: 'Apakah alat snorkeling sudah disediakan pada rute bahari?',
        answer:
          'Ya. Paket sailing Labuan Bajo–Komodo dan island hopping Kepulauan Alor sudah menyertakan masker, snorkel, fin, serta jaket pelampung standar.',
      },
      {
        id: 'gear-pribadi',
        question: 'Apa saja barang pribadi paling penting untuk dibawa ke NTT?',
        answer:
          'Bawa dry bag 10–15L untuk rute laut, sepatu trekking dengan grip kuat untuk Pulau Padar atau Wae Rebo, jaket angin hangat untuk sunrise Kelimutu, tabir surya reef-safe, dan uang tunai secukupnya.',
      },
      {
        id: 'gear-tas',
        question: 'Lebih baik membawa koper atau ransel (backpack)?',
        answer:
          'Untuk sailing kapal phinisi dan perjalanan ke Wae Rebo, ransel lunak atau duffel bag sangat disarankan karena lebih hemat ruang di kabin dan mudah dibawa saat berpindah sekoci.',
      },
    ],
  },
  {
    id: 'cuaca',
    title: 'Pembatalan & Cuaca NTT',
    items: [
      {
        id: 'wx-musim',
        question: 'Kapan bulan paling aman dari ombak besar di perairan NTT?',
        answer:
          'Jendela paling stabil biasanya berlangsung antara April hingga Oktober saat musim kemarau. Pada bulan Desember hingga Februari, angin barat bisa meningkatkan gelombang laut sehingga rute dapat disesuaikan.',
      },
      {
        id: 'wx-syahbandar',
        question: 'Bagaimana jika pelayaran ditunda karena cuaca atau aturan pelabuhan?',
        answer:
          'Keselamatan selalu menjadi prioritas utama. Jika pihak pelabuhan atau syahbandar menutup jalur laut sementara, jadwal rute akan dialihkan ke destinasi darat terdekat atau dijadwalkan ulang sesuai kesepakatan.',
      },
      {
        id: 'wx-reschedule',
        question: 'Apakah saya bisa melakukan reschedule atau pindah tanggal?',
        answer:
          'Sebagai panduan umum, reschedule biasanya dapat diajukan hingga H-14 sebelum keberangkatan. Pastikan mengecek kebijakan resmi operator terkait saat melakukan konfirmasi akhir.',
      },
    ],
  },
]

export function Faq() {
  const shouldReduceMotion = useReducedMotion()
  const [activeCategory, setActiveCategory] = useState('all')
  const [query, setQuery] = useState('')
  const [openId, setOpenId] = useState('book-solo')

  const filteredGroups = useMemo(() => {
    const keyword = query.trim().toLowerCase()
    return FAQ_GROUPS.filter(
      (group) => activeCategory === 'all' || group.id === activeCategory,
    )
      .map((group) => ({
        ...group,
        items: group.items.filter(
          (item) =>
            keyword.length === 0 ||
            item.question.toLowerCase().includes(keyword) ||
            item.answer.toLowerCase().includes(keyword),
        ),
      }))
      .filter((group) => group.items.length > 0)
  }, [activeCategory, query])

  const totalMatches = filteredGroups.reduce(
    (sum, group) => sum + group.items.length,
    0,
  )
  const isFiltering = activeCategory !== 'all' || query.trim().length > 0

  const handleReset = () => {
    setActiveCategory('all')
    setQuery('')
  }

  return (
    <div className="bg-surface overflow-x-clip flex flex-col">
      <section className="bg-surface pt-10 pb-8 md:pt-14 md:pb-10 border-b border-outline-subtle/70">
        <div className="max-w-4xl mx-auto px-6">
          <FadeInView duration={0.45} className="flex flex-col gap-4">
            <Badge variant="mist" className="w-fit px-3.5 py-1.5">
              <HelpCircle className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
              Pusat Bantuan Timora
            </Badge>
            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-ink">
              Pertanyaan yang Sering Diajukan (FAQ)
            </h1>
            <p className="font-body text-body-lg text-on-surface-muted leading-relaxed">
              Rangkuman jawaban ringkas seputar pemesanan, kuota open trip, perlengkapan
              wajib, serta penyesuaian cuaca musiman di Nusa Tenggara Timur.
            </p>
          </FadeInView>
        </div>
      </section>

      <section className="max-w-4xl mx-auto w-full px-6 py-10 md:py-14 flex flex-col gap-8">
        <FadeInView duration={0.4}>
          <div className="rounded-xl bg-surface-card border border-outline-subtle p-4 md:p-5 shadow-[var(--shadow-coastal)] flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1">
                <Search
                  className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Cari pertanyaan: solo, reschedule, snorkeling, cuaca..."
                  aria-label="Cari pertanyaan FAQ"
                  className="w-full rounded-full border border-outline-subtle bg-surface pl-10 pr-9 py-2 font-body text-body-md text-ink placeholder:text-ink-muted/80 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
                {query.trim().length > 0 && (
                  <button
                    type="button"
                    aria-label="Hapus pencarian FAQ"
                    onClick={() => setQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full hover:bg-surface-hover text-ink-muted hover:text-ink flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                <span className="font-label text-label-md text-on-surface-muted tabular-nums">
                  {totalMatches} pertanyaan
                </span>
                {isFiltering && (
                  <Button variant="ghost" size="sm" onClick={handleReset}>
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Reset</span>
                  </Button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-outline-subtle/70">
              {FAQ_CATEGORIES.map((category) => {
                const active = activeCategory === category.id
                return (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => setActiveCategory(category.id)}
                    className={cn(
                      'rounded-full px-3.5 py-1.5 font-label text-label-md border transition-colors cursor-pointer',
                      active
                        ? 'bg-primary text-on-primary border-primary shadow-sm'
                        : 'bg-surface text-ink-muted border-outline-subtle hover:border-primary/40 hover:text-ink',
                    )}
                  >
                    {category.label}
                  </button>
                )
              })}
            </div>
          </div>
        </FadeInView>

        {filteredGroups.length > 0 ? (
          <div className="flex flex-col gap-8">
            {filteredGroups.map((group) => (
              <FadeInView key={group.id} duration={0.45} className="flex flex-col gap-3">
                <h2 className="font-headline text-headline-md text-ink">
                  {group.title}
                </h2>
                <div className="flex flex-col gap-2.5">
                  {group.items.map((item) => {
                    const expanded = openId === item.id
                    return (
                      <div
                        key={item.id}
                        className={cn(
                          'rounded-xl border transition-colors duration-150',
                          expanded
                            ? 'bg-surface-card border-primary/35 shadow-[var(--shadow-coastal)]'
                            : 'bg-surface-card border-outline-subtle',
                        )}
                      >
                        <button
                          type="button"
                          aria-expanded={expanded}
                          onClick={() =>
                            setOpenId((prev) => (prev === item.id ? null : item.id))
                          }
                          className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer"
                        >
                          <span className="font-title text-title-md text-ink">
                            {item.question}
                          </span>
                          <ChevronDown
                            className={cn(
                              'w-5 h-5 text-ink-muted shrink-0 transition-transform duration-200',
                              expanded && 'rotate-180 text-primary',
                            )}
                            aria-hidden="true"
                          />
                        </button>

                        <AnimatePresence initial={false}>
                          {expanded && (
                            <motion.div
                              key={`${item.id}-body`}
                              initial={shouldReduceMotion ? false : { opacity: 0, y: -4 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0 }}
                              transition={{ duration: 0.2, ease: CINEMATIC_EASE }}
                              className="px-5 pb-5 pt-1 border-t border-outline-subtle/70"
                            >
                              <p className="font-body text-body-md text-on-surface-muted leading-relaxed pt-2">
                                {item.answer}
                              </p>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    )
                  })}
                </div>
              </FadeInView>
            ))}
          </div>
        ) : (
          <div className="rounded-xl bg-surface-card border border-outline-subtle p-10 text-center shadow-[var(--shadow-coastal)] flex flex-col items-center gap-3.5">
            <p className="font-headline text-headline-md text-ink">
              Pertanyaan belum ditemukan
            </p>
            <p className="font-body text-body-md text-on-surface-muted max-w-md">
              Coba kata kunci lain atau tampilkan kembali seluruh kategori pertanyaan.
            </p>
            <Button variant="secondary" onClick={handleReset}>
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Reset Pencarian</span>
            </Button>
          </div>
        )}

        <FadeInView duration={0.45}>
          <div className="rounded-xl bg-surface-tint/75 border border-outline-subtle p-6 md:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="flex flex-col gap-1.5">
              <h2 className="font-headline text-headline-md text-ink">
                Masih butuh informasi lebih lanjut?
              </h2>
              <p className="font-body text-body-md text-on-surface-muted">
                Pelajari sumber data rute kami di halaman Tentang atau langsung cek jadwal
                keberangkatan terdekat.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link to="/open-trip">
                <Button>
                  <span>Jadwal Open Trip</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Button>
              </Link>
              <Link to="/tentang">
                <Button variant="secondary">Tentang Timora</Button>
              </Link>
            </div>
          </div>
        </FadeInView>
      </section>
    </div>
  )
}
