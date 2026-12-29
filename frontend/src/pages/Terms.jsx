import { Link, useLocation } from 'react-router-dom'
import { ArrowRight, FileText, Lock, ShieldCheck } from 'lucide-react'
import { FadeInView } from '@/components/motion'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const TERMS_SECTIONS = [
  {
    id: 'ruang-lingkup',
    title: '1. Ruang Lingkup Layanan Referensi',
    paragraphs: [
      'Timora merupakan platform referensi wisata dan katalog simulasi open trip Nusa Tenggara Timur. Seluruh informasi rute, rekomendasi musim terbaik, dan daftar fasilitas disusun untuk membantu perencanaan awal perjalanan mahasiswa maupun wisatawan lokal.',
    ],
  },
  {
    id: 'estimasi-harga',
    title: '2. Estimasi Harga & Ketersediaan Jadwal',
    paragraphs: [
      'Nominal harga yang ditampilkan di setiap paket dan halaman destinasi bersifat estimasi per peserta (di luar tiket pesawat dari kota asal). Tarif akhir serta ketersediaan kursi dapat berubah mengikuti musim liburan, ketersediaan kapal atau armada lokal, dan kebijakan tiket masuk kawasan konservasi.',
    ],
  },
  {
    id: 'simulasi-booking',
    title: '3. Status Formulir Booking Sementara',
    paragraphs: [
      'Formulir booking di halaman /booking dan kode booking #TMR-2027-XXXX saat ini bersifat simulasi antarmuka frontend. Tidak ada pemrosesan pembayaran online atau penguncian kursi asli yang dilakukan pada tahap ini.',
    ],
  },
  {
    id: 'etika-perjalanan',
    title: '4. Etika Wisata & Keselamatan',
    paragraphs: [
      'Peserta wisata di kawasan NTT diharapkan mematuhi arahan pemandu lokal, ranger taman nasional, serta aturan adat setempat (seperti di Wae Rebo, Wologai, Ratenggaro, dan Takpala), menjaga kebersihan lingkungan, serta menggunakan tabir surya ramah terumbu karang.',
    ],
  },
]

const PRIVACY_SECTIONS = [
  {
    id: 'tanpa-akun',
    title: '1. Tanpa Kewajiban Login',
    paragraphs: [
      'Kamu dapat menjelajahi seluruh katalog destinasi, membaca panduan lapangan, dan menyimpan item favorit tanpa perlu membuat akun atau menyerahkan data pribadi ke server eksternal.',
    ],
  },
  {
    id: 'penyimpanan-lokal',
    title: '2. Penggunaan Penyimpanan Lokal (localStorage)',
    paragraphs: [
      'Beberapa fitur interaktif menyimpan preferensi langsung di browser perangkatmu: daftar Wishlist menggunakan key "timora_wishlist_ids" dan status centang persiapan pada artikel panduan menggunakan key "timora_guide_checklist_v1". Data tersebut hanya tersimpan di perangkatmu dan dapat dihapus kapan saja.',
    ],
  },
  {
    id: 'formulir-simulasi',
    title: '3. Data pada Formulir Booking Simulasi',
    paragraphs: [
      'Informasi nama, email, nomor WhatsApp, dan catatan khusus yang kamu isi di formulir booking simulasi hanya diproses sementara di memori halaman browser untuk menampilkan ringkasan pemesanan dan menyalin teks WhatsApp. Data tidak dikirim ke basis data pihak ketiga.',
    ],
  },
  {
    id: 'kontrol-pengguna',
    title: '4. Kontrol Data oleh Pengguna',
    paragraphs: [
      'Kamu dapat menghapus seluruh daftar Wishlist melalui tombol Kosongkan di halaman /wishlist atau mereset checklist langsung dari halaman artikel panduan terkait.',
    ],
  },
]

export function Terms({ mode }) {
  const { pathname } = useLocation()
  const isPrivacy = mode === 'privacy' || pathname === '/kebijakan-privasi'
  const activeSections = isPrivacy ? PRIVACY_SECTIONS : TERMS_SECTIONS

  return (
    <div className="bg-surface overflow-x-clip flex flex-col">
      <section className="bg-surface pt-10 pb-8 md:pt-14 md:pb-10 border-b border-outline-subtle/70">
        <div className="max-w-5xl mx-auto px-6 flex flex-col gap-5">
          <FadeInView duration={0.45} className="flex flex-col gap-4 max-w-3xl">
            <Badge variant="mist" className="w-fit px-3.5 py-1.5">
              {isPrivacy ? (
                <Lock className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
              ) : (
                <FileText className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
              )}
              Dokumen Informasi Timora
            </Badge>
            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-ink">
              {isPrivacy ? 'Kebijakan Privasi' : 'Syarat & Ketentuan'}
            </h1>
            <p className="font-body text-body-lg text-on-surface-muted leading-relaxed">
              {isPrivacy
                ? 'Penjelasan ringkas mengenai cara Timora menjaga privasi dan menggunakan penyimpanan lokal pada browser perangkatmu.'
                : 'Ketentuan penggunaan katalog referensi wisata, estimasi biaya, dan etika perjalanan bersama Timora.'}
            </p>
          </FadeInView>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Link
              to="/syarat-ketentuan"
              className={cn(
                'rounded-full px-4 py-2 font-label text-label-md font-semibold border transition-colors',
                !isPrivacy
                  ? 'bg-primary text-on-primary border-primary shadow-sm'
                  : 'bg-surface-card text-ink-muted border-outline-subtle hover:border-primary/40 hover:text-ink',
              )}
            >
              Syarat &amp; Ketentuan
            </Link>
            <Link
              to="/kebijakan-privasi"
              className={cn(
                'rounded-full px-4 py-2 font-label text-label-md font-semibold border transition-colors',
                isPrivacy
                  ? 'bg-primary text-on-primary border-primary shadow-sm'
                  : 'bg-surface-card text-ink-muted border-outline-subtle hover:border-primary/40 hover:text-ink',
              )}
            >
              Kebijakan Privasi
            </Link>
          </div>
        </div>
      </section>

      <section className="max-w-5xl mx-auto w-full px-6 py-10 md:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 flex flex-col gap-6">
            <FadeInView duration={0.45}>
              <article className="rounded-xl bg-surface-card border border-outline-subtle p-6 sm:p-8 md:p-10 shadow-[var(--shadow-coastal)] flex flex-col gap-8">
                {activeSections.map((section) => (
                  <section
                    key={section.id}
                    id={section.id}
                    className="flex flex-col gap-3 max-w-[68ch] scroll-mt-24"
                  >
                    <h2 className="font-headline text-headline-md text-ink">
                      {section.title}
                    </h2>
                    {section.paragraphs.map((text) => (
                      <p
                        key={text}
                        className="font-body text-body-lg text-on-surface-muted leading-[1.78]"
                      >
                        {text}
                      </p>
                    ))}
                  </section>
                ))}

                <div className="pt-5 border-t border-outline-subtle flex flex-wrap items-center justify-between gap-3 font-label text-label-md text-on-surface-muted">
                  <span>Pembaruan terakhir: Desember 2026</span>
                  <Link to="/tentang#sumber-referensi" className="text-primary hover:underline">
                    Lihat Sumber Referensi →
                  </Link>
                </div>
              </article>
            </FadeInView>
          </div>

          <aside className="lg:col-span-4 lg:sticky lg:top-[92px] flex flex-col gap-4">
            <div className="rounded-xl bg-surface-card border border-outline-subtle p-6 shadow-[var(--shadow-coastal)] flex flex-col gap-3">
              <div className="flex items-center gap-2 text-primary font-label text-label-md font-semibold">
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>Bagian Dokumen</span>
              </div>
              <nav aria-label="Navigasi dokumen" className="flex flex-col gap-1">
                {activeSections.map((section) => (
                  <a
                    key={section.id}
                    href={`#${section.id}`}
                    className="rounded-md px-3 py-2 font-body text-body-md text-on-surface-muted hover:text-primary hover:bg-surface-hover transition-colors"
                  >
                    {section.title}
                  </a>
                ))}
              </nav>
            </div>

            <div className="rounded-xl bg-surface-tint/70 border border-outline-subtle p-6 flex flex-col gap-3">
              <p className="font-title text-title-md text-ink">Punya pertanyaan lain?</p>
              <p className="font-body text-body-md text-on-surface-muted">
                Temukan jawaban singkat mengenai jadwal, kuota, dan perlengkapan di halaman
                FAQ.
              </p>
              <Link to="/faq">
                <Button className="w-full">
                  <span>Buka Halaman FAQ</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Button>
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </div>
  )
}
