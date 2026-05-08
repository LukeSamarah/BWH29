'use server'

import { createServerSupabaseClient, requireAdmin } from './supabase-server'
import { createAttractionSchema, updateAttractionSchema, uuidSchema } from './validations'
import type { Attraction } from '@/types'

function mapRow(row: any): Attraction {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    imageUrl: row.image_url || '',
    distance: row.distance || undefined,
    rating: row.rating || undefined,
    published: row.published,
  }
}

export async function fetchPublishedAttractions(): Promise<Attraction[]> {
  const supabase = await createServerSupabaseClient()

  const { data, error } = await supabase
    .from('attractions')
    .select('*')
    .eq('published', true)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('[Attractions] Fetch error:', error)
    return []
  }

  return (data || []).map(mapRow)
}

export async function getAllAttractions(): Promise<Attraction[]> {
  const { supabase } = await requireAdmin()

  const { data, error } = await supabase
    .from('attractions')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('[Attractions] Fetch all error:', error)
    return []
  }

  return (data || []).map(mapRow)
}

export async function createAttraction(
  title: string,
  description: string,
  imageUrl?: string,
): Promise<{ success: boolean; message: string; id?: string }> {
  const parsed = createAttractionSchema.safeParse({ title, description, imageUrl })
  if (!parsed.success) {
    return { success: false, message: parsed.error.errors[0]?.message || 'Ungültige Eingaben' }
  }

  const { supabase } = await requireAdmin()

  const { data, error } = await supabase
    .from('attractions')
    .insert({
      title,
      description,
      image_url: imageUrl || '',
      published: true,
    })
    .select('id')
    .single()

  if (error) {
    console.error('[Attractions] Create error:', error)
    return { success: false, message: 'Failed to create attraction' }
  }

  return { success: true, message: 'Attraction created', id: data.id }
}

export async function updateAttraction(
  id: string,
  updates: Partial<{ title: string; description: string; image_url: string; published: boolean }>,
): Promise<{ success: boolean; message: string }> {
  const idParsed = uuidSchema.safeParse(id)
  if (!idParsed.success) {
    return { success: false, message: 'Invalid attraction ID' }
  }
  const parsed = updateAttractionSchema.safeParse(updates)
  if (!parsed.success) {
    return { success: false, message: parsed.error.errors[0]?.message || 'Ungültige Eingaben' }
  }

  const { supabase } = await requireAdmin()

  const { error } = await supabase
    .from('attractions')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)

  if (error) {
    console.error('[Attractions] Update error:', error)
    return { success: false, message: 'Failed to update attraction' }
  }

  return { success: true, message: 'Attraction updated' }
}

export async function deleteAttraction(id: string): Promise<{ success: boolean; message: string }> {
  const idParsed = uuidSchema.safeParse(id)
  if (!idParsed.success) {
    return { success: false, message: 'Invalid attraction ID' }
  }

  const { supabase } = await requireAdmin()

  const { error } = await supabase
    .from('attractions')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('[Attractions] Delete error:', error)
    return { success: false, message: 'Failed to delete attraction' }
  }

  return { success: true, message: 'Attraction deleted' }
}
