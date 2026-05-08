'use client'

export default function BookingPage() {
  return (
    <main className="min-h-screen">

      {/* ══════════════════ HERO ══════════════════ */}
      <section className="relative w-full h-[50vh] min-h-[360px] flex items-end overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center scale-[1.03]"
          style={{ backgroundImage: 'url(/images/i-bbh-fta-2507-01-t7rx5aa0vjmdnfd.webp)' }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/20" />

        <div className="relative z-10 w-full max-w-5xl mx-auto px-6 pb-16 md:pb-24">
          <p className="text-white/60 text-[11px] font-medium tracking-[0.4em] uppercase mb-5">
            Apartment BWH29
          </p>
          <h1
            className="text-5xl sm:text-6xl md:text-7xl font-light text-white mb-4 leading-tight"
            style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
          >
            Buchung
          </h1>
          <div className="flex items-center gap-3">
            <span className="w-8 h-px bg-white/40" />
            <span className="text-white/70 text-[11px] tracking-[0.3em] uppercase">
              So funktioniert die Buchung
            </span>
          </div>
        </div>
      </section>

      {/* ══════════════════ CONTENT ══════════════════ */}
      <section className="bg-[#F2F0EF] py-24 md:py-36">
        <div className="max-w-5xl mx-auto px-6">
          <div className="max-w-2xl">
            <p className="text-[#661822] text-[11px] font-medium tracking-[0.3em] uppercase mb-5">
              So funktioniert die Buchung
            </p>
            <h2
              className="text-4xl md:text-5xl font-light text-gray-900 mb-3 leading-tight"
              style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
            >
              Ihr Aufenthalt beginnt hier
            </h2>
            <div className="w-8 h-px bg-[#661822]/50 mb-10" />
          </div>
        </div>
      </section>

    </main>
  )
}
