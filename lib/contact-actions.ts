'use server'

import { createServerSupabaseClient, requireAdmin, createServiceSupabaseClient } from './supabase-server'
import { contactSchema, uuidSchema } from './validations'
import { sendContactReplyEmail } from './email-actions'

export async function submitContactForm(
  name: string,
  email: string,
  message: string,
): Promise<{ success: boolean; message: string }> {
  const parsed = contactSchema.safeParse({ name, email, message })
  if (!parsed.success) {
    return { success: false, message: parsed.error.errors[0]?.message || 'Ungültige Eingaben' }
  }

  const supabase = await createServerSupabaseClient()

  const { error } = await supabase
    .from('contact_submissions')
    .insert({ name, email, message })

  if (error) {
    console.error('[Contact] Submit error:', error)
    return { success: false, message: 'Nachricht konnte nicht gesendet werden' }
  }

  return { success: true, message: 'Nachricht erfolgreich gesendet' }
}

export async function getContactSubmissions() {
  const { supabase } = await requireAdmin()

  const { data, error } = await supabase
    .from('contact_submissions')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('[Contact] Fetch error:', error)
    return []
  }

  return data || []
}

export async function markContactRead(id: string): Promise<{ success: boolean; message: string }> {
  const idParsed = uuidSchema.safeParse(id)
  if (!idParsed.success) {
    return { success: false, message: 'Invalid ID' }
  }

  const { supabase } = await requireAdmin()

  const { error } = await supabase
    .from('contact_submissions')
    .update({ read: true })
    .eq('id', id)

  if (error) {
    console.error('[Contact] Mark read error:', error)
    return { success: false, message: 'Failed to mark as read' }
  }

  return { success: true, message: 'Marked as read' }
}

export async function deleteContactSubmission(id: string): Promise<{ success: boolean; message: string }> {
  const idParsed = uuidSchema.safeParse(id)
  if (!idParsed.success) {
    return { success: false, message: 'Invalid ID' }
  }

  // Validate admin role first
  await requireAdmin()

  // Use service client to bypass RLS for delete
  const serviceClient = createServiceSupabaseClient()

  const { error, count } = await serviceClient
    .from('contact_submissions')
    .delete({ count: 'exact' })
    .eq('id', id)

  if (error) {
    console.error('[Contact] Delete error:', error)
    return { success: false, message: 'Nachricht konnte nicht gelöscht werden' }
  }

  if (count === 0) {
    return { success: false, message: 'Nachricht nicht gefunden' }
  }

  return { success: true, message: 'Nachricht gelöscht' }
}

export async function replyToContact(
  id: string,
  replyText: string,
  recipientEmail: string,
  recipientName: string,
  originalMessage: string,
): Promise<{ success: boolean; message: string }> {
  try {
    const idParsed = uuidSchema.safeParse(id)
    if (!idParsed.success) {
      return { success: false, message: 'Invalid ID' }
    }
    if (!replyText.trim() || replyText.trim().length < 2) {
      return { success: false, message: 'Antwort muss mindestens 2 Zeichen lang sein' }
    }

    const { supabase } = await requireAdmin()

    // Save reply in DB
    const { error } = await supabase
      .from('contact_submissions')
      .update({
        admin_reply: replyText.trim(),
        admin_reply_at: new Date().toISOString(),
        read: true,
      })
      .eq('id', id)

    if (error) {
      console.error('[Contact] Reply error:', error)
      return { success: false, message: `Fehler: ${error.message}` }
    }

    // Send email (placeholder — logs to console until Resend is configured)
    await sendContactReplyEmail(recipientEmail, recipientName, replyText.trim(), originalMessage)

    return { success: true, message: 'Antwort gespeichert' }
  } catch (error) {
    console.error('[Contact] Reply error:', error)
    return { success: false, message: error instanceof Error ? error.message : 'Ein Fehler ist aufgetreten' }
  }
}
