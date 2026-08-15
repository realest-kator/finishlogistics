'use client'

import React, { useState, useEffect, useCallback } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ArrowLeft, Search, RefreshCw, MapPin, Globe,
  Clock, Package, Truck, Warehouse, Navigation,
  CheckCircle, AlertTriangle, RotateCcw, Box, User, Phone, Mail,
  ChevronDown, ChevronUp, Scale, ShieldCheck, CreditCard, CheckCircle2
} from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { TRANSLATIONS, type Locale } from '@/lib/i18n'
import { siteConfig } from '@/config/site'
import type { Consignment, ShipmentStatus } from '@/lib/types'
import { formatStatusLabel, sanitizeUtf8 } from '@/lib/formatters'
import PublicHeader from '@/components/layout/PublicHeader'


interface TrackingClientProps {
  initialConsignment: Consignment | null
  trackingNumber: string
  initialCountry: { code: string; name: string }
  defaultLocale: Locale
}

// Map database status codes to i18n configuration
const STATUS_ICONS: Record<ShipmentStatus, React.ElementType> = {
  // Finish Logistics core statuses
  AWAITING_VERIFICATION: Scale,
  VERIFIED: ShieldCheck,
  AWAITING_PAYMENT: CreditCard,
  AWAITING_ADDITIONAL_PAYMENT: AlertTriangle,
  AWAITING_PAYMENT_VERIFICATION: Clock,
  APPROVED: CheckCircle2,
  IN_TRANSIT: Truck,
  OUT_FOR_DELIVERY: Navigation,
  DELIVERED: CheckCircle,
  CANCELLED: RotateCcw,
  EXCEPTION: AlertTriangle,

  // Legacy statuses
  created: Package,
  picked_up: Truck,
  sorted_at_facility: Warehouse,
  in_transit: Truck,
  out_for_delivery: Navigation,
  delivered: CheckCircle,
  exception: AlertTriangle,
  returned: RotateCcw,
}

const ORDERED_STATUSES: ShipmentStatus[] = [
  'AWAITING_VERIFICATION',
  'VERIFIED',
  'AWAITING_PAYMENT',
  'APPROVED',
  'IN_TRANSIT',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
]

export default function TrackingClient({
  initialConsignment,
  trackingNumber,
  initialCountry,
  defaultLocale
}: TrackingClientProps) {
  const router = useRouter()
  const [locale, setLocale] = useState<Locale>(defaultLocale)
  const [consignment, setConsignment] = useState<Consignment | null>(initialConsignment)
  const [loading, setLoading] = useState(false)
  const [searchInput, setSearchInput] = useState('')
  const [detailsExpanded, setDetailsExpanded] = useState(false)
  // Use null initially to avoid SSR/CSR hydration mismatch on date formatting
  const [lastRefreshed, setLastRefreshed] = useState<Date | null>(null)
  const [activeImage, setActiveImage] = useState<string | null>(null)

  const t = TRANSLATIONS[locale]

  // Geolocation visitor tag
  const visitorTag = initialCountry.code ? `Express (${initialCountry.code})` : 'Express'

  // Refetch utility
  const refetch = useCallback(async () => {
    try {
      const res = await fetch(`/api/track/${trackingNumber}?t=${Date.now()}`)
      if (res.ok) {
        const data = await res.json()
        setConsignment(data)
      }
    } catch (err) {
      console.error('Fetch error:', err)
    } finally {
      setLastRefreshed(new Date())
    }
  }, [trackingNumber])

  // Set initial lastRefreshed on client only (avoids SSR hydration mismatch)
  useEffect(() => {
    setLastRefreshed(new Date())
  }, [])

  // Real-time Supabase Realtime client subscription + Polling backup
  useEffect(() => {
    // 1. Subscribe to Postgres database changes
    const channel = supabase
      .channel(`tracking-sync-${trackingNumber}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'shipments',
          filter: `tracking_number=eq.${trackingNumber}`
        },
        () => {
          refetch()
        }
      )
      .subscribe()

    // 2. Active fallback polling (every 4 seconds)
    const interval = setInterval(() => {
      refetch()
    }, 4000)

    return () => {
      supabase.removeChannel(channel)
      clearInterval(interval)
    }
  }, [trackingNumber, refetch])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const value = searchInput.trim().toUpperCase()
    if (!value) return
    router.push(`/tracking/${value}`)
  }

  // ─── ERROR CARD FOR NON-EXISTENT SHIPMENT ───
  if (!consignment) {
    return (
      <div className="min-h-screen bg-finish-gray-pale flex flex-col font-sans">
        {/* Header */}
        <PublicHeader
          detectedCountry={initialCountry}
          locale={locale}
          onLocaleChange={setLocale}
          showBackArrow
          backHref="/"
        />

        {/* Card */}
        <div className="flex-grow flex items-center justify-center p-4 sm:p-6 my-auto">
          <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6 sm:p-8 max-w-md w-full text-center my-auto">
            <div className="w-16 h-16 bg-finish-red-light rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-8 h-8 text-finish-red" />
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-finish-charcoal mb-2">{t.shipmentNotFound}</h1>
            <p className="text-xs sm:text-sm text-finish-gray mb-1">{t.shipmentNotFoundDesc}</p>
            <code className="bg-finish-gray-pale px-3 py-1.5 rounded-lg font-mono text-sm text-finish-red font-bold block mb-4 border border-slate-200">
              {trackingNumber}
            </code>
            <p className="text-xs text-finish-gray mb-6 leading-relaxed">{t.verifyAndTry}</p>
            
            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 mb-6 w-full">
              <input
                type="text"
                value={searchInput}
                onChange={e => setSearchInput(e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, ''))}
                placeholder={t.trackPlaceholder}
                className="w-full px-4 py-3 rounded-xl border border-slate-300 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-finish-orange focus:border-finish-orange"
              />
              <button
                type="submit"
                className="w-full sm:w-auto px-6 py-3 bg-finish-orange hover:bg-finish-orange-dark text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 shadow-sm transition-all flex-shrink-0"
              >
                <Search className="w-4 h-4" />
                <span>{t.trackBtn}</span>
              </button>
            </form>

            <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-finish-red font-bold hover:underline">
              <ArrowLeft className="w-4 h-4" /> {t.backHome}
            </Link>
          </div>
        </div>
      </div>
    )
  }

  // Calculate timeline details
  const normalizedStatus: ShipmentStatus = 
    consignment.status === 'created' ? 'AWAITING_VERIFICATION' :
    consignment.status === 'picked_up' ? 'VERIFIED' :
    consignment.status === 'sorted_at_facility' ? 'APPROVED' :
    consignment.status === 'in_transit' ? 'IN_TRANSIT' :
    consignment.status === 'out_for_delivery' ? 'OUT_FOR_DELIVERY' :
    consignment.status === 'delivered' ? 'DELIVERED' :
    consignment.status

  const currentStatusIndex = ORDERED_STATUSES.indexOf(normalizedStatus)
  const isDelivered = consignment.status === 'delivered' || consignment.status === 'DELIVERED'
  const isException = consignment.status === 'exception' || consignment.status === 'returned' || consignment.status === 'CANCELLED' || consignment.status === 'EXCEPTION'
  const pct = isDelivered ? 100
    : isException ? 100
    : currentStatusIndex === -1 ? 15 : Math.max(15, ((currentStatusIndex + 1) / ORDERED_STATUSES.length) * 100)

  const sortedHistory = [...consignment.statusHistory].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  )

  // Null-safe packages array
  const safePackages = consignment.packages ?? (consignment.package ? [consignment.package] : [])
  const totalValue = safePackages.reduce((sum, p) => sum + (p.value || 0), 0)

  const fmtDate = (iso: string) => {
    try {
      const d = new Date(iso)
      return {
        date: d.toLocaleDateString(locale === 'ko' ? 'ko-KR' : 'en-GB', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' }),
        time: d.toLocaleTimeString(locale === 'ko' ? 'ko-KR' : 'en-GB', { hour: '2-digit', minute: '2-digit' }),
      }
    } catch {
      return { date: 'Unknown', time: '--:--' }
    }
  }

  return (
    <div className="min-h-screen bg-finish-gray-pale flex flex-col font-sans">
      {/* Header */}
      <PublicHeader
        detectedCountry={initialCountry}
        locale={locale}
        onLocaleChange={setLocale}
        showBackArrow
        backHref="/"
      />

      {/* Main stage */}
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-8 flex-grow w-full space-y-6">
        
        {/* Status card overview */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
          <div className="bg-slate-900 px-5 py-4 flex items-center justify-between border-b border-slate-800">
            <div>
              <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">{t.trackingResults}</p>
              <code className="text-white font-mono font-black text-base">{consignment.trackingNumber}</code>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={refetch}
                className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded transition-colors"
                title={t.refresh}
              >
                <RefreshCw className="w-4 h-4" />
              </button>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-finish-orange/15 text-finish-orange border border-finish-orange/30 rounded-full text-xs font-black uppercase tracking-wider">
                {formatStatusLabel(consignment.status)}
              </span>
            </div>
          </div>

          <div className="p-4 sm:p-6">
            {/* Active stage info */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-slate-50 border border-slate-200 rounded-xl mb-6">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-finish-orange/10 rounded-lg flex items-center justify-center flex-shrink-0 border border-finish-orange/20">
                  <MapPin className="w-5 h-5 text-finish-orange" />
                </div>
                <div>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wide">{t.currentLocation}</p>
                  <p className="text-sm font-black text-slate-900">{consignment.currentLocation}</p>
                </div>
              </div>

              <div>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wide">
                  {consignment.status === 'delivered' ? t.deliveredOn : t.estimatedDelivery}
                </p>
                <p className="text-sm font-black text-finish-orange">
                  {(() => {
                    const dateStr = consignment.status === 'delivered' && consignment.actualDelivery
                      ? consignment.actualDelivery
                      : consignment.estimatedDelivery
                    if (!dateStr) return 'To Be Confirmed'
                    try {
                      return new Date(dateStr).toLocaleDateString(
                        locale === 'ko' ? 'ko-KR' : 'en-GB',
                        { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' }
                      )
                    } catch {
                      return 'To Be Confirmed'
                    }
                  })()}
                </p>
              </div>
            </div>

            {/* ── Horizontal Progress Stepper ── */}
            <div className="my-8 px-1 sm:px-3 overflow-x-auto pb-4 sm:pb-0 scrollbar-none">
              <div className="min-w-[540px] sm:min-w-0">
                {/* Step circles + connecting bar */}
                <div className="relative flex items-center justify-between">
                  {/* Background track */}
                  <div className="absolute inset-x-0 top-[14px] h-[2px] bg-slate-200 z-0" />
                  {/* Filled progress */}
                  <div
                    className="absolute top-[14px] left-0 h-[2px] bg-finish-orange z-0 transition-all duration-700 ease-out"
                    style={{ width: `${pct}%` }}
                  />

                  {/* Step nodes */}
                  {ORDERED_STATUSES.map((s, i) => {
                    const done = currentStatusIndex >= i
                    const active = normalizedStatus === s
                    return (
                      <div key={s} className="relative z-10 flex-1 flex flex-col items-center">
                        <div
                          className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${
                            active
                              ? 'bg-finish-orange border-finish-orange text-white ring-4 ring-finish-orange/20 shadow-md'
                              : done
                              ? 'bg-finish-orange border-finish-orange text-white shadow-sm'
                              : 'bg-white border-slate-300 text-slate-400'
                          }`}
                        >
                          {done ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                          ) : (
                            <div className="w-2 h-2 rounded-full bg-slate-300" />
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>

                {/* Step labels — completely separate row, no overlap with bar */}
                <div className="flex justify-between mt-3">
                  {ORDERED_STATUSES.map((s) => {
                    const done = currentStatusIndex >= ORDERED_STATUSES.indexOf(s)
                    const active = normalizedStatus === s
                    const rawLabel = formatStatusLabel(s)
                    // Shorten long labels to fit tight columns
                    const label = rawLabel === 'Additional Payment Required' ? 'Extra Payment'
                      : rawLabel === 'Awaiting Verification' ? 'Booked'
                      : rawLabel === 'Verified & Inspected' ? 'Verified'
                      : rawLabel === 'Approved for Export' ? 'Approved'
                      : rawLabel === 'Out for Delivery' ? 'Out for Delivery'
                      : rawLabel

                    return (
                      <div key={s} className="flex-1 flex flex-col items-center px-0.5">
                        <span
                          className={`text-[9px] sm:text-[10px] font-semibold text-center leading-tight max-w-[62px] ${
                            active
                              ? 'text-finish-orange font-black'
                              : done
                              ? 'text-slate-700 font-bold'
                              : 'text-slate-400'
                          }`}
                        >
                          {label}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* Route path */}
            <div className="border-t border-slate-100 pt-4 flex justify-between items-center text-xs font-bold text-slate-500">
              <span>{consignment.sender.city || 'Origin'}</span>
              <div className="flex-1 mx-4 border-t border-dashed border-slate-200" />
              <span>{consignment.receiver.city || 'Destination'}</span>
            </div>

          </div>
        </div>

        {/* Timeline updates */}
        <div className="bg-white border border-finish-gray-light rounded-finish shadow-finish overflow-hidden">
          <div className="bg-finish-gray-pale border-b border-finish-gray-light px-5 py-3 flex justify-between items-center">
            <h2 className="font-black text-sm text-finish-charcoal uppercase tracking-wider flex items-center gap-2">
              <Clock className="w-4 h-4 text-finish-red" />
              {t.trackingHistory}
            </h2>
            <span className="text-[10px] text-finish-gray font-bold">
              {lastRefreshed ? `Updated ${lastRefreshed.toLocaleTimeString()}` : 'Tracking live...'}
            </span>
          </div>

          <div className="p-5">
            <div className="relative pl-6 space-y-6">
              {/* Timeline continuous vertical line */}
              <div className="absolute left-2.5 top-2.5 bottom-2.5 w-0.5 bg-finish-gray-light" aria-hidden="true" />

              {sortedHistory.map((log, index) => {
                const Icon = STATUS_ICONS[log.status] || Package
                const isCurrent = index === 0
                const { date, time } = fmtDate(log.timestamp)

                return (
                  <div key={log.id} className="relative flex gap-4">
                    {/* Node bubble */}
                    <div className={`absolute -left-6 w-5 h-5 rounded-full border-2 flex items-center justify-center z-10
                      ${isCurrent
                        ? 'bg-finish-red border-finish-red text-white status-dot-pulse shadow-finish-red'
                        : log.status === 'delivered'
                        ? 'bg-green-500 border-green-500 text-white'
                        : 'bg-white border-finish-gray-light text-finish-gray'}`}>
                      <Icon className="w-2.5 h-2.5" />
                    </div>

                    <div className="flex-grow bg-finish-gray-pale border border-finish-gray-light rounded-finish p-4 shadow-finish">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                        <div>
                          <h4 className={`font-black text-sm ${isCurrent ? 'text-finish-red' : 'text-finish-charcoal'}`}>
                            {sanitizeUtf8(log.description)}
                          </h4>
                          <p className="text-xs text-finish-gray mt-1 flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-finish-red flex-shrink-0" />
                            <span className="font-semibold">{log.location}</span>
                          </p>
                        </div>
                        
                        <div className="text-right text-xs">
                          <span className="block text-finish-gray font-bold">{date}</span>
                          <span className="font-black text-finish-charcoal">{time}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>


        {/* Collapsible shipping manifest */}
        <div className="bg-white border border-finish-gray-light rounded-finish shadow-finish overflow-hidden">
          <button
            onClick={() => setDetailsExpanded(!detailsExpanded)}
            className="w-full flex items-center justify-between px-5 py-4 hover:bg-finish-gray-pale transition-colors focus:outline-none"
            aria-expanded={detailsExpanded}
          >
            <div className="flex items-center gap-2">
              <Box className="w-4 h-4 text-finish-red" />
              <span className="font-black text-sm text-finish-charcoal uppercase tracking-wider">{t.package}</span>
            </div>
            {detailsExpanded ? <ChevronUp className="w-4 h-4 text-finish-gray" /> : <ChevronDown className="w-4 h-4 text-finish-gray" />}
          </button>

          {detailsExpanded && (
            <div className="border-t border-finish-gray-light grid sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-finish-gray-light bg-white text-xs">
              
              {/* Shipper */}
              <div className="p-4">
                <h4 className="font-black text-[10px] text-finish-gray uppercase tracking-wider mb-2 flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-finish-red" />
                  {t.shipper}
                </h4>
                <p className="font-bold text-finish-charcoal text-sm">{consignment.sender.name}</p>
                <p className="text-finish-gray mt-1">
                  {consignment.sender.city}
                  {consignment.sender.state ? `, ${consignment.sender.state}` : ''}
                  {consignment.sender.country ? `, ${consignment.sender.country}` : ''}
                </p>
              </div>

              {/* Recipient */}
              <div className="p-4">
                <h4 className="font-black text-[10px] text-finish-gray uppercase tracking-wider mb-2 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-finish-red" />
                  {t.recipient}
                </h4>
                <p className="font-bold text-finish-charcoal text-sm">{consignment.receiver.name}</p>
                <p className="text-finish-gray mt-1">
                  {consignment.receiver.city}
                  {consignment.receiver.state ? `, ${consignment.receiver.state}` : ''}
                  {consignment.receiver.country ? `, ${consignment.receiver.country}` : ''}
                </p>
              </div>

              {/* Manifest Specs */}
              <div className="p-4 space-y-4">
                <h4 className="font-black text-[10px] text-finish-gray uppercase tracking-wider mb-2 flex items-center gap-1">
                  <Box className="w-3.5 h-3.5 text-finish-red" />
                  Package Details ({safePackages.length || 1} Item{ (safePackages.length || 1) > 1 ? 's' : '' })
                </h4>

                <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
                  {safePackages.map((pkg, idx) => (
                    <div key={idx} className="bg-finish-gray-pale border border-finish-gray-light rounded p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-black text-finish-charcoal text-xs">Item #{idx + 1}</span>
                        {pkg.fragile && (
                          <span className="bg-finish-red-light text-finish-red border border-red-200 text-[10px] font-black px-1.5 py-0.5 rounded">
                            FRAGILE
                          </span>
                        )}
                      </div>
                      
                      {pkg.imageUrl && (
                        <div
                          className="relative w-full h-24 bg-white rounded border border-finish-gray-light overflow-hidden mb-2 cursor-pointer group"
                          onClick={() => setActiveImage(pkg.imageUrl || null)}
                          title="Click to view full image"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={pkg.imageUrl}
                            alt={`Package ${idx + 1}`}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                            onError={e => { (e.target as HTMLImageElement).parentElement!.style.display = 'none' }}
                          />
                          <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <span className="text-[10px] text-white font-bold bg-black/60 px-2 py-1 rounded">View Large</span>
                          </div>
                        </div>
                      )}

                      <div className="space-y-1 text-xs">
                        <div className="flex justify-between border-b border-white/50 pb-0.5">
                          <span className="text-finish-gray font-bold">Description</span>
                          <span className="font-black text-finish-charcoal text-right truncate max-w-[120px]">{pkg.description}</span>
                        </div>
                        <div className="flex justify-between border-b border-white/50 pb-0.5">
                          <span className="text-finish-gray font-bold">Weight</span>
                          <span className="font-black text-finish-charcoal">{pkg.weight} kg</span>
                        </div>
                        <div className="flex justify-between border-b border-white/50 pb-0.5">
                          <span className="text-finish-gray font-bold">Dimensions</span>
                          <span className="font-black text-finish-charcoal">
                            {pkg.dimensions.length}x{pkg.dimensions.width}x{pkg.dimensions.height} cm
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-finish-gray font-bold">Declared Value</span>
                          <span className="font-black text-finish-charcoal">${pkg.value.toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}
        </div>

        {/* Footer Support */}
        <div className="text-center pt-4">
          <p className="text-xs text-finish-gray">
            {t.contactSupport} <a href={`mailto:${siteConfig.supportEmail}`} className="text-finish-red font-black hover:underline">{siteConfig.supportEmail}</a>
          </p>
        </div>

      </main>

      {/* Lightbox Modal */}
      {activeImage && (
        <div
          className="fixed inset-0 z-[99999] bg-black/90 flex items-center justify-center p-4 cursor-zoom-out"
          onClick={() => setActiveImage(null)}
        >
          <div className="relative max-w-4xl max-h-full flex items-center justify-center" onClick={e => e.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activeImage}
              alt="Enlarged package photo"
              className="max-w-full max-h-[85vh] object-contain rounded shadow-2xl border border-white/10"
            />
            <button
              className="absolute top-4 right-4 text-white bg-black/50 hover:bg-black/80 px-3 py-1.5 rounded text-xs font-bold transition-colors"
              onClick={() => setActiveImage(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
