'use client'

import Link from 'next/link'
import { useTranslation } from '@/lib/i18n'
import { MapPin, Mail } from 'lucide-react'
import type { Locale } from '@/lib/i18n'
import { Logo3D } from './Logo3D'

export function Footer() {
  const { locale, setLocale, t } = useTranslation()

  const quickLinks = [
    { href: '/', label: t('nav.home') },
    { href: '/apartment', label: t('nav.apartment') },
    { href: '/attractions', label: t('nav.attractions') },
    { href: '/reviews', label: t('nav.reviews') },
    { href: '/booking', label: t('nav.booking') },
    { href: '/contact', label: t('nav.contact') },
  ]

  const languages: { code: Locale; label: string }[] = [
    { code: 'de', label: 'DE' },
    { code: 'en', label: 'EN' },
    { code: 'nl', label: 'NL' },
  ]

  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-[#b4b0a8] text-gray-900">
      {/* Thin brand accent line */}
      <div className="h-px bg-gradient-to-r from-transparent via-[#661822]/60 to-transparent" />

      {/* Logo zentriert */}
      <div className="flex flex-col items-center pt-16 pb-4">
        <Link href="/" className="stag-logo flex flex-col items-center justify-center gap-3">
          <Logo3D isLight={false} />
          <span
            className="text-gray-900 font-light tracking-[0.45em] uppercase text-sm group-hover:opacity-75 transition-opacity"
            style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
          >
            BWH29
          </span>
        </Link>
        <div className="mt-4 w-px h-10 bg-[#661822]/25" />
      </div>

      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-6 lg:px-10 pb-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-16 md:gap-8">

          {/* Left Column — Branding */}
          <div className="space-y-6">
            <p className="text-gray-700 text-sm leading-relaxed max-w-xs">
              {t('footer.apartmentDesc')}
            </p>
            <div className="flex items-center gap-2 pt-1">
              <span className="w-5 h-px bg-[#661822]/60" />
              <span className="text-[11px] text-gray-600 tracking-[0.2em] uppercase">
                Bergresort Berwanger Hof
              </span>
            </div>
          </div>

          {/* Center Column — Quick Links */}
          <div className="space-y-6">
            <h3 className="text-[11px] font-medium tracking-[0.25em] uppercase text-gray-600">
              {t('footer.quickLinks')}
            </h3>
            <nav className="flex flex-col gap-3">
              {quickLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-sm text-gray-700 hover:text-white transition-colors duration-200 w-fit tracking-wide"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Right Column — Contact */}
          <div className="space-y-6">
            <h3 className="text-[11px] font-medium tracking-[0.25em] uppercase text-gray-600">
              {t('footer.contact')}
            </h3>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <MapPin size={13} className="text-[#661822] mt-1 shrink-0" />
                <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">
                  {t('footer.address')}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Mail size={13} className="text-[#661822] shrink-0" />
                <Link
                  href="/contact"
                  className="text-sm text-gray-700 hover:text-white transition-colors duration-200"
                >
                  {t('nav.contact')}
                </Link>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-gray-300">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-5">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4">
              <p className="text-[11px] text-gray-500 tracking-widest uppercase">
                &copy; {currentYear} BWH29
              </p>
              <nav className="flex items-center gap-3">
                <Link href="/impressum" className="text-[11px] text-gray-500 hover:text-gray-800 tracking-wider uppercase transition-colors">
                  {t('footer.impressum')}
                </Link>
                <span className="text-gray-300 text-xs">&middot;</span>
                <Link href="/datenschutz" className="text-[11px] text-gray-500 hover:text-gray-800 tracking-wider uppercase transition-colors">
                  {t('footer.datenschutz')}
                </Link>
                <span className="text-gray-300 text-xs">&middot;</span>
                <Link href="/agb" className="text-[11px] text-gray-500 hover:text-gray-800 tracking-wider uppercase transition-colors">
                  {t('footer.agb')}
                </Link>
              </nav>
            </div>

            {/* Language Switcher */}
            <div className="flex items-center gap-1">
              {languages.map((lang, index) => (
                <span key={lang.code} className="flex items-center">
                  <button
                    onClick={() => setLocale(lang.code)}
                    className={`px-1.5 py-0.5 text-[11px] font-medium tracking-widest uppercase transition-all ${locale === lang.code
                        ? 'text-white/90'
                        : 'text-gray-500 hover:text-gray-700'
                      }`}
                  >
                    {lang.label}
                  </button>
                  {index < languages.length - 1 && (
                    <span className="text-gray-300 text-xs">·</span>
                  )}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
