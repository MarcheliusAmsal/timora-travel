import { Outlet, useLocation } from 'react-router-dom'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { ScrollProgress } from '@/components/motion'

export function MainLayout() {
  const { pathname } = useLocation()
  const footerVariant = pathname.startsWith('/booking') ? 'compact' : 'editorial'

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <ScrollProgress />
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer variant={footerVariant} />
    </div>
  )
}
