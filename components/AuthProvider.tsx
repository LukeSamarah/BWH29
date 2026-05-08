'use client'

import { AuthProvider } from '@/lib/auth-context'
import { I18nProvider } from '@/lib/i18n'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { Toaster } from '@/components/ui/toaster'
import { ReactNode } from 'react'
import { usePathname } from 'next/navigation'

export function ClientLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const isAdmin = pathname?.startsWith('/admin')

  return (
    <I18nProvider>
      <AuthProvider>
        <Navbar />
        {children}
        {!isAdmin && <Footer />}
        <Toaster />
      </AuthProvider>
    </I18nProvider>
  )
}
