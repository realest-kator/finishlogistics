'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { Eye, EyeOff } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'

export default function AccessPage() {
  const router = useRouter()
  const { isLoggedIn, loading, login } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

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
      setError('Invalid credentials. Please try again.')
    }
    setSubmitting(false)
  }

  if (loading) return null

  return (
    <div className="bg-slate-950 min-h-screen flex items-center justify-center px-4 py-16">
      <div className="max-w-sm w-full mx-auto">
        <div className={`bg-slate-900 border rounded p-8 ${error ? 'border-l-4 border-l-red-500 border-slate-800' : 'border-slate-800'}`}>
          {/* Logo */}
          <div className="mb-8 flex justify-center">
            <Link href="/">
              <Image
                src="/logo.png"
                alt="Finish Logistics"
                width={140}
                height={40}
                unoptimized
                className="h-9 w-auto object-contain invert"
              />
            </Link>
          </div>

          <h1 className="text-white text-lg font-semibold mb-6">Sign in</h1>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label htmlFor="access-email" className="text-sm text-slate-400 mb-1 block">
                Email address
              </label>
              <input
                id="access-email"
                type="email"
                value={email}
                onChange={e => { setEmail(e.target.value); setError('') }}
                className="bg-slate-800 border border-slate-700 rounded text-white placeholder:text-slate-500 focus:border-[var(--fl-orange)] focus:outline-none w-full px-4 py-3 text-sm"
                placeholder="Enter your email"
                autoComplete="username"
                disabled={submitting}
              />
            </div>

            <div>
              <label htmlFor="access-password" className="text-sm text-slate-400 mb-1 block">
                Password
              </label>
              <div className="relative">
                <input
                  id="access-password"
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={e => { setPassword(e.target.value); setError('') }}
                  className="bg-slate-800 border border-slate-700 rounded text-white placeholder:text-slate-500 focus:border-[var(--fl-orange)] focus:outline-none w-full px-4 py-3 pr-10 text-sm"
                  placeholder="••••••••"
                  autoComplete="current-password"
                  disabled={submitting}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(s => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <p className="text-sm text-red-400">{error}</p>
            )}

            <button
              id="access-login-btn"
              type="submit"
              disabled={submitting}
              className="bg-[var(--fl-orange)] hover:bg-[var(--fl-orange-dark)] text-white font-semibold rounded py-3 w-full transition-colors disabled:opacity-50 flex items-center justify-center gap-2 mt-2"
            >
              {submitting ? (
                <>
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                  </svg>
                  Signing in...
                </>
              ) : (
                'Sign in'
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link href="/" className="text-xs text-slate-500 hover:text-slate-300 transition-colors">
              ← Back to site
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
