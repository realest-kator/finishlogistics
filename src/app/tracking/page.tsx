'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  Search,
  Package,
  ArrowRight,
  ShieldCheck,
  Truck,
  Scale,
  Clock,
  MapPin,
  CheckCircle2,
} from 'lucide-react'
import PublicHeader from '@/components/layout/PublicHeader'
import PublicFooter from '@/components/layout/PublicFooter'

export default function GeneralTrackingPage() {
  const router = useRouter()
  const [trackingInput, setTrackingInput] = useState('')
  const [error, setError] = useState('')

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const cleaned = trackingInput.trim().toUpperCase()
    if (!cleaned) {
      setError('Please enter a valid tracking number')
      return
    }
    router.push(`/tracking/${cleaned}`)
  }

  const sampleTrackingNumbers = [
    { number: 'FIN-2025-0082391', label: 'In Transit (Weight Verified)', badge: 'IN_TRANSIT' },
    { number: 'FIN-2025-0044192', label: 'Awaiting Intake Verification', badge: 'AWAITING_VERIFICATION' },
    { number: 'FIN-2025-0091044', label: 'Payment Balance Pending', badge: 'AWAITING_ADDITIONAL_PAYMENT' },
  ]

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col">
      <PublicHeader />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-12 sm:px-6 lg:px-8 flex flex-col items-center justify-center text-center">
        
        {/* Hero Section */}
        <div className="max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-100 text-amber-900 border border-amber-300 rounded-full text-xs font-bold uppercase tracking-wider mb-4">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-700" />
            <span>Finish Logistics Global Tracking</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-black text-zinc-900 tracking-tight">
            Track Your Shipment
          </h1>
          <p className="text-sm text-zinc-600 mt-2 leading-relaxed">
            Enter your 10 to 18-digit waybill number to view real-time location milestones, scale verification weights, and customs status.
          </p>
        </div>

        {/* Tracking Input Card */}
        <div className="w-full max-w-xl bg-white border border-zinc-200 rounded-2xl p-4 sm:p-6 shadow-md mb-8 text-left">
          <form onSubmit={handleSearch} className="space-y-3">
            <label className="block text-xs font-black uppercase tracking-wider text-zinc-700">
              Waybill / Shipment Tracking Number
            </label>
            
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-zinc-400" />
                <input
                  type="text"
                  required
                  placeholder="e.g. FIN-2025-0082391"
                  value={trackingInput}
                  onChange={(e) => {
                    setTrackingInput(e.target.value)
                    if (error) setError('')
                  }}
                  className="w-full pl-10 pr-4 py-3 bg-zinc-50 border border-zinc-300 rounded-xl text-sm font-mono font-bold text-zinc-900 placeholder:text-zinc-400 placeholder:font-normal focus:bg-white focus:outline-none focus:ring-2 focus:ring-finish-yellow"
                />
              </div>

              <button
                type="submit"
                className="px-6 py-3 bg-finish-red text-white font-black text-xs uppercase tracking-wider rounded-xl hover:bg-red-800 transition-colors shadow-sm flex items-center justify-center gap-1.5"
              >
                <span>Track Now</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {error && (
              <p className="text-xs font-bold text-red-600 mt-1">{error}</p>
            )}
          </form>

          {/* Quick Samples */}
          <div className="mt-6 pt-4 border-t border-zinc-100">
            <p className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider mb-2">
              Test Sample Shipments:
            </p>
            <div className="space-y-1.5">
              {sampleTrackingNumbers.map((s) => (
                <button
                  key={s.number}
                  type="button"
                  onClick={() => router.push(`/tracking/${s.number}`)}
                  className="w-full text-left p-2 rounded-lg hover:bg-zinc-50 border border-transparent hover:border-zinc-200 transition-all flex items-center justify-between text-xs group"
                >
                  <div className="flex items-center gap-2">
                    <Package className="w-3.5 h-3.5 text-zinc-400 group-hover:text-finish-red transition-colors" />
                    <span className="font-mono font-bold text-zinc-800">{s.number}</span>
                    <span className="text-zinc-400">&bull;</span>
                    <span className="text-zinc-500">{s.label}</span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-zinc-300 group-hover:text-zinc-700 transition-colors" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Features Highlights */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl w-full text-left text-xs">
          <div className="bg-white border border-zinc-200 rounded-xl p-4 shadow-xs">
            <div className="w-8 h-8 rounded-lg bg-red-50 text-finish-red flex items-center justify-center mb-2">
              <Scale className="w-4 h-4" />
            </div>
            <h4 className="font-bold text-zinc-900">Intake Scale Transparency</h4>
            <p className="text-zinc-500 mt-1">
              View certified verified weights, item dimensions, and adjusted invoices in real time.
            </p>
          </div>

          <div className="bg-white border border-zinc-200 rounded-xl p-4 shadow-xs">
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-800 flex items-center justify-center mb-2">
              <Clock className="w-4 h-4" />
            </div>
            <h4 className="font-bold text-zinc-900">Live GPS & Hub Milestones</h4>
            <p className="text-zinc-500 mt-1">
              Minute-by-minute checkpoint timestamps from collection to last-mile doorstep delivery.
            </p>
          </div>

          <div className="bg-white border border-zinc-200 rounded-xl p-4 shadow-xs">
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-800 flex items-center justify-center mb-2">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <h4 className="font-bold text-zinc-900">Immutable Chain of Custody</h4>
            <p className="text-zinc-500 mt-1">
              Cryptographically signed audit logs with officer IDs for zero-dispute transparency.
            </p>
          </div>
        </div>

      </main>

      <PublicFooter />
    </div>
  )
}
