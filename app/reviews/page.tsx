'use client'

import { useState, useMemo, useEffect, useRef } from 'react'
import { Star, Quote } from 'lucide-react'
import { fetchPublishedReviews } from '@/lib/review-actions'
import { calculateAverageRating, filterReviews, sortReviews, getRelativeDate } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { PhotoLightbox } from '@/components/PhotoLightbox'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useTranslation } from '@/lib/i18n'
import type { ReviewFilter, Review } from '@/types'

const REVIEWS_PER_PAGE = 9

/* ─── Animated counter ─── */
function useCountUp(target: number, duration = 1400) {
  const [count, setCount] = useState(0)
  const started = useRef(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started.current) {
        started.current = true
        let t0: number
        const step = (ts: number) => {
          if (!t0) t0 = ts
          const p = Math.min((ts - t0) / duration, 1)
          setCount(Math.floor(p * target))
          if (p < 1) requestAnimationFrame(step)
          else setCount(target)
        }
        requestAnimationFrame(step)
      }
    }, { threshold: 0.3 })
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [target, duration])
  return { count, ref }
}

/* ─── Rating bar ─── */
function RatingBar({ stars, count, total }: { stars: number; count: number; total: number }) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0
  return (
    <div className="flex items-center gap-4">
      <span className="text-gray-500 text-sm w-3 text-right shrink-0 font-medium">{stars}</span>
      <Star size={13} className="text-[#D4AF37] fill-[#D4AF37] shrink-0" />
      <div className="flex-1 h-1.5 bg-gray-200 relative overflow-hidden rounded-full">
        <div
          className="absolute top-0 left-0 h-full bg-[#661822] transition-all duration-1000 rounded-full"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-gray-500 text-sm w-5 shrink-0 text-right">{count}</span>
    </div>
  )
}

/* ─── Review card ─── */
function ReviewCard({ review, featured = false }: { review: Review; featured?: boolean }) {
  const { t } = useTranslation()
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState(0)
  const visiblePhotos = review.photos.slice(0, featured ? 6 : 3)
  const remainingPhotos = Math.max(0, review.photos.length - (featured ? 6 : 3))

  return (
    <>
      <article className={`group relative bg-white border border-gray-100 hover:border-[#661822]/25 transition-all duration-300 hover:shadow-sm ${featured ? 'p-10 md:p-14' : 'p-7 md:p-8'}`}>
        <div className="absolute top-0 left-0 w-0 h-0.5 bg-[#661822] group-hover:w-full transition-all duration-500" />

        {/* Stars — yellow */}
        <div className="flex items-center gap-1 mb-5">
          {[...Array(5)].map((_, i) => (
            <Star key={i} size={featured ? 16 : 13}
              className={i < review.rating ? 'fill-[#D4AF37] text-[#D4AF37]' : 'text-gray-200 fill-gray-100'}
            />
          ))}
          <span className="text-xs text-gray-300 ml-2">{review.rating}.0</span>
        </div>

        <Quote size={featured ? 44 : 30} className="text-[#661822]/15 mb-3" strokeWidth={1.5} />

        <p
          className={`text-gray-700 leading-relaxed mb-6 font-light ${featured ? 'text-xl md:text-2xl' : 'text-[15px]'}`}
          style={featured ? { fontFamily: 'var(--font-cormorant), Georgia, serif' } : {}}
        >
          {review.text}
        </p>

        <div className="flex items-center gap-3 mb-5">
          <span className="w-6 h-px bg-[#661822]" />
          <div>
            <p className="font-semibold text-gray-900 text-sm tracking-wide">{review.guestName}</p>
            <p className="text-[11px] text-gray-500 tracking-widest uppercase mt-0.5">{getRelativeDate(review.submittedAt)}</p>
          </div>
        </div>

        {visiblePhotos.length > 0 && (
          <div className="flex gap-2 flex-wrap">
            {visiblePhotos.map((photo, idx) => (
              <div key={idx} className="relative overflow-hidden cursor-pointer hover:opacity-80 transition-opacity"
                style={{ width: featured ? 72 : 52, height: featured ? 72 : 52 }}
                onClick={() => { setLightboxIndex(idx); setLightboxOpen(true) }}
              >
                <img src={photo || '/placeholder.jpg'} alt={`Review photo ${idx + 1}`} className="w-full h-full object-cover" />
                {idx === (featured ? 5 : 2) && remainingPhotos > 0 && (
                  <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                    <span className="text-gray-900 font-medium text-xs">+{remainingPhotos}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {review.adminResponse && (
          <div className="mt-6 border-l-2 border-[#661822]/30 pl-5 bg-[#661822]/5 py-3 pr-3">
            <p className="text-[11px] font-medium text-[#661822] uppercase tracking-[0.2em] mb-1.5">{review.adminResponse.adminName}</p>
            <p className="text-sm text-gray-600 leading-relaxed font-light">{review.adminResponse.text}</p>
          </div>
        )}
      </article>

      <PhotoLightbox isOpen={lightboxOpen} onClose={() => setLightboxOpen(false)} photos={review.photos} initialIndex={lightboxIndex} />
    </>
  )
}

/* ═══════════════════════════ Main Page ═══════════════════════════ */
export default function ReviewsPage() {
  const { t } = useTranslation()
  const [filter, setFilter] = useState<ReviewFilter>({ rating: 'all', sortBy: 'newest' })
  const [currentPage, setCurrentPage] = useState(1)
  const [publishedReviews, setPublishedReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPublishedReviews().then((r) => { setPublishedReviews(r); setLoading(false) })
  }, [])

  const avgRating = calculateAverageRating(publishedReviews)
  const { count: animatedCount, ref: counterRef } = useCountUp(Math.round(avgRating * 10), 1400)
  const filteredReviews = useMemo(() => sortReviews(filterReviews(publishedReviews, filter), filter.sortBy), [publishedReviews, filter])
  const totalPages = Math.ceil(filteredReviews.length / REVIEWS_PER_PAGE)
  const paginatedReviews = filteredReviews.slice((currentPage - 1) * REVIEWS_PER_PAGE, currentPage * REVIEWS_PER_PAGE)

  const ratingCounts = useMemo(() => {
    const c = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
    publishedReviews.forEach((r) => { if (r.rating >= 1 && r.rating <= 5) c[r.rating as 1 | 2 | 3 | 4 | 5]++ })
    return c
  }, [publishedReviews])

  const featuredReview = useMemo(() => {
    // Use admin-selected highlight, fall back to best 5-star review
    const highlighted = publishedReviews.find((r) => r.highlighted)
    if (highlighted) return highlighted
    const top = [...publishedReviews].filter((r) => r.rating === 5)
    return top.length > 0 ? top[0] : publishedReviews[0]
  }, [publishedReviews])

  const handleRatingChange = (value: string) => {
    setFilter({ ...filter, rating: value === 'all' ? 'all' : (parseInt(value) as 1 | 2 | 3 | 4 | 5 | 'all') })
    setCurrentPage(1)
  }
  const handleSortChange = (value: string) => {
    setFilter({ ...filter, sortBy: value as 'newest' | 'highest' | 'lowest' })
    setCurrentPage(1)
  }

  return (
    <main className="min-h-screen">

      {/* ══════════════════ HERO ══════════════════ */}
      <section className="relative h-[55vh] min-h-[380px] flex items-end overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center scale-[1.03]"
          style={{ backgroundImage: 'url(/images/bbh-wellness-fta-2507-05-a6cm1scv18pxc7b.webp)' }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/20" />

        <div className="relative z-10 w-full max-w-6xl mx-auto px-6 pb-16 md:pb-24">
          <p className="text-white/60 text-[11px] font-medium tracking-[0.4em] uppercase mb-5">
            Gästestimmen
          </p>
          <h1
            className="text-6xl sm:text-7xl md:text-9xl font-light text-white leading-[0.92] mb-6"
            style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
          >
            {t('reviews.title')}
          </h1>
          <div className="flex items-center gap-4">
            <span className="w-10 h-px bg-white/40" />
            <p className="text-white/70 text-base md:text-lg font-light">{t('reviews.subtitle')}</p>
          </div>
        </div>
      </section>

      {/* ══════════════════ STATS PANEL — PURPLE BG, FULLY READABLE ══════════════════ */}
      {!loading && publishedReviews.length > 0 && (
        <section ref={counterRef} className="bg-[#661822]">
          <div className="max-w-6xl mx-auto px-6 py-16 md:py-20">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-20 items-center">

              {/* Left — big number */}
              <div>
                <p className="text-white/60 text-[11px] tracking-[0.3em] uppercase mb-4">Durchschnittsbewertung</p>
                <div className="flex items-baseline gap-4 mb-4">
                  <span
                    className="text-8xl md:text-[9rem] font-light text-white leading-none"
                    style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
                  >
                    {(animatedCount / 10).toFixed(1)}
                  </span>
                  <span className="text-white/50 text-3xl font-light"
                    style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
                  >/ 5</span>
                </div>
                <div className="flex items-center gap-1.5 mb-3">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={22}
                      className={i < Math.round(avgRating) ? 'fill-[#D4AF37] text-[#D4AF37]' : 'text-white/20 fill-white/10'}
                    />
                  ))}
                </div>
                <p className="text-white/60 text-sm tracking-widest uppercase">
                  {publishedReviews.length} {t('reviews.reviews')}
                </p>
              </div>

              {/* Right — breakdown bars */}
              <div>
                <p className="text-white/60 text-[11px] tracking-[0.3em] uppercase mb-6">Bewertungsübersicht</p>
                <div className="space-y-4">
                  {[5, 4, 3, 2, 1].map((stars) => {
                    const cnt = ratingCounts[stars as 1 | 2 | 3 | 4 | 5]
                    const pct = publishedReviews.length > 0 ? Math.round((cnt / publishedReviews.length) * 100) : 0
                    return (
                      <div key={stars} className="flex items-center gap-4">
                        <span className="text-white text-sm w-3 text-right shrink-0 font-medium">{stars}</span>
                        <Star size={13} className="text-[#D4AF37] fill-[#D4AF37] shrink-0" />
                        <div className="flex-1 h-2 bg-white/15 relative overflow-hidden rounded-full">
                          <div className="absolute top-0 left-0 h-full bg-[#D4AF37] transition-all duration-1000 rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="text-white/60 text-sm w-5 shrink-0 text-right">{cnt}</span>
                      </div>
                    )
                  })}
                </div>
              </div>

            </div>
          </div>
        </section>
      )}

      {/* ══════════════════ FEATURED HIGHLIGHT REVIEW ══════════════════ */}
      {!loading && featuredReview && (
        <section className="bg-white pt-14 pb-4">
          <div className="max-w-6xl mx-auto px-6">
            <div className="flex items-center gap-4 mb-8">
              <span className="text-[#661822] text-[11px] tracking-[0.3em] uppercase font-medium">Highlight</span>
              <span className="flex-1 h-px bg-[#661822]/20" />
              <Star size={14} className="text-[#661822] fill-[#661822]" />
            </div>
            <ReviewCard review={featuredReview} featured={true} />
          </div>
        </section>
      )}

      {/* ══════════════════ FILTER BAR ══════════════════ */}
      <section className="bg-white py-8 border-t border-[#661822]/10">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-end justify-between">
            <div className="flex gap-4 flex-wrap">
              <div>
                <label className="text-[11px] font-medium text-[#661822] uppercase tracking-[0.2em] block mb-2">
                  {t('reviews.filter.all')}
                </label>
                <Select value={filter.rating === 'all' ? 'all' : String(filter.rating)} onValueChange={handleRatingChange}>
                  <SelectTrigger className="bg-white border-[#661822]/25 rounded-none h-9 w-[165px] text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t('reviews.filter.all')}</SelectItem>
                    {[5, 4, 3, 2, 1].map((n) => (
                      <SelectItem key={n} value={String(n)}>{n} {n === 1 ? t('reviews.filter.star') : t('reviews.filter.stars')}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-[11px] font-medium text-[#661822] uppercase tracking-[0.2em] block mb-2">
                  {t('reviews.sort')}
                </label>
                <Select value={filter.sortBy} onValueChange={handleSortChange}>
                  <SelectTrigger className="bg-white border-[#661822]/25 rounded-none h-9 w-[165px] text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="newest">{t('reviews.sort.newest')}</SelectItem>
                    <SelectItem value="highest">{t('reviews.sort.highest')}</SelectItem>
                    <SelectItem value="lowest">{t('reviews.sort.lowest')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            {filteredReviews.length > 0 && (
              <p className="text-[11px] text-[#661822]/60 tracking-widest uppercase">{filteredReviews.length} Bewertungen</p>
            )}
          </div>
        </div>
      </section>

      {/* ══════════════════ MASONRY REVIEWS GRID ══════════════════ */}
      <section className="bg-[#F2F0EF] py-6 pb-24">
        <div className="max-w-6xl mx-auto px-6">
          {loading ? (
            <div className="text-center py-24">
              <div className="w-8 h-8 border-2 border-[#661822]/20 rounded-full animate-spin border-t-[#661822] mx-auto mb-4" />
              <p className="text-gray-500 text-sm font-light">{t('reviews.loading')}</p>
            </div>
          ) : paginatedReviews.length > 0 ? (
            <>
              <div className="columns-1 md:columns-2 lg:columns-3 gap-4">
                {paginatedReviews
                  .filter((r) => r.id !== featuredReview?.id || filter.rating !== 'all')
                  .map((review) => (
                    <div key={review.id} className="break-inside-avoid mb-4">
                      <ReviewCard review={review} />
                    </div>
                  ))}
              </div>
              {totalPages > 1 && (
                <div className="flex justify-center items-center gap-2 mt-14">
                  <Button
                    variant="outline"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="border-[#661822]/25 text-[#661822] rounded-none text-[11px] tracking-widest uppercase hover:bg-[#661822]/5"
                  >
                    {t('reviews.previous')}
                  </Button>
                  {[...Array(totalPages)].map((_, i) => (
                    <Button key={i + 1} onClick={() => setCurrentPage(i + 1)}
                      className={`rounded-none text-xs w-9 h-9 p-0 ${currentPage === i + 1
                          ? 'bg-[#661822] hover:bg-[#661822]/90 text-white border-[#661822]'
                          : 'bg-white border border-[#661822]/20 text-gray-500 hover:bg-[#661822]/5'
                        }`}
                    >{i + 1}</Button>
                  ))}
                  <Button
                    variant="outline"
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="border-[#661822]/25 text-[#661822] rounded-none text-[11px] tracking-widest uppercase hover:bg-[#661822]/5"
                  >
                    {t('reviews.next')}
                  </Button>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-24">
              <div className="w-14 h-14 border border-[#661822]/20 flex items-center justify-center mx-auto mb-5 bg-[#661822]/5">
                <Star size={22} className="text-[#661822]/50" />
              </div>
              <h3 className="text-xl font-light text-gray-700 mb-4" style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}>
                {t('reviews.noReviews')}
              </h3>
              <Button onClick={() => { setFilter({ rating: 'all', sortBy: 'newest' }); setCurrentPage(1) }}
                className="rounded-none bg-[#661822] hover:bg-[#661822]/90 text-white text-[11px] tracking-widest uppercase border-0"
              >
                {t('reviews.clearFilters')}
              </Button>
            </div>
          )}
        </div>
      </section>

    </main>
  )
}
