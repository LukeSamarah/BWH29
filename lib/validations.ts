import { z } from 'zod'

export const guestLoginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  code: z
    .string()
    .min(1, 'Access code is required')
    .transform((val) => val.toUpperCase()),
})

export type GuestLoginInput = z.infer<typeof guestLoginSchema>

export const adminLoginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  rememberMe: z.boolean().optional().default(false),
})

export type AdminLoginInput = z.infer<typeof adminLoginSchema>

// Legacy login schema (deprecated - for backwards compatibility)
export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  code: z
    .string()
    .length(6, 'Code must be exactly 6 characters')
    .regex(/^GH/, 'Code must start with GH'),
})

export type LoginInput = z.infer<typeof loginSchema>

export const reviewSubmitSchema = z.object({
  rating: z.number().min(1, 'Rating is required').max(5, 'Rating must be 1-5'),
  text: z.string().min(20, 'Review must be at least 20 characters').max(500, 'Review must not exceed 500 characters'),
  guestName: z.string().min(2, 'Name must be at least 2 characters'),
  photos: z.array(z.string()).max(5, 'Maximum 5 photos allowed').optional().default([]),
})

export type ReviewSubmitInput = z.infer<typeof reviewSubmitSchema>

export const adminResponseSchema = z.object({
  text: z.string().min(2, 'Antwort muss mindestens 2 Zeichen lang sein'),
  adminName: z.string().min(2, 'Name muss mindestens 2 Zeichen lang sein'),
})

export type AdminResponseInput = z.infer<typeof adminResponseSchema>

export const contactSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
})

export type ContactInput = z.infer<typeof contactSchema>

export const propertySettingsSchema = z.object({
  guestAccessCode: z
    .string()
    .length(6, 'Code must be exactly 6 characters')
    .regex(/^[A-Z0-9]+$/, 'Code must be uppercase letters and numbers only'),
  wifiName: z.string().min(3, 'WiFi name must be at least 3 characters').max(50),
  wifiPassword: z.string().min(8, 'Password must be at least 8 characters').max(50),
  smartTvCode: z.string().max(50).optional(),
  heatingCode: z.string().max(50).optional(),
  doorLockCode: z.string().max(50).optional(),
  propertyName: z.string().min(3, 'Property name must be at least 3 characters').max(100),
  propertyAddress: z.string().min(10, 'Address must be at least 10 characters').max(300),
  checkInTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format'),
  checkOutTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format'),
})

export type PropertySettingsInput = z.infer<typeof propertySettingsSchema>

// ─── Attraction Schemas ───

export const createAttractionSchema = z.object({
  title: z.string().min(2, 'Title must be at least 2 characters').max(200),
  description: z.string().min(10, 'Description must be at least 10 characters').max(2000),
  imageUrl: z.string().max(500).optional(),
})

export type CreateAttractionInput = z.infer<typeof createAttractionSchema>

export const updateAttractionSchema = z.object({
  title: z.string().min(2).max(200).optional(),
  description: z.string().min(10).max(2000).optional(),
  image_url: z.string().max(500).optional(),
  published: z.boolean().optional(),
})

export type UpdateAttractionInput = z.infer<typeof updateAttractionSchema>

// ─── Local Tip Schemas ───

const tipCategory = z.enum(['restaurant', 'shopping', 'activity'])

export const createLocalTipSchema = z.object({
  title: z.string().min(2, 'Title must be at least 2 characters').max(200),
  category: tipCategory,
  description: z.string().min(5, 'Description must be at least 5 characters').max(2000),
  distance: z.string().max(100).optional(),
  hours: z.string().max(200).optional(),
  phone: z.string().max(50).optional(),
  website: z.string().max(300).optional(),
  address: z.string().max(300).optional(),
})

export type CreateLocalTipInput = z.infer<typeof createLocalTipSchema>

export const updateLocalTipSchema = z.object({
  title: z.string().min(2).max(200).optional(),
  category: tipCategory.optional(),
  description: z.string().min(5).max(2000).optional(),
  distance: z.string().max(100).optional(),
  hours: z.string().max(200).optional(),
  phone: z.string().max(50).optional(),
  website: z.string().max(300).optional(),
  address: z.string().max(300).optional(),
  published: z.boolean().optional(),
})

export type UpdateLocalTipInput = z.infer<typeof updateLocalTipSchema>

// ─── ID Schema (reusable) ───

export const uuidSchema = z.string().uuid('Invalid ID format')
