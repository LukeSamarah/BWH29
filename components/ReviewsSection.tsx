'use client'

import { useState, useEffect } from 'react'
import { fetchPublishedReviews } from '@/lib/review-actions'
import { Star } from 'lucide-react'
import { PhotoLightbox } from '@/components/PhotoLightbox'
import type { Review } from '@/types'

interface ReviewsSectionProps {
  limit?: number
}

export function ReviewsSection({ limit }: ReviewsSectionProps) {
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [lightboxPhotos, setLightboxPhotos] = useState<string[]>([])
  const [lightboxIndex, setLightboxIndex] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)

  useEffect(() => {
    fetchPublishedReviews().then((data) => {
      setReviews(data)
      setLoading(false)
    })
  }, [])

  const publishedReviews = reviews
    .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())
    .slice(0, limit)

  const openLightbox = (photos: string[], index: number) => {
    setLightboxPhotos(photos)
    setLightboxIndex(index)
    setLightboxOpen(true)
  }

  if (loading) {
    return (
      <div className="w-full">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(limit || 3)].map((_, i) => (
            <div key={i} className="bg-white border border-gray-100 p-6">
              <div className="animate-pulse space-y-3">
                <div className="h-3 bg-gray-100 w-20" />
                <div className="h-4 bg-gray-100 w-32" />
                <div className="h-16 bg-gray-100" />
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (publishedReviews.length === 0) {
    return (
      <div className="w-full text-center py-8">
        <p className="text-gray-500 text-sm font-light">No reviews yet.</p>
      </div>
    )
  }

  return (
    <>
      <div className="w-full">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {publishedReviews.map((review) => (
            <div key={review.id} className="bg-white border border-gray-100 p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      size={14}
                      className={i < review.rating ? 'fill-[#661822] text-[#661822]' : 'text-gray-200'}
                    />
                  ))}
                </div>
                <span className="text-[#661822]/15 text-2xl leading-none font-serif">&ldquo;</span>
              </div>

              <p
                className="text-lg font-light mb-2"
                style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
              >
                {review.guestName}
              </p>

              <p className="text-gray-500 text-sm font-light leading-relaxed mb-4">
                {review.text}
              </p>

              {review.photos && review.photos.length > 0 && (
                <div className="flex gap-2 mb-4 flex-wrap">
                  {review.photos.map((photo, idx) => (
                    <img
                      key={idx}
                      src={photo || "/placeholder.svg"}
                      alt={`Review photo ${idx + 1}`}
                      className="w-20 h-20 object-cover cursor-pointer hover:opacity-80 transition-opacity"
                      onClick={() => openLightbox(review.photos, idx)}
                    />
                  ))}
                </div>
              )}

              <p className="text-[11px] text-gray-500 tracking-wider uppercase mb-4">
                {new Date(review.submittedAt).toLocaleDateString()}
              </p>

              {review.adminResponse && (
                <div className="border-l-2 border-[#661822]/30 pl-5 mt-4 bg-[#661822]/5 py-3 pr-3">
                  <p className="text-[11px] tracking-[0.2em] uppercase text-[#661822] font-medium mb-1.5">
                    {review.adminResponse.adminName}
                  </p>
                  <p className="text-sm text-gray-600 font-light leading-relaxed">
                    {review.adminResponse.text}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <PhotoLightbox
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        photos={lightboxPhotos}
        initialIndex={lightboxIndex}
      />
    </>
  )
}
