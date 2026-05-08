'use client'

import { useState, useMemo, useEffect, useCallback } from 'react'
import { useSupabase } from '@/lib/auth-context'
import { getAllReviews, updateReviewStatus, deleteReview, addAdminResponse, setHighlightedReview } from '@/lib/review-actions'
import { calculateAverageRating } from '@/lib/utils'
import { Review, ReviewStats } from '@/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Star, Trash2, Check, X, Search, Loader2, ArrowLeft, MessageSquare, Award } from 'lucide-react'
import { ReviewDetailModal } from '@/components/ReviewDetailModal'
import { PhotoLightbox } from '@/components/PhotoLightbox'
import { ReviewStatsCard } from '@/components/ReviewStatsCard'
import { useToast } from '@/hooks/use-toast'
import Link from 'next/link'

export default function AdminReviewsPage() {
  const supabase = useSupabase()
  const { toast } = useToast()
  const [pageLoading, setPageLoading] = useState(true)
  const [reviews, setReviews] = useState<Review[]>([])
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [searchText, setSearchText] = useState('')
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'published' | 'rejected'>('all')
  const [filterRating, setFilterRating] = useState<'all' | string>('all')
  const [selectedReview, setSelectedReview] = useState<Review | null>(null)
  const [showDetailModal, setShowDetailModal] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [lightboxPhotos, setLightboxPhotos] = useState<string[]>([])
  const [lightboxIndex, setLightboxIndex] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)

  const loadReviews = useCallback(async () => {
    const allReviews = await getAllReviews()
    setReviews(allReviews)
    setPageLoading(false)
  }, [])

  useEffect(() => {
    loadReviews()
  }, [loadReviews])

  // Supabase realtime subscription
  useEffect(() => {
    if (!supabase) return

    const channel = supabase
      .channel('admin-reviews')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'reviews' },
        () => { loadReviews() }
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [supabase, loadReviews])

  const filteredReviews = reviews.filter((review) => {
    const matchesStatus = filterStatus === 'all' || review.status === filterStatus
    const matchesRating = filterRating === 'all' || review.rating === parseInt(filterRating)
    const matchesSearch =
      searchText === '' ||
      review.guestName.toLowerCase().includes(searchText.toLowerCase()) ||
      review.text.toLowerCase().includes(searchText.toLowerCase())
    return matchesStatus && matchesRating && matchesSearch
  })

  const stats: ReviewStats = {
    total: filteredReviews.length,
    pending: filteredReviews.filter((r) => r.status === 'pending').length,
    published: filteredReviews.filter((r) => r.status === 'published').length,
    rejected: filteredReviews.filter((r) => r.status === 'rejected').length,
    averageRating: calculateAverageRating(filteredReviews.filter((r) => r.status === 'published')),
  }

  if (pageLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-[#661822]" />
      </div>
    )
  }

  // Bulk actions
  const handleSelectAll = () => {
    if (selected.size === filteredReviews.length) {
      setSelected(new Set())
    } else {
      setSelected(new Set(filteredReviews.map((r) => r.id)))
    }
  }

  const handleToggleSelect = (id: string) => {
    const newSelected = new Set(selected)
    if (newSelected.has(id)) {
      newSelected.delete(id)
    } else {
      newSelected.add(id)
    }
    setSelected(newSelected)
  }

  const handleBulkPublish = async () => {
    const promises = Array.from(selected).map(id => updateReviewStatus(id, 'published'))
    await Promise.all(promises)
    setReviews(reviews.map((r) => (selected.has(r.id) ? { ...r, status: 'published' as const } : r)))
    setSelected(new Set())
    toast({ title: 'Veröffentlicht', description: `${selected.size} Reviews veröffentlicht` })
  }

  const handleBulkReject = async () => {
    const promises = Array.from(selected).map(id => updateReviewStatus(id, 'rejected'))
    await Promise.all(promises)
    setReviews(reviews.map((r) => (selected.has(r.id) ? { ...r, status: 'rejected' as const } : r)))
    setSelected(new Set())
    toast({ title: 'Abgelehnt', description: `${selected.size} Reviews abgelehnt` })
  }

  const handleBulkDelete = async () => {
    const promises = Array.from(selected).map(id => deleteReview(id))
    await Promise.all(promises)
    setReviews(reviews.filter((r) => !selected.has(r.id)))
    setSelected(new Set())
    setShowDeleteConfirm(false)
    toast({ title: 'Gelöscht', description: `${selected.size} Reviews gelöscht`, variant: 'destructive' })
  }

  // Individual actions
  const handlePublish = async (id: string) => {
    const result = await updateReviewStatus(id, 'published')
    if (result.success) {
      setReviews(reviews.map((r) => (r.id === id ? { ...r, status: 'published' as const } : r)))
      toast({ title: 'Veröffentlicht', description: 'Review wurde veröffentlicht' })
    } else {
      toast({ title: 'Fehler', description: result.message, variant: 'destructive' })
    }
  }

  const handleReject = async (id: string) => {
    const result = await updateReviewStatus(id, 'rejected')
    if (result.success) {
      setReviews(reviews.map((r) => (r.id === id ? { ...r, status: 'rejected' as const } : r)))
      toast({ title: 'Abgelehnt', description: 'Review wurde abgelehnt' })
    } else {
      toast({ title: 'Fehler', description: result.message, variant: 'destructive' })
    }
  }

  const handleDelete = async (id: string) => {
    const result = await deleteReview(id)
    if (result.success) {
      setReviews(reviews.filter((r) => r.id !== id))
      setShowDetailModal(false)
      setSelectedReview(null)
      toast({ title: 'Gelöscht', description: 'Review wurde gelöscht', variant: 'destructive' })
    } else {
      toast({ title: 'Fehler', description: result.message, variant: 'destructive' })
    }
  }

  const handleAddResponse = async (id: string, text: string, adminName: string) => {
    try {
      const result = await addAdminResponse(id, text, adminName)
      if (result.success) {
        await loadReviews()
        // Update the selectedReview so the modal shows fresh data
        const updatedReviews = await getAllReviews()
        const updated = updatedReviews.find((r) => r.id === id)
        if (updated) setSelectedReview(updated)
        toast({ title: 'Antwort gespeichert', description: 'Ihre Antwort wurde hinzugefügt' })
      } else {
        toast({ title: 'Fehler', description: result.message, variant: 'destructive' })
      }
    } catch (err) {
      console.error('[Admin] Response error:', err)
      toast({ title: 'Fehler', description: 'Verbindungsfehler — bitte erneut versuchen', variant: 'destructive' })
    }
  }

  const handleToggleHighlight = async (review: Review) => {
    try {
      const newHighlightId = review.highlighted ? null : review.id
      const result = await setHighlightedReview(newHighlightId)
      if (result.success) {
        setReviews(reviews.map((r) => ({
          ...r,
          highlighted: r.id === review.id ? !review.highlighted : false,
        })))
        toast({
          title: review.highlighted ? 'Highlight entfernt' : 'Als Highlight gesetzt',
          description: review.highlighted
            ? `"${review.guestName}" ist nicht mehr das Highlight`
            : `"${review.guestName}" wird jetzt als Highlight angezeigt`,
        })
      } else {
        toast({ title: 'Fehler', description: result.message, variant: 'destructive' })
      }
    } catch {
      toast({ title: 'Fehler', description: 'Verbindungsfehler', variant: 'destructive' })
    }
  }

  const openDetailModal = (review: Review) => {
    setSelectedReview(review)
    setShowDetailModal(true)
  }

  return (
    <>
      <div className="space-y-8">
          {/* Header */}
          <div className="flex items-center gap-4">
            <Link href="/admin">
              <Button variant="outline" size="icon">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-4xl font-bold">Review Management</h1>
              <p className="text-gray-600">Moderate guest reviews and manage public content</p>
            </div>
          </div>

          {/* Stats */}
          <ReviewStatsCard stats={stats} />

          {/* Search & Filters */}
          <Card className="mb-8">
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="md:col-span-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-3 text-gray-400" size={18} />
                    <Input
                      placeholder="Suche nach Name oder Text..."
                      value={searchText}
                      onChange={(e) => setSearchText(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                <Select value={filterStatus} onValueChange={(v) => setFilterStatus(v as any)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Alle Status</SelectItem>
                    <SelectItem value="pending">Ausstehend</SelectItem>
                    <SelectItem value="published">Veröffentlicht</SelectItem>
                    <SelectItem value="rejected">Abgelehnt</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={filterRating} onValueChange={setFilterRating}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Alle Bewertungen</SelectItem>
                    <SelectItem value="5">5 Sterne</SelectItem>
                    <SelectItem value="4">4 Sterne</SelectItem>
                    <SelectItem value="3">3 Sterne</SelectItem>
                    <SelectItem value="2">2 Sterne</SelectItem>
                    <SelectItem value="1">1 Stern</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Bulk Actions */}
          {selected.size > 0 && (
            <Card className="mb-8 bg-[#661822]/10 border-[#661822]/30">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <p className="font-semibold">{selected.size} Reviews ausgewählt</p>
                  <div className="flex gap-2">
                    <Button size="sm" onClick={handleBulkPublish} className="bg-[#661822] hover:bg-[#661822]/90 text-white">
                      <Check size={16} className="mr-1" />
                      Veröffentlichen
                    </Button>
                    <Button size="sm" variant="outline" onClick={handleBulkReject}>
                      <X size={16} className="mr-1" />
                      Ablehnen
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => setShowDeleteConfirm(true)}
                    >
                      <Trash2 size={16} className="mr-1" />
                      Löschen
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Reviews List */}
          <div className="space-y-4">
            {filteredReviews.length === 0 ? (
              <Card>
                <CardContent className="py-16 text-center text-gray-500">
                  Keine Reviews gefunden
                </CardContent>
              </Card>
            ) : (
              filteredReviews.map((review) => (
                <Card key={review.id} className="hover:shadow-md transition">
                  <CardContent className="pt-6">
                    <div className="flex gap-4">
                      {/* Checkbox */}
                      <div className="flex items-start pt-1">
                        <Checkbox
                          checked={selected.has(review.id)}
                          onCheckedChange={() => handleToggleSelect(review.id)}
                        />
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-4 mb-2">
                          <div>
                            <h3 className="font-semibold">{review.guestName}</h3>
                            <p className="text-xs text-gray-500">{review.guestEmail}</p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <div className="flex gap-0.5">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  size={14}
                                  className={
                                    i < review.rating
                                      ? 'fill-[#661822] text-[#661822]'
                                      : 'text-gray-200'
                                  }
                                />
                              ))}
                            </div>
                            <span
                              className={`px-2 py-0.5 text-xs font-medium ${
                                review.status === 'pending'
                                  ? 'bg-amber-100 text-amber-800'
                                  : review.status === 'published'
                                    ? 'bg-green-100 text-green-800'
                                    : 'bg-red-100 text-red-800'
                              }`}
                            >
                              {review.status === 'pending' ? 'Ausstehend' : review.status === 'published' ? 'Veröffentlicht' : 'Abgelehnt'}
                            </span>
                          </div>
                        </div>

                        <p
                          className="text-sm text-gray-700 line-clamp-2 cursor-pointer hover:text-[#661822] transition-colors"
                          onClick={() => openDetailModal(review)}
                        >
                          {review.text}
                        </p>

                        {/* Photo thumbnails */}
                        {review.photos && review.photos.length > 0 && (
                          <div className="flex gap-2 mt-3 flex-wrap">
                            {review.photos.slice(0, 4).map((photo, idx) => (
                              <img
                                key={idx}
                                src={photo}
                                alt={`Foto ${idx + 1}`}
                                className="w-14 h-14 object-cover border cursor-pointer hover:opacity-80 transition-opacity"
                                onClick={() => {
                                  setLightboxPhotos(review.photos)
                                  setLightboxIndex(idx)
                                  setLightboxOpen(true)
                                }}
                              />
                            ))}
                            {review.photos.length > 4 && (
                              <div
                                className="w-14 h-14 border bg-gray-50 flex items-center justify-center text-xs text-gray-500 cursor-pointer hover:bg-gray-100"
                                onClick={() => {
                                  setLightboxPhotos(review.photos)
                                  setLightboxIndex(4)
                                  setLightboxOpen(true)
                                }}
                              >
                                +{review.photos.length - 4}
                              </div>
                            )}
                          </div>
                        )}

                        {/* Admin Response Preview */}
                        {review.adminResponse && (
                          <div className="mt-3 border-l-2 border-[#661822]/30 pl-3 py-1">
                            <p className="text-[11px] text-[#661822] font-medium tracking-wide uppercase">
                              Antwort von {review.adminResponse.adminName}
                            </p>
                            <p className="text-sm text-gray-600 line-clamp-1 mt-0.5">{review.adminResponse.text}</p>
                          </div>
                        )}

                        <div className="flex items-center gap-3 mt-3 text-xs text-gray-400">
                          <span>{new Date(review.submittedAt).toLocaleDateString('de-DE')}</span>
                          {review.adminResponse && (
                            <span className="text-[#661822]/60">Beantwortet</span>
                          )}
                        </div>

                        {/* Highlight badge */}
                        {review.highlighted && (
                          <div className="mt-3 inline-flex items-center gap-1.5 bg-amber-50 border border-amber-200 text-amber-800 px-2.5 py-1 text-xs font-medium">
                            <Award size={12} />
                            Highlight-Bewertung
                          </div>
                        )}

                        {/* Actions */}
                        <div className="flex flex-wrap gap-2 mt-4">
                          {/* Highlight toggle — only for published reviews */}
                          {review.status === 'published' && (
                            <Button
                              size="sm"
                              variant={review.highlighted ? 'default' : 'outline'}
                              onClick={() => handleToggleHighlight(review)}
                              className={review.highlighted
                                ? 'bg-amber-500 hover:bg-amber-600 text-white'
                                : 'border-amber-300 text-amber-700 hover:bg-amber-50'
                              }
                              title={review.highlighted ? 'Highlight entfernen' : 'Als Highlight setzen'}
                            >
                              <Award size={14} className="mr-1" />
                              {review.highlighted ? 'Highlight' : 'Highlight'}
                            </Button>
                          )}

                          {/* Status actions — always visible based on current status */}
                          {review.status === 'pending' && (
                            <>
                              <Button
                                size="sm"
                                onClick={() => handlePublish(review.id)}
                                className="bg-[#661822] hover:bg-[#661822]/90 text-white"
                              >
                                <Check size={14} className="mr-1" />
                                Veröffentlichen
                              </Button>
                              <Button size="sm" variant="outline" onClick={() => handleReject(review.id)}>
                                <X size={14} className="mr-1" />
                                Ablehnen
                              </Button>
                            </>
                          )}
                          {review.status === 'published' && (
                            <Button size="sm" variant="outline" onClick={() => handleReject(review.id)}>
                              <X size={14} className="mr-1" />
                              Zurückziehen
                            </Button>
                          )}
                          {review.status === 'rejected' && (
                            <Button
                              size="sm"
                              onClick={() => handlePublish(review.id)}
                              className="bg-[#661822] hover:bg-[#661822]/90 text-white"
                            >
                              <Check size={14} className="mr-1" />
                              Veröffentlichen
                            </Button>
                          )}

                          {/* Response / Detail */}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openDetailModal(review)}
                            className="text-[#661822] border-[#661822]/20 hover:bg-[#661822]/5"
                          >
                            <MessageSquare size={14} className="mr-1" />
                            {review.adminResponse ? 'Antwort bearbeiten' : 'Antworten'}
                          </Button>

                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleDelete(review.id)}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 size={14} />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
      </div>

      {/* Review Detail Modal with Response Form */}
      <ReviewDetailModal
        isOpen={showDetailModal}
        onClose={() => {
          setShowDetailModal(false)
          setSelectedReview(null)
        }}
        review={selectedReview}
        onPublish={handlePublish}
        onReject={handleReject}
        onDelete={handleDelete}
        onAddResponse={handleAddResponse}
      />

      {/* Bulk Delete Confirmation */}
      <AlertDialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reviews löschen?</AlertDialogTitle>
            <AlertDialogDescription>
              {selected.size} Reviews werden unwiderruflich gelöscht. Diese Aktion kann nicht rückgängig gemacht werden.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex justify-end gap-2 mt-4">
            <AlertDialogCancel>Abbrechen</AlertDialogCancel>
            <AlertDialogAction onClick={handleBulkDelete} className="bg-red-600 hover:bg-red-700">
              Endgültig löschen
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>

      {/* Photo Lightbox */}
      <PhotoLightbox
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        photos={lightboxPhotos}
        initialIndex={lightboxIndex}
      />
    </>
  )
}
