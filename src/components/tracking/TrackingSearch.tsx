'use client'

import React, { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Search, Loader2, Package } from 'lucide-react'
import { validateTrackingNumber } from '@/lib/utils'

interface TrackingSearchProps {
  initialValue?: string
  variant?: 'hero' | 'compact'
}

export function TrackingSearch({ initialValue = '', variant = 'hero' }: TrackingSearchProps) {
  const router = useRouter()
  const [trackingNumber, setTrackingNumber] = useState(initialValue)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (inputRef.current) inputRef.current.focus()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    const trimmed = trackingNumber.trim().toUpperCase()
    if (!trimmed) { setError('Please enter a tracking number'); return }
    if (!validateTrackingNumber(trimmed)) {
      setError('Please enter a valid tracking number (e.g. CST-2024-001234)')
      return
    }
    setLoading(true)
    await new Promise(r => setTimeout(r, 400))
    router.push(`/tracking/${trimmed}`)
    setLoading(false)
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, '')
    setTrackingNumber(formatted)
    if (error) setError(null)
  }

  if (variant === 'compact') {
    return (
      <form onSubmit={handleSubmit} className="flex gap-2 w-full max-w-md">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-finish-gray-mid" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={trackingNumber}
            onChange={handleChange}
            placeholder="Track shipment..."
            className="finish-input pl-9 text-sm"
            disabled={loading}
            aria-label="Tracking number"
            aria-invalid={error ? 'true' : 'false'}
          />
        </div>
        <button type="submit" disabled={loading} className="btn-finish-red px-4 py-2 text-sm flex items-center gap-1.5">
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
          Track
        </button>
        {error && <p className="sr-only" role="alert">{error}</p>}
      </form>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="w-full" noValidate>
      <div className="relative mb-3">
        <Package className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-finish-gray-mid" aria-hidden="true" />
        <input
          ref={inputRef}
          type="text"
          value={trackingNumber}
          onChange={handleChange}
          placeholder="Enter tracking number (e.g., CST-2024-001234)"
          className="finish-input pl-12 pr-4 py-4 text-base font-mono"
          disabled={loading}
          aria-label="Tracking number"
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? 'tracking-error' : undefined}
          autoComplete="off"
          spellCheck={false}
        />
        {loading && (
          <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-finish-red animate-spin" />
        )}
      </div>
      {error && (
        <p id="tracking-error" role="alert" className="text-sm text-finish-red flex items-center gap-1.5 mb-3">
          <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          {error}
        </p>
      )}
      <button type="submit" disabled={loading} className="btn-finish-red w-full py-4 text-base flex items-center justify-center gap-2">
        {loading
          ? <><Loader2 className="w-5 h-5 animate-spin" /> Searching...</>
          : <><Search className="w-5 h-5" /> Track</>}
      </button>
      <div className="mt-4 flex flex-wrap gap-2">
        {['CST-2024-001234', 'CST-2024-002567', 'CST-2024-003891'].map(num => (
          <button
            key={num}
            type="button"
            onClick={() => { setTrackingNumber(num); setError(null) }}
            className="text-xs font-mono bg-finish-gray-pale hover:bg-finish-yellow-light border border-finish-gray-light
                       px-2.5 py-1 rounded transition-colors text-finish-charcoal hover:text-finish-red hover:border-finish-yellow-dark"
          >
            {num}
          </button>
        ))}
      </div>
    </form>
  )
}