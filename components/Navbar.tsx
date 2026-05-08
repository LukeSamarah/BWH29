'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import { useAuth, useSupabase } from '@/lib/auth-context'
import { useTranslation } from '@/lib/i18n'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { getPendingReviewCount } from '@/lib/review-actions'
import { Lock, Settings, LogOut, Menu } from 'lucide-react'
import type { Locale } from '@/lib/i18n'
import { Logo3D } from './Logo3D'

export function Navbar() {
  const { isLoggedIn, userRole, userEmail, logout } = useAuth()
  const supabase = useSupabase()
  const router = useRouter()
  const pathname = usePathname()
  const { locale, setLocale, t } = useTranslation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [pendingReviewsCount, setPendingReviewsCount] = useState(0)
  const [scrolled, setScrolled] = useState(false)

  // Pages that always get a solid white navbar (no hero image)
  const solidNavPages = ['/impressum', '/datenschutz', '/agb', '/guest', '/admin', '/login', '/setup']
  const hasSolidNav = solidNavPages.some((p) => pathname === p || pathname.startsWith(p + '/'))

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    if (isLoggedIn && userRole === 'admin') {
      getPendingReviewCount().then(setPendingReviewsCount)
    }
  }, [isLoggedIn, userRole])

  useEffect(() => {
    if (!isLoggedIn || userRole !== 'admin') return
    const channel = supabase
      .channel('navbar-reviews')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'reviews' }, () => {
        getPendingReviewCount().then(setPendingReviewsCount)
      })
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [isLoggedIn, userRole, supabase])

  const navLinks = [
    { href: '/', label: t('nav.home') },
    { href: '/apartment', label: t('nav.apartment') },
    { href: '/attractions', label: t('nav.attractions') },
  ]

  const navLinksRight = [
    { href: '/reviews', label: t('nav.reviews') },
    { href: '/booking', label: t('nav.booking') },
    { href: '/contact', label: t('nav.contact') },
  ]

  const handleLogout = () => {
    logout()
    router.push('/')
  }

  const languages: { code: Locale; label: string }[] = [
    { code: 'de', label: 'DE' },
    { code: 'en', label: 'EN' },
    { code: 'nl', label: 'NL' },
  ]

  const isLight = !hasSolidNav && !scrolled
  const textColor = isLight ? 'text-white/90 hover:text-white' : 'text-gray-600 hover:text-[#661822]'
  const activeColor = isLight ? 'text-white' : 'text-[#661822]'

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${isLight
        ? 'bg-transparent'
        : 'bg-white/97 backdrop-blur-md border-b border-gray-100 shadow-[0_1px_20px_rgba(0,0,0,0.06)]'
        }`}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <div className="flex items-center justify-between h-20 md:h-24">

          {/* ── Left Nav Links (desktop) ── */}
          <div className="hidden md:flex items-center gap-0 flex-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`relative px-4 py-2 text-[11px] font-medium tracking-[0.2em] uppercase transition-colors duration-200 ${pathname === link.href ? activeColor : textColor
                  }`}
              >
                {link.label}
                {pathname === link.href && (
                  <span className={`absolute bottom-0 left-1/2 -translate-x-1/2 w-4 h-px ${isLight ? 'bg-white' : 'bg-[#661822]'}`} />
                )}
              </Link>
            ))}
            {isLoggedIn && (
              <Link
                href="/guest"
                className={`relative px-4 py-2 text-[11px] font-medium tracking-[0.2em] uppercase transition-colors duration-200 flex items-center gap-1.5 ${pathname === '/guest' ? activeColor : textColor}`}
              >
                <Lock size={12} />
                {t('nav.guestInfo')}
                {pathname === '/guest' && (
                  <span className={`absolute bottom-0 left-1/2 -translate-x-1/2 w-4 h-px ${isLight ? 'bg-white' : 'bg-[#661822]'}`} />
                )}
              </Link>
            )}
          </div>

          {/* ── Center Logo ── */}
          <Link
            href="/"
            className="stag-logo flex flex-col items-center justify-center transition-opacity duration-200 hover:opacity-75 mx-auto md:mx-0"
            aria-label="BWH29 – Startseite"
          >
            <Logo3D
              isLight={isLight}
              className="md:scale-110"
            />
          </Link>

          {/* ── Right: Nav Links + Lang + Auth (desktop) ── */}
          <div className="hidden md:flex items-center gap-0 flex-1 justify-end">
            {isLoggedIn && userRole === 'admin' && (
              <Link
                href="/admin"
                className={`relative px-4 py-2 text-[11px] font-medium tracking-[0.2em] uppercase transition-colors duration-200 flex items-center gap-1.5 ${pathname.startsWith('/admin') ? activeColor : textColor}`}
              >
                <Settings size={12} />
                {t('nav.admin')}
                {pendingReviewsCount > 0 && (
                  <span className="absolute -top-1 -right-2 inline-flex items-center justify-center min-w-4 h-4 px-1 text-[9px] font-bold text-white bg-red-600 rounded-full">
                    {pendingReviewsCount}
                  </span>
                )}
              </Link>
            )}
            {navLinksRight.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`relative px-4 py-2 text-[11px] font-medium tracking-[0.2em] uppercase transition-colors duration-200 ${pathname === link.href ? activeColor : textColor
                  }`}
              >
                {link.label}
                {pathname === link.href && (
                  <span className={`absolute bottom-0 left-1/2 -translate-x-1/2 w-4 h-px ${isLight ? 'bg-white' : 'bg-[#661822]'}`} />
                )}
              </Link>
            ))}

            {/* Language Switcher */}
            <div className={`flex items-center gap-0.5 ml-4 pl-4 border-l ${isLight ? 'border-white/20' : 'border-gray-200'}`}>
              {languages.map((lang, idx) => (
                <span key={lang.code} className="flex items-center">
                  <button
                    onClick={() => setLocale(lang.code)}
                    className={`px-1.5 py-0.5 text-[11px] font-medium tracking-widest uppercase transition-all ${locale === lang.code
                      ? isLight
                        ? 'text-white'
                        : 'text-[#661822]'
                      : isLight
                        ? 'text-white/50 hover:text-white/80'
                        : 'text-gray-300 hover:text-gray-500'
                      }`}
                  >
                    {lang.label}
                  </button>
                  {idx < languages.length - 1 && (
                    <span className={`text-[11px] ${isLight ? 'text-white/30' : 'text-gray-300'}`}>·</span>
                  )}
                </span>
              ))}
            </div>

            {/* Auth */}
            <div className="ml-4">
              {isLoggedIn ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="rounded-full h-8 w-8">
                      <Avatar className="h-7 w-7">
                        <AvatarFallback
                          className={
                            isLight
                              ? 'bg-white/15 text-white text-[11px] font-medium'
                              : 'bg-[#661822]/10 text-[#661822] text-[11px] font-medium'
                          }
                        >
                          {userRole === 'admin' ? 'A' : 'G'}
                        </AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-52">
                    {userRole === 'guest' && (
                      <>
                        <DropdownMenuLabel className="text-xs text-gray-500 font-normal">
                          {userEmail || 'Guest'}
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                      </>
                    )}
                    {userRole === 'admin' && (
                      <>
                        <DropdownMenuLabel className="flex items-center gap-2 text-xs">
                          <Settings size={12} />
                          Admin Panel
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                      </>
                    )}
                    <DropdownMenuItem onClick={handleLogout}>
                      <LogOut className="mr-2 h-4 w-4" />
                      <span>{t('nav.logout')}</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Link href="/login">
                  <Button
                    variant="outline"
                    size="sm"
                    className={
                      isLight
                        ? 'border-white/30 text-white/90 hover:bg-white/10 hover:text-white bg-transparent text-[11px] tracking-widest uppercase h-8 px-4 rounded-none'
                        : 'border-[#661822]/25 text-[#661822] hover:bg-[#661822] hover:text-white bg-transparent text-[11px] tracking-widest uppercase h-8 px-4 rounded-none'
                    }
                  >
                    {t('nav.login')}
                  </Button>
                </Link>
              )}
            </div>
          </div>

          {/* ── Mobile Menu Button ── */}
          <div className="md:hidden absolute right-6">
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className={`h-10 w-10 ${isLight ? 'text-white hover:bg-white/10' : 'text-gray-800 hover:bg-gray-100'}`}
                >
                  <Menu size={22} />
                </Button>
              </SheetTrigger>
              <SheetContent side="top" className="bg-[#F2F0EF] border-b border-gray-200">
                <SheetHeader className="border-b border-gray-200 pb-5">
                  <SheetTitle className="flex flex-col items-center justify-center gap-1 pt-2 pb-1">
                    <Logo3D isLight={false} />
                    <span
                      className="text-[13px] font-light tracking-[0.4em] uppercase text-gray-800"
                      style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
                    >
                      BWH29
                    </span>
                  </SheetTitle>
                </SheetHeader>

                <div className="flex flex-col">
                  {[...navLinks, ...navLinksRight].map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className={`px-4 py-4 text-[11px] font-medium tracking-[0.25em] uppercase border-b border-gray-200 transition-colors ${pathname === link.href
                        ? 'text-[#661822]'
                        : 'text-gray-600 hover:text-gray-900'
                        }`}
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      {link.label}
                    </Link>
                  ))}
                  {isLoggedIn && userRole === 'guest' && (
                    <Link
                      href="/guest"
                      className="px-4 py-4 text-[11px] font-medium tracking-[0.25em] uppercase border-b border-gray-200 text-gray-600 hover:text-gray-900 flex items-center gap-2 transition-colors"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <Lock size={12} />
                      {t('nav.guestInfo')}
                    </Link>
                  )}
                  {isLoggedIn && userRole === 'admin' && (
                    <Link
                      href="/admin"
                      className="px-4 py-4 text-[11px] font-medium tracking-[0.25em] uppercase border-b border-gray-200 text-gray-600 hover:text-gray-900 flex items-center gap-2 transition-colors"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <Settings size={12} />
                      {t('nav.admin')}
                      {pendingReviewsCount > 0 && (
                        <span className="inline-flex items-center justify-center min-w-4 h-4 px-1 text-[9px] font-bold text-white bg-red-600 rounded-full">
                          {pendingReviewsCount}
                        </span>
                      )}
                    </Link>
                  )}
                </div>

                {/* Language + Auth */}
                <div className="flex items-center justify-between px-4 pt-5 pb-2">
                  <div className="flex items-center gap-3">
                    {languages.map((lang) => (
                      <button
                        key={lang.code}
                        onClick={() => setLocale(lang.code)}
                        className={`text-[11px] font-medium tracking-widest uppercase transition-all ${locale === lang.code
                          ? 'text-[#661822]'
                          : 'text-gray-400 hover:text-gray-700'
                          }`}
                      >
                        {lang.label}
                      </button>
                    ))}
                  </div>
                  {isLoggedIn ? (
                    <button
                      onClick={() => { handleLogout(); setMobileMenuOpen(false) }}
                      className="flex items-center gap-2 text-[11px] tracking-widest uppercase text-gray-400 hover:text-gray-700 transition-colors"
                    >
                      <LogOut size={13} />
                      {t('nav.logout')}
                    </button>
                  ) : (
                    <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                      <span className="text-[11px] tracking-widest uppercase text-gray-400 hover:text-gray-700 transition-colors">
                        {t('nav.login')}
                      </span>
                    </Link>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>

        </div>
      </div>
    </nav>
  )
}
