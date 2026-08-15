'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'

export default function AdminLogoutPage() {
  const router = useRouter()
  const { logout } = useAuth()

  useEffect(() => {
    const performLogout = async () => {
      await logout()
      router.replace('/admin/login')
    }
    performLogout()
  }, [logout, router])

  return (
    <div className="min-h-screen bg-finish-charcoal flex items-center justify-center text-white">
      <div className="text-center">
        <div className="animate-spin w-8 h-8 border-4 border-finish-yellow border-t-transparent rounded-full mx-auto mb-3" />
        <p className="text-sm font-semibold text-gray-300">Logging out...</p>
      </div>
    </div>
  )
}
