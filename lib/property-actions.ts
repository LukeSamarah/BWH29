'use server'

import { createServerSupabaseClient, requireAdmin } from './supabase-server'
import { propertySettingsSchema } from './validations'

export async function fetchPropertySettings() {
  try {
    const supabase = await createServerSupabaseClient()
    
    const { data, error } = await supabase
      .from('property_settings')
      .select('*')
      .single()

    if (error) {
      console.log('[v0] Fetch property settings error:', error)
      return { success: false, message: 'Failed to fetch property settings', data: null }
    }

    return { success: true, message: 'Settings fetched', data }
  } catch (error) {
    console.log('[v0] Error:', error)
    return { success: false, message: 'An error occurred', data: null }
  }
}

export async function updatePropertySettings(updates: Record<string, any>) {
  // Validate with partial schema — only validate fields that are present
  const parsed = propertySettingsSchema.partial().safeParse(updates)
  if (!parsed.success) {
    return { success: false, message: parsed.error.errors[0]?.message || 'Ungültige Eingaben' }
  }

  try {
    const { supabase } = await requireAdmin()

    // Fetch the actual UUID of the single settings row
    const { data: current } = await supabase
      .from('property_settings')
      .select('id')
      .single()

    if (!current) {
      return { success: false, message: 'No property settings found' }
    }

    const { data, error } = await supabase
      .from('property_settings')
      .update({
        ...updates,
        last_updated: new Date().toISOString(),
      })
      .eq('id', current.id)
      .select()
      .single()

    if (error) {
      console.log('[v0] Update property settings error:', error)
      return { success: false, message: 'Failed to update settings' }
    }

    return { success: true, message: 'Settings updated', data }
  } catch (error) {
    console.log('[v0] Error:', error)
    return { success: false, message: 'An error occurred' }
  }
}

export async function getPropertyCode() {
  try {
    const supabase = await createServerSupabaseClient()
    
    const { data, error } = await supabase
      .from('property_settings')
      .select('guest_access_code')
      .single()

    if (error) {
      console.log('[v0] Error:', error)
      return null
    }

    return data?.guest_access_code || null
  } catch (error) {
    console.log('[v0] Error:', error)
    return null
  }
}
