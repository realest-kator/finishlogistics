'use client'

import React, { useEffect } from 'react'
import Link from 'next/link'
import { AlertTriangle, RefreshCw, Home } from 'lucide-react'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('Application error:', error)
  }, [error])

  return (
    <div className="min-h-screen bg-finish-gray-pale flex flex-col items-center justify-center p-4">
      <div className="bg-white border border-finish-gray-light rounded-finish shadow-finish-md p-8 max-w-md w-full text-center">
        <div className="w-14 h-14 bg-finish-red/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <AlertTriangle className="w-7 h-7 text-finish-red" />
        </div>
        <h2 className="text-xl font-black text-finish-charcoal mb-2">Something went wrong</h2>
        <p className="text-xs text-finish-gray mb-6 leading-relaxed">
          An unexpected error occurred while loading this view. You can try refreshing the page or returning to the homepage.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={() => reset()}
            className="btn-finish-red text-xs px-5 py-2.5 inline-flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Try Again
          </button>
          <Link
            href="/"
            className="btn-finish-outline text-xs px-5 py-2.5 inline-flex items-center justify-center gap-2"
          >
            <Home className="w-3.5 h-3.5" />
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  )
}
