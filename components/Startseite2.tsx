'use client'

import { useRef, useEffect, useState, useMemo, Suspense } from 'react'
import {
  motion, useScroll, useTransform, MotionValue, useInView
} from 'framer-motion'
import { Canvas, useFrame } from '@react-three/fiber'
import { useGLTF, Center, Environment } from '@react-three/drei'
import * as THREE from 'three'
import Link from 'next/link'
import {
  ArrowRight, MapPin, Mountain, Flame, Waves,
  Droplets, Eye, Car, Navigation, Star, Ticket, ChevronDown
} from 'lucide-react'
import { ReviewsSection } from '@/components/ReviewsSection'
import { fetchPublishedReviews } from '@/lib/review-actions'
import { calculateAverageRating } from '@/lib/utils'
import type { Review } from '@/types'

// ─── 3D Deer ─────────────────────────────────────────────────────────────────
function ScrollDeer({ rotationRef }: { rotationRef: React.MutableRefObject<number> }) {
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
  useFrame(() => { if (groupRef.current) groupRef.current.rotation.y = rotationRef.current })
  return (
    <group ref={groupRef} dispose={null}>
      <Center><primitive object={scene} /></Center>
    </group>
  )
}
useGLTF.preload('/Logo_deer_lightobj.glb')

// ─── Auto-rotating deer (continuous, scroll-independent) ─────────────────────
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

// ─── Count-up ────────────────────────────────────────────────────────────────
function CountUp({ end, suffix = '', duration = 1.8 }: { end: number; suffix?: string; duration?: number }) {
  const [count, setCount] = useState(0)
  const [started, setStarted] = useState(false)
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting && !started) setStarted(true) }, { threshold: 0.5 })
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [started])
  useEffect(() => {
    if (!started) return
    let v = 0
    const s = end / (duration * 60)
    const t = setInterval(() => { v += s; if (v >= end) { setCount(end); clearInterval(t) } else setCount(Math.floor(v)) }, 1000 / 60)
    return () => clearInterval(t)
  }, [started, end, duration])
  return <span ref={ref}>{count}{suffix}</span>
}

// ─── Single animated word (weight morph, avoids hooks-in-map) ────────────────
function AnimWord({ word, index, total, progress }: {
  word: string; index: number; total: number; progress: MotionValue<number>
}) {
  const s = (index / total) * 0.75
  const e = Math.min(((index + 1) / total) * 0.75 + 0.1, 0.95)
  const boldOpacity = useTransform(progress, [s, e], [0, 1])
  return (
    <span className="relative inline-block" style={{ marginRight: '0.28em' }}>
      <span style={{ fontWeight: 300 }}>{word}</span>
      <motion.span className="absolute inset-0" style={{ fontWeight: 700, opacity: boldOpacity }}>{word}</motion.span>
    </span>
  )
}

// ─── Scroll weight text ───────────────────────────────────────────────────────
function ScrollWeightText({ text, className = '' }: { text: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.9', 'end 0.25'] })
  const words = text.split(' ')
  return (
    <div ref={ref} className={`inline ${className}`}>
      {words.map((w, i) => <AnimWord key={i} word={w} index={i} total={words.length} progress={scrollYProgress} />)}
    </div>
  )
}

// ─── Parallax wrapper ─────────────────────────────────────────────────────────
function Parallax({ children, speed = 0.15, className = '' }: {
  children: React.ReactNode; speed?: number; className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [`${-speed * 100}%`, `${speed * 100}%`])
  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <motion.div style={{ y, height: '120%', width: '100%' }} className="relative">
        {children}
      </motion.div>
    </div>
  )
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export function Startseite2() {
  const [reviews, setReviews] = useState<Review[]>([])
  const logoRef = useRef<HTMLDivElement>(null)
  const deerRotation = useRef(0)
  const { scrollYProgress: logoScroll } = useScroll({ target: logoRef, offset: ['start end', 'end start'] })

  // Region split-screen parallax refs
  const regionRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress: regionScroll } = useScroll({ target: regionRef, offset: ['start end', 'end start'] })
  const winterY = useTransform(regionScroll, [0, 1], ['-8%', '8%'])
  const summerY = useTransform(regionScroll, [0, 1], ['8%', '-8%'])

  useEffect(() => { fetchPublishedReviews().then(setReviews) }, [])
  useEffect(() => logoScroll.on('change', v => { deerRotation.current = v * Math.PI * 4 }), [logoScroll])

  const avgRating = calculateAverageRating(reviews)

  const features = [
    { icon: Mountain, label: 'Ski-in / Ski-out', desc: 'Die Sunjet-Piste beginnt direkt am Resort — morgens als Erster auf der Piste, abends direkt zurück.' },
    { icon: Flame, label: 'Private Sauna', desc: 'Finnische Sauna ausschliesslich für Sie. Kein Gedränge, kein Zeitplan — Ihre eigene Auszeit.' },
    { icon: Waves, label: 'Hot Tub', desc: 'Auf der Terrasse, unter freiem Himmel. Mit Blick auf die verschneiten Gipfel der Zugspitz Arena.' },
    { icon: Droplets, label: 'Infinity-Pool', desc: 'Ganzjährig beheizter Panorama-Aussenpool des Resorts — schwebt scheinbar über den Bergen.' },
    { icon: Eye, label: 'Zugspitz-Panorama', desc: 'Südseite des Jagdhauses. Direkter, unverstellter Blick auf Österreichs höchsten Berg.' },
    { icon: Car, label: 'Tiefgarage', desc: 'Beheizter Stellplatz inklusive. Ihr Auto liegt sicher — auch bei stärkstem Schneefall.' },
  ]

  return (
    <main className="bg-[#080608]">

      {/* ══════════════════════════════ HERO ════════════════════════════════════
          Left-aligned massive title + right filmstrip of images (desktop)        */}
      <section className="relative w-full h-screen flex overflow-hidden">
        {/* Full background */}
        <div
          className="absolute inset-0 bg-cover bg-center scale-105"
          style={{ backgroundImage: 'url(/images/c-christian-horn-alps-resorts-2503-24-2wqsp0dxw6sbayy.webp)' }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/95 via-black/60 to-black/10" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />

        {/* Left: content */}
        <div className="relative z-10 flex-1 flex flex-col justify-end pb-24 md:pb-32 px-8 md:px-16 lg:px-24">
          <motion.div
            className="flex items-center gap-3 mb-10"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3, duration: 0.8 }}
          >
            <span className="w-8 h-px bg-[#c9a96e]/50" />
            <span className="text-[#c9a96e]/75 text-[10px] tracking-[0.45em] uppercase">Bergresort Berwanger Hof — Tirol</span>
          </motion.div>

          <div className="overflow-hidden mb-4">
            <motion.h1
              className="text-[15vw] sm:text-[12vw] lg:text-[9.5vw] font-light text-white leading-[0.88] tracking-tight"
              style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
              initial={{ y: '105%' }}
              animate={{ y: 0 }}
              transition={{ delay: 0.5, duration: 1.1, ease: [0.25, 0.46, 0.45, 0.94] }}
            >
              Willkommen
            </motion.h1>
          </div>
          <div className="overflow-hidden mb-10">
            <motion.div
              className="flex items-baseline gap-4"
              initial={{ y: '105%' }}
              animate={{ y: 0 }}
              transition={{ delay: 0.65, duration: 1.1, ease: [0.25, 0.46, 0.45, 0.94] }}
            >
              <span
                className="text-[15vw] sm:text-[12vw] lg:text-[9.5vw] font-light leading-[0.88] tracking-tight"
                style={{ fontFamily: 'var(--font-cormorant), Georgia, serif', color: '#c9a96e' }}
              >
                BWH29
              </span>
            </motion.div>
          </div>

          <motion.p
            className="text-white/45 text-sm md:text-base font-light max-w-sm leading-relaxed mb-10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1, duration: 0.9 }}
          >
            Exklusives 3-Zimmer-Apartment mit privater Sauna, Hot Tub & Panoramablick auf die Zugspitze
          </motion.p>

          <motion.div
            className="flex flex-wrap gap-3"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.15, duration: 0.8 }}
          >
            <Link href="/login"
              className="inline-flex items-center gap-2.5 px-8 py-3.5 bg-[#c9a96e] hover:bg-[#d4b87c] text-[#080608] text-[10px] tracking-[0.25em] uppercase font-medium transition-all hover:gap-4"
            >
              Gäste-Login <ArrowRight size={12} />
            </Link>
            <Link href="/apartment"
              className="inline-flex items-center gap-2.5 px-8 py-3.5 border border-white/15 hover:border-white/35 text-white/60 hover:text-white text-[10px] tracking-[0.25em] uppercase transition-all"
            >
              Das Apartment
            </Link>
          </motion.div>
        </div>

        {/* Right: film strip (desktop only) */}
        <div className="hidden lg:flex flex-col gap-2 w-[18vw] z-10 relative py-10 pr-10 justify-center">
          {[
            '/images/c-bbh-fw05-fta-2507-04-65xbm9n44d48gr0.webp',
            '/images/bbh-wellness-fta-2507-04-6kedawks38hb82y.webp',
            '/images/berwang-cam02-v4-winter-s1d1ajexanfyyda.webp',
          ].map((src, i) => (
            <motion.div
              key={i}
              className="overflow-hidden"
              style={{ height: '17vh' }}
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.9 + i * 0.12, duration: 0.8 }}
            >
              <img src={src} alt="" className="w-full h-full object-cover hover:scale-105 transition-transform duration-700" />
            </motion.div>
          ))}
        </div>

        {/* Bottom bar */}
        <motion.div
          className="absolute bottom-0 left-0 right-0 z-10 border-t border-white/8 px-8 md:px-16 lg:px-24 py-5"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.3, duration: 1 }}
        >
          <div className="flex items-center gap-6 md:gap-10 text-white/30 text-[9px] tracking-[0.35em] uppercase">
            <span className="flex items-center gap-2"><MapPin size={9} /> Berwang, Tirol</span>
            <span className="w-px h-2.5 bg-white/10" />
            <span className="flex items-center gap-2"><Mountain size={9} /> 1.336 m</span>
            <span className="w-px h-2.5 bg-white/10" />
            <span>Zugspitz Arena</span>
            <span className="w-px h-2.5 bg-white/10" />
            <span>German Design Award 2025</span>
          </div>
        </motion.div>
      </section>

      {/* ══════════════════════════ MARQUEE TICKER ════════════════════════════ */}
      <div className="bg-[#120102] border-y border-white/5 py-3.5 overflow-hidden select-none">
        <motion.div
          className="flex whitespace-nowrap"
          animate={{ x: ['0%', '-50%'] }}
          transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
        >
          {[1, 2].map(n => (
            <span key={n} className="inline-flex items-center gap-0 text-white/20 text-[9px] tracking-[0.45em] uppercase">
              {['BWH29', '·', 'Bergresort Berwanger Hof', '·', 'Berwang, Tirol', '·', '1.336 m', '·', 'Zugspitz Arena', '·', 'German Design Award 2025', '·', 'Jagdhaus', '·', 'Ski-in / Ski-out', '·', 'Private Sauna', '·', 'Panorama Südseite', '·'].map((t, i) => (
                <span key={i} className="px-4">{t}</span>
              ))}
            </span>
          ))}
        </motion.div>
      </div>

      {/* ══════════════════════ BWH29 INTRO ═══════════════════════════════════
          Links: kurze Erklärung was BWH29 ist. Rechts: 3D-Modell dreht sich.  */}
      <section className="bg-[#120102] py-24 md:py-36">
        <div className="max-w-6xl mx-auto px-8 md:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">

            {/* Left: Text */}
            <div>
              <motion.p
                className="text-[#c9a96e]/55 text-[10px] tracking-[0.45em] uppercase mb-5"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
              >
                Was ist BWH29?
              </motion.p>
              <motion.h2
                className="text-4xl md:text-5xl font-light text-white leading-tight mb-6"
                style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
              >
                Bergresort<br />
                Berwanger Hof<br />
                <em className="text-[#c9a96e]">Apartment 29</em>
              </motion.h2>
              <motion.div
                className="w-8 h-px bg-[#c9a96e]/30 mb-8"
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
              />
              <motion.p
                className="text-white/45 text-sm md:text-base leading-relaxed font-light mb-10"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.15 }}
              >
                BWH29 steht für <span className="text-white/70">Berwanger Hof, Apartment Nummer 29</span> — ein exklusives 3-Zimmer-Apartment im Jagdhaus des neu errichteten Bergresorts in Berwang, Tirol. Auf 1.336 Metern Seehöhe, direkt an der Skipiste, mit privatem Hot Tub und Sauna.
              </motion.p>
              <motion.div
                className="grid grid-cols-2 gap-4"
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.25 }}
              >
                {[
                  { val: '3', label: 'Zimmer' },
                  { val: '1.336 m', label: 'Seehöhe' },
                  { val: '2025', label: 'Design Award' },
                  { val: '44 M€', label: 'Resort-Investition' },
                ].map(({ val, label }) => (
                  <div key={label} className="border border-white/6 p-4 hover:border-[#c9a96e]/20 transition-colors">
                    <p
                      className="text-xl md:text-2xl font-light text-[#c9a96e]"
                      style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
                    >
                      {val}
                    </p>
                    <p className="text-white/30 text-[10px] tracking-[0.25em] uppercase mt-1">{label}</p>
                  </div>
                ))}
              </motion.div>
            </div>

            {/* Right: 3D Model */}
            <motion.div
              className="relative h-[400px] md:h-[520px]"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1, duration: 1 }}
            >
              {/* Subtle glow behind */}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{ background: 'radial-gradient(ellipse 70% 60% at 50% 50%, rgba(201,169,110,0.08) 0%, transparent 70%)' }}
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
            </motion.div>

          </div>
        </div>
      </section>

      {/* ══════════════════════ FEATURES — NUMBERED LIST ══════════════════════
          Editorial format: huge ghost number + icon + text, full-width rows     */}
      <section className="bg-[#f2ede6] py-24 md:py-40">
        <div className="max-w-5xl mx-auto px-8 md:px-12">
          <div className="flex items-end justify-between mb-16 md:mb-24 gap-8">
            <div>
              <motion.p
                className="text-[#661822] text-[10px] tracking-[0.4em] uppercase mb-3"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
              >
                Das Apartment
              </motion.p>
              <motion.h2
                className="text-5xl md:text-6xl font-light text-[#080608] leading-none"
                style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1, duration: 0.8 }}
              >
                Ausstattung<br /><em>& Highlights</em>
              </motion.h2>
            </div>
            <motion.div
              className="hidden md:block text-right shrink-0"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
            >
              <p className="text-[#080608]/20 text-[10px] tracking-widest uppercase">6 Highlights</p>
              <div className="w-12 h-px bg-[#661822]/30 mt-2 ml-auto" />
            </motion.div>
          </div>

          <div className="divide-y divide-[#080608]/8">
            {features.map((f, i) => (
              <motion.div
                key={i}
                className="group flex items-start gap-6 md:gap-10 py-8 md:py-10 cursor-default"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ delay: i * 0.05, duration: 0.7 }}
              >
                {/* Ghost number */}
                <span
                  className="shrink-0 text-[5rem] md:text-[7rem] font-light leading-none text-[#080608]/6 group-hover:text-[#661822]/10 transition-colors w-20 md:w-28 text-right"
                  style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
                >
                  {String(i + 1).padStart(2, '0')}
                </span>
                {/* Content */}
                <div className="flex-1 pt-2 md:pt-3">
                  <div className="flex items-center gap-3 mb-2">
                    <f.icon size={16} className="text-[#661822] shrink-0" />
                    <h3
                      className="text-xl md:text-2xl font-light text-[#080608]"
                      style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
                    >
                      {f.label}
                    </h3>
                  </div>
                  <p className="text-[#080608]/45 text-sm leading-relaxed font-light">{f.desc}</p>
                </div>
                {/* Hover arrow */}
                <ArrowRight
                  size={16}
                  className="shrink-0 mt-4 text-[#661822]/0 group-hover:text-[#661822]/50 transition-all -translate-x-2 group-hover:translate-x-0"
                />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════ BERWANG — FULL BLEED ════════════════════════════
          Image takes full width ~85vh, text lives inside the frame             */}
      <section className="relative" style={{ height: '85vh', overflow: 'clip' }}>
        <Parallax speed={0.12} className="absolute inset-0">
          <img
            src="/images/berwang-cam02-v4-winter-s1d1ajexanfyyda.webp"
            alt="Berwang"
            className="w-full h-full object-cover"
          />
        </Parallax>
        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/40 to-black/5" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

        {/* Content — bottom left */}
        <div className="absolute bottom-0 left-0 p-10 md:p-16 lg:p-20 max-w-2xl">
          <motion.p
            className="text-[#c9a96e]/60 text-[10px] tracking-[0.45em] uppercase mb-5"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            Der Ort · 1.336 m Seehöhe
          </motion.p>

          <div
            className="text-4xl md:text-5xl lg:text-6xl font-light text-white leading-tight mb-6"
            style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
          >
            <ScrollWeightText text="Berwang — das kleine St. Moritz" />
          </div>

          <motion.div
            className="w-10 h-px bg-[#c9a96e]/40 mb-6"
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
          />
          <motion.p
            className="text-white/50 text-sm leading-relaxed font-light mb-8 max-w-sm"
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            Höchstgelegener Ort der gesamten Tiroler Zugspitz Arena. Natürlich gewachsen, ohne Bausünden. Jahrhundertelang Treffpunkt der Schönen und Reichen.
          </motion.p>
          <motion.div
            className="flex flex-wrap gap-6 text-[9px] tracking-[0.3em] uppercase text-white/35"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4 }}
          >
            <span>1.336 m Seehöhe</span>
            <span className="text-white/15">·</span>
            <span>Ski-in / Ski-out</span>
            <span className="text-white/15">·</span>
            <span>Zugspitz Arena</span>
          </motion.div>
        </div>

        {/* Top-right label */}
        <div className="absolute top-8 right-8 text-right">
          <p className="text-white/15 text-[9px] tracking-[0.4em] uppercase">Berwang, Tirol</p>
        </div>
      </section>

      {/* ════════════════════ 3D LOGO — SCROLL ROTATION ══════════════════════
          Sticky 220vh: deer rotates 2 full turns, "BWH29" ghost behind it      */}
      <div ref={logoRef} className="relative h-[220vh] bg-[#080608]">
        <div className="sticky top-0 h-screen flex items-center justify-center overflow-hidden">
          {/* Radial glow */}
          <div className="absolute inset-0 pointer-events-none"
            style={{ background: 'radial-gradient(ellipse 50% 50% at 50% 50%, rgba(81,56,88,0.28) 0%, transparent 68%)' }}
          />
          {/* Giant ghost "BWH29" */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
            <span
              className="text-[26vw] font-light tracking-[-0.02em]"
              style={{
                fontFamily: 'var(--font-cormorant), Georgia, serif',
                color: 'transparent',
                WebkitTextStroke: '1px rgba(201,169,110,0.07)',
              }}
            >
              BWH29
            </span>
          </div>

          {/* 3D Canvas */}
          <div className="absolute inset-0">
            <Canvas camera={{ position: [0, 0, 5.5], fov: 40 }}>
              <ambientLight intensity={1.8} />
              <directionalLight position={[10, 10, 5]} intensity={1.5} />
              <directionalLight position={[-10, 10, -5]} intensity={0.5} />
              <Suspense fallback={null}>
                <ScrollDeer rotationRef={deerRotation} />
              </Suspense>
              <Environment preset="city" />
            </Canvas>
          </div>

          {/* Labels */}
          <div className="absolute top-12 inset-x-0 flex justify-center pointer-events-none">
            <motion.p
              className="text-[#c9a96e]/35 text-[9px] tracking-[0.55em] uppercase"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
            >
              — Das Wappentier · BWH29 —
            </motion.p>
          </div>
          <div className="absolute bottom-10 inset-x-0 flex justify-center pointer-events-none">
            <motion.div
              animate={{ y: [0, 5, 0] }}
              transition={{ repeat: Infinity, duration: 2.5 }}
              className="text-white/15 text-[9px] tracking-[0.4em] uppercase"
            >
              Scroll ↓
            </motion.div>
          </div>
        </div>
      </div>

      {/* ════════════════════ APARTMENT — STICKY SIDEBAR ═════════════════════
          Left panel sticky, right column scrolls 4 images (each 100vh)         */}
      <div className="flex bg-[#0a0a0a]">
        {/* Left sticky text */}
        <div className="hidden lg:flex w-[45%] sticky top-0 h-screen flex-col justify-center px-12 xl:px-16 border-r border-white/5 shrink-0">
          <p className="text-[#c9a96e]/50 text-[9px] tracking-[0.45em] uppercase mb-6">Exklusiver Rückzugsort · 1.336m</p>
          <h2
            className="text-5xl xl:text-6xl font-light text-white leading-tight mb-5"
            style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
          >
            Das<br />Apartment
          </h2>
          <div className="w-8 h-px bg-[#c9a96e]/35 mb-7" />
          <p className="text-white/40 text-sm leading-relaxed font-light mb-8">
            Unser 3-Zimmer-Apartment BWH29 im Jagdhaus des Bergresorts Berwanger Hof. Private finnische Sauna, Hot Tub auf der Terrasse, direkter Panoramablick auf die Zugspitze.
          </p>
          <ul className="space-y-2.5 mb-10">
            {['Vollausgestattete Küche', 'Hochwertige Betten & Bettwäsche', 'Kostenloses WLAN', 'Balkon / Terrasse mit Bergblick'].map((item, i) => (
              <li key={i} className="flex items-center gap-3 text-white/35 text-sm">
                <span className="w-4 h-px bg-[#661822]/50 shrink-0" />
                {item}
              </li>
            ))}
          </ul>
          <Link
            href="/apartment"
            className="inline-flex items-center gap-2.5 px-7 py-3.5 border border-white/10 hover:border-[#c9a96e]/40 text-white/50 hover:text-[#c9a96e] text-[10px] tracking-[0.25em] uppercase transition-all w-fit hover:gap-4"
          >
            Alle Details <ArrowRight size={12} />
          </Link>
        </div>

        {/* Right: scrolling images */}
        <div className="flex-1 lg:w-[55%]">
          {/* Mobile header */}
          <div className="lg:hidden px-8 py-16">
            <p className="text-[#c9a96e]/50 text-[9px] tracking-[0.45em] uppercase mb-4">Das Apartment</p>
            <h2
              className="text-4xl font-light text-white mb-6"
              style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
            >Das Apartment</h2>
            <p className="text-white/40 text-sm mb-8">Unser 3-Zimmer-Apartment BWH29 mit privater Sauna, Hot Tub und Zugspitz-Panorama.</p>
            <Link href="/apartment" className="inline-flex items-center gap-2 px-6 py-3 border border-white/10 text-white/50 text-[10px] tracking-widest uppercase hover:border-[#c9a96e]/40 hover:text-[#c9a96e] transition-all">
              Details <ArrowRight size={12} />
            </Link>
          </div>
          {[
            { src: '/images/c-bbh-fw05-fta-2507-04-65xbm9n44d48gr0.webp', label: 'Wohnzimmer' },
            { src: '/images/c-bbh-fw07-fta-2507-01-an5vezq626han68.webp', label: 'Schlafzimmer' },
            { src: '/images/b-bbh-fw09-fta-2507-02-kz4r8a4ex3fk9qq.webp', label: 'Küche & Dining' },
            { src: '/images/c-bbh-fw13-fta-2507-04-pt3pb3xx0tv4xa8.webp', label: 'Terrasse' },
          ].map(({ src, label }, i) => (
            <div key={i} className="relative lg:h-screen h-[60vw] overflow-hidden">
              <img src={src} alt={label} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <div className="absolute bottom-6 left-6 lg:bottom-8 lg:left-8">
                <span className="text-white/40 text-[9px] tracking-[0.4em] uppercase">{String(i + 1).padStart(2, '0')} — {label}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ════════════════════════ DAS RESORT ═════════════════════════════════
          Dark, asymmetric: scattered large numbers + text + two images         */}
      <section className="bg-[#080608] py-24 md:py-40 relative" style={{ overflow: 'clip' }}>
        <div className="max-w-6xl mx-auto px-8 md:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24">
            {/* Left col */}
            <div>
              <motion.p
                className="text-[#c9a96e]/50 text-[9px] tracking-[0.45em] uppercase mb-6"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
              >
                Bergresort Berwanger Hof
              </motion.p>
              <motion.h2
                className="text-5xl md:text-6xl font-light text-white leading-tight mb-6"
                style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
              >
                Das Resort
              </motion.h2>
              <div className="w-8 h-px bg-[#c9a96e]/30 mb-8" />

              {/* Three stats */}
              <div className="grid grid-cols-3 gap-6 mb-10">
                {[
                  { n: 1963, s: '', l: 'Gegründet' },
                  { n: 44, s: 'M€', l: 'Investition' },
                  { n: 2025, s: '', l: 'Design Award' },
                ].map((st, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                  >
                    <p
                      className="text-2xl md:text-3xl font-light text-[#c9a96e]"
                      style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
                    >
                      <CountUp end={st.n} suffix={st.s} />
                    </p>
                    <p className="text-white/25 text-[9px] tracking-[0.3em] uppercase mt-1">{st.l}</p>
                  </motion.div>
                ))}
              </div>

              <motion.p
                className="text-white/40 text-sm leading-relaxed font-light mb-10"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
              >
                Einst Treffpunkt von Stars & Prominenz rund um Sängerin Margot Werner. Mit 44 Millionen Euro Investition entsteht hier ein Luxusresort der Extraklasse — German Design Award 2025. Das Jagdhaus seit Sommer 2025 in Betrieb.
              </motion.p>

              <ul className="space-y-2 mb-10">
                {['ALPS Kitchen Restaurant', 'Panoramasaunen', 'Infinity-Aussenpool', 'Massage & Spa buchbar', 'Rezeption & Gästebetreuung'].map((item, i) => (
                  <motion.li
                    key={i}
                    className="flex items-center gap-3 text-white/35 text-sm"
                    initial={{ opacity: 0, x: -12 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.06 + 0.3 }}
                  >
                    <span className="w-4 h-px bg-[#661822]/40 shrink-0" />
                    {item}
                  </motion.li>
                ))}
              </ul>
            </div>

            {/* Right col: stacked images, offset */}
            <div className="flex flex-col gap-4">
              <Parallax speed={0.08} className="w-full h-64 md:h-80">
                <img
                  src="/images/c-christian-horn-alps-resorts-2503-04-tmwfyk9h3maa83r.webp"
                  alt="Resort"
                  className="w-full h-full object-cover"
                />
              </Parallax>
              <div className="grid grid-cols-2 gap-4 lg:ml-12">
                <motion.div
                  className="overflow-hidden h-40"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.1 }}
                >
                  <img src="/images/bbh_restaurant_fta_2507_02-1-z4zz9qvn99xxk3y.webp" alt="Restaurant" className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
                </motion.div>
                <motion.div
                  className="overflow-hidden h-40"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.2 }}
                >
                  <img src="/images/bbh-wellness-fta-2507-07-1a7447m8skp9ywj.webp" alt="Wellness" className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════ GÄSTEKARTE ══════════════════════════════════
          Giant "50+" as ghost background, benefits in front                     */}
      <section className="bg-[#28070a] py-24 md:py-36 relative" style={{ overflow: 'clip' }}>
        {/* Giant ghost number */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
          <span
            className="font-light leading-none"
            style={{
              fontFamily: 'var(--font-cormorant), Georgia, serif',
              fontSize: '45vw',
              color: 'transparent',
              WebkitTextStroke: '1px rgba(201,169,110,0.06)',
            }}
          >
            50+
          </span>
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-8 text-center">
          <motion.div
            className="inline-flex items-center justify-center w-12 h-12 border border-[#661822]/25 mb-8"
            initial={{ opacity: 0, rotate: -8 }}
            whileInView={{ opacity: 1, rotate: 0 }}
            viewport={{ once: true }}
          >
            <Ticket size={18} className="text-[#c9a96e]/60" />
          </motion.div>
          <motion.p
            className="text-[#c9a96e]/40 text-[9px] tracking-[0.5em] uppercase mb-4"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            Tiroler Zugspitz Arena
          </motion.p>
          <motion.h2
            className="text-4xl md:text-5xl font-light text-white mb-4"
            style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            Die Gästekarte
          </motion.h2>
          <motion.p
            className="text-[#c9a96e] text-5xl md:text-7xl font-light mb-3"
            style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.15, duration: 0.7 }}
          >
            <CountUp end={50} suffix="+" duration={2} />
          </motion.p>
          <p className="text-white/25 text-[9px] tracking-widest uppercase mb-12">Vergünstigungen & Leistungen inklusive</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg mx-auto">
            {[
              'Bergbahnen kostenlos oder stark reduziert',
              'Öffentliche Verkehrsmittel gratis',
              'Eintritt in Schwimmbäder inklusive',
              'Geführte Wanderungen inklusive',
            ].map((b, i) => (
              <motion.div
                key={i}
                className="flex items-center gap-3 p-4 border border-white/5 hover:border-[#c9a96e]/18 transition-colors text-left"
                initial={{ opacity: 0, x: i % 2 === 0 ? -16 : 16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
              >
                <span className="w-3 h-px bg-[#c9a96e]/40 shrink-0" />
                <span className="text-white/45 text-sm">{b}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════ DIE REGION — SPLIT SCREEN ══════════════════
          Left half: Winter image. Right half: Summer image.
          Both parallax in opposite vertical directions.                         */}
      <div ref={regionRef} className="relative h-[80vh] md:h-screen" style={{ overflow: 'clip' }}>
        {/* Winter — left */}
        <div className="absolute inset-y-0 left-0 w-1/2">
          <motion.img
            src="/images/berwang-cam01-01-v4-winter-c1npc4chjjh6xw7.webp"
            alt="Winter"
            style={{ y: winterY, height: '130%', width: '100%', top: '-15%', position: 'absolute', objectFit: 'cover' }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/30" />
          <div className="absolute inset-0 bg-gradient-to-r from-transparent to-black/40" />
          <div className="absolute bottom-0 left-0 p-8 md:p-12">
            <p className="text-[#c9a96e]/50 text-[9px] tracking-[0.4em] uppercase mb-2">Saison</p>
            <h3
              className="text-3xl md:text-4xl font-light text-white mb-4"
              style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
            >
              Winter
            </h3>
            <ul className="space-y-1.5">
              {['142 km Pisten', '131 km Langlaufloipen', '60+ km Winterwanderwege', 'Nachtskilauf Berwang'].map((t, i) => (
                <li key={i} className="flex items-center gap-2 text-white/55 text-xs">
                  <span className="w-3 h-px bg-[#c9a96e]/40 shrink-0" />{t}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-px bg-white/10 z-10" />

        {/* Section label - centered */}
        <div className="absolute top-8 inset-x-0 flex justify-center z-10">
          <div className="text-center">
            <p className="text-white/20 text-[9px] tracking-[0.5em] uppercase">Tiroler Zugspitz Arena</p>
          </div>
        </div>

        {/* Summer — right */}
        <div className="absolute inset-y-0 right-0 w-1/2">
          <motion.img
            src="/images/biken-blindseetrail-zugspitzarena-cjorda-pn6pbnxedsyrxq8.webp"
            alt="Sommer"
            style={{ y: summerY, height: '130%', width: '100%', top: '-15%', position: 'absolute', objectFit: 'cover' }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/30" />
          <div className="absolute inset-0 bg-gradient-to-l from-transparent to-black/40" />
          <div className="absolute bottom-0 right-0 p-8 md:p-12 text-right">
            <p className="text-[#c9a96e]/50 text-[9px] tracking-[0.4em] uppercase mb-2">Saison</p>
            <h3
              className="text-3xl md:text-4xl font-light text-white mb-4"
              style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
            >
              Sommer
            </h3>
            <ul className="space-y-1.5">
              {['300 km Wanderwege', '3.000 km Biketouren', 'Approved Bike Area', 'Bergbahnen mit Gästekarte gratis'].map((t, i) => (
                <li key={i} className="flex items-center justify-end gap-2 text-white/55 text-xs">
                  {t}<span className="w-3 h-px bg-[#c9a96e]/40 shrink-0" />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* ════════════════════════ REVIEWS ═════════════════════════════════════ */}
      <section className="bg-[#f2ede6] py-24 md:py-36">
        <div className="max-w-6xl mx-auto px-8 md:px-12">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-16">
            <div>
              <motion.p
                className="text-[#661822] text-[9px] tracking-[0.45em] uppercase mb-3"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
              >
                Gästestimmen
              </motion.p>
              <motion.h2
                className="text-4xl md:text-5xl font-light text-[#080608]"
                style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
              >
                Gästebewertungen
              </motion.h2>
            </div>
            {reviews.length > 0 && (
              <motion.div
                className="flex items-center gap-4 border border-[#080608]/10 px-6 py-4 bg-white shrink-0"
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
              >
                <span
                  className="text-4xl font-light text-[#080608]"
                  style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
                >
                  {avgRating.toFixed(1)}
                </span>
                <div>
                  <div className="flex gap-0.5 mb-1">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={12} className={i < Math.round(avgRating) ? 'fill-[#661822] text-[#661822]' : 'text-gray-200'} />
                    ))}
                  </div>
                  <p className="text-[9px] text-[#080608]/35 tracking-wider">{reviews.length} Bewertungen</p>
                </div>
              </motion.div>
            )}
          </div>
          <ReviewsSection limit={3} />
          <div className="mt-12">
            <Link
              href="/reviews"
              className="inline-flex items-center gap-2.5 px-7 py-3.5 border border-[#080608]/12 hover:border-[#661822]/40 text-[#080608]/40 hover:text-[#661822] text-[9px] tracking-[0.3em] uppercase transition-all hover:gap-4"
            >
              Alle Bewertungen <ArrowRight size={12} />
            </Link>
          </div>
        </div>
      </section>

      {/* ══════════════════════ ANREISE + BOOKING CTA ═════════════════════════
          Two-part final section: minimal arrival, then full gradient CTA        */}
      <section className="bg-white py-20 md:py-28">
        <div className="max-w-5xl mx-auto px-8 md:px-12">
          <div className="text-center mb-14">
            <motion.p
              className="text-[#661822] text-[9px] tracking-[0.45em] uppercase mb-3"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
            >
              Anreise
            </motion.p>
            <motion.h2
              className="text-4xl md:text-5xl font-light text-[#080608]"
              style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              So finden Sie uns
            </motion.h2>
            <div className="w-7 h-px bg-[#661822]/40 mx-auto mt-4" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 border border-[#080608]/7">
            {[
              { icon: Car, title: 'Per Auto', text: 'A14 Arlbergautobahn,\nAusfahrt Reutte → Lermoos.\nVon München ca. 2 Stunden.' },
              { icon: MapPin, title: 'Adresse', text: 'Alps Resorts\nBerwang 25, 6622 Berwang\nTirol, Österreich' },
              { icon: Navigation, title: 'GPS', text: '47.4112° N\n10.7491° E' },
            ].map(({ icon: Icon, title, text }, i) => (
              <motion.div
                key={title}
                className="flex flex-col items-center text-center p-10 border-b md:border-b-0 md:border-r border-[#080608]/7 last:border-0 hover:bg-[#f2ede6]/50 transition-colors"
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <div className="w-11 h-11 border border-[#661822]/15 flex items-center justify-center mb-5">
                  <Icon size={17} className="text-[#661822]" />
                </div>
                <h3 className="text-[9px] font-semibold text-[#080608] mb-3 tracking-[0.25em] uppercase">{title}</h3>
                <p className="text-sm text-[#080608]/38 leading-relaxed font-light whitespace-pre-line">{text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Booking CTA */}
      <section className="relative py-32 md:py-48" style={{ overflow: 'clip' }}>
        <div className="absolute inset-0 bg-gradient-to-br from-[#571a20] via-[#661822] to-[#28070a]" />
        <Parallax speed={0.05} className="absolute inset-0 opacity-12">
          <img
            src="/images/c-christian-horn-alps-resorts-2503-65-7t9e6qc7h0zzbcb.webp"
            alt=""
            className="w-full h-full object-cover"
          />
        </Parallax>

        <div className="relative z-10 max-w-2xl mx-auto px-8 text-center">
          <motion.p
            className="text-white/30 text-[9px] tracking-[0.5em] uppercase mb-8"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            Apartment BWH29
          </motion.p>
          <motion.h2
            className="text-5xl md:text-7xl font-light text-white leading-[0.92] mb-6"
            style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1, duration: 1 }}
          >
            Jetzt buchen
          </motion.h2>
          <div className="w-9 h-px bg-white/15 mx-auto mb-8" />
          <motion.p
            className="text-white/40 text-base leading-relaxed mb-2 font-light"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            Erleben Sie die Magie der Tiroler Bergwelt in höchstem Komfort.
          </motion.p>
          <motion.p
            className="text-white/25 text-sm mb-14 font-light"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.25 }}
          >
            Direkte Anfragen willkommen — wir antworten innerhalb von 24 Stunden.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.35 }}
          >
            <Link
              href="/contact"
              className="inline-flex items-center gap-3 px-12 py-5 bg-[#c9a96e] hover:bg-[#d4b87c] text-[#080608] text-[10px] tracking-[0.3em] uppercase font-medium transition-all hover:gap-5"
            >
              Kontakt aufnehmen <ArrowRight size={13} />
            </Link>
          </motion.div>
        </div>
      </section>

    </main>
  )
}
