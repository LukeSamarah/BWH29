'use client'

import { useState } from 'react'
import { Star } from 'lucide-react'
import { getRelativeDate } from '@/lib/utils'
import { PhotoLightbox } from '@/components/PhotoLightbox'
import { useTranslation } from '@/lib/i18n'
import type { Review } from '@/types'

export function ReviewCard({ review }: { review: Review }) {
  const { t } = useTranslation()
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState(0)

  const visiblePhotos = review.photos.slice(0, 4)
  const remainingPhotos = Math.max(0, review.photos.length - 4)

  return (
    <>
      <div className="bg-white border border-gray-100 p-7 space-y-5 hover:shadow-md transition-shadow">
        {/* Header with rating and date */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="flex gap-0.5">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  size={14}
                  className={i < review.rating ? 'fill-[#661822] text-[#661822]' : 'text-gray-200'}
                />
              ))}
            </div>
            <span className="text-sm font-medium text-gray-700">{review.rating}.0</span>
          </div>
          <span className="text-[11px] text-gray-500 tracking-wider uppercase">
            {getRelativeDate(review.submittedAt)}
          </span>
        </div>

        {/* Guest name */}
        <h3
          className="text-lg font-light text-gray-900"
          style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
        >
          {review.guestName}
        </h3>

        {/* Review text */}
        <p className="text-gray-500 text-sm leading-relaxed font-light">{review.text}</p>

        {/* Photo gallery */}
        {visiblePhotos.length > 0 && (
          <div className="grid grid-cols-2 gap-2 pt-1">
            {visiblePhotos.map((photo, idx) => (
              <div
                key={idx}
                className="relative overflow-hidden bg-gray-100 cursor-pointer"
                onClick={() => {
                  setLightboxIndex(idx)
                  setLightboxOpen(true)
                }}
              >
                <img
                  src={photo || '/placeholder.jpg'}
                  alt={`Review photo ${idx + 1}`}
                  className="w-full h-32 object-cover hover:scale-105 transition-transform duration-500"
                />
                {idx === 3 && remainingPhotos > 0 && (
                  <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                    <span className="text-white font-medium text-sm">+{remainingPhotos}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Admin response */}
        {review.adminResponse && (
          <div className="border-l-2 border-[#661822]/30 pl-5 mt-4 bg-[#661822]/5 py-3 pr-3">
            <p className="text-[11px] tracking-[0.2em] uppercase text-[#661822] font-medium mb-1.5">
              {review.adminResponse.adminName}
            </p>
            <p className="text-sm text-gray-600 font-light leading-relaxed">{review.adminResponse.text}</p>
          </div>
        )}
      </div>

      <PhotoLightbox
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        photos={review.photos}
        initialIndex={lightboxIndex}
      />
    </>
  )
}
