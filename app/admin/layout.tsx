'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import { AdminSidebar } from '@/components/AdminSidebar'
import { Loader2 } from 'lucide-react'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const { isLoggedIn, userRole, isLoading } = useAuth()
  const [authChecked, setAuthChecked] = useState(false)

  useEffect(() => {
    if (isLoading) return

    if (!isLoggedIn || userRole !== 'admin') {
      router.push('/login')
      return
    }

    setAuthChecked(true)
  }, [isLoading, isLoggedIn, userRole, router])

  if (!authChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-[#661822]" />
      </div>
    )
  }

  return (
    <div className="flex gap-0 min-h-screen pt-20">
      <aside className="hidden md:block w-64 fixed left-0 top-20 bottom-0">
        <AdminSidebar />
      </aside>

      <main className="flex-1 md:ml-64 px-4 md:px-8 py-8">
        {children}
      </main>
    </div>
  )
}
