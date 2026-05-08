'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { getAllLocalTips, createLocalTip, updateLocalTip, deleteLocalTip } from '@/lib/local-tip-actions'
import type { LocalTip } from '@/types'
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
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'
import { Loader2, Plus, Trash2, ArrowLeft, Utensils, ShoppingBag, Bike, Pencil, Eye, EyeOff } from 'lucide-react'

type CategoryFilter = 'all' | 'restaurant' | 'shopping' | 'activity'

const CATEGORY_CONFIG: Record<
  'restaurant' | 'shopping' | 'activity',
  { label: string; color: string; icon: typeof Utensils }
> = {
  restaurant: { label: 'Restaurant', color: 'bg-orange-100 text-orange-800', icon: Utensils },
  shopping: { label: 'Shopping', color: 'bg-purple-100 text-purple-800', icon: ShoppingBag },
  activity: { label: 'Activity', color: 'bg-green-100 text-green-800', icon: Bike },
}

const EMPTY_FORM = {
  title: '',
  category: 'restaurant' as 'restaurant' | 'shopping' | 'activity',
  description: '',
  distance: '',
  hours: '',
  phone: '',
  website: '',
  address: '',
}

export default function AdminLocalTipsPage() {
  const { toast } = useToast()

  const [pageLoading, setPageLoading] = useState(true)
  const [tips, setTips] = useState<LocalTip[]>([])
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)

  // Edit state
  const [editTip, setEditTip] = useState<LocalTip | null>(null)
  const [editForm, setEditForm] = useState(EMPTY_FORM)

  const loadTips = useCallback(async () => {
    const allTips = await getAllLocalTips()
    setTips(allTips)
    setPageLoading(false)
  }, [])

  // Initial data load
  useEffect(() => {
    loadTips()
  }, [loadTips])

  const filteredTips = tips.filter((tip) => {
    if (categoryFilter === 'all') return true
    return tip.category === categoryFilter
  })

  const handleFormChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleCreate = async () => {
    if (!form.title.trim() || !form.description.trim()) {
      toast({
        title: 'Validation Error',
        description: 'Title and description are required.',
        variant: 'destructive',
      })
      return
    }

    setIsSubmitting(true)
    try {
      const result = await createLocalTip({
        title: form.title.trim(),
        category: form.category,
        description: form.description.trim(),
        distance: form.distance.trim(),
        hours: form.hours.trim(),
        phone: form.phone.trim() || undefined,
        website: form.website.trim() || undefined,
        address: form.address.trim() || undefined,
      })

      if (result.success) {
        toast({ title: 'Success', description: 'Local tip created successfully' })
        setForm(EMPTY_FORM)
        setDialogOpen(false)
        await loadTips()
      } else {
        toast({ title: 'Error', description: result.message, variant: 'destructive' })
      }
    } catch {
      toast({ title: 'Error', description: 'An unexpected error occurred', variant: 'destructive' })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleTogglePublished = async (tip: LocalTip) => {
    const newPublished = !tip.published
    const result = await updateLocalTip(tip.id, { published: newPublished })
    if (result.success) {
      setTips((prev) =>
        prev.map((t) => (t.id === tip.id ? { ...t, published: newPublished } : t))
      )
      toast({
        title: newPublished ? 'Veröffentlicht' : 'Ausgeblendet',
        description: `"${tip.title}" ist jetzt ${newPublished ? 'veröffentlicht' : 'ausgeblendet'}`,
      })
    } else {
      toast({ title: 'Error', description: result.message, variant: 'destructive' })
    }
  }

  const handleDelete = async (id: string) => {
    const result = await deleteLocalTip(id)
    if (result.success) {
      setTips((prev) => prev.filter((t) => t.id !== id))
      toast({ title: 'Deleted', description: 'Local tip deleted', variant: 'destructive' })
    } else {
      toast({ title: 'Error', description: result.message, variant: 'destructive' })
    }
  }

  const openEditDialog = (tip: LocalTip) => {
    setEditTip(tip)
    setEditForm({
      title: tip.title,
      category: tip.category,
      description: tip.description,
      distance: tip.distance || '',
      hours: tip.hours || '',
      phone: tip.phone || '',
      website: tip.website || '',
      address: tip.address || '',
    })
  }

  const handleEditFormChange = (field: string, value: string) => {
    setEditForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleUpdate = async () => {
    if (!editTip) return
    if (!editForm.title.trim() || !editForm.description.trim()) {
      toast({ title: 'Validation Error', description: 'Title and description are required.', variant: 'destructive' })
      return
    }

    setIsSubmitting(true)
    const result = await updateLocalTip(editTip.id, {
      title: editForm.title.trim(),
      category: editForm.category,
      description: editForm.description.trim(),
      distance: editForm.distance.trim(),
      hours: editForm.hours.trim(),
      phone: editForm.phone.trim() || undefined,
      website: editForm.website.trim() || undefined,
      address: editForm.address.trim() || undefined,
    })

    if (result.success) {
      setTips((prev) =>
        prev.map((t) =>
          t.id === editTip.id
            ? {
                ...t,
                title: editForm.title.trim(),
                category: editForm.category as 'restaurant' | 'shopping' | 'activity',
                description: editForm.description.trim(),
                distance: editForm.distance.trim(),
                hours: editForm.hours.trim(),
                phone: editForm.phone.trim() || undefined,
                website: editForm.website.trim() || undefined,
                address: editForm.address.trim() || undefined,
              }
            : t
        )
      )
      toast({ title: 'Success', description: 'Local tip updated successfully' })
      setEditTip(null)
    } else {
      toast({ title: 'Error', description: result.message, variant: 'destructive' })
    }
    setIsSubmitting(false)
  }

  // Loading state
  if (pageLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-[#661822]" />
      </div>
    )
  }

  return (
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
                <h1 className="text-4xl font-bold">Manage Local Tips</h1>
                <p className="text-gray-600">Add and manage local recommendations for guests</p>
              </div>
            </div>

            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-[#661822] hover:bg-[#661822]/90 text-white">
                  <Plus size={16} className="mr-2" />
                  Add Tip
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Add Local Tip</DialogTitle>
                  <DialogDescription>
                    Create a new local recommendation for guests.
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-4">
                  {/* Title */}
                  <div>
                    <label className="text-sm font-medium block mb-2">Title *</label>
                    <Input
                      placeholder="e.g. Cafe Milano"
                      value={form.title}
                      onChange={(e) => handleFormChange('title', e.target.value)}
                    />
                  </div>

                  {/* Category */}
                  <div>
                    <label className="text-sm font-medium block mb-2">Category *</label>
                    <Select
                      value={form.category}
                      onValueChange={(v) => handleFormChange('category', v)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="restaurant">Restaurant</SelectItem>
                        <SelectItem value="shopping">Shopping</SelectItem>
                        <SelectItem value="activity">Activity</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Description */}
                  <div>
                    <label className="text-sm font-medium block mb-2">Description *</label>
                    <Textarea
                      placeholder="What makes this place special?"
                      value={form.description}
                      onChange={(e) => handleFormChange('description', e.target.value)}
                      rows={3}
                    />
                  </div>

                  {/* Distance */}
                  <div>
                    <label className="text-sm font-medium block mb-2">Distance</label>
                    <Input
                      placeholder="e.g. 5 min walk"
                      value={form.distance}
                      onChange={(e) => handleFormChange('distance', e.target.value)}
                    />
                  </div>

                  {/* Hours */}
                  <div>
                    <label className="text-sm font-medium block mb-2">Hours</label>
                    <Input
                      placeholder="e.g. Mon-Fri 9am-5pm"
                      value={form.hours}
                      onChange={(e) => handleFormChange('hours', e.target.value)}
                    />
                  </div>

                  {/* Phone (optional) */}
                  <div>
                    <label className="text-sm font-medium block mb-2">Phone (optional)</label>
                    <Input
                      placeholder="e.g. +49 123 456789"
                      value={form.phone}
                      onChange={(e) => handleFormChange('phone', e.target.value)}
                    />
                  </div>

                  {/* Website (optional) */}
                  <div>
                    <label className="text-sm font-medium block mb-2">Website (optional)</label>
                    <Input
                      placeholder="e.g. https://example.com"
                      value={form.website}
                      onChange={(e) => handleFormChange('website', e.target.value)}
                    />
                  </div>

                  {/* Address (optional) */}
                  <div>
                    <label className="text-sm font-medium block mb-2">Address (optional)</label>
                    <Input
                      placeholder="e.g. Hauptstr. 12, 10115 Berlin"
                      value={form.address}
                      onChange={(e) => handleFormChange('address', e.target.value)}
                    />
                  </div>
                </div>

                <DialogFooter>
                  <Button
                    variant="outline"
                    onClick={() => setDialogOpen(false)}
                    disabled={isSubmitting}
                  >
                    Cancel
                  </Button>
                  <Button onClick={handleCreate} disabled={isSubmitting} className="bg-[#661822] hover:bg-[#661822]/90 text-white">
                    {isSubmitting ? (
                      <>
                        <Loader2 size={16} className="mr-2 animate-spin" />
                        Creating...
                      </>
                    ) : (
                      'Create Tip'
                    )}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          {/* Category Filter */}
          <div className="flex flex-wrap gap-2">
            <Button
              variant={categoryFilter === 'all' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setCategoryFilter('all')}
              className={categoryFilter === 'all' ? 'bg-[#661822] hover:bg-[#661822]/90 text-white' : ''}
            >
              All ({tips.length})
            </Button>
            {(Object.keys(CATEGORY_CONFIG) as Array<'restaurant' | 'shopping' | 'activity'>).map(
              (cat) => {
                const config = CATEGORY_CONFIG[cat]
                const Icon = config.icon
                const count = tips.filter((t) => t.category === cat).length
                return (
                  <Button
                    key={cat}
                    variant={categoryFilter === cat ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setCategoryFilter(cat)}
                    className={categoryFilter === cat ? 'bg-[#661822] hover:bg-[#661822]/90 text-white' : ''}
                  >
                    <Icon size={14} className="mr-1" />
                    {config.label} ({count})
                  </Button>
                )
              },
            )}
          </div>

          {/* Tips Table */}
          {filteredTips.length === 0 ? (
            <Card>
              <CardContent className="py-16 text-center text-gray-500">
                No local tips found
                {categoryFilter !== 'all' && (
                  <span>
                    {' '}
                    in the{' '}
                    <strong>{CATEGORY_CONFIG[categoryFilter].label}</strong> category
                  </span>
                )}
                . Click &quot;Add Tip&quot; to create one.
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Title</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Distance</TableHead>
                      <TableHead>Hours</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredTips.map((tip) => {
                      const config = CATEGORY_CONFIG[tip.category]
                      const Icon = config.icon
                      return (
                        <TableRow key={tip.id}>
                          <TableCell className="font-medium">{tip.title}</TableCell>
                          <TableCell>
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded ${config.color}`}
                            >
                              <Icon size={12} />
                              {config.label}
                            </span>
                          </TableCell>
                          <TableCell className="text-gray-600">{tip.distance || '-'}</TableCell>
                          <TableCell className="text-gray-600">{tip.hours || '-'}</TableCell>
                          <TableCell>
                            <span
                              className={`px-2 py-1 text-xs font-medium rounded ${
                                tip.published !== false
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-gray-100 text-gray-800'
                              }`}
                            >
                              {tip.published !== false ? 'Published' : 'Unpublished'}
                            </span>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => openEditDialog(tip)}
                                title="Edit"
                              >
                                <Pencil size={16} />
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleTogglePublished(tip)}
                                title={tip.published !== false ? 'Unpublish' : 'Publish'}
                              >
                                {tip.published !== false ? (
                                  <EyeOff size={16} />
                                ) : (
                                  <Eye size={16} />
                                )}
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDelete(tip.id)}
                                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                              >
                                <Trash2 size={16} />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}

      {/* Edit Local Tip Dialog */}
      <Dialog open={!!editTip} onOpenChange={(open) => { if (!open) setEditTip(null) }}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Local Tip</DialogTitle>
            <DialogDescription>Update this local tip&apos;s details.</DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div>
              <label className="text-sm font-medium block mb-2">Title *</label>
              <Input
                value={editForm.title}
                onChange={(e) => handleEditFormChange('title', e.target.value)}
              />
            </div>

            <div>
              <label className="text-sm font-medium block mb-2">Category *</label>
              <Select
                value={editForm.category}
                onValueChange={(v) => handleEditFormChange('category', v)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="restaurant">Restaurant</SelectItem>
                  <SelectItem value="shopping">Shopping</SelectItem>
                  <SelectItem value="activity">Activity</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium block mb-2">Description *</label>
              <Textarea
                value={editForm.description}
                onChange={(e) => handleEditFormChange('description', e.target.value)}
                rows={3}
              />
            </div>

            <div>
              <label className="text-sm font-medium block mb-2">Distance</label>
              <Input
                value={editForm.distance}
                onChange={(e) => handleEditFormChange('distance', e.target.value)}
              />
            </div>

            <div>
              <label className="text-sm font-medium block mb-2">Hours</label>
              <Input
                value={editForm.hours}
                onChange={(e) => handleEditFormChange('hours', e.target.value)}
              />
            </div>

            <div>
              <label className="text-sm font-medium block mb-2">Phone (optional)</label>
              <Input
                value={editForm.phone}
                onChange={(e) => handleEditFormChange('phone', e.target.value)}
              />
            </div>

            <div>
              <label className="text-sm font-medium block mb-2">Website (optional)</label>
              <Input
                value={editForm.website}
                onChange={(e) => handleEditFormChange('website', e.target.value)}
              />
            </div>

            <div>
              <label className="text-sm font-medium block mb-2">Address (optional)</label>
              <Input
                value={editForm.address}
                onChange={(e) => handleEditFormChange('address', e.target.value)}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setEditTip(null)} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button onClick={handleUpdate} disabled={isSubmitting} className="bg-[#661822] hover:bg-[#661822]/90 text-white">
              {isSubmitting ? (
                <>
                  <Loader2 size={16} className="mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                'Save Changes'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
