'use client'

import { usePathname, useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth, useSupabase } from '@/lib/auth-context'
import { getPendingReviewCount } from '@/lib/review-actions'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { BarChart3, Star, Home, Menu, LogOut, MapPin, Lightbulb, Mail } from 'lucide-react'
import { useState, useEffect } from 'react'

export function AdminSidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const { logout, userRole } = useAuth()
  const supabase = useSupabase()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [pendingReviewsCount, setPendingReviewsCount] = useState(0)

  if (userRole !== 'admin') return null

  // Fetch pending count
  useEffect(() => {
    getPendingReviewCount().then(setPendingReviewsCount)
  }, [])

  // Realtime subscription
  useEffect(() => {
    const channel = supabase
      .channel('sidebar-reviews')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'reviews' }, () => {
        getPendingReviewCount().then(setPendingReviewsCount)
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [supabase])

  const navItems = [
    { label: 'Dashboard', href: '/admin', icon: BarChart3 },
    { label: 'Reviews', href: '/admin/reviews', icon: Star, badge: pendingReviewsCount },
    { label: 'Attractions', href: '/admin/attractions', icon: MapPin },
    { label: 'Local Tips', href: '/admin/local-tips', icon: Lightbulb },
    { label: 'Messages', href: '/admin/contacts', icon: Mail },
    { label: 'Property', href: '/admin/property', icon: Home },
  ]

  const handleLogout = () => {
    logout()
    router.push('/')
    setMobileOpen(false)
  }

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-[#0a0a0a] text-white">
      <div className="px-6 py-8 border-b border-white/10">
        <p
          className="text-lg font-light tracking-[0.3em] uppercase text-white"
          style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
        >
          BWH29
        </p>
        <p className="text-[11px] text-white/50 tracking-wider uppercase mt-1">Admin Panel</p>
      </div>

      <nav className="flex-1 py-4 px-3 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 transition-colors ${
                isActive
                  ? 'bg-[#661822] text-white'
                  : 'text-white/60 hover:text-white hover:bg-white/5'
              }`}
            >
              <Icon size={16} />
              <span className="flex-1 text-sm tracking-wide">{item.label}</span>
              {item.badge && item.badge > 0 && (
                <span className="bg-red-600 text-white text-[10px] font-bold min-w-5 h-5 flex items-center justify-center px-1.5">
                  {item.badge}
                </span>
              )}
            </Link>
          )
        })}
      </nav>

      <div className="px-3 py-4 border-t border-white/10">
        <button
          className="flex items-center gap-3 px-4 py-3 w-full text-white/50 hover:text-white hover:bg-white/5 transition-colors"
          onClick={handleLogout}
        >
          <LogOut size={16} />
          <span className="text-sm tracking-wide">Logout</span>
        </button>
      </div>
    </div>
  )

  return (
    <>
      <div className="hidden md:flex fixed left-0 top-20 bottom-0 w-64 flex-col">
        <SidebarContent />
      </div>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetTrigger asChild className="md:hidden">
          <Button variant="ghost" size="icon" className="fixed bottom-4 right-4 z-40 bg-[#661822] text-white hover:bg-[#803137] shadow-lg h-12 w-12 rounded-none">
            <Menu size={20} />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-64 p-0 border-0">
          <SidebarContent />
        </SheetContent>
      </Sheet>
    </>
  )
}
