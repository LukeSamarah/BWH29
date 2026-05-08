'use client'

import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Star, Trash2, Check, X, MessageSquare, Loader2, Pencil } from 'lucide-react'
import { PhotoLightbox } from '@/components/PhotoLightbox'
import type { Review } from '@/types'

interface ReviewDetailModalProps {
  isOpen: boolean
  onClose: () => void
  review: Review | null
  onPublish: (id: string) => void
  onReject: (id: string) => void
  onDelete: (id: string) => void
  onAddResponse: (id: string, text: string, adminName: string) => Promise<void>
}

export function ReviewDetailModal({
  isOpen,
  onClose,
  review,
  onPublish,
  onReject,
  onDelete,
  onAddResponse,
}: ReviewDetailModalProps) {
  const [responseText, setResponseText] = useState('')
  const [adminName, setAdminName] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showResponseForm, setShowResponseForm] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(0)

  // Reset form when review changes or modal opens
  useEffect(() => {
    if (review && isOpen) {
      setShowResponseForm(false)
      setIsEditing(false)
      setResponseText('')
      setAdminName('')
    }
  }, [review?.id, isOpen])

  if (!review) return null

  const handleStartEdit = () => {
    if (review.adminResponse) {
      setResponseText(review.adminResponse.text)
      setAdminName(review.adminResponse.adminName)
    }
    setIsEditing(true)
    setShowResponseForm(true)
  }

  const handleStartNew = () => {
    setResponseText('')
    setAdminName('')
    setIsEditing(false)
    setShowResponseForm(true)
  }

  const handleSubmitResponse = async () => {
    if (!responseText.trim() || !adminName.trim()) return

    setIsSubmitting(true)
    try {
      await onAddResponse(review.id, responseText.trim(), adminName.trim())
      setShowResponseForm(false)
      setResponseText('')
      setAdminName('')
    } finally {
      setIsSubmitting(false)
    }
  }

  const statusConfig = {
    pending: { bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-800', badge: 'bg-amber-100 text-amber-800', label: 'Ausstehend' },
    published: { bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-800', badge: 'bg-green-100 text-green-800', label: 'Veröffentlicht' },
    rejected: { bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-800', badge: 'bg-red-100 text-red-800', label: 'Abgelehnt' },
  }

  const status = statusConfig[review.status]

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-lg">Review von {review.guestName}</DialogTitle>
            <DialogDescription>{review.guestEmail} · {new Date(review.submittedAt).toLocaleDateString('de-DE')}</DialogDescription>
          </DialogHeader>

          <div className="space-y-5">
            {/* Rating + Status row */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    size={18}
                    className={i < review.rating ? 'fill-[#661822] text-[#661822]' : 'text-gray-200'}
                  />
                ))}
                <span className="text-sm text-gray-600 ml-2">{review.rating}/5</span>
              </div>
              <span className={`px-2.5 py-1 text-xs font-medium ${status.badge}`}>
                {status.label}
              </span>
            </div>

            {/* Review Text */}
            <div className="bg-gray-50 p-5">
              <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">{review.text}</p>
            </div>

            {/* Photos */}
            {review.photos.length > 0 && (
              <div>
                <p className="text-[11px] tracking-[0.2em] uppercase text-gray-500 mb-3">Fotos ({review.photos.length})</p>
                <div className="grid grid-cols-4 gap-2">
                  {review.photos.map((photo, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setSelectedPhotoIndex(idx)
                        setLightboxOpen(true)
                      }}
                      className="relative aspect-square overflow-hidden hover:opacity-75 transition"
                    >
                      <img src={photo || '/placeholder.svg'} alt={`Foto ${idx + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Existing Admin Response */}
            {review.adminResponse && !showResponseForm && (
              <div className="border border-[#661822]/20 bg-[#661822]/5 p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="text-[11px] tracking-[0.2em] uppercase text-[#661822] font-medium">Admin-Antwort</p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {review.adminResponse.adminName} · {new Date(review.adminResponse.respondedAt).toLocaleDateString('de-DE')}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={handleStartEdit}
                    className="text-[#661822] hover:text-[#661822]/80 -mt-1"
                  >
                    <Pencil size={14} className="mr-1" />
                    Bearbeiten
                  </Button>
                </div>
                <p className="text-gray-700 text-sm leading-relaxed">{review.adminResponse.text}</p>
              </div>
            )}

            {/* Response Form (new or edit) */}
            {showResponseForm && (
              <div className="border border-[#661822]/20 p-5 space-y-4">
                <p className="text-[11px] tracking-[0.2em] uppercase text-[#661822] font-medium">
                  {isEditing ? 'Antwort bearbeiten' : 'Antwort verfassen'}
                </p>

                <div>
                  <label className="text-sm text-gray-600 block mb-1.5">Ihr Name</label>
                  <Input
                    placeholder="z.B. Familie Klein"
                    value={adminName}
                    onChange={(e) => setAdminName(e.target.value)}
                  />
                </div>

                <div>
                  <label className="text-sm text-gray-600 block mb-1.5">Ihre Antwort</label>
                  <Textarea
                    placeholder="Vielen Dank für Ihre Bewertung..."
                    value={responseText}
                    onChange={(e) => setResponseText(e.target.value)}
                    rows={4}
                    maxLength={500}
                  />
                  <p className="text-xs text-gray-400 mt-1">{responseText.length}/500</p>
                </div>

                <div className="flex gap-2">
                  <Button
                    onClick={handleSubmitResponse}
                    disabled={!responseText.trim() || !adminName.trim() || isSubmitting}
                    className="bg-[#661822] hover:bg-[#661822]/90 text-white"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 size={14} className="mr-1.5 animate-spin" />
                        Wird gespeichert...
                      </>
                    ) : (
                      <>
                        <MessageSquare size={14} className="mr-1.5" />
                        {isEditing ? 'Antwort aktualisieren' : 'Antwort senden'}
                      </>
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setShowResponseForm(false)}
                    disabled={isSubmitting}
                  >
                    Abbrechen
                  </Button>
                </div>
              </div>
            )}

            {/* Add Response Button (when no form is shown and no existing response) */}
            {!review.adminResponse && !showResponseForm && (
              <Button
                variant="outline"
                onClick={handleStartNew}
                className="w-full border-[#661822]/20 text-[#661822] hover:bg-[#661822]/5"
              >
                <MessageSquare size={16} className="mr-2" />
                Auf diese Bewertung antworten
              </Button>
            )}

            {/* Moderation Actions */}
            <div className="border-t pt-5 space-y-3">
              {review.status === 'pending' && (
                <div className="flex gap-2">
                  <Button
                    onClick={() => onPublish(review.id)}
                    className="flex-1 bg-[#661822] hover:bg-[#661822]/90 text-white"
                  >
                    <Check size={16} className="mr-1.5" />
                    Veröffentlichen
                  </Button>
                  <Button onClick={() => onReject(review.id)} variant="outline" className="flex-1">
                    <X size={16} className="mr-1.5" />
                    Ablehnen
                  </Button>
                </div>
              )}

              {review.status === 'rejected' && (
                <Button
                  onClick={() => onPublish(review.id)}
                  className="w-full bg-[#661822] hover:bg-[#661822]/90 text-white"
                >
                  <Check size={16} className="mr-1.5" />
                  Doch veröffentlichen
                </Button>
              )}

              {review.status === 'published' && (
                <Button
                  onClick={() => onReject(review.id)}
                  variant="outline"
                  className="w-full"
                >
                  <X size={16} className="mr-1.5" />
                  Zurückziehen
                </Button>
              )}

              <Button
                onClick={() => onDelete(review.id)}
                variant="ghost"
                className="w-full text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                <Trash2 size={16} className="mr-1.5" />
                Review löschen
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <PhotoLightbox
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        photos={review.photos}
        initialIndex={selectedPhotoIndex}
      />
    </>
  )
}
