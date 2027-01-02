import { Link } from 'react-router-dom'
import { Globe } from 'lucide-react'
import { TimoraLogo } from '@/components/common/TimoraLogo'

const FOOTER_COLUMNS = [
  {
    title: 'Destinasi',
    links: [
      { label: 'Labuan Bajo', to: '/destinasi/labuan-bajo-komodo' },
      { label: 'Danau Kelimutu', to: '/destinasi/danau-kelimutu' },
      { label: 'Wae Rebo', to: '/destinasi/desa-adat-wae-rebo' },
      { label: 'Adonara', to: '/destinasi/pasir-timbul-meko' },
      { label: 'Kepulauan Alor', to: '/destinasi/kepulauan-alor' },
    ],
  },
  {
    title: 'Open Trip',
    links: [
      { label: 'Jadwal Open Trip', to: '/open-trip' },
      { label: 'Bahari & Sailing', to: '/open-trip?kategori=sailing' },
      { label: 'Daratan & Budaya', to: '/open-trip?kategori=budaya' },
      { label: 'Wishlist Saya', to: '/wishlist' },
    ],
  },
  {
    title: 'Panduan',
    links: [
      { label: 'Panduan Wisata NTT', to: '/panduan' },
      { label: 'Estimasi Budget', to: '/panduan?kategori=budget' },
      { label: 'Musim Terbaik', to: '/panduan/panduan-pertama-kali-labuan-bajo-kelimutu' },
      { label: 'Packing List', to: '/panduan?kategori=packing' },
    ],
  },
  {
    title: 'Timora',
    links: [
      { label: 'Tentang Kami', to: '/tentang' },
      { label: 'FAQ', to: '/faq' },
      { label: 'Syarat & Ketentuan', to: '/syarat-ketentuan' },
      { label: 'Kebijakan Privasi', to: '/kebijakan-privasi' },
    ],
  },
]

function XBrandIcon({ className }) {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M4 4l16 16" />
      <path d="M20 4L4 20" />
    </svg>
  )
}

function InstagramBrandIcon({ className }) {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  )
}

function YoutubeBrandIcon({ className }) {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z" />
      <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" />
    </svg>
  )
}

export function Footer({ variant = 'editorial' }) {
  if (variant === 'compact') {
    return (
      <footer className="w-full border-t border-outline-subtle bg-surface-card print:hidden">
        <div className="max-w-[1160px] mx-auto px-5 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
            <Link to="/" className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg">
              <TimoraLogo iconClassName="w-6 h-6" textClassName="text-[18px]" />
            </Link>
            <span className="text-outline" aria-hidden="true">·</span>
            <p className="font-label text-label-md text-ink-muted">
              © 2027 Timora — Referensi Wisata Lokal NTT.
            </p>
          </div>

          <nav aria-label="Tautan Bantuan" className="flex flex-wrap items-center gap-5 font-label text-label-md text-ink-muted">
            <Link to="/syarat-ketentuan" className="hover:text-primary transition-colors">
              Syarat &amp; Ketentuan
            </Link>
            <Link to="/kebijakan-privasi" className="hover:text-primary transition-colors">
              Kebijakan Privasi
            </Link>
            <Link to="/faq" className="hover:text-primary transition-colors">
              Bantuan &amp; FAQ
            </Link>
          </nav>
        </div>
      </footer>
    )
  }

  return (
    <footer
      id="tentang"
      className="relative w-full min-h-[600px] sm:min-h-[680px] max-h-[760px] overflow-hidden bg-surface flex flex-col justify-between"
    >
      {/* Full-bleed Bukit Warinding savanna backdrop */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[66%] z-0">
        <img
          src="/images/dest_bukit_warinding.jpg"
          alt="Perbukitan savana hijau bergelombang Bukit Warinding, Sumba Timur, Nusa Tenggara Timur"
          className="w-full h-full object-cover object-center"
        />
        <div
          className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-surface via-surface/65 to-transparent"
          aria-hidden="true"
        />
        <div
          className="absolute inset-x-0 top-10 h-36 bg-gradient-to-b from-transparent via-sky-accent/30 to-transparent"
          aria-hidden="true"
        />
      </div>

      {/* Top area: airy minimalist editorial columns */}
      <div className="relative z-30 w-full max-w-7xl mx-auto px-6 pt-12 pb-2">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4 flex flex-col gap-3.5">
            <Link
              to="/"
              className="w-fit focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg"
            >
              <TimoraLogo textClassName="text-headline-md tracking-tight" />
            </Link>

            <p className="font-body text-body-md text-on-surface-muted max-w-xs leading-relaxed">
              Referensi open trip terkurasi di Nusa Tenggara Timur untuk mahasiswa &amp; wisatawan.
            </p>

            <div className="flex items-center gap-3.5 pt-0.5 text-on-surface">
              <a
                href="#x"
                aria-label="X"
                className="text-on-surface hover:text-primary transition-colors duration-150 ease-out"
              >
                <XBrandIcon />
              </a>
              <a
                href="#instagram"
                aria-label="Instagram"
                className="text-on-surface hover:text-primary transition-colors duration-150 ease-out"
              >
                <InstagramBrandIcon />
              </a>
              <a
                href="#youtube"
                aria-label="YouTube"
                className="text-on-surface hover:text-primary transition-colors duration-150 ease-out"
              >
                <YoutubeBrandIcon />
              </a>
              <a
                href="#globe"
                aria-label="Situs Web"
                className="text-on-surface hover:text-primary transition-colors duration-150 ease-out"
              >
                <Globe className="w-[15px] h-[15px]" strokeWidth={1.8} aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-6">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.title} className="flex flex-col gap-2">
                <h3 className="font-title text-[14px] font-semibold text-on-surface">
                  {col.title}
                </h3>
                {col.links.map((link) => (
                  <Link
                    key={link.label}
                    to={link.to}
                    className="font-body text-body-md text-on-surface-muted hover:text-primary transition-colors duration-150"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            ))}
          </div>
        </div>

        <p className="mt-6 text-center font-label text-label-md text-on-surface-muted">
          © 2027 Timora — Referensi Wisata Lokal NTT.
        </p>
      </div>

      {/* Bottom centerpiece: giant edge-to-edge TIMORA watermark softly fading into Bukit Warinding */}
      <div className="relative w-full h-[260px] sm:h-[380px] lg:h-[420px] overflow-hidden mt-auto">
        <div className="absolute inset-x-0 bottom-[38%] sm:bottom-[44%] z-10 flex justify-center items-end pointer-events-none select-none px-2">
          <span className="timora-watermark-mask font-black uppercase text-surface-card tracking-[-0.03em] leading-[0.82] text-[22vw] lg:text-[275px] w-full text-center drop-shadow-sm">
            TIMORA
          </span>
        </div>
      </div>
    </footer>
  )
}
