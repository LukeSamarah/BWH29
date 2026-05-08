'use server'

import { createServerSupabaseClient } from './supabase-server'
import { adminLoginSchema, guestLoginSchema } from './validations'

/**
 * Admin Login
 */
export async function adminLogin(
  email: string,
  password: string,
): Promise<{ success: boolean; message: string; role?: string; userId?: string }> {
  const parsed = adminLoginSchema.safeParse({ email, password })
  if (!parsed.success) {
    return { success: false, message: parsed.error.errors[0]?.message || 'Ungültige Eingaben' }
  }

  const supabase = await createServerSupabaseClient()

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error || !data.user) {
      return { success: false, message: 'Ungültige Zugangsdaten' }
    }

    const userRole = data.user.app_metadata?.role || data.user.user_metadata?.role
    if (userRole !== 'admin') {
      await supabase.auth.signOut()
      return { success: false, message: 'Zugriff verweigert: Admin-Rechte erforderlich' }
    }

    return {
      success: true,
      message: 'Login erfolgreich',
      role: 'admin',
      userId: data.user.id,
    }
  } catch (error) {
    console.error('[Admin Login Error]:', error)
    return { success: false, message: 'Ein Fehler ist aufgetreten' }
  }
}

/**
 * Guest Login
 */
export async function guestLogin(
  email: string,
  accessCode: string,
): Promise<{ success: boolean; message: string; role?: string; userId?: string; email?: string }> {
  const parsed = guestLoginSchema.safeParse({ email, code: accessCode })
  if (!parsed.success) {
    return { success: false, message: parsed.error.errors[0]?.message || 'Ungültige Eingaben' }
  }

  const supabase = await createServerSupabaseClient()
  const GUEST_PASSWORD = process.env.GUEST_PASSWORD
  if (!GUEST_PASSWORD) {
    console.error('[Auth] GUEST_PASSWORD environment variable is not set')
    return { success: false, message: 'Server configuration error' }
  }

  try {
    // 1. Validierung des Zugangscodes (Property Settings)
    const { data: settings, error: settingsError } = await supabase
      .from('property_settings')
      .select('guest_access_code')
      .single()

    if (settingsError || !settings) {
      return { success: false, message: 'Zugangscode konnte nicht verifiziert werden' }
    }

    if (accessCode.toUpperCase() !== settings.guest_access_code.toUpperCase()) {
      return { success: false, message: 'Ungültiger Zugangscode' }
    }

    // 2. Login-Versuch
    const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
      email: email,
      password: GUEST_PASSWORD,
    })

    // 3. Falls User noch nicht existiert (SignUp)
    if (signInError && (signInError.message.includes('Invalid login credentials') || signInError.status === 400)) {
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email: email,
        password: GUEST_PASSWORD,
        options: {
          data: { role: 'guest' },
        }
      })
      
      if (signUpError) return { success: false, message: `Registrierung fehlgeschlagen: ${signUpError.message}` }
      
      // After signup, immediately sign in to create a session
      const { data: autoSignIn, error: autoSignInError } = await supabase.auth.signInWithPassword({
        email: email,
        password: GUEST_PASSWORD,
      })
      
      if (autoSignInError) {
        return { success: false, message: `Auto-Login fehlgeschlagen: ${autoSignInError.message}` }
      }
      
      return {
        success: true,
        message: 'Registrierung erfolgreich',
        role: 'guest',
        userId: autoSignIn.user?.id || signUpData.user?.id,
        email: email,
      }
    }

    if (signInError) {
      return { success: false, message: `Login fehlgeschlagen: ${signInError.message}` }
    }

    return {
      success: true,
      message: 'Login erfolgreich',
      role: 'guest',
      userId: signInData.user?.id,
      email: email,
    }

  } catch (error) {
    console.error('[Guest Login Error]:', error)
    return { success: false, message: 'Ein Fehler ist aufgetreten' }
  }
}

/**
 * Logout
 */
export async function logout() {
  const supabase = await createServerSupabaseClient()
  await supabase.auth.signOut()
  return { success: true }
}
