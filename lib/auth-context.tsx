'use client'

import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import { createBrowserClient } from '@supabase/ssr'
import type { Session, User } from '@supabase/supabase-js'

type AuthContextType = {
  // Supabase Auth
  session: Session | null
  user: User | null
  isLoading: boolean
  
  // Convenience properties
  isLoggedIn: boolean
  userRole: 'guest' | 'admin' | null
  userEmail: string | null
  userId: string | null
  
  // Methods
  logout: () => Promise<void>
  refreshSession: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// Singleton Supabase client
const supabaseClient = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const refreshSession = async () => {
    const { data: { session } } = await supabaseClient.auth.getSession()
    setSession(session)
    setUser(session?.user ?? null)
  }

  useEffect(() => {
    // Get initial session
    supabaseClient.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setUser(session?.user ?? null)
      setIsLoading(false)
    })

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabaseClient.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [])

  const logout = async () => {
    // Clear local state first
    setSession(null)
    setUser(null)
    // Sign out from Supabase
    await supabaseClient.auth.signOut({ scope: 'local' })
    // Force redirect to login page with full page reload
    window.location.href = '/login'
  }

  // Derived convenience properties
  const isLoggedIn = !!session
  const userRole = (session?.user?.user_metadata?.role as 'guest' | 'admin') || null
  const userEmail = session?.user?.email || null
  const userId = session?.user?.id || null

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        isLoading,
        isLoggedIn,
        userRole,
        userEmail,
        userId,
        logout,
        refreshSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export function useSupabase() {
  return supabaseClient
}
