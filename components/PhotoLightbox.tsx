'use client'

import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import type { Review } from '@/types'

interface PhotoLightboxProps {
  isOpen: boolean
  onClose: () => void
  photos: string[]
  initialIndex?: number
}

export function PhotoLightbox({ isOpen, onClose, photos, initialIndex = 0 }: PhotoLightboxProps) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex)

  const handlePrevious = () => {
    setCurrentIndex((prev) => (prev === 0 ? photos.length - 1 : prev - 1))
  }

  const handleNext = () => {
    setCurrentIndex((prev) => (prev === photos.length - 1 ? 0 : prev + 1))
  }

  if (!isOpen || photos.length === 0) return null

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl w-full">
        <DialogHeader>
          <DialogTitle>Photo Gallery</DialogTitle>
        </DialogHeader>
        <div className="relative">
          <img
            src={photos[currentIndex] || "/placeholder.svg"}
            alt={`Photo ${currentIndex + 1}`}
            className="w-full h-96 object-cover rounded-lg"
          />
          <div className="absolute inset-0 flex items-center justify-between p-4">
            {photos.length > 1 && (
              <>
                <Button size="icon" variant="ghost" onClick={handlePrevious} className="bg-black/50 hover:bg-black/70">
                  <ChevronLeft className="text-white" />
                </Button>
                <Button size="icon" variant="ghost" onClick={handleNext} className="bg-black/50 hover:bg-black/70">
                  <ChevronRight className="text-white" />
                </Button>
              </>
            )}
          </div>
          {photos.length > 1 && (
            <div className="absolute bottom-4 right-4 bg-black/70 text-white px-3 py-1 rounded text-sm">
              {currentIndex + 1} of {photos.length}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
