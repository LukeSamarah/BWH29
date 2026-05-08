'use server'

import { createServerSupabaseClient, requireAdmin } from './supabase-server'
import { reviewSubmitSchema, adminResponseSchema, uuidSchema } from './validations'
import type { Review } from '@/types'

function mapReviewRow(review: any): Review {
  return {
    id: review.id,
    guestName: review.guest_name,
    guestEmail: review.guest_email,
    rating: review.rating,
    text: review.text,
    photos: review.photos || [],
    status: review.status,
    highlighted: review.highlighted || false,
    submittedAt: review.submitted_at,
    adminResponse: review.admin_response_text
      ? {
          text: review.admin_response_text,
          respondedAt: review.admin_response_date,
          adminName: review.admin_response_name || 'Admin',
        }
      : undefined,
  }
}

/**
 * Submit a new review
 */
export async function submitReview(
  guestName: string,
  guestEmail: string,
  rating: number,
  text: string,
  photoUrls: string[],
): Promise<{ success: boolean; message: string; reviewId?: string }> {
  const parsed = reviewSubmitSchema.safeParse({ guestName, rating, text, photos: photoUrls })
  if (!parsed.success) {
    return { success: false, message: parsed.error.errors[0]?.message || 'Ungültige Eingaben' }
  }

  const supabase = await createServerSupabaseClient()

  try {
    const { error } = await supabase
      .from('reviews')
      .insert({
        guest_name: guestName,
        guest_email: guestEmail,
        rating,
        text,
        photos: photoUrls,
        status: 'pending',
        submitted_at: new Date().toISOString(),
      })

    if (error) {
      console.error('[Reviews] Error submitting review:', error)
      return { success: false, message: 'Failed to submit review' }
    }

    return {
      success: true,
      message: 'Review submitted successfully and is pending moderation',
    }
  } catch (error) {
    console.error('[Reviews] Submit review error:', error)
    return { success: false, message: 'An error occurred while submitting the review' }
  }
}

/**
 * Get published reviews (for public view)
 */
export async function fetchPublishedReviews(): Promise<Review[]> {
  const supabase = await createServerSupabaseClient()

  try {
    const { data, error } = await supabase
      .from('reviews')
      .select('*')
      .eq('status', 'published')
      .order('submitted_at', { ascending: false })

    if (error) {
      console.error('[Reviews] Error fetching reviews:', error)
      return []
    }

    return (data || []).map(mapReviewRow)
  } catch (error) {
    console.error('[Reviews] Get reviews error:', error)
    return []
  }
}

/**
 * Get all reviews for admin moderation
 */
export async function getAllReviews(): Promise<Review[]> {
  const { supabase } = await requireAdmin()

  try {
    const { data, error } = await supabase
      .from('reviews')
      .select('*')
      .order('submitted_at', { ascending: false })

    if (error) {
      console.error('[Reviews] Error fetching all reviews:', error)
      return []
    }

    return (data || []).map(mapReviewRow)
  } catch (error) {
    console.error('[Reviews] Get all reviews error:', error)
    return []
  }
}

/**
 * Update review status (publish/reject) and optionally add admin response
 */
export async function updateReviewStatus(
  reviewId: string,
  status: 'published' | 'rejected',
  adminResponse?: string,
  adminName?: string,
): Promise<{ success: boolean; message: string }> {
  try {
    const idParsed = uuidSchema.safeParse(reviewId)
    if (!idParsed.success) {
      return { success: false, message: 'Invalid review ID' }
    }

    const { supabase } = await requireAdmin()

    const updateData: Record<string, any> = {
      status,
      updated_at: new Date().toISOString(),
    }

    if (adminResponse) {
      updateData.admin_response_text = adminResponse
      updateData.admin_response_date = new Date().toISOString()
      updateData.admin_response_name = adminName || 'Admin'
    }

    const { error } = await supabase
      .from('reviews')
      .update(updateData)
      .eq('id', reviewId)

    if (error) {
      console.error('[Reviews] Error updating review:', error)
      return { success: false, message: `Fehler: ${error.message}` }
    }

    return {
      success: true,
      message: `Review ${status} successfully`,
    }
  } catch (error) {
    console.error('[Reviews] Update review error:', error)
    return { success: false, message: error instanceof Error ? error.message : 'Ein Fehler ist aufgetreten' }
  }
}

/**
 * Add admin response to a review (without changing status)
 */
export async function addAdminResponse(
  reviewId: string,
  responseText: string,
  adminName: string,
): Promise<{ success: boolean; message: string }> {
  try {
    const idParsed = uuidSchema.safeParse(reviewId)
    if (!idParsed.success) {
      return { success: false, message: 'Invalid review ID' }
    }
    const parsed = adminResponseSchema.safeParse({ text: responseText, adminName })
    if (!parsed.success) {
      return { success: false, message: parsed.error.errors[0]?.message || 'Ungültige Eingaben' }
    }

    const { supabase } = await requireAdmin()

    const { error } = await supabase
      .from('reviews')
      .update({
        admin_response_text: responseText,
        admin_response_date: new Date().toISOString(),
        admin_response_name: adminName,
        updated_at: new Date().toISOString(),
      })
      .eq('id', reviewId)

    if (error) {
      console.error('[Reviews] Error adding response:', error)
      return { success: false, message: `Fehler: ${error.message}` }
    }

    return { success: true, message: 'Response added successfully' }
  } catch (error) {
    console.error('[Reviews] Add response error:', error)
    return { success: false, message: error instanceof Error ? error.message : 'Ein Fehler ist aufgetreten' }
  }
}

/**
 * Delete a review (admin only)
 */
export async function deleteReview(reviewId: string): Promise<{ success: boolean; message: string }> {
  try {
    const idParsed = uuidSchema.safeParse(reviewId)
    if (!idParsed.success) {
      return { success: false, message: 'Invalid review ID' }
    }

    const { supabase } = await requireAdmin()

    const { error } = await supabase
      .from('reviews')
      .delete()
      .eq('id', reviewId)

    if (error) {
      console.error('[Reviews] Error deleting review:', error)
      return { success: false, message: `Fehler: ${error.message}` }
    }

    return {
      success: true,
      message: 'Review deleted successfully',
    }
  } catch (error) {
    console.error('[Reviews] Delete review error:', error)
    return { success: false, message: error instanceof Error ? error.message : 'Ein Fehler ist aufgetreten' }
  }
}

/**
 * Get count of pending reviews (for badges)
 */
export async function getPendingReviewCount(): Promise<number> {
  const supabase = await createServerSupabaseClient()

  const { count, error } = await supabase
    .from('reviews')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'pending')

  if (error) {
    console.error('[Reviews] Pending count error:', error)
    return 0
  }
  return count || 0
}

/**
 * Set a review as the highlighted review (only one at a time)
 */
export async function setHighlightedReview(
  reviewId: string | null,
): Promise<{ success: boolean; message: string }> {
  try {
    const { supabase } = await requireAdmin()

    // Remove highlight from all reviews
    const { error: clearError } = await supabase
      .from('reviews')
      .update({ highlighted: false })
      .eq('highlighted', true)

    if (clearError) {
      console.error('[Reviews] Clear highlight error:', clearError)
      return { success: false, message: `Fehler: ${clearError.message}` }
    }

    // Set new highlight (if an ID is provided)
    if (reviewId) {
      const idParsed = uuidSchema.safeParse(reviewId)
      if (!idParsed.success) {
        return { success: false, message: 'Invalid review ID' }
      }

      const { error: setError } = await supabase
        .from('reviews')
        .update({ highlighted: true })
        .eq('id', reviewId)

      if (setError) {
        console.error('[Reviews] Set highlight error:', setError)
        return { success: false, message: `Fehler: ${setError.message}` }
      }
    }

    return { success: true, message: 'Highlight aktualisiert' }
  } catch (error) {
    console.error('[Reviews] Set highlight error:', error)
    return { success: false, message: error instanceof Error ? error.message : 'Ein Fehler ist aufgetreten' }
  }
}
