'use client'

import { useTranslation } from '@/lib/i18n'

export default function DatenschutzPage() {
  const { t } = useTranslation()

  return (
    <main className="min-h-screen">
      <section className="relative h-[35vh] min-h-[260px] flex items-end overflow-hidden bg-[#b4b0a8]">
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 to-black/60" />
        <div className="relative z-10 w-full max-w-4xl mx-auto px-6 pb-14 md:pb-20">
          <p className="text-gray-500 text-[11px] font-medium tracking-[0.4em] uppercase mb-5">BWH29</p>
          <h1
            className="text-5xl sm:text-6xl font-light text-gray-900 leading-tight"
            style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
          >
            {t('legal.datenschutz.title')}
          </h1>
        </div>
      </section>

      <section className="bg-white py-20 md:py-28">
        <div className="max-w-4xl mx-auto px-6">
          <div className="prose prose-gray max-w-none">
            <p className="text-gray-500 text-sm font-light leading-relaxed">
              {t('legal.placeholder')}
            </p>
          </div>
        </div>
      </section>
    </main>
  )
}
