'use client'

import { useState, useEffect, useRef, useMemo, Suspense } from 'react'
import Link from 'next/link'
import {
  Star, Mountain, Flame, Waves, Droplets, Eye, Car,
  ChevronDown, Check, ArrowRight, MapPin, Navigation, Ticket
} from 'lucide-react'
import { useAuth } from '@/lib/auth-context'
import { useTranslation } from '@/lib/i18n'
import { ReviewsSection } from '@/components/ReviewsSection'
import { fetchPublishedReviews } from '@/lib/review-actions'
import { calculateAverageRating } from '@/lib/utils'
import type { Review } from '@/types'
import { Canvas, useFrame } from '@react-three/fiber'
import { useGLTF, Center, Environment } from '@react-three/drei'
import * as THREE from 'three'

function AutoDeer() {
  const gltf = useGLTF('/Logo_deer_lightobj.glb')
  const scene = useMemo(() => {
    const clone = gltf.scene.clone(true)
    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh)
        (child as THREE.Mesh).material = new THREE.MeshStandardMaterial({ color: '#b4b0a8', metalness: 0.85, roughness: 0.1 })
    })
    return clone
  }, [gltf.scene])
  const groupRef = useRef<THREE.Group>(null)
  useFrame((_, delta) => {
    if (groupRef.current) groupRef.current.rotation.y += delta * 0.55
  })
  return (
    <group ref={groupRef} dispose={null}>
      <Center><primitive object={scene} /></Center>
    </group>
  )
}
useGLTF.preload('/Logo_deer_lightobj.glb')

export function StartseiteOriginal() {
  const { isLoggedIn } = useAuth()
  const { t } = useTranslation()
  const [reviews, setReviews] = useState<Review[]>([])

  useEffect(() => {
    fetchPublishedReviews().then(setReviews)
  }, [])

  const avgRating = calculateAverageRating(reviews)

  const scrollToContent = () => {
    const el = document.getElementById('features')
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }

  const features = [
    { icon: Mountain, label: t('features.skiInOut'), desc: t('features.skiInOut.desc') },
    { icon: Flame, label: t('features.sauna'), desc: t('features.sauna.desc') },
    { icon: Waves, label: t('features.hotTub'), desc: t('features.hotTub.desc') },
    { icon: Droplets, label: t('features.pool'), desc: t('features.pool.desc') },
    { icon: Eye, label: t('features.panorama'), desc: t('features.panorama.desc') },
    { icon: Car, label: t('features.garage'), desc: t('features.garage.desc') },
  ]

  const apartmentAmenities = [
    t('apartment.kitchen'),
    t('apartment.beds'),
    t('apartment.wifi'),
    t('apartment.tv'),
    t('apartment.terrace'),
  ]

  const resortAmenities = [
    t('resort.restaurant'),
    t('resort.spa'),
    t('resort.pool'),
    t('resort.massage'),
    t('resort.reception'),
    t('resort.guestCard'),
  ]

  const winterFeatures = [
    t('region.winter.pistes'),
    t('region.winter.crossCountry'),
    t('region.winter.hiking'),
    t('region.winter.nightSki'),
  ]

  const summerFeatures = [
    t('region.summer.hiking'),
    t('region.summer.biking'),
    t('region.summer.approved'),
    t('region.summer.cableCar'),
  ]

  const apartmentImages = [
    '/images/c-bbh-fw05-fta-2507-04-65xbm9n44d48gr0.webp',
    '/images/c-bbh-fw07-fta-2507-01-an5vezq626han68.webp',
    '/images/b-bbh-fw09-fta-2507-02-kz4r8a4ex3fk9qq.webp',
    '/images/c-bbh-fw13-fta-2507-04-pt3pb3xx0tv4xa8.webp',
  ]

  return (
    <main className="min-h-screen">

      {/* ═══════════════════════════ HERO ═══════════════════════════ */}
      <section className="relative w-full h-screen flex flex-col items-center justify-end overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center scale-[1.03] transition-transform duration-[8000ms]"
          style={{ backgroundImage: "url('/images/(c)-tiroler-zugspitzbahn-somweber-fkmk3574sje4hr0.webp')" }}
        />
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/15" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/25 to-transparent h-40" />

        {/* Hero content */}
        <div className="relative z-10 w-full max-w-5xl mx-auto px-6 pb-36 md:pb-48 text-center">
          <h1
            className="text-6xl sm:text-7xl md:text-[7.5rem] font-light text-white mb-8 leading-[1] tracking-tight"
            style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
          >
            {t('hero.title')}
          </h1>

          <p className="text-base md:text-lg text-white/65 mb-12 max-w-xl mx-auto leading-relaxed font-light">
            {t('hero.subtitle')}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            {isLoggedIn ? (
              <Link
                href="/guest"
                className="inline-flex items-center gap-2.5 px-9 py-4 bg-[#661822] hover:bg-[#803137] text-white font-medium rounded-none transition-all text-[11px] tracking-[0.2em] uppercase hover:gap-4"
              >
                {t('hero.cta.guest')}
                <ArrowRight size={14} />
              </Link>
            ) : (
              <Link
                href="/login"
                className="inline-flex items-center gap-2.5 px-9 py-4 bg-[#661822] hover:bg-[#803137] text-white font-medium rounded-none transition-all text-[11px] tracking-[0.2em] uppercase hover:gap-4"
              >
                {t('hero.cta.login')}
                <ArrowRight size={14} />
              </Link>
            )}
            <Link
              href="/booking"
              className="inline-flex items-center gap-2.5 px-9 py-4 border border-white/25 hover:border-white/60 text-white/80 hover:text-white font-medium rounded-none transition-all text-[11px] tracking-[0.2em] uppercase backdrop-blur-sm"
            >
              Wie funktioniert die Buchung?
            </Link>
          </div>
        </div>

        {/* Scroll indicator */}
        <button
          onClick={scrollToContent}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 text-white/45 hover:text-white/70 transition-colors animate-bounce"
          aria-label="Scroll down"
        >
          <ChevronDown size={24} />
        </button>
      </section>

      {/* ══════════════════ BWH29 INTRO + 3D LOGO ══════════════════ */}
      <section className="bg-[#b4b0a8] py-24 md:py-36">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">

            {/* Left: Text */}
            <div>
              <p className="text-[#661822] text-[11px] font-medium tracking-[0.35em] uppercase mb-5">
                Was ist BWH29?
              </p>
              <h2
                className="text-4xl md:text-5xl font-light text-gray-900 leading-tight mb-4"
                style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
              >
                Bergresort Berwanger Hof<br />
                <span className="text-[#661822]">Apartment 29</span>
              </h2>
              <div className="w-8 h-px bg-[#661822]/50 mb-8" />
              <p className="text-gray-600 leading-relaxed mb-10 text-sm md:text-base font-light">
                BWH29 steht für <span className="text-gray-800">Berwanger Hof, Apartment Nummer 29</span> — ein exklusives 3-Zimmer-Apartment im Jagdhaus des neu errichteten Bergresorts in Berwang, Tirol. Auf 1.336 Metern Seehöhe, direkt an der Skipiste, mit privatem Hot Tub und Sauna.
              </p>
            </div>

            {/* Right: 3D Model */}
            <div className="relative h-[380px] md:h-[500px]">
              <div
                className="absolute inset-0 pointer-events-none"
                style={{ background: 'radial-gradient(ellipse 70% 60% at 50% 50%, rgba(81,56,88,0.2) 0%, transparent 70%)' }}
              />
              <Canvas camera={{ position: [0, 0, 5.5], fov: 40 }}>
                <ambientLight intensity={1.8} />
                <directionalLight position={[10, 10, 5]} intensity={1.5} />
                <directionalLight position={[-10, 10, -5]} intensity={0.5} />
                <Suspense fallback={null}>
                  <AutoDeer />
                </Suspense>
                <Environment preset="city" />
              </Canvas>
            </div>

          </div>
        </div>
      </section>

      {/* ════════════════════ FEATURES — FULL SECTION ════════════════════ */}
      <section id="features" className="bg-white py-24 md:py-36">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <p className="text-[#661822] text-[11px] font-medium tracking-[0.35em] uppercase mb-4">
              Das Apartment
            </p>
            <h2
              className="text-4xl md:text-5xl font-light text-gray-900 mb-3"
              style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
            >
              {t('features.title')}
            </h2>
            <div className="w-8 h-px bg-[#661822]/50 mx-auto" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-gray-100">
            {features.map((f, i) => (
              <div
                key={i}
                className="group bg-white p-8 md:p-10 hover:bg-[#661822] transition-all duration-300 cursor-default"
              >
                {/* Number + icon row */}
                <div className="flex items-start justify-between mb-6">
                  <span
                    className="text-5xl font-light text-gray-300 group-hover:text-gray-300 transition-colors leading-none"
                    style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
                  >
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div className="w-12 h-12 border border-gray-100 group-hover:border-white/30 flex items-center justify-center transition-colors">
                    <f.icon size={22} className="text-[#661822] group-hover:text-white transition-colors" />
                  </div>
                </div>

                {/* Title */}
                <h3
                  className="text-2xl font-light text-gray-900 group-hover:text-white mb-2 transition-colors"
                  style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
                >
                  {f.label}
                </h3>

                {/* Divider */}
                <div className="w-6 h-px bg-[#661822]/40 group-hover:bg-white/40 mb-3 transition-colors" />

                {/* Description */}
                <p className="text-gray-500 group-hover:text-white/75 text-sm leading-relaxed font-light transition-colors">
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════ DER ORT BERWANG ══════════════════ */}
      <section className="bg-white py-24 md:py-36">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
            {/* Image */}
            <div className="relative overflow-hidden group">
              <img
                src="/images/berwang-cam02-v4-winter-s1d1ajexanfyyda.webp"
                alt={t('village.title')}
                className="w-full h-[380px] md:h-[520px] object-cover group-hover:scale-[1.03] transition-transform duration-700"
              />
              {/* Corner accent */}
              <div className="absolute top-0 left-0 w-16 h-16 border-t-2 border-l-2 border-[#661822]/30 pointer-events-none" />
              <div className="absolute bottom-0 right-0 w-16 h-16 border-b-2 border-r-2 border-[#661822]/30 pointer-events-none" />
            </div>

            {/* Text */}
            <div>
              <p className="text-[#661822] text-[11px] font-medium tracking-[0.3em] uppercase mb-4">
                {t('village.subtitle')}
              </p>
              <h2
                className="text-4xl md:text-5xl font-light text-gray-900 mb-3 leading-tight"
                style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
              >
                {t('village.title')}
              </h2>
              <div className="w-8 h-px bg-[#661822]/50 mb-8" />
              <p className="text-gray-500 leading-relaxed mb-10 text-sm md:text-base font-light">
                {t('village.desc')}
              </p>

              <div className="space-y-4">
                <div className="flex items-start gap-4 p-5 border border-gray-100 hover:border-[#661822]/20 transition-colors">
                  <div className="w-9 h-9 flex items-center justify-center shrink-0">
                    <Mountain size={18} className="text-[#661822]" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900 tracking-wide">{t('village.altitude')}</p>
                    <p className="text-xs text-gray-500 mt-0.5">1.336 m Seehöhe · höchstgelegener Ort der Tiroler Zugspitz Arena</p>
                  </div>
                </div>
                <div className="flex items-start gap-4 p-5 border border-gray-100 hover:border-[#661822]/20 transition-colors">
                  <div className="w-9 h-9 flex items-center justify-center shrink-0">
                    <Star size={18} className="text-[#661822]" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900 tracking-wide">{t('village.character')}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{t('village.nickname')}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════ APARTMENT ══════════════════ */}
      <section className="bg-[#F2F0EF] py-24 md:py-36">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
            {/* Text */}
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
              <p className="text-gray-500 leading-relaxed mb-10 text-sm md:text-base font-light">
                {t('apartment.desc')}
              </p>

              <ul className="space-y-3 mb-10">
                {apartmentAmenities.map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-gray-600">
                    <span className="w-4 h-px bg-[#661822]/50 shrink-0" />
                    <span className="text-sm">{item}</span>
                  </li>
                ))}
              </ul>

              <Link
                href="/apartment"
                className="inline-flex items-center gap-2.5 px-8 py-4 bg-[#661822] hover:bg-[#803137] text-white font-medium rounded-none transition-all text-[11px] tracking-[0.2em] uppercase hover:gap-4"
              >
                {t('apt.page.details')}
                <ArrowRight size={14} />
              </Link>
            </div>

            {/* Image grid */}
            <div className="grid grid-cols-2 gap-3">
              {apartmentImages.map((src, i) => (
                <div
                  key={i}
                  className={`overflow-hidden ${i === 0 ? 'row-span-2' : ''}`}
                >
                  <img
                    src={src}
                    alt={`${t('apartment.title')} ${i + 1}`}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                    style={{ minHeight: i === 0 ? '100%' : '170px' }}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════ RESORT ══════════════════ */}
      <section className="bg-[#b4b0a8] py-24 md:py-36">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
            {/* Image */}
            <div className="relative overflow-hidden group">
              <img
                src="/images/c-christian-horn-alps-resorts-2503-04-tmwfyk9h3maa83r.webp"
                alt={t('resort.subtitle')}
                className="w-full h-[380px] md:h-[520px] object-cover group-hover:scale-[1.03] transition-transform duration-700"
              />
              <div className="absolute top-0 left-0 w-16 h-16 border-t border-l border-[#661822]/20 pointer-events-none" />
            </div>

            {/* Text */}
            <div>
              <p className="text-gray-500 text-[11px] font-medium tracking-[0.35em] uppercase mb-4">
                {t('resort.subtitle')}
              </p>
              <h2
                className="text-4xl md:text-5xl font-light text-gray-900 mb-3 leading-tight"
                style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
              >
                {t('resort.title')}
              </h2>
              <div className="w-8 h-px bg-[#661822]/50 mb-8" />
              <p className="text-gray-600 leading-relaxed mb-10 text-sm md:text-base font-light">
                {t('resort.desc')}
              </p>

              <ul className="space-y-3 mb-10">
                {resortAmenities.map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-gray-600">
                    <span className="w-4 h-px bg-[#661822]/50 shrink-0" />
                    <span className="text-sm">{item}</span>
                  </li>
                ))}
              </ul>

              {/* Secondary images */}
              <div className="grid grid-cols-2 gap-3">
                <div className="overflow-hidden">
                  <img
                    src="/images/bbh_restaurant_fta_2507_02-1-z4zz9qvn99xxk3y.webp"
                    alt={t('resort.restaurant')}
                    className="w-full h-28 object-cover hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="overflow-hidden">
                  <img
                    src="/images/bbh-wellness-fta-2507-07-1a7447m8skp9ywj.webp"
                    alt={t('resort.spa')}
                    className="w-full h-28 object-cover hover:scale-105 transition-transform duration-500"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════ GÄSTEKARTE ══════════════════ */}
      <section className="bg-[#b4b0a8] py-20 md:py-28 border-t border-gray-200">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <div className="inline-flex items-center justify-center w-14 h-14 border border-[#661822]/30 mb-10">
            <Ticket size={22} className="text-[#661822]/70" />
          </div>
          <p className="text-gray-500 text-[11px] font-medium tracking-[0.35em] uppercase mb-4">
            {t('guestcard.subtitle')}
          </p>
          <h2
            className="text-4xl md:text-5xl font-light text-gray-900 mb-3 leading-tight"
            style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
          >
            {t('guestcard.title')}
          </h2>
          <div className="flex items-center justify-center gap-4 mb-10">
            <span className="w-10 h-px bg-white/30" />
            <span
              className="text-6xl md:text-7xl font-light text-gray-900"
              style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
            >
              50+
            </span>
            <span className="w-10 h-px bg-white/30" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl mx-auto">
            {[
              t('guestcard.benefit1'),
              t('guestcard.benefit2'),
              t('guestcard.benefit3'),
              t('guestcard.benefit4'),
            ].map((benefit, i) => (
              <div
                key={i}
                className="flex items-center gap-3 p-4 border border-gray-200 text-left hover:border-[#661822]/30 transition-colors"
              >
                <span className="w-3 h-px bg-[#661822]/60 shrink-0" />
                <span className="text-gray-600 text-sm">{benefit}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════ REGION ══════════════════ */}
      <section className="bg-white py-24 md:py-36">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <p className="text-[#661822] text-[11px] font-medium tracking-[0.3em] uppercase mb-4">
              {t('region.subtitle')}
            </p>
            <h2
              className="text-4xl md:text-5xl font-light text-gray-900 mb-3 leading-tight"
              style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
            >
              {t('region.title')}
            </h2>
            <div className="w-8 h-px bg-[#661822]/50 mx-auto mb-6" />
            <p className="text-gray-500 max-w-xl mx-auto leading-relaxed text-sm font-light">
              {t('region.desc')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Winter */}
            <div className="relative overflow-hidden group">
              <img
                src="/images/berwang-cam01-01-v4-winter-c1npc4chjjh6xw7.webp"
                alt={t('region.winter')}
                className="w-full h-[420px] md:h-[500px] object-cover group-hover:scale-[1.03] transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-8 md:p-10">
                <p className="text-white/50 text-[11px] tracking-[0.3em] uppercase mb-2">—</p>
                <h3
                  className="text-3xl font-light text-white mb-5"
                  style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
                >
                  {t('region.winter')}
                </h3>
                <ul className="space-y-2.5">
                  {winterFeatures.map((item, i) => (
                    <li key={i} className="flex items-center gap-2.5 text-white/80">
                      <span className="w-3 h-px bg-white/40 shrink-0" />
                      <span className="text-sm">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Summer */}
            <div className="relative overflow-hidden group">
              <img
                src="/images/biken-blindseetrail-zugspitzarena-cjorda-pn6pbnxedsyrxq8.webp"
                alt={t('region.summer')}
                className="w-full h-[420px] md:h-[500px] object-cover group-hover:scale-[1.03] transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-8 md:p-10">
                <p className="text-white/50 text-[11px] tracking-[0.3em] uppercase mb-2">—</p>
                <h3
                  className="text-3xl font-light text-white mb-5"
                  style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
                >
                  {t('region.summer')}
                </h3>
                <ul className="space-y-2.5">
                  {summerFeatures.map((item, i) => (
                    <li key={i} className="flex items-center gap-2.5 text-white/80">
                      <span className="w-3 h-px bg-white/40 shrink-0" />
                      <span className="text-sm">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════ REVIEWS ══════════════════ */}
      <section className="bg-[#F2F0EF] py-24 md:py-36">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <p className="text-[#661822] text-[11px] font-medium tracking-[0.3em] uppercase mb-4">
              Gästestimmen
            </p>
            <h2
              className="text-4xl md:text-5xl font-light text-gray-900 mb-3 leading-tight"
              style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
            >
              {t('reviews.title')}
            </h2>
            <div className="w-8 h-px bg-[#661822]/50 mx-auto mb-6" />
            <p className="text-gray-500 mb-10 text-sm font-light">{t('reviews.subtitle')}</p>

            {reviews.length > 0 && (
              <div className="inline-flex items-center gap-5 border border-gray-200 px-8 py-4 bg-white">
                <span
                  className="text-4xl font-light text-gray-900"
                  style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
                >
                  {avgRating.toFixed(1)}
                </span>
                <div className="flex flex-col items-start">
                  <div className="flex gap-0.5">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        size={16}
                        className={i < Math.round(avgRating) ? 'fill-[#661822] text-[#661822]' : 'text-gray-200'}
                      />
                    ))}
                  </div>
                  <span className="text-[11px] text-gray-500 mt-1 tracking-wider">
                    {t('reviews.basedOn')} {reviews.length} {t('reviews.reviews')}
                  </span>
                </div>
              </div>
            )}
          </div>

          <ReviewsSection limit={3} />

          <div className="text-center mt-14">
            <Link
              href="/reviews"
              className="inline-flex items-center gap-2.5 px-8 py-4 border border-gray-300 hover:border-[#661822]/50 text-gray-600 hover:text-[#661822] font-medium rounded-none transition-all text-[11px] tracking-[0.2em] uppercase hover:gap-4"
            >
              {t('reviews.allReviews')}
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* ══════════════════ ANREISE ══════════════════ */}
      <section className="bg-white py-24 md:py-36">
        <div className="max-w-5xl mx-auto px-6">
          <div className="text-center mb-16">
            <p className="text-[#661822] text-[11px] font-medium tracking-[0.3em] uppercase mb-4">
              {t('arrival.subtitle')}
            </p>
            <h2
              className="text-4xl md:text-5xl font-light text-gray-900 leading-tight"
              style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
            >
              {t('arrival.title')}
            </h2>
            <div className="w-8 h-px bg-[#661822]/50 mx-auto mt-4" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-0 border border-gray-100">
            {/* Car */}
            <div className="flex flex-col items-center text-center p-10 border-b md:border-b-0 md:border-r border-gray-100 hover:bg-gray-50/50 transition-colors">
              <div className="w-12 h-12 border border-[#661822]/20 flex items-center justify-center mb-6">
                <Car size={20} className="text-[#661822]" />
              </div>
              <h3 className="text-sm font-semibold text-gray-900 mb-3 tracking-wider uppercase text-xs">
                {t('arrival.car')}
              </h3>
              <p className="text-sm text-gray-500 leading-relaxed font-light">
                {t('arrival.carDesc')}
              </p>
            </div>

            {/* Address */}
            <div className="flex flex-col items-center text-center p-10 border-b md:border-b-0 md:border-r border-gray-100 hover:bg-gray-50/50 transition-colors">
              <div className="w-12 h-12 border border-[#661822]/20 flex items-center justify-center mb-6">
                <MapPin size={20} className="text-[#661822]" />
              </div>
              <h3 className="text-sm font-semibold text-gray-900 mb-3 tracking-wider uppercase text-xs">
                {t('arrival.address')}
              </h3>
              <p className="text-sm text-gray-500 leading-relaxed font-light">
                Alps Resorts<br />Berwang 25, 6622 Berwang<br />Tirol, Österreich
              </p>
            </div>

            {/* GPS */}
            <div className="flex flex-col items-center text-center p-10 hover:bg-gray-50/50 transition-colors">
              <div className="w-12 h-12 border border-[#661822]/20 flex items-center justify-center mb-6">
                <Navigation size={20} className="text-[#661822]" />
              </div>
              <h3 className="text-sm font-semibold text-gray-900 mb-3 tracking-wider uppercase text-xs">
                {t('arrival.gps')}
              </h3>
              <p className="text-sm text-gray-500 leading-relaxed font-light">
                47.4112° N<br />10.7491° E
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════ BOOKING CTA ══════════════════ */}
      <section id="buchung" className="relative py-28 md:py-40 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#571a20] via-[#661822] to-[#2a090c]" />
        <div
          className="absolute inset-0 bg-cover bg-center opacity-8"
          style={{ backgroundImage: 'url(/images/c-christian-horn-alps-resorts-2503-65-7t9e6qc7h0zzbcb.webp)' }}
        />
        {/* Subtle texture lines */}
        <div className="absolute inset-0 opacity-5" style={{
          backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 2px, rgba(255,255,255,0.3) 2px, rgba(255,255,255,0.3) 3px)',
          backgroundSize: '20px 20px'
        }} />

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
