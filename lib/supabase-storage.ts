'use server'

import { createServerSupabaseClient, requireAdmin } from './supabase-server'

/**
 * Upload a review photo to Supabase Storage.
 * userId is read from the server session — never trust the client.
 */
export async function uploadReviewPhoto(
  file: File,
  reviewId: string,
): Promise<string> {
  const supabase = await createServerSupabaseClient()

  // Get userId from server session, not from client parameter
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) throw new Error('Not authenticated')
  const userId = session.user.id

  // Generate unique filename
  const fileExtension = file.name.split('.').pop()
  const fileName = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}.${fileExtension}`

  // Upload path: Bilder/{userId}/{reviewId}/{filename}
  const filePath = `${userId}/${reviewId}/${fileName}`

  const { data, error } = await supabase.storage
    .from('Bilder')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
    })

  if (error) {
    console.error('Storage upload error:', error)
    throw new Error(`Failed to upload photo: ${error.message}`)
  }

  // Get public URL for the uploaded file
  const { data: publicUrlData } = supabase.storage
    .from('Bilder')
    .getPublicUrl(data.path)

  return publicUrlData.publicUrl
}

/**
 * Delete a review photo from Supabase Storage (admin only)
 */
export async function deleteReviewPhoto(photoUrl: string): Promise<void> {
  const { supabase } = await requireAdmin()

  // Extract the file path from the public URL
  // URL format: https://{project}.supabase.co/storage/v1/object/public/Bilder/{path}
  const urlParts = photoUrl.split('/Bilder/')
  if (urlParts.length < 2) {
    throw new Error('Invalid photo URL')
  }

  const filePath = urlParts[1]

  const { error } = await supabase.storage
    .from('Bilder')
    .remove([filePath])

  if (error) {
    console.error('Storage delete error:', error)
    throw new Error(`Failed to delete photo: ${error.message}`)
  }
}

/**
 * Upload multiple review photos.
 * userId is read from the server session — never trust the client.
 */
export async function uploadReviewPhotos(
  files: File[],
  reviewId: string,
): Promise<string[]> {
  const uploadPromises = files.map((file) =>
    uploadReviewPhoto(file, reviewId),
  )

  return Promise.all(uploadPromises)
}

/**
 * Upload an attraction image to Supabase Storage (admin only).
 * Path: attractions/{attractionId}/{filename}
 */
export async function uploadAttractionImage(
  file: File,
  attractionId: string,
): Promise<string> {
  const { supabase } = await requireAdmin()

  const fileExtension = file.name.split('.').pop()
  const fileName = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}.${fileExtension}`
  const filePath = `attractions/${attractionId}/${fileName}`

  const { data, error } = await supabase.storage
    .from('Bilder')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
    })

  if (error) {
    console.error('Attraction image upload error:', error)
    throw new Error(`Failed to upload image: ${error.message}`)
  }

  const { data: publicUrlData } = supabase.storage
    .from('Bilder')
    .getPublicUrl(data.path)

  return publicUrlData.publicUrl
}

/**
 * Delete an attraction image from Supabase Storage (admin only).
 */
export async function deleteAttractionImage(imageUrl: string): Promise<void> {
  const { supabase } = await requireAdmin()

  const urlParts = imageUrl.split('/Bilder/')
  if (urlParts.length < 2) {
    throw new Error('Invalid image URL')
  }

  const filePath = urlParts[1]

  const { error } = await supabase.storage
    .from('Bilder')
    .remove([filePath])

  if (error) {
    console.error('Attraction image delete error:', error)
    throw new Error(`Failed to delete image: ${error.message}`)
  }
}
