import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { ChevronDown, ChevronUp, Heart, Menu, X } from 'lucide-react'
import { TimoraLogo } from '@/components/common/TimoraLogo'
import { useWishlist } from '@/context/WishlistContext'
import { cn } from '@/lib/utils'

const DESTINASI_MENU = [
  { label: 'Semua Destinasi', to: '/destinasi' },
  { label: 'Danau Kelimutu', to: '/destinasi/danau-kelimutu' },
  { label: 'Flores & Komodo', to: '/destinasi/labuan-bajo-komodo' },
  { label: 'Sumba & Alor', to: '/destinasi?wilayah=sumba' },
  { label: 'Kupang & Rote', to: '/destinasi?wilayah=kupang-rote' },
]

export function Navbar({ wishlistCount }) {
  const wishlist = useWishlist()
  const count = typeof wishlistCount === 'number' ? wishlistCount : wishlist.wishlistCount
  const { pathname } = useLocation()
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [mobileDestOpen, setMobileDestOpen] = useState(true)
  const [scrolled, setScrolled] = useState(false)
  const dropdownRef = useRef(null)

  const isDestinasiActive = pathname.startsWith('/destinasi')
  const isOpenTripActive = pathname.startsWith('/open-trip') || pathname.startsWith('/booking')
  const isPanduanActive = pathname.startsWith('/panduan')

  const closeMenus = () => {
    setDropdownOpen(false)
    setMobileOpen(false)
  }

  useEffect(() => {
    function handleOutsideClick(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false)
      }
    }
    function handleEscape(event) {
      if (event.key === 'Escape') {
        setDropdownOpen(false)
        setMobileOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutsideClick)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [])

  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 40
      setScrolled((prev) => (prev === next ? prev : next))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const desktopLinkClass = (active) =>
    cn(
      'h-full inline-flex items-center text-[14.5px] transition-colors duration-150 ease-out border-b-2',
      active
        ? 'font-semibold text-ink border-primary'
        : 'font-medium text-ink-muted hover:text-ink border-transparent hover:border-primary/30',
    )

  return (
    <header className={cn('timora-navbar sticky top-0 z-50 w-full', scrolled && 'timora-navbar--scrolled')}>
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-[60px] md:h-[68px] flex items-center justify-between gap-6">
        <Link
          to="/"
          onClick={closeMenus}
          className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg py-1"
          aria-label="Timora — Beranda"
        >
          <TimoraLogo />
        </Link>

        <nav aria-label="Navigasi Utama" className="hidden md:flex items-center h-full gap-10">
          <NavLink to="/" end className={({ isActive }) => desktopLinkClass(isActive)}>
            Beranda
          </NavLink>

          <div ref={dropdownRef} className="relative h-full flex items-center">
            <button
              type="button"
              aria-expanded={dropdownOpen}
              aria-haspopup="true"
              onClick={() => setDropdownOpen((prev) => !prev)}
              className={cn(desktopLinkClass(isDestinasiActive), 'gap-1.5 cursor-pointer')}
            >
              <span>Destinasi</span>
              <ChevronDown
                className={cn(
                  'w-3.5 h-3.5 transition-transform duration-150 ease-out',
                  dropdownOpen && 'rotate-180',
                )}
                aria-hidden="true"
              />
            </button>

            {dropdownOpen && (
              <div className="absolute left-0 top-full mt-2 w-52 rounded-xl bg-white/95 backdrop-blur-md border border-primary/15 shadow-lg py-2 z-50">
                {DESTINASI_MENU.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={closeMenus}
                    className="block px-4 py-2 text-[13.5px] font-medium text-ink hover:bg-surface-hover hover:text-primary transition-colors duration-150"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link to="/open-trip" className={desktopLinkClass(isOpenTripActive)}>
            Open Trip
          </Link>

          <Link to="/panduan" className={desktopLinkClass(isPanduanActive)}>
            Panduan
          </Link>
        </nav>

        <div className="flex items-center gap-3.5 shrink-0">
          <Link
            to="/wishlist"
            aria-label={`Wishlist (${count} item tersimpan)`}
            className="relative inline-flex items-center justify-center w-10 h-10 rounded-full border border-ink-muted/25 bg-white/50 text-ink hover:border-primary hover:text-primary transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <Heart className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
            <span
              role="status"
              className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-primary text-white text-[11px] font-semibold leading-[18px] text-center shadow-sm tabular-nums"
            >
              {count}
            </span>
          </Link>

          <span className="hidden md:block h-5 w-px bg-primary/15" aria-hidden="true" />

          <Link
            to="/open-trip"
            className="hidden md:inline-flex items-center justify-center rounded-full bg-primary hover:bg-primary-hover text-white text-[14px] font-semibold px-6 py-2.5 shadow-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            Cari Trip
          </Link>

          <button
            type="button"
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-ink-muted/25 bg-white/50 text-ink hover:bg-white transition-colors duration-150 cursor-pointer"
          >
            {mobileOpen ? (
              <X className="w-5 h-5" strokeWidth={1.85} aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" strokeWidth={1.85} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile slide-down drawer matching Timora — Mobile Beranda & Menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-primary/10 bg-white/95 backdrop-blur-md shadow-lg">
          <div className="max-w-[1200px] mx-auto px-5 py-4 flex flex-col gap-1">
            <NavLink
              to="/"
              end
              onClick={closeMenus}
              className={({ isActive }) =>
                cn(
                  'px-3 py-2.5 rounded-lg text-[14.5px] transition-colors',
                  isActive
                    ? 'font-semibold text-ink bg-surface-hover/70 border-l-2 border-primary'
                    : 'font-medium text-ink-muted hover:text-ink hover:bg-surface-hover/50',
                )
              }
            >
              Beranda
            </NavLink>

            <div>
              <button
                type="button"
                aria-expanded={mobileDestOpen}
                onClick={() => setMobileDestOpen((prev) => !prev)}
                className={cn(
                  'w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-[14.5px] transition-colors cursor-pointer',
                  isDestinasiActive
                    ? 'font-semibold text-ink bg-surface-hover/70 border-l-2 border-primary'
                    : 'font-medium text-ink-muted hover:text-ink hover:bg-surface-hover/50',
                )}
              >
                <span>Destinasi</span>
                {mobileDestOpen ? (
                  <ChevronUp className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <ChevronDown className="w-4 h-4" aria-hidden="true" />
                )}
              </button>

              {mobileDestOpen && (
                <div className="pl-4 mt-1 flex flex-col gap-0.5">
                  {DESTINASI_MENU.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={closeMenus}
                      className="px-3 py-2 rounded-lg text-[13.5px] font-medium text-ink-muted hover:text-primary hover:bg-surface-hover/60 transition-colors"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link
              to="/open-trip"
              onClick={closeMenus}
              className={cn(
                'px-3 py-2.5 rounded-lg text-[14.5px] transition-colors',
                isOpenTripActive
                  ? 'font-semibold text-ink bg-surface-hover/70 border-l-2 border-primary'
                  : 'font-medium text-ink-muted hover:text-ink hover:bg-surface-hover/50',
              )}
            >
              Open Trip
            </Link>

            <Link
              to="/panduan"
              onClick={closeMenus}
              className={cn(
                'px-3 py-2.5 rounded-lg text-[14.5px] transition-colors',
                isPanduanActive
                  ? 'font-semibold text-ink bg-surface-hover/70 border-l-2 border-primary'
                  : 'font-medium text-ink-muted hover:text-ink hover:bg-surface-hover/50',
              )}
            >
              Panduan
            </Link>

            <div className="pt-3 mt-1 border-t border-primary/10">
              <Link
                to="/open-trip"
                onClick={closeMenus}
                className="w-full inline-flex items-center justify-center rounded-full bg-primary hover:bg-primary-hover text-white text-[14px] font-semibold px-5 py-2.5 transition-colors"
              >
                Cari Trip
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
