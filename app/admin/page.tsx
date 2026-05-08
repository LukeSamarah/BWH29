'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Home, Star, MapPin, Lightbulb, Mail, Loader2, ArrowRight } from 'lucide-react'
import { calculateAverageRating } from '@/lib/utils'
import { getAllReviews } from '@/lib/review-actions'
import { fetchPropertySettings } from '@/lib/property-actions'
import type { Review } from '@/types'

const quickActions = [
  { href: '/admin/reviews', icon: Star, label: 'Reviews moderieren' },
  { href: '/admin/attractions', icon: MapPin, label: 'Ausflugsziele verwalten' },
  { href: '/admin/local-tips', icon: Lightbulb, label: 'Lokale Tipps verwalten' },
  { href: '/admin/contacts', icon: Mail, label: 'Nachrichten ansehen' },
  { href: '/admin/property', icon: Home, label: 'Einstellungen' },
]

export default function AdminPage() {
  const [loading, setLoading] = useState(true)
  const [reviews, setReviews] = useState<Review[]>([])
  const [guestAccessCode, setGuestAccessCode] = useState<string>('')

  const pendingReviewsCount = reviews.filter((r) => r.status === 'pending').length
  const publishedReviewsCount = reviews.filter((r) => r.status === 'published').length
  const averageRating = calculateAverageRating(reviews.filter((r) => r.status === 'published'))

  useEffect(() => {
    const loadData = async () => {
      const [allReviews, settingsResult] = await Promise.all([
        getAllReviews(),
        fetchPropertySettings(),
      ])
      setReviews(allReviews)
      if (settingsResult.success && settingsResult.data) {
        setGuestAccessCode(settingsResult.data.guest_access_code || '')
      }
      setLoading(false)
    }
    loadData()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-[#661822]" />
      </div>
    )
  }

  return (
    <div className="space-y-10">

      {/* Header */}
      <div>
        <p className="text-[#661822] text-[11px] font-medium tracking-[0.3em] uppercase mb-3">
          Admin Panel
        </p>
        <h1
          className="text-3xl md:text-4xl font-light text-gray-900"
          style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
        >
          Dashboard
        </h1>
        <div className="w-8 h-px bg-[#661822]/50 mt-3" />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-gray-200">
        <div className="bg-white p-6 md:p-8">
          <p className="text-[11px] tracking-[0.2em] uppercase text-gray-500 mb-3">Total</p>
          <p
            className="text-4xl font-light text-gray-900"
            style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
          >
            {reviews.length}
          </p>
          <p className="text-xs text-gray-400 mt-1">Reviews gesamt</p>
        </div>

        <div className="bg-white p-6 md:p-8">
          <div className="flex items-center gap-2 mb-3">
            <span className="w-2 h-2 bg-[#661822]" />
            <p className="text-[11px] tracking-[0.2em] uppercase text-gray-500">Ausstehend</p>
          </div>
          <p
            className="text-4xl font-light text-gray-900"
            style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
          >
            {pendingReviewsCount}
          </p>
          <p className="text-xs text-gray-400 mt-1">Warten auf Moderation</p>
        </div>

        <div className="bg-white p-6 md:p-8">
          <div className="flex items-center gap-2 mb-3">
            <span className="w-2 h-2 bg-green-600" />
            <p className="text-[11px] tracking-[0.2em] uppercase text-gray-500">Veröffentlicht</p>
          </div>
          <p
            className="text-4xl font-light text-gray-900"
            style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
          >
            {publishedReviewsCount}
          </p>
          <p className="text-xs text-gray-400 mt-1">Live auf der Webseite</p>
        </div>

        <div className="bg-white p-6 md:p-8">
          <div className="flex items-center gap-2 mb-3">
            <Star size={12} className="fill-[#661822] text-[#661822]" />
            <p className="text-[11px] tracking-[0.2em] uppercase text-gray-500">Bewertung</p>
          </div>
          <p
            className="text-4xl font-light text-gray-900"
            style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
          >
            {averageRating.toFixed(1)}
          </p>
          <p className="text-xs text-gray-400 mt-1">Aus {publishedReviewsCount} Reviews</p>
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* Guest Access Code */}
        <div className="border border-gray-100 bg-white p-8">
          <h2 className="text-[11px] font-medium tracking-[0.25em] uppercase text-gray-900 mb-6">
            Gäste-Zugangscode
          </h2>
          <div className="bg-[#661822] p-6 mb-5">
            <p className="text-white/50 text-[11px] tracking-wider uppercase mb-2">Aktueller Code</p>
            <p
              className="text-4xl font-light font-mono text-white tracking-widest"
              style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
            >
              {guestAccessCode || '—'}
            </p>
          </div>
          <Link
            href="/admin/property"
            className="inline-flex items-center gap-2 text-[11px] tracking-wider uppercase text-[#661822] hover:text-[#661822]/70 transition-colors"
          >
            In Einstellungen ändern
            <ArrowRight size={12} />
          </Link>
        </div>

        {/* Quick Actions */}
        <div className="border border-gray-100 bg-white p-8">
          <h2 className="text-[11px] font-medium tracking-[0.25em] uppercase text-gray-900 mb-6">
            Schnellzugriff
          </h2>
          <div className="space-y-1">
            {quickActions.map((action) => {
              const Icon = action.icon
              return (
                <Link
                  key={action.href}
                  href={action.href}
                  className="flex items-center gap-4 py-3.5 px-4 border-b border-gray-50 last:border-0 hover:bg-[#661822]/5 transition-colors group"
                >
                  <Icon size={16} className="text-[#661822] shrink-0" />
                  <span className="flex-1 text-sm text-gray-700">{action.label}</span>
                  <ArrowRight size={13} className="text-gray-300 group-hover:text-[#661822] transition-colors" />
                </Link>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
