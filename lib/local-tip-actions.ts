'use server'

import { createServerSupabaseClient, requireAdmin } from './supabase-server'
import { createLocalTipSchema, updateLocalTipSchema, uuidSchema } from './validations'
import type { LocalTip } from '@/types'

function mapRow(row: any): LocalTip {
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    description: row.description,
    distance: row.distance || '',
    hours: row.hours || '',
    phone: row.phone || undefined,
    website: row.website || undefined,
    address: row.address || undefined,
    published: row.published,
  }
}

export async function fetchPublishedLocalTips(): Promise<LocalTip[]> {
  const supabase = await createServerSupabaseClient()

  const { data, error } = await supabase
    .from('local_tips')
    .select('*')
    .eq('published', true)
    .order('category', { ascending: true })

  if (error) {
    console.error('[LocalTips] Fetch error:', error)
    return []
  }

  return (data || []).map(mapRow)
}

export async function fetchLocalTipsByCategory(
  category: 'restaurant' | 'shopping' | 'activity',
): Promise<LocalTip[]> {
  const supabase = await createServerSupabaseClient()

  const { data, error } = await supabase
    .from('local_tips')
    .select('*')
    .eq('published', true)
    .eq('category', category)
    .order('title', { ascending: true })

  if (error) {
    console.error('[LocalTips] Fetch by category error:', error)
    return []
  }

  return (data || []).map(mapRow)
}

export async function getAllLocalTips(): Promise<LocalTip[]> {
  const { supabase } = await requireAdmin()

  const { data, error } = await supabase
    .from('local_tips')
    .select('*')
    .order('category', { ascending: true })

  if (error) {
    console.error('[LocalTips] Fetch all error:', error)
    return []
  }

  return (data || []).map(mapRow)
}

export async function createLocalTip(
  tip: Omit<LocalTip, 'id' | 'published'>,
): Promise<{ success: boolean; message: string }> {
  const parsed = createLocalTipSchema.safeParse(tip)
  if (!parsed.success) {
    return { success: false, message: parsed.error.errors[0]?.message || 'Ungültige Eingaben' }
  }

  const { supabase } = await requireAdmin()

  const { error } = await supabase
    .from('local_tips')
    .insert({
      title: tip.title,
      category: tip.category,
      description: tip.description,
      distance: tip.distance || null,
      hours: tip.hours || null,
      phone: tip.phone || null,
      website: tip.website || null,
      address: tip.address || null,
      published: true,
    })

  if (error) {
    console.error('[LocalTips] Create error:', error)
    return { success: false, message: 'Failed to create local tip' }
  }

  return { success: true, message: 'Local tip created' }
}

export async function updateLocalTip(
  id: string,
  updates: Partial<Omit<LocalTip, 'id'>>,
): Promise<{ success: boolean; message: string }> {
  const idParsed = uuidSchema.safeParse(id)
  if (!idParsed.success) {
    return { success: false, message: 'Invalid tip ID' }
  }
  const parsed = updateLocalTipSchema.safeParse(updates)
  if (!parsed.success) {
    return { success: false, message: parsed.error.errors[0]?.message || 'Ungültige Eingaben' }
  }

  const { supabase } = await requireAdmin()

  const dbUpdates: Record<string, any> = {}
  if (updates.title !== undefined) dbUpdates.title = updates.title
  if (updates.category !== undefined) dbUpdates.category = updates.category
  if (updates.description !== undefined) dbUpdates.description = updates.description
  if (updates.distance !== undefined) dbUpdates.distance = updates.distance || null
  if (updates.hours !== undefined) dbUpdates.hours = updates.hours || null
  if (updates.phone !== undefined) dbUpdates.phone = updates.phone || null
  if (updates.website !== undefined) dbUpdates.website = updates.website || null
  if (updates.address !== undefined) dbUpdates.address = updates.address || null
  if (updates.published !== undefined) dbUpdates.published = updates.published

  const { error } = await supabase
    .from('local_tips')
    .update(dbUpdates)
    .eq('id', id)

  if (error) {
    console.error('[LocalTips] Update error:', error)
    return { success: false, message: 'Failed to update local tip' }
  }

  return { success: true, message: 'Local tip updated' }
}

export async function deleteLocalTip(id: string): Promise<{ success: boolean; message: string }> {
  const idParsed = uuidSchema.safeParse(id)
  if (!idParsed.success) {
    return { success: false, message: 'Invalid tip ID' }
  }

  const { supabase } = await requireAdmin()

  const { error } = await supabase
    .from('local_tips')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('[LocalTips] Delete error:', error)
    return { success: false, message: 'Failed to delete local tip' }
  }

  return { success: true, message: 'Local tip deleted' }
}
