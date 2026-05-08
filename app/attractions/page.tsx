'use client'

import { useState, useEffect } from 'react'
import { Mountain, MapPin, Castle, Waves, Building2, TreePine, Compass, Car, Loader2, ExternalLink } from 'lucide-react'
import { fetchPublishedAttractions } from '@/lib/attraction-actions'
import { useTranslation } from '@/lib/i18n'
import type { Attraction } from '@/types'

/* ─── Static featured attractions with generated images ─── */
const featuredAttractions = [
  {
    titleKey: 'attractions.neuschwanstein',
    descKey: 'attractions.neuschwanstein.desc',
    distance: '~25 km',
    icon: Castle,
    image: '/images/attraction-neuschwanstein.png',
    tag: 'König Ludwig II.',
  },
  {
    titleKey: 'attractions.hangbridge',
    descKey: 'attractions.hangbridge.desc',
    distance: '~20 km',
    icon: Compass,
    image: '/images/attraction-haengebruecke.png',
    tag: '400 m lang · 104 m hoch',
  },
  {
    titleKey: 'attractions.zugspitze',
    descKey: 'attractions.zugspitze.desc',
    distance: 'In der Region',
    icon: Mountain,
    image: '/images/attraction-zugspitze.png',
    tag: '2.962 m · 400 Gipfel',
  },
  {
    titleKey: 'attractions.lake',
    descKey: 'attractions.lake.desc',
    distance: '~15 min',
    icon: Waves,
    image: '/images/attraction-see.png',
    tag: 'Türkisfarbener Bergsee',
  },
  {
    titleKey: 'attractions.linderhof',
    descKey: 'attractions.linderhof.desc',
    distance: '~25 km',
    icon: Castle,
    image: '/images/attraction-linderhof.png',
    tag: 'König Ludwig II.',
  },
  {
    titleKey: 'attractions.area47',
    descKey: 'attractions.area47.desc',
    distance: '~1 Std.',
    icon: TreePine,
    image: '/images/attraction-area47.png',
    tag: 'Größter Outdoor-Park Österreichs',
  },
  {
    titleKey: 'attractions.innsbruck',
    descKey: 'attractions.innsbruck.desc',
    distance: '~1 Std.',
    icon: Building2,
    image: '/images/attraction-innsbruck.png',
    tag: 'Tiroler Landeshauptstadt',
  },
]

const nearbyCities = [
  { name: 'München', time: '~1,5 Std.', note: 'mautfrei über A7/A95' },
  { name: 'Zürich', time: '~2,5 Std.' },
  { name: 'Stuttgart', time: '~2,5 Std.' },
  { name: 'Düsseldorf', time: '~5 Std.' },
]

export default function AttractionsPage() {
  const { t } = useTranslation()
  const [isLoading, setIsLoading] = useState(true)
  const [attractions, setAttractions] = useState<Attraction[]>([])

  useEffect(() => {
    fetchPublishedAttractions().then((data) => {
      setAttractions(data)
      setIsLoading(false)
    })
  }, [])

  return (
    <main className="min-h-screen">

      {/* ══════════════════ HERO — ZUGSPITZE PANORAMA ══════════════════ */}
      <section className="relative h-[70vh] min-h-[480px] flex items-end overflow-hidden">
        {/* Use the Zugspitze panorama as the main hero */}
        <div
          className="absolute inset-0 bg-cover bg-center scale-[1.04]"
          style={{ backgroundImage: 'url(/images/attraction-zugspitze.png)' }}
        />
        {/* Strong gradient — ensures max text readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-black/20" />
        {/* Top bar darkness for navbar */}
        <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-black/50 to-transparent" />

        <div className="relative z-10 w-full max-w-6xl mx-auto px-6 pb-16 md:pb-28">
          <p className="text-white/60 text-[11px] font-medium tracking-[0.4em] uppercase mb-4">
            Tiroler Zugspitz Arena · Berwang
          </p>
          <h1
            className="text-5xl sm:text-7xl md:text-8xl font-light text-white mb-5 leading-[0.95]"
            style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
          >
            {t('attractions.title')}
          </h1>
          <div className="flex items-center gap-3 mb-0">
            <span className="w-8 h-px bg-[#661822]" />
            <p className="text-white/80 text-base md:text-lg font-light">{t('attractions.subtitle')}</p>
          </div>
        </div>
      </section>

      {/* ══════════════════ INTRO + EXTERNAL LINKS ══════════════════ */}
      <section className="bg-[#F2F0EF] py-20 md:py-28">
        <div className="max-w-6xl mx-auto px-6">

          {/* Einleitung */}
          <div className="max-w-3xl mb-16">
            <p className="text-[#661822] text-[11px] font-medium tracking-[0.3em] uppercase mb-5">Überblick</p>
            <p className="text-gray-700 text-base leading-relaxed font-light">
              Auf dieser Seite erhalten Sie einen kompakten Überblick über die zahlreichen Möglichkeiten,
              die die Region für aktive und erholsame Urlaubstage bereithält. Um Ihnen die Planung so
              einfach wie möglich zu gestalten, haben wir für Sie eine Auswahl an weiterführenden Links
              zusammengestellt. Dort finden Sie detaillierte Informationen, Inspirationen und aktuelle
              Angebote rund um die vielfältigen Aktivitäten in der Region. So können Sie sich ganz in
              Ruhe informieren und Ihren Aufenthalt individuell nach Ihren Wünschen gestalten.
            </p>
          </div>

          {/* Link cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-gray-200">

            <a
              href="https://zugspitzarena.com/de/aktivitaeten"
              target="_blank"
              rel="noopener noreferrer"
              className="group bg-white p-8 md:p-10 flex flex-col hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-start justify-between gap-3 mb-4">
                <h3
                  className="text-xl font-light text-gray-900 leading-snug"
                  style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
                >
                  Alle Aktivitäten in und rund um Berwang
                </h3>
                <ExternalLink size={14} className="text-[#661822]/40 group-hover:text-[#661822] transition-colors shrink-0 mt-1" />
              </div>
              <p className="text-sm text-gray-500 leading-relaxed font-light flex-1">
                Hier finden Sie einen umfassenden Überblick über sämtliche Aktivitäten in der gesamten Zugspitz Arena.
              </p>
              <span className="mt-6 text-[11px] tracking-[0.2em] uppercase text-[#661822] group-hover:tracking-[0.3em] transition-all">
                zugspitzarena.com
              </span>
            </a>

            <a
              href="https://www.neuschwanstein.de/"
              target="_blank"
              rel="noopener noreferrer"
              className="group bg-white p-8 md:p-10 flex flex-col hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-start justify-between gap-3 mb-4">
                <h3
                  className="text-xl font-light text-gray-900 leading-snug"
                  style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
                >
                  Königsschlösser in Füssen
                </h3>
                <ExternalLink size={14} className="text-[#661822]/40 group-hover:text-[#661822] transition-colors shrink-0 mt-1" />
              </div>
              <p className="text-sm text-gray-500 leading-relaxed font-light flex-1">
                Hier finden Sie alle Informationen rund um die Königsschlösser, inklusive der Möglichkeit, Ihre Tickets direkt online zu buchen.
              </p>
              <span className="mt-6 text-[11px] tracking-[0.2em] uppercase text-[#661822] group-hover:tracking-[0.3em] transition-all">
                neuschwanstein.de
              </span>
            </a>

            <a
              href="https://www.berwang.tirol/"
              target="_blank"
              rel="noopener noreferrer"
              className="group bg-white p-8 md:p-10 flex flex-col hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-start justify-between gap-3 mb-4">
                <h3
                  className="text-xl font-light text-gray-900 leading-snug"
                  style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
                >
                  Bergbahnen Berwang
                </h3>
                <ExternalLink size={14} className="text-[#661822]/40 group-hover:text-[#661822] transition-colors shrink-0 mt-1" />
              </div>
              <p className="text-sm text-gray-500 leading-relaxed font-light flex-1">
                Entdecken Sie auf der Website von den Bergbahnen Berwang alle wichtigen Infos für Ihren Aufenthalt. Inklusive Webcams, Ticketpreisen bis hin zu nützlichen Links für Aktivitäten im Sommer, wie im Winter.
              </p>
              <span className="mt-6 text-[11px] tracking-[0.2em] uppercase text-[#661822] group-hover:tracking-[0.3em] transition-all">
                berwang.tirol
              </span>
            </a>

          </div>
        </div>
      </section>

      {/* ══════════════════ SECTION LABEL ══════════════════ */}
      <section className="bg-white py-14 md:py-20">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex items-center gap-5 mb-12">
            <p className="text-[#661822] text-[11px] font-medium tracking-[0.3em] uppercase shrink-0">
              {t('attractions.featured')}
            </p>
            <span className="flex-1 h-px bg-gray-100" />
          </div>

          {/* ── Big hero card: Neuschwanstein ── */}
          <div className="relative overflow-hidden group mb-4">
            <img
              src={featuredAttractions[0].image}
              alt={t(featuredAttractions[0].titleKey)}
              className="w-full h-[400px] md:h-[520px] object-cover group-hover:scale-[1.02] transition-transform duration-700"
            />
            {/* Strong overlay so text is always readable */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />

            <div className="absolute bottom-0 left-0 right-0 p-8 md:p-12">
              <div className="flex items-end justify-between gap-6">
                <div className="flex-1">
                  <span className="inline-block text-[11px] text-white/70 tracking-[0.3em] uppercase border border-white/25 px-3 py-1 mb-4">
                    {featuredAttractions[0].tag}
                  </span>
                  <h2
                    className="text-4xl md:text-6xl font-light text-white mb-3 leading-tight"
                    style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
                  >
                    {t(featuredAttractions[0].titleKey)}
                  </h2>
                  <p className="text-white/85 text-base font-light max-w-xl leading-relaxed">
                    {t(featuredAttractions[0].descKey)}
                  </p>
                </div>
                {/* Distance pill — always visible */}
                <div className="shrink-0 bg-[#661822] px-5 py-3 text-center hidden md:block">
                  <MapPin size={16} className="text-white mx-auto mb-1" />
                  <span className="text-white font-semibold text-base block">{featuredAttractions[0].distance}</span>
                </div>
              </div>
            </div>
          </div>

          {/* ── Grid of remaining 6 ── */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {featuredAttractions.slice(1).map((item) => {
              const Icon = item.icon
              return (
                <div key={item.titleKey} className="group relative overflow-hidden bg-gray-50">
                  <div className="relative overflow-hidden">
                    <img
                      src={item.image}
                      alt={t(item.titleKey)}
                      className="w-full h-56 object-cover group-hover:scale-[1.05] transition-transform duration-700"
                    />
                    {/* Strong gradient — always readable text on image */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/88 via-black/30 to-transparent" />

                    {/* Distance badge — high contrast */}
                    <div className="absolute top-3 right-3 bg-[#661822] px-3 py-1.5 flex items-center gap-1.5">
                      <MapPin size={11} className="text-white" />
                      <span className="text-white text-xs font-semibold tracking-wide">{item.distance}</span>
                    </div>

                    {/* Bottom text on image */}
                    <div className="absolute bottom-0 left-0 right-0 p-5">
                      <span className="text-white/70 text-[11px] tracking-[0.2em] uppercase">{item.tag}</span>
                      <h3
                        className="text-2xl font-light text-white mt-0.5 leading-tight"
                        style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
                      >
                        {t(item.titleKey)}
                      </h3>
                    </div>
                  </div>

                  {/* Description row */}
                  <div className="p-5">
                    <p className="text-gray-600 text-sm leading-relaxed font-light">
                      {t(item.descKey)}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ══════════════════ CITY DISTANCES ══════════════════ */}
      <section className="bg-[#661822] py-20 md:py-28">
        <div className="max-w-5xl mx-auto px-6">
          <div className="text-center mb-14">
            <p className="text-white/60 text-[11px] font-medium tracking-[0.3em] uppercase mb-3">Anreise</p>
            <h2
              className="text-3xl md:text-4xl font-light text-white"
              style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
            >
              {t('attractions.cities.title')}
            </h2>
          </div>

          {/* City cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-white/10">
            {nearbyCities.map((city) => (
              <div
                key={city.name}
                className="bg-[#661822] flex flex-col items-center text-center p-10 hover:bg-[#803137] transition-colors group"
              >
                <Car size={24} className="text-white mb-5" />
                <span className="text-white text-xl font-light mb-2 tracking-wide"
                  style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
                >
                  {city.name}
                </span>
                <span className="text-white/80 text-base font-medium">{city.time}</span>
                {city.note && (
                  <span className="text-white/55 text-xs mt-2 tracking-wide">{city.note}</span>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════ DB-MANAGED ATTRACTIONS ══════════════════ */}
      {(isLoading || attractions.length > 0) && (
        <section className="bg-[#F2F0EF] py-24 md:py-32">
          <div className="max-w-6xl mx-auto px-6">
            <div className="text-center mb-14">
              <p className="text-[#661822] text-[11px] font-medium tracking-[0.3em] uppercase mb-4">Entdecken</p>
              <h2
                className="text-4xl md:text-5xl font-light text-gray-900 mb-3"
                style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
              >
                {t('attractions.more')}
              </h2>
              <div className="w-8 h-px bg-[#661822]/50 mx-auto" />
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center py-16">
                <Loader2 className="h-6 w-6 animate-spin text-[#661822]/60" />
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {attractions.map((attraction) => (
                  <div
                    key={attraction.id}
                    className="group bg-white overflow-hidden hover:shadow-md transition-shadow duration-300"
                  >
                    {attraction.imageUrl ? (
                      <div className="relative overflow-hidden">
                        <img
                          src={attraction.imageUrl}
                          alt={attraction.title}
                          className="w-full h-52 object-cover group-hover:scale-105 transition-transform duration-700"
                        />
                        {attraction.distance && (
                          <span className="absolute top-3 right-3 bg-[#661822] text-white text-xs font-semibold px-3 py-1.5 flex items-center gap-1.5">
                            <MapPin size={11} />
                            {attraction.distance}
                          </span>
                        )}
                      </div>
                    ) : (
                      <div className="relative w-full h-52 bg-gray-50 flex flex-col items-center justify-center">
                        <Mountain size={32} className="text-gray-200 mb-2" />
                        {attraction.distance && (
                          <span className="absolute top-3 right-3 border border-[#661822]/20 text-[#661822] text-xs font-medium px-3 py-1.5 flex items-center gap-1.5">
                            <MapPin size={11} />
                            {attraction.distance}
                          </span>
                        )}
                      </div>
                    )}
                    <div className="p-6">
                      <h3
                        className="text-xl font-light text-gray-900 mb-2"
                        style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
                      >
                        {attraction.title}
                      </h3>
                      <p className="text-sm text-gray-600 leading-relaxed font-light">{attraction.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

    </main>
  )
}
