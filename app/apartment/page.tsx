'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Mountain, Flame, Waves, Eye, ArrowRight, BedDouble, Bed, Users, Bath, UtensilsCrossed, Wifi, Tv, Car, Dog, Wind } from 'lucide-react'
import { useTranslation } from '@/lib/i18n'
import { PhotoLightbox } from '@/components/PhotoLightbox'

const galleryPhotos = [
  '/images/c-bbh-fw05-fta-2507-04-65xbm9n44d48gr0.webp',
  '/images/c-bbh-fw07-fta-2507-01-an5vezq626han68.webp',
  '/images/b-bbh-fw09-fta-2507-02-kz4r8a4ex3fk9qq.webp',
  '/images/c-bbh-fw13-fta-2507-04-pt3pb3xx0tv4xa8.webp',
  '/images/d-bbh-fw13-fta-2507-06-418gddx80yrmv5n.webp',
  '/images/e-bbh-fw13-fta-2507-05-nvmstj809k1hj41.webp',
  '/images/f-bbh-fw03-fta-2507-10-36gy77fbjemsnpk.webp',
  '/images/f-bbh-fw03-fta-2507-12-1bp05rmnfqa3c3a.webp',
]

const resortImages = [
  '/images/bbh-wellness-fta-2507-04-12z954zzh9wzk04.webp',
  '/images/bbh-wellness-fta-2507-10-dx4sg1hyv7pm0v9.webp',
]

export default function ApartmentPage() {
  const { t } = useTranslation()
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState(0)

  const openLightbox = (index: number) => {
    setLightboxIndex(index)
    setLightboxOpen(true)
  }

  const highlights = [
    { icon: Mountain, title: t('features.skiInOut'), desc: t('features.skiInOut.desc') },
    { icon: Flame, title: t('features.sauna'), desc: t('features.sauna.desc') },
    { icon: Waves, title: t('features.hotTub'), desc: t('features.hotTub.desc') },
    { icon: Eye, title: t('features.panorama'), desc: t('features.panorama.desc') },
  ]

  const amenityBlocks = [
    { icon: Mountain,       value: '80 m²',  label: 'Wohnfläche · 2. OG · SW' },
    { icon: BedDouble,      value: '2',       label: 'Schlafzimmer Boxspring' },
    { icon: Bed,            value: '1',       label: 'Schlafzimmer Etagenbett' },
    { icon: Users,          value: '6',       label: 'Personen' },
    { icon: Bath,           value: '2',       label: 'Badezimmer' },
    { icon: UtensilsCrossed,value: '',        label: 'Voll ausgest. Küche' },
    { icon: Wifi,           value: '',        label: 'Kostenloses WLAN' },
    { icon: Tv,             value: '2',       label: 'Fernseher' },
    { icon: Flame,          value: '',        label: 'Klafs Sauna (privat)' },
    { icon: Waves,          value: '',        label: 'Eigener Hot Tub' },
    { icon: Wind,           value: '2',       label: 'Balkone' },
    { icon: Car,            value: '',        label: 'Tiefgaragen-Stellplatz' },
    { icon: Eye,            value: '',        label: 'Ski-in / Ski-out' },
    { icon: Dog,            value: '',        label: 'Hunde willkommen' },
  ]

  const resortAmenities = [
    t('resort.restaurant'),
    t('resort.spa'),
    t('resort.pool'),
    t('resort.massage'),
    t('resort.reception'),
    t('resort.guestCard'),
  ]

  return (
    <main className="min-h-screen">

      {/* ═══════════════════════ HERO ═══════════════════════ */}
      <section className="relative w-full h-[60vh] min-h-[400px] flex items-end overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center scale-[1.03]"
          style={{ backgroundImage: 'url(/images/i-bbh-fta-2507-01-t7rx5aa0vjmdnfd.webp)' }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/20" />

        <div className="relative z-10 w-full max-w-5xl mx-auto px-6 pb-16 md:pb-24">
          <p className="text-white/60 text-[11px] font-medium tracking-[0.4em] uppercase mb-5">
            Bergresort Berwanger Hof
          </p>
          <h1
            className="text-5xl sm:text-6xl md:text-7xl font-light text-white mb-4 leading-tight"
            style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
          >
            {t('apt.page.title')}
          </h1>
          <div className="flex items-center gap-3 mb-4">
            <span className="w-8 h-px bg-white/40" />
            <span className="text-white/70 text-[11px] tracking-[0.3em] uppercase">BWH29</span>
          </div>
          <p className="text-base md:text-lg text-white/70 max-w-2xl leading-relaxed font-light">
            {t('apt.page.subtitle')}
          </p>
        </div>
      </section>

      {/* ═══════════════════════ PHOTO GALLERY ═══════════════════════ */}
      <section className="bg-white py-20 md:py-28">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-12">
            <p className="text-[#661822] text-[11px] font-medium tracking-[0.3em] uppercase mb-3">Galerie</p>
            <h2
              className="text-3xl md:text-4xl font-light text-gray-900"
              style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
            >
              Das Apartment
            </h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {galleryPhotos.map((src, i) => (
              <button
                key={i}
                onClick={() => openLightbox(i)}
                className={`overflow-hidden group cursor-pointer relative ${i === 0 ? 'col-span-2 row-span-2' : ''
                  }`}
              >
                <img
                  src={src}
                  alt={`Apartment BWH29 — ${i + 1}`}
                  className={`w-full object-cover group-hover:scale-105 transition-transform duration-700 ${i === 0 ? 'h-[300px] md:h-[500px]' : 'h-[185px] md:h-[245px]'
                    }`}
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/15 transition-colors duration-300" />
              </button>
            ))}
          </div>
        </div>
      </section>

      <PhotoLightbox
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        photos={galleryPhotos}
        initialIndex={lightboxIndex}
      />

      {/* ═══════════════════════ HIGHLIGHTS ═══════════════════════ */}
      <section className="bg-[#661822] py-20 md:py-24">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-white/30">
            {highlights.map((h, i) => (
              <div
                key={i}
                className="flex flex-col items-center text-center p-8 md:p-10 bg-[#661822] hover:bg-[#803137] transition-colors"
              >
                <h.icon size={24} className="text-white/80 mb-5" />
                <h3 className="text-sm font-medium text-white mb-2 tracking-wide">{h.title}</h3>
                <p className="text-xs text-white/65 leading-relaxed font-light">{h.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════ APARTMENT DETAILS ═══════════════════════ */}
      <section className="bg-white py-24 md:py-36">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-start">
            {/* Left — description */}
            <div>
              <p className="text-[#661822] text-[11px] font-medium tracking-[0.3em] uppercase mb-4">
                {t('apartment.subtitle')}
              </p>
              <h2
                className="text-4xl md:text-5xl font-light text-gray-900 mb-3 leading-tight"
                style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
              >
                {t('apartment.title')}
              </h2>
              <div className="w-8 h-px bg-[#661822]/50 mb-8" />
              <p className="text-gray-500 leading-relaxed mb-6 text-sm font-light">
                {t('apartment.desc')}
              </p>
              <p className="text-gray-500 leading-relaxed text-sm font-light">
                {t('apt.page.detailsDesc')}
              </p>

            </div>

            {/* Right — amenities */}
            <div>
              <h3 className="text-[11px] font-medium text-gray-900 uppercase tracking-[0.25em] mb-8">
                {t('apartment.amenities')}
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-px bg-gray-100">
                {amenityBlocks.map((block, i) => (
                  <div
                    key={i}
                    className="flex flex-col items-center text-center px-4 py-6 bg-white hover:bg-gray-50 transition-colors"
                  >
                    <block.icon size={20} className="text-[#661822] mb-3" strokeWidth={1.5} />
                    {block.value && (
                      <span className="text-xl font-light text-gray-900 leading-none mb-1">
                        {block.value}
                      </span>
                    )}
                    <span className="text-[11px] text-gray-500 leading-snug tracking-wide">
                      {block.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════ RESORT FACILITIES ═══════════════════════ */}
      <section className="bg-[#b4b0a8] py-24 md:py-36">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
            {/* Images */}
            <div className="space-y-3">
              <div className="overflow-hidden">
                <img
                  src={resortImages[0]}
                  alt={t('resort.spa')}
                  className="w-full h-[280px] md:h-[340px] object-cover hover:scale-105 transition-transform duration-700"
                />
              </div>
              <div className="overflow-hidden">
                <img
                  src={resortImages[1]}
                  alt={t('resort.pool')}
                  className="w-full h-[200px] md:h-[240px] object-cover hover:scale-105 transition-transform duration-700"
                />
              </div>
            </div>

            {/* Text */}
            <div>
              <p className="text-gray-500 text-[11px] font-medium tracking-[0.3em] uppercase mb-4">
                {t('resort.subtitle')}
              </p>
              <h2
                className="text-4xl md:text-5xl font-light text-gray-900 mb-3 leading-tight"
                style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
              >
                {t('resort.title')}
              </h2>
              <div className="w-8 h-px bg-[#661822]/50 mb-8" />
              <p className="text-gray-600 leading-relaxed mb-10 text-sm font-light">
                {t('resort.desc')}
              </p>

              <ul className="space-y-4">
                {resortAmenities.map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-gray-600 border-b border-gray-200 pb-4 last:border-0 last:pb-0">
                    <span className="w-3 h-px bg-[#661822]/50 shrink-0" />
                    <span className="text-sm">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════ BOOKING CTA ═══════════════════════ */}
      <section className="relative py-28 md:py-40 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#571a20] via-[#661822] to-[#2a090c]" />
        <div
          className="absolute inset-0 bg-cover bg-center opacity-8"
          style={{ backgroundImage: 'url(/images/i-bbh-fta-2507-01-t7rx5aa0vjmdnfd.webp)' }}
        />
        <div className="relative z-10 max-w-3xl mx-auto px-6 text-center">
          <p className="text-white/50 text-[11px] font-medium tracking-[0.4em] uppercase mb-6">Apartment BWH29</p>
          <h2
            className="text-5xl md:text-6xl font-light text-white mb-4 leading-tight"
            style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
          >
            {t('booking.title')}
          </h2>
          <div className="w-10 h-px bg-white/20 mx-auto mb-8" />
          <p className="text-white/60 text-base leading-relaxed mb-4 font-light">
            {t('booking.text')}
          </p>
          <p className="text-white/50 text-sm mb-12 font-light">
            {t('booking.hint')}
          </p>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2.5 px-10 py-4 bg-white hover:bg-gray-100 text-[#661822] font-medium rounded-none transition-all text-[11px] tracking-[0.2em] uppercase hover:gap-4"
          >
            {t('booking.cta')}
            <ArrowRight size={14} />
          </Link>
        </div>
      </section>

    </main>
  )
}
