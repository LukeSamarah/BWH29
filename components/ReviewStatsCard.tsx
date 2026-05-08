'use client'

import { Card, CardContent } from '@/components/ui/card'
import { Star, AlertCircle, CheckCircle, XCircle } from 'lucide-react'
import type { Review, ReviewStats } from '@/types'

interface ReviewStatsCardProps {
  stats: ReviewStats
}

export function ReviewStatsCard({ stats }: ReviewStatsCardProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
      <Card>
        <CardContent className="pt-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600 mb-1">{stats.total}</div>
            <div className="text-sm text-gray-600">Total Reviews</div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <div className="text-center">
            <div className="flex items-center justify-center mb-1">
              <AlertCircle className="text-yellow-600 mr-1" size={20} />
              <span className="text-2xl font-bold text-yellow-600">{stats.pending}</span>
            </div>
            <div className="text-sm text-gray-600">Pending</div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <div className="text-center">
            <div className="flex items-center justify-center mb-1">
              <CheckCircle className="text-green-600 mr-1" size={20} />
              <span className="text-2xl font-bold text-green-600">{stats.published}</span>
            </div>
            <div className="text-sm text-gray-600">Published</div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <div className="text-center">
            <div className="flex items-center justify-center mb-1">
              <XCircle className="text-red-600 mr-1" size={20} />
              <span className="text-2xl font-bold text-red-600">{stats.rejected}</span>
            </div>
            <div className="text-sm text-gray-600">Rejected</div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 mb-1">
              <span className="text-2xl font-bold text-orange-600">{stats.averageRating}</span>
              <Star size={20} className="fill-yellow-400 text-yellow-400" />
            </div>
            <div className="text-sm text-gray-600">Avg Rating</div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
