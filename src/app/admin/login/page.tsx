'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { Lock, Mail, Eye, EyeOff, AlertCircle } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'

export default function AdminLoginPage() {
  const router = useRouter()
  const { isLoggedIn, loading, login } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Redirect if already logged in
  useEffect(() => {
    if (!loading && isLoggedIn) {
      router.replace('/admin')
    }
  }, [loading, isLoggedIn, router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!email || !password) { setError('Please enter both email and password.'); return }
    setSubmitting(true)
    await new Promise(r => setTimeout(r, 600))
    const ok = await login(email, password)
    if (ok) {
      router.push('/admin')
    } else {
      setError('Invalid admin credentials. Please try again.')
    }
    setSubmitting(false)
  }

  if (loading) return null

  return (
    <div className="min-h-screen bg-finish-gray-pale flex flex-col">
      {/* Header strip */}
      <div className="bg-finish-yellow border-b-4 border-finish-red h-14 flex items-center px-6">
        <Link href="/" className="flex items-center gap-2">
          <Image
            src="/logo.png"
            alt="Finish Logistics"
            width={130}
            height={36}
            unoptimized
            className="h-8 w-auto object-contain rounded"
          />
        </Link>
      </div>

      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          {/* Card */}
          <div className="bg-white border border-finish-gray-light rounded-finish shadow-finish-lg overflow-hidden">
            {/* Header */}
            <div className="bg-finish-charcoal px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-finish-orange rounded-finish flex items-center justify-center">
                  <Lock className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-white font-black text-lg">Admin Portal</h1>
                  <p className="text-gray-400 text-xs">Finish Logistics - Shipment Management System</p>
                </div>
              </div>
            </div>

            <div className="p-6">
              {error && (
                <div className="mb-4 p-3 bg-finish-red-light border border-red-200 rounded-finish flex items-center gap-2" role="alert">
                  <AlertCircle className="w-4 h-4 text-finish-red flex-shrink-0" />
                  <p className="text-xs text-finish-red font-medium">{error}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                {/* Email */}
                <div>
                  <label htmlFor="admin-email" className="block text-xs font-bold text-finish-gray-dark uppercase tracking-wider mb-1.5">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-finish-gray-mid" />
                    <input
                      id="admin-email"
                      type="email"
                      value={email}
                      onChange={e => { setEmail(e.target.value); setError('') }}
                      className="finish-input pl-9 text-sm"
                      placeholder="Enter your email address"
                      autoComplete="username"
                      disabled={submitting}
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label htmlFor="admin-password" className="block text-xs font-bold text-finish-gray-dark uppercase tracking-wider mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-finish-gray-mid" />
                    <input
                      id="admin-password"
                      type={showPass ? 'text' : 'password'}
                      value={password}
                      onChange={e => { setPassword(e.target.value); setError('') }}
                      className="finish-input pl-9 pr-10 text-sm"
                      placeholder="••••••••"
                      autoComplete="current-password"
                      disabled={submitting}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass(s => !s)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-finish-gray-mid hover:text-finish-charcoal transition-colors"
                      aria-label={showPass ? 'Hide password' : 'Show password'}
                    >
                      {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  id="admin-login-btn"
                  type="submit"
                  disabled={submitting}
                  className="btn-finish-red w-full flex items-center justify-center gap-2 py-3 mt-2"
                >
                  {submitting ? (
                    <>
                      <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                      </svg>
                      Authenticating...
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      Sign In to Admin Portal
                    </>
                  )}
                </button>
              </form>

              <div className="mt-4 text-center">
                <Link href="/" className="text-xs text-finish-red font-semibold hover:underline">← Back to Tracking Homepage</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
