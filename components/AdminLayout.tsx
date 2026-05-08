'use client'

import React from "react"

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import { AdminSidebar } from './AdminSidebar'
import { Loader2 } from 'lucide-react'

interface AdminLayoutProps {
  children: React.ReactNode
}

export function AdminLayout({ children }: AdminLayoutProps) {
  const router = useRouter()
  const { isLoggedIn, userRole } = useAuth()

  // Check authentication
  useEffect(() => {
    if (!isLoggedIn || userRole !== 'admin') {
      router.push('/login')
    }
  }, [isLoggedIn, userRole, router])

  // Show loading state while checking auth
  if (!isLoggedIn || userRole !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
          <p className="text-gray-600">Verifying access...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex gap-0 min-h-screen pt-20">
      {/* Sidebar - takes 16rem on desktop */}
      <aside className="hidden md:block w-64 fixed left-0 top-20 bottom-0">
        <AdminSidebar />
      </aside>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 px-4 md:px-8 py-8">
        {children}
      </main>

      {/* Mobile Sidebar Button - handled by AdminSidebar */}
    </div>
  )
}
