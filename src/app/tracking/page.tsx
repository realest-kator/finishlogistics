'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Search, ArrowRight, Scale, Clock, CheckCircle2 } from 'lucide-react'
import PublicHeader from '@/components/layout/PublicHeader'
import PublicFooter from '@/components/layout/PublicFooter'
import { StaggerReveal, StaggerItem } from '@/components/ui/StaggerReveal'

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

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <PublicHeader />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-16 sm:px-6 lg:px-8 flex flex-col items-center justify-center text-center">

        <div className="max-w-2xl mx-auto mb-10">
          <h1 className="text-3xl sm:text-4xl font-bold text-zinc-900 tracking-tight mb-3">
            Track your shipment
          </h1>
          <p className="text-sm text-zinc-500 leading-relaxed">
            Enter your waybill number to view real-time location milestones, scale verification weights, and customs status.
          </p>
        </div>

        {/* Tracking Input */}
        <div className="w-full max-w-xl bg-white border border-[var(--fl-border)] rounded p-6 mb-10 text-left">
          <form onSubmit={handleSearch} className="space-y-3">
            <label htmlFor="track-input" className="block text-xs font-semibold text-zinc-700 mb-1">
              Waybill / shipment tracking number
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-zinc-400" />
                <input
                  id="track-input"
                  type="text"
                  required
                  placeholder="e.g. FIN-2025-0082391"
                  value={trackingInput}
                  onChange={(e) => {
                    setTrackingInput(e.target.value)
                    if (error) setError('')
                  }}
                  className="w-full pl-10 pr-4 py-3 bg-zinc-50 border border-zinc-300 rounded text-sm font-mono text-zinc-900 placeholder:text-zinc-400 placeholder:font-normal focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--fl-orange)] focus:border-[var(--fl-orange)]"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-3 bg-[var(--fl-orange)] text-white font-semibold text-sm rounded hover:bg-[var(--fl-orange-dark)] transition-colors flex items-center justify-center gap-1.5"
              >
                <span>Track</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
          </form>
        </div>

        {/* Feature pillars */}
        <StaggerReveal className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-3xl w-full text-left">
          {[
            { icon: Scale, title: 'Intake scale transparency', desc: 'View certified verified weights, item dimensions, and adjusted invoices in real time.' },
            { icon: Clock, title: 'Live hub milestones', desc: 'Checkpoint timestamps from collection to last-mile doorstep delivery.' },
            { icon: CheckCircle2, title: 'Chain of custody', desc: 'Signed audit logs with officer IDs for zero-dispute shipment transparency.' },
          ].map(({ icon: Icon, title, desc }) => (
            <StaggerItem key={title}>
              <div className="border-l-2 border-[var(--fl-orange)] pl-4">
                <Icon className="w-4 h-4 text-[var(--fl-orange)] mb-2" />
                <h4 className="font-semibold text-zinc-900 text-sm">{title}</h4>
                <p className="text-zinc-500 text-xs mt-1 leading-relaxed">{desc}</p>
              </div>
            </StaggerItem>
          ))}
        </StaggerReveal>

      </main>

      <PublicFooter />
    </div>
  )
}
