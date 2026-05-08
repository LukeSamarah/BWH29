'use client'

import { getRatingDistribution } from '@/lib/utils'
import type { Review } from '@/types'

export function RatingBreakdown({ reviews }: { reviews: Review[] }) {
  const distribution = getRatingDistribution(reviews)
  const total = reviews.length

  const bars = [
    { rating: 5, count: distribution[5] },
    { rating: 4, count: distribution[4] },
    { rating: 3, count: distribution[3] },
    { rating: 2, count: distribution[2] },
    { rating: 1, count: distribution[1] },
  ]

  return (
    <div className="space-y-2">
      {bars.map(({ rating, count }) => {
        const percentage = total > 0 ? Math.round((count / total) * 100) : 0
        return (
          <div key={rating} className="flex items-center gap-3">
            <span className="text-[11px] font-medium text-gray-600 w-12">{rating} star</span>
            <div className="flex-1 h-2 bg-gray-100 overflow-hidden">
              <div
                className="h-full bg-[#661822] transition-all"
                style={{ width: `${percentage}%` }}
              />
            </div>
            <span className="text-[11px] text-gray-500 w-8 text-right">{count}</span>
          </div>
        )
      })}
    </div>
  )
}
