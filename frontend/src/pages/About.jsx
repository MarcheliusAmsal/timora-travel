import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  Compass,
  Database,
  Eye,
  HeartHandshake,
  Leaf,
  Lock,
  MapPin,
  ReceiptText,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react'
import {
  FadeInView,
  ParallaxSection,
  StaggerGrid,
  StaggerItem,
} from '@/components/motion'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { destinations } from '@/data/destinations'
import { trips } from '@/data/trips'
import { guides } from '@/data/guides'

const CORE_VALUES = [
  {
    icon: ReceiptText,
    title: 'Estimasi Biaya Transparan',
    description:
      'Setiap paket dan destinasi selalu memisahkan perkiraan biaya lokal dengan tiket pesawat agar mahasiswa maupun wisatawan bisa menyusun anggaran secara realistis.',
  },
  {
    icon: Users,
    title: 'Ramah Pemula & Solo Traveler',
    description:
      'Informasi titik kumpul, durasi, kuota rombongan, dan tingkat kebugaran disusun jelas supaya kamu bisa berangkat sendiri tanpa merasa kewalahan.',
  },
  {
    icon: Leaf,
    title: 'Menjaga Alam & Adat Lokal',
    description:
      'Kami selalu menyertakan catatan etika berkunjung ke desa adat, aturan konservasi taman nasional, serta ajakan menggunakan perlengkapan ramah lingkungan.',
  },
  {
    icon: HeartHandshake,
    title: 'Tanpa Login yang Merepotkan',
    description:
      'Rencanakan perjalanan dengan santai—simpan destinasi dan open trip ke Wishlist langsung di perangkatmu lalu bagikan ke teman perjalanan lewat WhatsApp.',
  },
]

const REGIONS_COVERED = [
  {
    name: 'Flores Barat & TN Komodo',
    gateway: 'Bandara LBJ',
    focus: 'Sailing phinisi, Pulau Padar, Pink Beach, dan trekking komodo.',
    to: '/destinasi/labuan-bajo-komodo',
  },
  {
    name: 'Kelimutu & Ende',
    gateway: 'Bandara ENE',
    focus: 'Sunrise kawah tiga warna, Desa Moni, dan kampung adat Wologai.',
    to: '/destinasi/danau-kelimutu',
  },
  {
    name: 'Flores Tengah & Wae Rebo',
    gateway: 'Bandara LBJ',
    focus: 'Trekking pegunungan Manggarai, Mbaru Niang, dan sawah Cancar.',
    to: '/destinasi/desa-adat-wae-rebo',
  },
  {
    name: 'Sumba Timur & Barat Daya',
    gateway: 'WGP / TMC',
    focus: 'Savana Bukit Warinding, Laguna Weekuri, dan kampung megalitik.',
    to: '/destinasi/bukit-warinding',
  },
  {
    name: 'Kepulauan Alor',
    gateway: 'Bandara ARD',
    focus: 'Snorkeling Taman Laut Pantar, Pulau Kepa, dan tenun Desa Takpala.',
    to: '/destinasi/kepulauan-alor',
  },
  {
    name: 'Kupang & Pulau Rote',
    gateway: 'Bandara KOE',
    focus: 'Pantai Nembrala, Bukit Mando’o, dan kuliner khas ujung selatan.',
    to: '/destinasi/kupang-pulau-rote',
  },
]

const ETHICS_PRINCIPLES = [
  {
    title: 'Hormati Adat & Izin Dokumentasi',
    description:
      'Ikuti arahan tetua adat dan pemandu setempat, kenakan pakaian sopan saat memasuki kampung tradisional, serta selalu minta izin sebelum memotret warga.',
  },
  {
    title: 'Tanpa Sampah & Ramah Terumbu Karang',
    description:
      'Bawa botol minum isi ulang, hindari menyentuh atau menginjak karang saat snorkeling, dan pilih tabir surya berlabel reef-safe untuk menjaga perairan NTT.',
  },
  {
    title: 'Dukung Ekonomi Warga Setempat',
    description:
      'Utamakan kopi lokal, tenun ikat pengrajin, homestay warga, dan pemandu daerah agar perjalananmu memberi manfaat langsung bagi masyarakat pesisir maupun pegunungan.',
  },
]

const REFERENCE_BLOCKS = [
  {
    id: 'sumber-rute',
    icon: Database,
    title: 'Sumber Data Rute & Musim',
    body:
      'Informasi gerbang bandara (LBJ, ENE, TMC, WGP, ARD, KOE), jendela musim terbaik, dan durasi perjalanan disusun dari rangkuman jadwal penyeberangan umum, informasi kawasan taman nasional, serta catatan lapangan wisatawan lokal di NTT.',
  },
  {
    id: 'catatan-harga',
    icon: ReceiptText,
    title: 'Catatan Estimasi Harga',
    body:
      'Seluruh nominal biaya paket dan estimasi anggaran di Timora bersifat referensi per peserta (di luar tiket pesawat dari kota asal). Harga aktual dapat berubah sesuai musim ramai, ketersediaan kapal atau armada, serta pembaruan tarif tiket masuk wisata resmi.',
  },
  {
    id: 'privasi-syarat',
    icon: Lock,
    title: 'Syarat Penggunaan & Privasi Lokal',
    body:
      'Timora dirancang sebagai katalog referensi ringan tanpa kewajiban akun. Daftar pilihan Wishlist disimpan secara lokal di browser perangkatmu (localStorage) sehingga kamu bebas menghapus atau menyalinnya kapan saja tanpa pelacakan data pribadi.',
  },
]

export function About() {
  const stats = [
    { value: `${destinations.length}`, label: 'Destinasi Terkurasi' },
    { value: `${trips.length}`, label: 'Paket Open Trip' },
    { value: `${guides.length}`, label: 'Panduan Lapangan' },
    { value: '6', label: 'Wilayah Utama NTT' },
  ]

  return (
    <div className="bg-surface overflow-x-clip flex flex-col">
      <ParallaxSection
        src="/images/dest_wae_rebo.jpg"
        alt="Rumah adat kerucut Mbaru Niang di Desa Adat Wae Rebo, Manggarai, Flores"
        strength={40}
        scale={1.1}
        mobileStrengthFactor={0}
        className="w-full min-h-[420px] md:min-h-[490px] flex items-end"
        overlay={
          <div
            className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/55 to-ink/30"
            aria-hidden="true"
          />
        }
      >
        <div className="max-w-7xl mx-auto w-full px-6 pt-16 pb-12 md:pb-16 flex flex-col gap-5 text-white">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 font-label text-label-md text-white/85"
          >
            <Link to="/" className="hover:text-white hover:underline">
              Beranda
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-white font-semibold">Tentang Timora</span>
          </nav>

          <FadeInView duration={0.55} className="flex flex-col gap-4 max-w-3xl">
            <Badge
              variant="outline"
              className="w-fit bg-white/15 border-white/30 text-white backdrop-blur-sm px-3.5 py-1.5"
            >
              <Compass className="w-3.5 h-3.5 text-soft-mist" aria-hidden="true" />
              Tentang Kami
            </Badge>

            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-white text-balance">
              Referensi Wisata &amp; Open Trip NTT yang Jujur dan Tenang
            </h1>

            <p className="font-body text-body-lg text-white/90 leading-relaxed max-w-2xl">
              Timora hadir untuk memudahkan mahasiswa dan wisatawan lokal merencanakan
              perjalanan ke Nusa Tenggara Timur—dari Labuan Bajo hingga Alor—dengan informasi
              rute, musim, dan estimasi biaya yang ringkas serta mudah dipahami.
            </p>

            <p className="font-script text-script-lg text-soft-mist">
              “Kenali pulaunya, hormati tradisinya, nikmati setiap perjalanan.”
            </p>
          </FadeInView>
        </div>
      </ParallaxSection>

      <section className="max-w-7xl mx-auto w-full px-6 py-14 md:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <FadeInView direction="right" duration={0.6} className="lg:col-span-6 flex flex-col gap-5">
            <span className="font-label text-label-md uppercase tracking-[0.08em] text-primary font-semibold">
              Latar Belakang
            </span>
            <h2 className="font-headline text-headline-lg text-ink text-balance">
              Berawal dari kebingungan menyusun rencana trip pertama ke timur
            </h2>
            <p className="font-body text-body-lg text-on-surface-muted leading-relaxed">
              Merencanakan perjalanan ke Nusa Tenggara Timur sering terasa rumit karena
              informasi tersebar di banyak tempat: perbedaan bandara transit antar pulau,
              variasi musim hujan dan kering, hingga kisaran biaya yang tidak seragam antara
              sailing dan overland.
            </p>
            <p className="font-body text-body-lg text-on-surface-muted leading-relaxed">
              Timora merangkum referensi destinasi, katalog jadwal open trip, dan panduan
              lapangan dalam satu tampilan editorial yang terang, rapi, dan bebas kebisingan.
              Tujuannya sederhana: membantu kamu membandingkan opsi dengan cepat sebelum
              memutuskan berangkat sendiri maupun bersama teman kampus.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              {stats.map((item) => (
                <div
                  key={item.label}
                  className="rounded-lg bg-surface-card border border-outline-subtle p-4 shadow-[var(--shadow-coastal)]"
                >
                  <p className="font-headline text-headline-md text-primary tabular-nums">
                    {item.value}
                  </p>
                  <p className="font-label text-label-md text-on-surface-muted mt-0.5">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>
          </FadeInView>

          <FadeInView direction="left" duration={0.6} delay={0.08} className="lg:col-span-6">
            <div className="grid grid-cols-12 gap-4 items-stretch">
              <div className="col-span-7 rounded-xl overflow-hidden border border-outline-subtle shadow-[var(--shadow-coastal)] aspect-[4/5] bg-surface-tint">
                <img
                  src="/images/dest_danau_kelimutu.jpg"
                  alt="Tiga kawah vulkanik Danau Kelimutu di Ende, Flores"
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="col-span-5 flex flex-col gap-4">
                <div className="flex-1 rounded-xl overflow-hidden border border-outline-subtle shadow-[var(--shadow-coastal)] min-h-[160px] bg-surface-tint">
                  <img
                    src="/images/dest_pink_beach.jpg"
                    alt="Pantai pasir merah muda Pink Beach di Taman Nasional Komodo"
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="rounded-xl bg-surface-tint border border-outline-subtle p-5 flex flex-col gap-1.5">
                  <Sparkles className="w-5 h-5 text-primary" aria-hidden="true" />
                  <p className="font-title text-title-md text-ink">
                    Kurasi Bernuansa Lokal
                  </p>
                  <p className="font-body text-body-md text-on-surface-muted">
                    Fokus pada keindahan alam, budaya, dan ketenangan tempo perjalanan di NTT.
                  </p>
                </div>
              </div>
            </div>
          </FadeInView>
        </div>
      </section>

      <section className="bg-surface-tint/55 border-y border-outline-subtle py-14 md:py-18">
        <div className="max-w-7xl mx-auto px-6 flex flex-col gap-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <FadeInView duration={0.55}>
              <article className="h-full rounded-xl bg-surface-card border border-outline-subtle p-7 md:p-8 shadow-[var(--shadow-coastal)] flex flex-col gap-3">
                <span className="w-10 h-10 rounded-full bg-soft-mist text-primary flex items-center justify-center">
                  <Eye className="w-5 h-5" aria-hidden="true" />
                </span>
                <h2 className="font-headline text-headline-md text-ink">Visi Kami</h2>
                <p className="font-body text-body-lg text-on-surface-muted leading-relaxed">
                  Menjadi rujukan wisata Nusa Tenggara Timur yang paling mudah diakses,
                  jujur secara informasi, dan membantu menumbuhkan perjalanan domestik yang
                  lebih bertanggung jawab terhadap alam serta masyarakat lokal.
                </p>
              </article>
            </FadeInView>

            <FadeInView duration={0.55} delay={0.08}>
              <article className="h-full rounded-xl bg-surface-card border border-outline-subtle p-7 md:p-8 shadow-[var(--shadow-coastal)] flex flex-col gap-3">
                <span className="w-10 h-10 rounded-full bg-soft-mist text-primary flex items-center justify-center">
                  <Compass className="w-5 h-5" aria-hidden="true" />
                </span>
                <h2 className="font-headline text-headline-md text-ink">Misi Kami</h2>
                <p className="font-body text-body-lg text-on-surface-muted leading-relaxed">
                  Menyajikan katalog destinasi dan jadwal open trip terstruktur, memisahkan
                  fakta lapangan dari ekspektasi berlebihan, serta membuka ruang perencanaan
                  yang praktis bagi siapa saja yang ingin mengenal pesona timur Indonesia.
                </p>
              </article>
            </FadeInView>
          </div>

          <div className="flex flex-col gap-6">
            <FadeInView className="flex flex-col gap-1.5 max-w-2xl">
              <span className="font-label text-label-md uppercase tracking-[0.08em] text-primary font-semibold">
                Nilai Utama
              </span>
              <h2 className="font-headline text-headline-lg text-ink">
                Prinsip yang Kami Pegang
              </h2>
            </FadeInView>

            <StaggerGrid
              staggerDelay={0.07}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
            >
              {CORE_VALUES.map((item) => {
                const Icon = item.icon
                return (
                  <StaggerItem key={item.title}>
                    <article className="h-full rounded-xl bg-surface-card border border-outline-subtle p-6 shadow-[var(--shadow-coastal)] flex flex-col gap-3.5">
                      <span className="w-10 h-10 rounded-full bg-surface-tint text-primary flex items-center justify-center">
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </span>
                      <h3 className="font-title text-title-lg text-ink">{item.title}</h3>
                      <p className="font-body text-body-md text-on-surface-muted leading-relaxed">
                        {item.description}
                      </p>
                    </article>
                  </StaggerItem>
                )
              })}
            </StaggerGrid>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto w-full px-6 py-14 md:py-18 flex flex-col gap-8">
        <FadeInView className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-1.5 max-w-2xl">
            <span className="font-label text-label-md uppercase tracking-[0.08em] text-primary font-semibold">
              Cakupan Wilayah
            </span>
            <h2 className="font-headline text-headline-lg text-ink">
              Enam Kawasan Utama yang Kami Rangkum
            </h2>
          </div>
          <Link
            to="/destinasi"
            className="inline-flex items-center gap-1.5 font-label text-label-lg text-primary hover:underline"
          >
            <span>Lihat Semua Destinasi</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </FadeInView>

        <StaggerGrid
          staggerDelay={0.06}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          {REGIONS_COVERED.map((region) => (
            <StaggerItem key={region.name}>
              <Link
                to={region.to}
                className="group h-full rounded-xl bg-surface-card border border-outline-subtle p-6 shadow-[var(--shadow-coastal)] hover:border-primary/40 transition-colors duration-150 flex flex-col justify-between gap-4"
              >
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-label text-label-md text-primary font-semibold">
                      <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{region.gateway}</span>
                    </span>
                    <ArrowRight
                      className="w-4 h-4 text-ink-muted group-hover:text-primary transition-transform duration-150 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="font-headline text-headline-md text-ink">
                    {region.name}
                  </h3>
                  <p className="font-body text-body-md text-on-surface-muted leading-relaxed">
                    {region.focus}
                  </p>
                </div>
              </Link>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>

      <section className="max-w-7xl mx-auto w-full px-6 pb-14">
        <ParallaxSection
          src="/images/dest_kepulauan_alor.jpg"
          alt="Terumbu karang sehat dan laut biru jernih di Kepulauan Alor"
          strength={28}
          scale={1.08}
          mobileStrengthFactor={0}
          className="rounded-xl overflow-hidden shadow-[var(--shadow-coastal)] border border-outline-subtle"
          overlay={
            <div
              className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/70 to-ink/50"
              aria-hidden="true"
            />
          }
        >
          <div className="px-6 py-12 md:px-12 md:py-16 flex flex-col gap-8 text-white">
            <FadeInView className="flex flex-col gap-2.5 max-w-2xl">
              <Badge
                variant="outline"
                className="w-fit bg-white/15 border-white/30 text-white backdrop-blur-sm"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-soft-mist" aria-hidden="true" />
                Etika Wisata NTT
              </Badge>
              <h2 className="font-headline text-headline-lg text-white">
                Bepergian dengan Rasa Hormat terhadap Alam dan Tuan Rumah
              </h2>
            </FadeInView>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {ETHICS_PRINCIPLES.map((item) => (
                <div
                  key={item.title}
                  className="rounded-lg bg-white/10 backdrop-blur-sm border border-white/20 p-5 flex flex-col gap-2"
                >
                  <h3 className="font-title text-title-md text-white">{item.title}</h3>
                  <p className="font-body text-body-md text-white/88 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </ParallaxSection>
      </section>

      <section
        id="sumber-referensi"
        className="max-w-7xl mx-auto w-full px-6 py-8 md:py-12 flex flex-col gap-8 scroll-mt-24"
      >
        <FadeInView className="flex flex-col gap-1.5 max-w-2xl">
          <span className="font-label text-label-md uppercase tracking-[0.08em] text-primary font-semibold">
            Transparansi Informasi
          </span>
          <h2 className="font-headline text-headline-lg text-ink">
            Sumber Data, Catatan Harga &amp; Kebijakan Privasi
          </h2>
        </FadeInView>

        <StaggerGrid
          staggerDelay={0.07}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          {REFERENCE_BLOCKS.map((block) => {
            const Icon = block.icon
            return (
              <StaggerItem key={block.id}>
                <article className="h-full rounded-xl bg-surface-card border border-outline-subtle p-6 shadow-[var(--shadow-coastal)] flex flex-col gap-3.5">
                  <span className="w-10 h-10 rounded-full bg-soft-mist text-primary flex items-center justify-center">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <h3 className="font-title text-title-lg text-ink">{block.title}</h3>
                  <p className="font-body text-body-md text-on-surface-muted leading-relaxed">
                    {block.body}
                  </p>
                </article>
              </StaggerItem>
            )
          })}
        </StaggerGrid>
      </section>

      <section className="max-w-7xl mx-auto w-full px-6 pt-6 pb-16">
        <FadeInView>
          <div className="rounded-xl bg-surface-tint border border-outline-subtle p-8 md:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="flex flex-col gap-2.5 max-w-2xl">
              <p className="font-script text-script-lg text-primary">
                Mulai rencanakan perjalananmu
              </p>
              <h2 className="font-headline text-headline-lg text-ink">
                Temukan Rute &amp; Jadwal Open Trip yang Paling Cocok
              </h2>
              <p className="font-body text-body-lg text-on-surface-muted">
                Jelajahi destinasi unggulan NTT, cocokkan jadwal keberangkatan terdekat, atau
                baca panduan praktis sebelum mengepak tas.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link to="/open-trip">
                <Button size="lg">
                  <span>Lihat Open Trip</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Button>
              </Link>
              <Link to="/destinasi">
                <Button variant="secondary" size="lg">
                  Destinasi NTT
                </Button>
              </Link>
              <Link to="/panduan">
                <Button variant="outline" size="lg">
                  <BookOpen className="w-4 h-4" aria-hidden="true" />
                  <span>Panduan</span>
                </Button>
              </Link>
            </div>
          </div>
        </FadeInView>
      </section>
    </div>
  )
}
