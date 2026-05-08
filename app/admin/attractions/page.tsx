'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { getAllAttractions, createAttraction, updateAttraction, deleteAttraction } from '@/lib/attraction-actions'
import { uploadAttractionImage, deleteAttractionImage } from '@/lib/supabase-storage'
import type { Attraction } from '@/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useToast } from '@/hooks/use-toast'
import { Loader2, Plus, Trash2, Eye, EyeOff, ArrowLeft, Pencil, Upload, X, ImageIcon } from 'lucide-react'
import Link from 'next/link'

export default function AdminAttractionsPage() {
  const { toast } = useToast()

  const [pageLoading, setPageLoading] = useState(true)
  const [attractions, setAttractions] = useState<Attraction[]>([])
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Add form state
  const [newTitle, setNewTitle] = useState('')
  const [newDescription, setNewDescription] = useState('')
  const [newImageFile, setNewImageFile] = useState<File | null>(null)
  const [newImagePreview, setNewImagePreview] = useState<string>('')
  const addFileInputRef = useRef<HTMLInputElement>(null)

  // Edit state
  const [editAttraction, setEditAttraction] = useState<Attraction | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [editDescription, setEditDescription] = useState('')
  const [editImageFile, setEditImageFile] = useState<File | null>(null)
  const [editImagePreview, setEditImagePreview] = useState<string>('')
  const [editRemoveImage, setEditRemoveImage] = useState(false)
  const editFileInputRef = useRef<HTMLInputElement>(null)

  const loadAttractions = useCallback(async () => {
    const data = await getAllAttractions()
    setAttractions(data)
    setPageLoading(false)
  }, [])

  useEffect(() => {
    loadAttractions()
  }, [loadAttractions])

  const resetForm = () => {
    setNewTitle('')
    setNewDescription('')
    setNewImageFile(null)
    setNewImagePreview('')
    if (addFileInputRef.current) addFileInputRef.current.value = ''
  }

  const handleImageSelect = (file: File | undefined, mode: 'add' | 'edit') => {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      toast({ title: 'Fehler', description: 'Nur Bilddateien erlaubt', variant: 'destructive' })
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      toast({ title: 'Fehler', description: 'Maximale Dateigröße: 5 MB', variant: 'destructive' })
      return
    }

    const previewUrl = URL.createObjectURL(file)
    if (mode === 'add') {
      setNewImageFile(file)
      setNewImagePreview(previewUrl)
    } else {
      setEditImageFile(file)
      setEditImagePreview(previewUrl)
      setEditRemoveImage(false)
    }
  }

  const handleCreate = async () => {
    if (!newTitle.trim() || !newDescription.trim()) {
      toast({ title: 'Fehler', description: 'Titel und Beschreibung sind erforderlich', variant: 'destructive' })
      return
    }

    setIsSubmitting(true)
    try {
      // Create attraction first to get an ID
      const result = await createAttraction(newTitle.trim(), newDescription.trim())

      if (result.success) {
        // If there's an image file, upload it and update the attraction
        if (newImageFile && result.id) {
          try {
            const imageUrl = await uploadAttractionImage(newImageFile, result.id)
            await updateAttraction(result.id, { image_url: imageUrl })
          } catch (err) {
            console.error('Image upload failed:', err)
            toast({ title: 'Hinweis', description: 'Attraction erstellt, aber Bild-Upload fehlgeschlagen' })
          }
        }

        toast({ title: 'Erfolg', description: 'Attraction erstellt' })
        resetForm()
        setShowAddDialog(false)
        await loadAttractions()
      } else {
        toast({ title: 'Fehler', description: result.message, variant: 'destructive' })
      }
    } catch {
      toast({ title: 'Fehler', description: 'Ein unerwarteter Fehler ist aufgetreten', variant: 'destructive' })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleTogglePublished = async (attraction: Attraction) => {
    const result = await updateAttraction(attraction.id, { published: !attraction.published })

    if (result.success) {
      setAttractions(
        attractions.map((a) =>
          a.id === attraction.id ? { ...a, published: !a.published } : a
        )
      )
      toast({
        title: attraction.published ? 'Ausgeblendet' : 'Veröffentlicht',
        description: `"${attraction.title}" ist jetzt ${attraction.published ? 'ausgeblendet' : 'veröffentlicht'}`,
      })
    } else {
      toast({ title: 'Fehler', description: result.message, variant: 'destructive' })
    }
  }

  const handleDelete = async (attraction: Attraction) => {
    // Delete image from storage if exists
    if (attraction.imageUrl) {
      try {
        await deleteAttractionImage(attraction.imageUrl)
      } catch {
        // Continue with deletion even if image cleanup fails
      }
    }

    const result = await deleteAttraction(attraction.id)

    if (result.success) {
      setAttractions(attractions.filter((a) => a.id !== attraction.id))
      toast({ title: 'Gelöscht', description: `"${attraction.title}" wurde gelöscht`, variant: 'destructive' })
    } else {
      toast({ title: 'Fehler', description: result.message, variant: 'destructive' })
    }
  }

  const openEditDialog = (attraction: Attraction) => {
    setEditAttraction(attraction)
    setEditTitle(attraction.title)
    setEditDescription(attraction.description)
    setEditImageFile(null)
    setEditImagePreview(attraction.imageUrl || '')
    setEditRemoveImage(false)
    if (editFileInputRef.current) editFileInputRef.current.value = ''
  }

  const handleUpdate = async () => {
    if (!editAttraction) return
    if (!editTitle.trim() || !editDescription.trim()) {
      toast({ title: 'Fehler', description: 'Titel und Beschreibung sind erforderlich', variant: 'destructive' })
      return
    }

    setIsSubmitting(true)
    try {
      let newImageUrl = editAttraction.imageUrl

      // Handle image changes
      if (editImageFile) {
        // Delete old image if exists
        if (editAttraction.imageUrl) {
          try { await deleteAttractionImage(editAttraction.imageUrl) } catch {}
        }
        // Upload new image
        newImageUrl = await uploadAttractionImage(editImageFile, editAttraction.id)
      } else if (editRemoveImage && editAttraction.imageUrl) {
        // Remove image without replacement
        try { await deleteAttractionImage(editAttraction.imageUrl) } catch {}
        newImageUrl = ''
      }

      const result = await updateAttraction(editAttraction.id, {
        title: editTitle.trim(),
        description: editDescription.trim(),
        image_url: newImageUrl,
      })

      if (result.success) {
        setAttractions(
          attractions.map((a) =>
            a.id === editAttraction.id
              ? { ...a, title: editTitle.trim(), description: editDescription.trim(), imageUrl: newImageUrl }
              : a
          )
        )
        toast({ title: 'Erfolg', description: 'Attraction aktualisiert' })
        setEditAttraction(null)
      } else {
        toast({ title: 'Fehler', description: result.message, variant: 'destructive' })
      }
    } catch {
      toast({ title: 'Fehler', description: 'Ein unerwarteter Fehler ist aufgetreten', variant: 'destructive' })
    } finally {
      setIsSubmitting(false)
    }
  }

  if (pageLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-[#661822]" />
      </div>
    )
  }

  return (
    <>
      <div className="space-y-8">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/admin">
                <Button variant="outline" size="icon">
                  <ArrowLeft className="h-4 w-4" />
                </Button>
              </Link>
              <div>
                <h1 className="text-4xl font-bold">Manage Attractions</h1>
                <p className="text-gray-600">Add, edit, and manage local attractions</p>
              </div>
            </div>
            <Button onClick={() => setShowAddDialog(true)} className="bg-[#661822] hover:bg-[#661822]/90 text-white">
              <Plus className="h-4 w-4 mr-2" />
              Add Attraction
            </Button>
          </div>

          {/* Attractions Table */}
          <Card>
            <CardContent className="pt-6">
              {attractions.length === 0 ? (
                <div className="py-16 text-center text-gray-500">
                  No attractions found. Add your first attraction to get started.
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-16">Bild</TableHead>
                      <TableHead>Title</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Published</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {attractions.map((attraction) => (
                      <TableRow key={attraction.id}>
                        <TableCell>
                          {attraction.imageUrl ? (
                            <img
                              src={attraction.imageUrl}
                              alt={attraction.title}
                              className="w-12 h-12 object-cover"
                            />
                          ) : (
                            <div className="w-12 h-12 bg-gray-100 flex items-center justify-center">
                              <ImageIcon size={16} className="text-gray-300" />
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="font-medium">{attraction.title}</TableCell>
                        <TableCell className="max-w-xs truncate">
                          {attraction.description.length > 80
                            ? attraction.description.slice(0, 80) + '...'
                            : attraction.description}
                        </TableCell>
                        <TableCell>
                          <span
                            className={`px-2 py-1 text-xs font-medium rounded ${
                              attraction.published
                                ? 'bg-green-100 text-green-800'
                                : 'bg-gray-100 text-gray-800'
                            }`}
                          >
                            {attraction.published ? 'Published' : 'Unpublished'}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => openEditDialog(attraction)}
                              title="Edit"
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleTogglePublished(attraction)}
                              title={attraction.published ? 'Unpublish' : 'Publish'}
                            >
                              {attraction.published ? (
                                <EyeOff className="h-4 w-4" />
                              ) : (
                                <Eye className="h-4 w-4" />
                              )}
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleDelete(attraction)}
                              title={`Delete "${attraction.title}"`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
      </div>

      {/* Add Attraction Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add Attraction</DialogTitle>
            <DialogDescription>Add a new local attraction for guests to discover.</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium block mb-2">Title *</label>
              <Input
                placeholder="e.g. Brandenburg Gate"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
              />
            </div>

            <div>
              <label className="text-sm font-medium block mb-2">Description *</label>
              <Textarea
                placeholder="A brief description of the attraction..."
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                rows={3}
              />
            </div>

            {/* Image Upload */}
            <div>
              <label className="text-sm font-medium block mb-2">Bild (optional)</label>
              {newImagePreview ? (
                <div className="relative">
                  <img src={newImagePreview} alt="Preview" className="w-full h-40 object-cover" />
                  <button
                    type="button"
                    onClick={() => {
                      setNewImageFile(null)
                      setNewImagePreview('')
                      if (addFileInputRef.current) addFileInputRef.current.value = ''
                    }}
                    className="absolute top-2 right-2 bg-black/60 text-white p-1 hover:bg-black/80 transition-colors"
                  >
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => addFileInputRef.current?.click()}
                  className="w-full h-32 border-2 border-dashed border-gray-200 flex flex-col items-center justify-center gap-2 hover:border-[#661822]/40 hover:bg-[#661822]/5 transition-colors"
                >
                  <Upload size={20} className="text-gray-400" />
                  <span className="text-sm text-gray-500">Bild hochladen</span>
                  <span className="text-xs text-gray-400">Max. 5 MB</span>
                </button>
              )}
              <input
                ref={addFileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleImageSelect(e.target.files?.[0], 'add')}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => { resetForm(); setShowAddDialog(false) }} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button onClick={handleCreate} disabled={isSubmitting} className="bg-[#661822] hover:bg-[#661822]/90 text-white">
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                'Create Attraction'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Attraction Dialog */}
      <Dialog open={!!editAttraction} onOpenChange={(open) => { if (!open) setEditAttraction(null) }}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Attraction</DialogTitle>
            <DialogDescription>Update this attraction&apos;s details.</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium block mb-2">Title *</label>
              <Input
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
              />
            </div>

            <div>
              <label className="text-sm font-medium block mb-2">Description *</label>
              <Textarea
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                rows={3}
              />
            </div>

            {/* Image Upload */}
            <div>
              <label className="text-sm font-medium block mb-2">Bild</label>
              {(editImagePreview && !editRemoveImage) ? (
                <div className="relative">
                  <img src={editImagePreview} alt="Preview" className="w-full h-40 object-cover" />
                  <div className="absolute top-2 right-2 flex gap-1">
                    <button
                      type="button"
                      onClick={() => editFileInputRef.current?.click()}
                      className="bg-black/60 text-white p-1.5 hover:bg-black/80 transition-colors"
                      title="Bild ersetzen"
                    >
                      <Upload size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditImageFile(null)
                        setEditImagePreview('')
                        setEditRemoveImage(true)
                        if (editFileInputRef.current) editFileInputRef.current.value = ''
                      }}
                      className="bg-black/60 text-white p-1.5 hover:bg-red-600 transition-colors"
                      title="Bild entfernen"
                    >
                      <X size={14} />
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => editFileInputRef.current?.click()}
                  className="w-full h-32 border-2 border-dashed border-gray-200 flex flex-col items-center justify-center gap-2 hover:border-[#661822]/40 hover:bg-[#661822]/5 transition-colors"
                >
                  <Upload size={20} className="text-gray-400" />
                  <span className="text-sm text-gray-500">Bild hochladen</span>
                  <span className="text-xs text-gray-400">Max. 5 MB</span>
                </button>
              )}
              <input
                ref={editFileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleImageSelect(e.target.files?.[0], 'edit')}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setEditAttraction(null)} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button onClick={handleUpdate} disabled={isSubmitting} className="bg-[#661822] hover:bg-[#661822]/90 text-white">
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                'Save Changes'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
