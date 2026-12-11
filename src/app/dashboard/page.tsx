'use client'
'use client'

import React, { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'
import {
  Package,
  Search,
  CreditCard,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ArrowRight,
  ExternalLink,
  PlusCircle,
  Building,
  RefreshCw,
  Copy,
  Receipt,
  Truck,
  ShieldAlert,
  Landmark,
  Check,
  UploadCloud,
  FileCheck,
  Mail,
} from 'lucide-react'
import PublicHeader from '@/components/layout/PublicHeader'
import PublicFooter from '@/components/layout/PublicFooter'
import CountryRateSelector from '@/components/shipping/CountryRateSelector'
import type { Consignment } from '@/lib/types'
import { formatStatusLabel, getStatusBadgeStyle } from '@/lib/formatters'

interface PublicBankSettings {
  bank_name: string
  account_number: string
  account_name: string
  payment_instructions?: string
  sort_code?: string
  swift_code?: string
  manual_payment_enabled: boolean
  isPaystackConfigured: boolean
  company_name?: string
  support_email?: string
}

// ─── Email Lookup Component ───────────────────────────────────────────────────
function EmailLookupForm({
  onFound,
  compact = false,
}: {
  onFound: (shipments: any[]) => void
  compact?: boolean
}) {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const [foundCount, setFoundCount] = useState(0)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setDone(false)
    if (!email.trim()) { setError('Enter your booking email address.'); return }

    setLoading(true)
    try {
      const res = await fetch('/api/shipments/lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      })
      const data = await res.json()
      if (!res.ok || !data.success) {
        setError(data.error || 'Lookup failed. Please try again.')
        return
      }
      const found: any[] = data.shipments || []
      setFoundCount(found.length)
      setDone(true)
      if (found.length > 0) onFound(found)
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (compact) {
    return (
      <div>
        <p className="text-xs text-zinc-500 mb-3 flex items-center gap-1.5">
          <Mail className="w-3.5 h-3.5" />
          Booked from another device? Find shipments by email.
        </p>
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2 max-w-md">
          <input
            type="email"
            value={email}
            onChange={e => { setEmail(e.target.value); setError(''); setDone(false) }}
            placeholder="Your booking email address"
            className="flex-1 px-3 py-2 bg-white border border-zinc-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-[var(--fl-orange)] focus:border-[var(--fl-orange)]"
            disabled={loading}
          />
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 bg-[var(--fl-orange)] hover:bg-[var(--fl-orange-dark)] text-white text-xs font-semibold rounded transition-colors disabled:opacity-50"
          >
            {loading ? 'Searching...' : 'Find shipments'}
          </button>
        </form>
        {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
        {done && foundCount === 0 && <p className="text-xs text-zinc-500 mt-1">No shipments found for that email.</p>}
        {done && foundCount > 0 && <p className="text-xs text-emerald-600 mt-1">Found {foundCount} shipment{foundCount !== 1 ? 's' : ''} — added to your list above.</p>}
      </div>
    )
  }

  return (
    <div className="max-w-sm mx-auto">
      <p className="text-xs text-zinc-500 mb-3">Enter the email address you used when booking to find your shipments.</p>
      <form onSubmit={handleSubmit} className="space-y-2">
        <input
          type="email"
          value={email}
          onChange={e => { setEmail(e.target.value); setError(''); setDone(false) }}
          placeholder="Your booking email address"
          className="w-full px-3 py-2.5 bg-white border border-zinc-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-[var(--fl-orange)] focus:border-[var(--fl-orange)]"
          disabled={loading}
        />
        <button
          type="submit"
          disabled={loading}
          className="w-full px-4 py-2.5 bg-[var(--fl-orange)] hover:bg-[var(--fl-orange-dark)] text-white text-sm font-semibold rounded transition-colors disabled:opacity-50"
        >
          {loading ? 'Searching...' : 'Find my shipments'}
        </button>
      </form>
      {error && <p className="text-xs text-red-500 mt-2">{error}</p>}
      {done && foundCount === 0 && <p className="text-xs text-zinc-500 mt-2">No shipments found for that email address.</p>}
      {done && foundCount > 0 && <p className="text-xs text-emerald-600 mt-2">Found {foundCount} shipment{foundCount !== 1 ? 's' : ''}.</p>}
    </div>
  )
}

export default function CustomerDashboardPage() {
  const [shipments, setShipments] = useState<Consignment[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  // Bank & Gateway Settings
  const [bankSettings, setBankSettings] = useState<PublicBankSettings>({
    bank_name: 'Zenith Bank Plc',
    account_number: '1018492019',
    account_name: 'Finish Logistics Services Ltd',
    payment_instructions: 'Please include your Tracking Number (AWB) in the transfer description or narration.',
    manual_payment_enabled: true,
    isPaystackConfigured: true,
  })

  // Payment Modal State
  const [activePaymentShipment, setActivePaymentShipment] = useState<Consignment | null>(null)
  const [paymentMethod, setPaymentMethod] = useState<'PAYSTACK' | 'BANK_TRANSFER'>('PAYSTACK')
  const [isProcessingPayment, setIsProcessingPayment] = useState(false)
  const [paymentSuccess, setPaymentSuccess] = useState<boolean>(false)
  const [successMessage, setSuccessMessage] = useState<string>('')
  const [copiedField, setCopiedField] = useState<string | null>(null)

  // Manual Transfer Form Fields
  const [transferRef, setTransferRef] = useState('')
  const [senderBank, setSenderBank] = useState('')
  const [senderAccountName, setSenderAccountName] = useState('')
  const [proofUrl, setProofUrl] = useState('')
  const [transferNotes, setTransferNotes] = useState('')
  const [isSubmittingProof, setIsSubmittingProof] = useState(false)
  const [isUploadingReceipt, setIsUploadingReceipt] = useState(false)
  const [uploadSuccess, setUploadSuccess] = useState(false)

  const handleReceiptFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setIsUploadingReceipt(true)
    setUploadSuccess(false)
    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })
      const data = await res.json()
      if (data.success && data.url) {
        setProofUrl(data.url)
        setUploadSuccess(true)
      } else {
        alert(data.error || 'Failed to upload receipt file')
      }
    } catch (err) {
      alert('Receipt upload failed')
    } finally {
      setIsUploadingReceipt(false)
    }
  }

  const copyToClipboard = (text: string, field: string) => {
    navigator.clipboard.writeText(text)
    setCopiedField(field)
    setTimeout(() => setCopiedField(null), 2500)
  }

  // Load public settings
  useEffect(() => {
    fetch('/api/settings')
      .then(res => res.json())
      .then(json => {
        if (json.data) {
          setBankSettings(json.data)
          if (!json.data.isPaystackConfigured && json.data.manual_payment_enabled) {
            setPaymentMethod('BANK_TRANSFER')
          }
        }
      })
      .catch(err => console.error('Failed to load settings:', err))
  }, [])

  const fetchShipments = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/shipments')
      const json = await res.json()
      let serverShipments: Consignment[] = json.data || []

      // Also check localStorage for tracking numbers booked by this customer
      if (typeof window !== 'undefined') {
        try {
          const storedNums: string[] = JSON.parse(localStorage.getItem('finish_my_shipments') || '[]')
          if (Array.isArray(storedNums) && storedNums.length > 0) {
            const fetchedList = await Promise.all(
              storedNums.map(async (num) => {
                try {
                  const r = await fetch(`/api/shipments/${num}`)
                  if (r.ok) {
                    const j = await r.json()
                    return j.data as Consignment
                  }
                } catch {
                  return null
                }
                return null
              })
            )
            const validLocal = fetchedList.filter((item): item is Consignment => item !== null)
            
            // Merge unique shipments
            const existingTracking = new Set(serverShipments.map((s) => s.trackingNumber))
            validLocal.forEach((loc) => {
              if (!existingTracking.has(loc.trackingNumber)) {
                serverShipments.push(loc)
              }
            })
          }
        } catch {
          // Ignore localStorage errors
        }
      }

      setShipments(serverShipments)
    } catch (err) {
      console.error('Failed to fetch customer shipments:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchShipments()
  }, [])

  const filteredShipments = useMemo(() => {
    return shipments.filter((item) => {
      const q = searchQuery.toLowerCase().trim()
      const matchesSearch =
        !q ||
        item.trackingNumber.toLowerCase().includes(q) ||
        item.receiver.name.toLowerCase().includes(q) ||
        item.receiver.city.toLowerCase().includes(q) ||
        item.package.description.toLowerCase().includes(q)

      const status = item.shipment_status || item.status
      const matchesStatus =
        statusFilter === 'all' ||
        status === statusFilter ||
        (statusFilter === 'NEEDS_PAYMENT' &&
          (status === 'AWAITING_PAYMENT' || status === 'AWAITING_ADDITIONAL_PAYMENT' || status === 'AWAITING_PAYMENT_VERIFICATION'))

      return matchesSearch && matchesStatus
    })
  }, [shipments, searchQuery, statusFilter])

  // Open Payment Modal Handler
  const handleOpenPayment = (item: Consignment) => {
    setActivePaymentShipment(item)
    setPaymentSuccess(false)
    setSuccessMessage('')
    setTransferRef('')
    setSenderBank('')
    setSenderAccountName(item.sender?.name || '')
    setProofUrl('')
    setTransferNotes('')

    if (!bankSettings.isPaystackConfigured && bankSettings.manual_payment_enabled) {
      setPaymentMethod('BANK_TRANSFER')
    } else {
      setPaymentMethod('PAYSTACK')
    }
  }

  // Paystack Automated Checkout
  const handleProcessPayment = async () => {
    if (!activePaymentShipment) return
    setIsProcessingPayment(true)

    try {
      const amountToPay =
        activePaymentShipment.balance_due && activePaymentShipment.balance_due > 0
          ? activePaymentShipment.balance_due
          : activePaymentShipment.price_final || activePaymentShipment.price_estimated || 10000

      const txRef = `FIN_PAYSTACK_${Date.now()}`

      const res = await fetch(`/api/shipments/${activePaymentShipment.trackingNumber}/pay`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: amountToPay,
          provider: 'PAYSTACK',
          reference: txRef,
          type: activePaymentShipment.amount_paid && activePaymentShipment.amount_paid > 0 ? 'ADJUSTMENT' : 'INITIAL',
        }),
      })

      const data = await res.json()
      if (data.success) {
        setPaymentSuccess(true)
        setSuccessMessage('Payment cleared immediately via Paystack! Consignment status updated.')
        await fetchShipments()
      } else {
        alert(data.error || 'Payment could not be confirmed')
      }
    } catch (err) {
      alert('Payment processing error')
    } finally {
      setIsProcessingPayment(false)
    }
  }

  // Direct Bank Transfer Proof Submission
  const handleSubmitManualTransfer = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!activePaymentShipment || !transferRef.trim()) return

    setIsSubmittingProof(true)
    try {
      const amountToPay =
        activePaymentShipment.balance_due && activePaymentShipment.balance_due > 0
          ? activePaymentShipment.balance_due
          : activePaymentShipment.price_final || activePaymentShipment.price_estimated || 10000

      const res = await fetch(`/api/shipments/${activePaymentShipment.trackingNumber}/manual-payment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reference: transferRef.trim(),
          amount: amountToPay,
          sender_bank: senderBank.trim() || undefined,
          sender_name: senderAccountName.trim() || undefined,
          proof_url: proofUrl.trim() || undefined,
          notes: transferNotes.trim() || undefined,
        }),
      })

      const data = await res.json()
      if (data.success) {
        setPaymentSuccess(true)
        setSuccessMessage(
          'Direct Bank Transfer reference logged successfully! Our finance department has been notified to reconcile and verify the payment.'
        )
        await fetchShipments()
      } else {
        alert(data.error || 'Submission failed. Please verify your reference and retry.')
      }
    } catch (err) {
      alert('Failed to submit manual transfer proof')
    } finally {
      setIsSubmittingProof(false)
    }
  }

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col">
      <PublicHeader />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-8 sm:px-6 lg:px-8">
        
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-zinc-900 tracking-tight">
              Customer Consignment Portal
            </h1>
            <p className="text-sm text-zinc-600 mt-1">
              Manage your bookings, track intake verification milestones, and settle balance invoices.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={fetchShipments}
              className="px-3.5 py-2 bg-white border border-zinc-300 rounded text-xs font-bold text-zinc-700 hover:bg-zinc-100 transition-colors flex items-center gap-1.5 shadow-sm"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            <Link
              href="/shipments/new"
              className="px-4 py-2 bg-[var(--fl-orange)] text-white rounded text-xs font-bold hover:bg-[var(--fl-orange-dark)] transition-colors flex items-center gap-1.5 shadow-sm"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Book New Consignment</span>
            </Link>
          </div>
        </div>

        {/* Action / Attention Alert for pending payments */}
        {shipments.some((s) => (s.shipment_status === 'AWAITING_ADDITIONAL_PAYMENT' || s.shipment_status === 'AWAITING_PAYMENT') && (s.balance_due || 0) > 0) && (
          <div className="mb-8 bg-amber-50 border border-amber-300 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-amber-200 text-amber-900 flex items-center justify-center flex-shrink-0 mt-0.5">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-amber-950">
                  Action Required: Verified Weight Adjustments / Outstanding Balances
                </h3>
                <p className="text-xs text-amber-800 mt-0.5">
                  One or more shipments have completed physical intake inspection and require payment authorization to initiate line-haul transport.
                </p>
              </div>
            </div>
            <button
              onClick={() => setStatusFilter('NEEDS_PAYMENT')}
              className="px-4 py-2 bg-amber-900 text-white text-xs font-bold rounded-lg hover:bg-amber-950 transition-colors whitespace-nowrap self-start sm:self-auto"
            >
              View Pending Invoices
            </button>
          </div>
        )}

        {/* Dynamic Country Shipping Calculator */}
        <div className="mb-8">
          <CountryRateSelector />
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-white border border-zinc-200 rounded-xl p-4 shadow-sm mb-6 flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 absolute left-3 top-3 text-zinc-400" />
            <input
              type="text"
              placeholder="Search by Tracking AWB, Recipient, City..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3.5 py-2 bg-zinc-50 border border-zinc-300 rounded-lg text-xs text-zinc-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--fl-orange)]"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
            <span className="text-xs font-bold text-zinc-500 whitespace-nowrap">Filter Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-1.5 bg-zinc-50 border border-zinc-300 rounded text-xs font-bold text-zinc-800 focus:bg-white focus:outline-none"
            >
              <option value="all">All Shipments</option>
              <option value="NEEDS_PAYMENT">Action Required (Needs Payment)</option>
              <option value="AWAITING_VERIFICATION">Awaiting Intake Verification</option>
              <option value="APPROVED">Approved for Dispatch</option>
              <option value="IN_TRANSIT">In Transit</option>
              <option value="DELIVERED">Delivered</option>
            </select>
          </div>
        </div>

        {/* Shipments Table / Card List */}
        <div className="bg-white border border-zinc-200 rounded-xl shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-zinc-500">
              <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-[var(--fl-orange)]" />
              <p className="text-xs font-bold">Loading your consignments...</p>
            </div>
          ) : filteredShipments.length === 0 ? (
            <div className="p-10 text-center">
              <Package className="w-10 h-10 text-zinc-300 mx-auto mb-3" />
              <p className="text-base font-bold text-zinc-900">No consignments found</p>
              <p className="text-xs text-zinc-500 max-w-sm mx-auto mt-1 mb-6">
                {searchQuery || statusFilter !== 'all'
                  ? 'No consignments match your current search or filter criteria.'
                  : 'No shipments on this device. Use your booking email to find them.'}
              </p>
              {!searchQuery && statusFilter === 'all' && (
                <EmailLookupForm onFound={(found) => {
                  setShipments(prev => {
                    const existing = new Set(prev.map(s => s.trackingNumber))
                    const newOnes = found.filter((s: any) => !existing.has(s.trackingNumber))
                    return [...prev, ...newOnes]
                  })
                }} />
              )}
              <div className="mt-6 pt-6 border-t border-zinc-100">
                <Link
                  href="/shipments/new"
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[var(--fl-orange)] text-white text-xs font-bold rounded hover:bg-[var(--fl-orange-dark)]"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>Book a new consignment</span>
                </Link>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-zinc-100">
              {filteredShipments.map((shipment) => {
                const status = shipment.shipment_status || shipment.status
                const isAwaitingVerification = status === 'AWAITING_VERIFICATION'
                const needsPayment =
                  (status === 'AWAITING_ADDITIONAL_PAYMENT' || status === 'AWAITING_PAYMENT') &&
                  (shipment.balance_due || 0) > 0
                const isApproved = status === 'APPROVED'
                const isInTransit = status === 'IN_TRANSIT' || status === 'in_transit'
                const isDelivered = status === 'DELIVERED' || status === 'delivered'

                return (
                  <div
                    key={shipment.id || shipment.trackingNumber}
                    className="p-5 hover:bg-zinc-50/80 transition-colors flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
                  >
                    {/* Left: Info */}
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm font-black text-[var(--fl-orange)]">
                          {shipment.trackingNumber}
                        </span>

                        {/* Status Badge */}
                        {isAwaitingVerification && (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-100 text-amber-900 border border-amber-300">
                            Awaiting Intake Verification
                          </span>
                        )}
                        {status === 'AWAITING_PAYMENT_VERIFICATION' && (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-100 text-amber-900 border border-amber-300 flex items-center gap-1">
                            <Clock className="w-3 h-3 text-amber-700 animate-spin" />
                            Bank Transfer Verification in Progress
                          </span>
                        )}
                        {needsPayment && (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-red-100 text-[var(--fl-orange)] border border-red-300 flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" />
                            Balance Due: â‚¦{(shipment.balance_due || 0).toLocaleString()}
                          </span>
                        )}
                        {isApproved && (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-300">
                            Approved &bull; Ready for Dispatch
                          </span>
                        )}
                        {isInTransit && (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-100 text-blue-800 border border-blue-300">
                            In Transit
                          </span>
                        )}
                        {isDelivered && (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-zinc-100 text-zinc-800 border border-zinc-300">
                            Delivered
                          </span>
                        )}

                        {/* Fallback badge for any status not handled above */}
                        {!isAwaitingVerification && status !== 'AWAITING_PAYMENT_VERIFICATION' && !needsPayment && !isApproved && !isInTransit && !isDelivered && (() => {
                          const style = getStatusBadgeStyle(status)
                          return (
                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border ${style.bg} ${style.text} ${style.border}`}>
                              {formatStatusLabel(status)}
                            </span>
                          )
                        })()}
                        <span className="text-xs text-zinc-500">
                          {new Date(shipment.createdAt).toLocaleDateString('en-GB', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                      </div>

                      <div className="text-xs text-zinc-800">
                        <span className="font-bold">{shipment.package.description}</span>
                        <span className="text-zinc-400 mx-2">|</span>
                        <span className="text-zinc-600">
                          Route: <strong>{shipment.sender.city}</strong> &rarr; <strong>{shipment.receiver.city}, {shipment.receiver.country}</strong>
                        </span>
                        <span className="text-zinc-400 mx-2">|</span>
                        <span className="text-zinc-600">
                          Consignee: <strong>{shipment.receiver.name}</strong>
                        </span>
                      </div>

                      {/* Weight Comparison Preview */}
                      <div className="flex flex-wrap items-center gap-4 text-[11px] text-zinc-500 pt-1">
                        <div>
                          Declared Weight:{' '}
                          <strong className="text-zinc-800">
                            {shipment.goods_info?.declared_weight || shipment.package.weight}{' '}
                            {shipment.goods_info?.declared_weight_unit || 'kg'} (
                            {shipment.goods_info?.declared_weight_kg || shipment.package.weight} kg)
                          </strong>
                        </div>
                        {shipment.verified_weight_kg && (
                          <div className="text-emerald-800 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                            Verified Weight: {shipment.verified_weight_kg} kg
                          </div>
                        )}
                        <div>
                          Estimated:{' '}
                          <strong className="text-zinc-800">
                            â‚¦{(shipment.price_estimated || 0).toLocaleString()}
                          </strong>
                        </div>
                        {shipment.price_final && (
                          <div>
                            Final Invoice:{' '}
                            <strong className="text-zinc-900">
                              â‚¦{shipment.price_final.toLocaleString()}
                            </strong>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Right: Actions */}
                    <div className="flex items-center gap-2.5 flex-shrink-0 self-start lg:self-center">
                      {needsPayment && (
                        <button
                          onClick={() => {
                            setActivePaymentShipment(shipment)
                            setPaymentSuccess(false)
                          }}
                          className="px-4 py-2 bg-[var(--fl-orange)] text-white text-xs font-bold rounded hover:bg-[var(--fl-orange-dark)] transition-colors flex items-center gap-1.5 shadow-sm"
                        >
                          <CreditCard className="w-3.5 h-3.5" />
                          <span>Pay Difference (â‚¦{(shipment.balance_due || 0).toLocaleString()})</span>
                        </button>
                      )}

                      <Link
                        href={`/tracking/${shipment.trackingNumber}`}
                        className="px-3.5 py-2 bg-zinc-100 text-zinc-800 text-xs font-bold rounded-lg hover:bg-zinc-200 transition-colors flex items-center gap-1"
                      >
                        <span>Track</span>
                        <ExternalLink className="w-3 h-3 text-zinc-500" />
                      </Link>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Find shipments from another device */}
        {shipments.length > 0 && statusFilter === 'all' && !searchQuery && (
          <div className="mt-6 border-t border-[var(--fl-border)] pt-6">
            <EmailLookupForm
              compact
              onFound={(found) => {
                setShipments(prev => {
                  const existing = new Set(prev.map(s => s.trackingNumber))
                  const newOnes = found.filter((s: any) => !existing.has(s.trackingNumber))
                  return newOnes.length > 0 ? [...prev, ...newOnes] : prev
                })
              }}
            />
          </div>
        )}

      </main>

      {/* Payment Gateway Modal */}
      {activePaymentShipment && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-zinc-200 relative my-8">
            
            {paymentSuccess ? (
              <div className="text-center py-4">
                <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-black text-zinc-900">
                  {paymentMethod === 'BANK_TRANSFER' ? 'Transfer Details Submitted!' : 'Payment Confirmed!'}
                </h3>
                <p className="text-xs text-zinc-600 mt-2 max-w-sm mx-auto leading-relaxed">
                  {successMessage || `Your transaction has been processed for consignment ${activePaymentShipment.trackingNumber}.`}
                </p>
                <div className="mt-6 flex justify-center">
                  <button
                    onClick={() => {
                      setActivePaymentShipment(null)
                      setPaymentSuccess(false)
                    }}
                    className="px-6 py-2.5 bg-zinc-900 text-white text-xs font-bold rounded-lg hover:bg-black transition-colors"
                  >
                    Close &amp; Return to Dashboard
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-zinc-100 mb-4">
                  <div className="flex items-center gap-2">
                    <CreditCard className="w-5 h-5 text-[var(--fl-orange)]" />
                    <h3 className="font-bold text-sm text-zinc-900">
                      Settle Consignment Invoice
                    </h3>
                  </div>
                  <button
                    onClick={() => setActivePaymentShipment(null)}
                    className="text-zinc-400 hover:text-zinc-700 text-xs font-bold"
                  >
                    âœ•
                  </button>
                </div>

                {/* Amount Due Display */}
                <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-4 mb-4 text-center">
                  <p className="text-[11px] font-bold text-zinc-500 uppercase tracking-wider">Amount Due</p>
                  <p className="text-3xl font-black text-[var(--fl-orange)] my-1">
                    â‚¦{(activePaymentShipment.balance_due || activePaymentShipment.price_final || 0).toLocaleString()}
                  </p>
                  <p className="text-xs text-zinc-600">
                    AWB: <span className="font-mono font-bold text-zinc-900">{activePaymentShipment.trackingNumber}</span>
                  </p>
                </div>

                {/* Dynamic Gateway Notice if Paystack is inactive */}
                {!bankSettings.isPaystackConfigured && (
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-2.5 mb-4 text-[11px] text-amber-800 flex items-center gap-2">
                    <Landmark className="w-4 h-4 text-amber-600 flex-shrink-0" />
                    <span>Card gateway currently offline. Direct Bank Transfer fallback is active.</span>
                  </div>
                )}

                {/* Payment Method Selector (if both available) */}
                {bankSettings.isPaystackConfigured && bankSettings.manual_payment_enabled && (
                  <div className="grid grid-cols-2 gap-2 mb-5">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('PAYSTACK')}
                      className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all ${
                        paymentMethod === 'PAYSTACK'
                          ? 'border-[var(--fl-orange)] bg-red-50/50 ring-1 ring-[var(--fl-orange)] text-[var(--fl-orange)] font-bold'
                          : 'border-zinc-200 bg-zinc-50 hover:bg-zinc-100 text-zinc-700 font-medium'
                      }`}
                    >
                      <CreditCard className="w-4 h-4 mb-1" />
                      <span className="text-xs">Instant Card / USSD</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMethod('BANK_TRANSFER')}
                      className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all ${
                        paymentMethod === 'BANK_TRANSFER'
                          ? 'border-[var(--fl-orange)] bg-red-50/50 ring-1 ring-[var(--fl-orange)] text-[var(--fl-orange)] font-bold'
                          : 'border-zinc-200 bg-zinc-50 hover:bg-zinc-100 text-zinc-700 font-medium'
                      }`}
                    >
                      <Landmark className="w-4 h-4 mb-1" />
                      <span className="text-xs">Direct Bank Transfer</span>
                    </button>
                  </div>
                )}

                {/* Paystack Action */}
                {paymentMethod === 'PAYSTACK' && bankSettings.isPaystackConfigured && (
                  <div className="space-y-4">
                    <div className="bg-zinc-50 border border-zinc-200 rounded-lg p-3 text-xs text-zinc-600">
                      <p className="font-bold text-zinc-900 mb-1">Paystack Instant Checkout</p>
                      <p>Instant activation via MasterCard, Visa, Verve, USSD, or Virtual Bank Transfer.</p>
                    </div>

                    <div className="flex gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setActivePaymentShipment(null)}
                        className="w-1/3 py-2.5 bg-zinc-100 text-zinc-700 text-xs font-bold rounded-lg hover:bg-zinc-200"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={handleProcessPayment}
                        disabled={isProcessingPayment}
                        className="w-2/3 py-2.5 bg-finish-red text-white text-xs font-bold rounded-lg hover:bg-[var(--fl-orange-dark)] transition-colors shadow-md disabled:opacity-50 flex items-center justify-center gap-1.5"
                      >
                        {isProcessingPayment ? (
                          <span>Authorizing...</span>
                        ) : (
                          <span>Pay Now â‚¦{(activePaymentShipment.balance_due || activePaymentShipment.price_final || 0).toLocaleString()}</span>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* Direct Bank Transfer Details & Submission Form */}
                {paymentMethod === 'BANK_TRANSFER' && (
                  <form onSubmit={handleSubmitManualTransfer} className="space-y-4">
                    {/* Bank Details Card */}
                    <div className="bg-amber-50/70 border border-amber-300/80 rounded-xl p-3.5 text-xs space-y-2">
                      <div className="flex items-center justify-between border-b border-amber-200/70 pb-2">
                        <span className="font-black text-amber-900 uppercase text-[10px] flex items-center gap-1">
                          <Landmark className="w-3.5 h-3.5 text-amber-700" />
                          Corporate Beneficiary Account
                        </span>
                        <span className="text-[10px] font-bold text-amber-800">
                          {bankSettings.bank_name || 'Zenith Bank'}
                        </span>
                      </div>

                      {/* Account Number with Copy */}
                      <div className="flex items-center justify-between bg-white border border-amber-200 rounded-lg p-2.5">
                        <div>
                          <span className="text-[10px] text-zinc-500 font-bold uppercase block">Account Number</span>
                          <span className="font-mono text-base font-black text-zinc-900">
                            {bankSettings.account_number || '1018492019'}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyToClipboard(bankSettings.account_number || '1018492019', 'account')}
                          className="px-2.5 py-1 bg-amber-100 hover:bg-amber-200 text-amber-900 rounded text-[11px] font-bold transition-colors flex items-center gap-1"
                        >
                          {copiedField === 'account' ? (
                            <>
                              <Check className="w-3 h-3 text-green-700" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>

                      {/* Account Name */}
                      <div className="text-[11px] text-zinc-700">
                        <span className="text-zinc-500">Beneficiary:</span>{' '}
                        <strong className="text-zinc-900">{bankSettings.account_name || 'Finish Logistics Services Ltd'}</strong>
                      </div>

                      {/* Routing details */}
                      {(bankSettings.sort_code || bankSettings.swift_code) && (
                        <div className="flex gap-4 text-[10px] text-zinc-600 pt-1 border-t border-amber-200/50">
                          {bankSettings.sort_code && <span>Sort: <strong>{bankSettings.sort_code}</strong></span>}
                          {bankSettings.swift_code && <span>SWIFT: <strong>{bankSettings.swift_code}</strong></span>}
                        </div>
                      )}

                      {/* Required Narration */}
                      <div className="bg-amber-100/60 border border-amber-200 rounded p-2 text-[10.5px] text-amber-900 flex items-center justify-between">
                        <div>
                          <span className="font-bold">Required Narration / Ref:</span>{' '}
                          <code className="font-mono font-black text-[var(--fl-orange)]">{activePaymentShipment.trackingNumber}</code>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyToClipboard(activePaymentShipment.trackingNumber, 'narration')}
                          className="text-[10px] text-amber-800 underline font-bold"
                        >
                          {copiedField === 'narration' ? 'Copied' : 'Copy'}
                        </button>
                      </div>

                      {bankSettings.payment_instructions && (
                        <p className="text-[10px] text-zinc-600 italic">
                          {bankSettings.payment_instructions}
                        </p>
                      )}
                    </div>

                    {/* Customer Proof Submission Inputs */}
                    <div className="space-y-3 pt-1">
                      <p className="text-xs font-bold text-zinc-800 border-b border-zinc-100 pb-1 flex items-center gap-1.5">
                        <FileCheck className="w-3.5 h-3.5 text-[var(--fl-orange)]" />
                        <span>Submit Transfer Confirmation</span>
                      </p>

                      <div>
                        <label className="block text-[11px] font-bold text-zinc-700 mb-1">
                          Bank Transaction Reference / Session ID <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={transferRef}
                          onChange={(e) => setTransferRef(e.target.value)}
                          placeholder="e.g. 00001324092819203810 / ZENITH-TX-9821"
                          className="w-full border border-zinc-300 rounded px-3 py-2 text-xs font-mono focus:outline-none focus:border-[var(--fl-orange)]"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-bold text-zinc-700 mb-1">
                            Your Bank (Sender Bank)
                          </label>
                          <input
                            type="text"
                            value={senderBank}
                            onChange={(e) => setSenderBank(e.target.value)}
                            placeholder="e.g. GTBank / Access"
                            className="w-full border border-zinc-300 rounded px-3 py-2 text-xs focus:outline-none focus:border-[var(--fl-orange)]"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-zinc-700 mb-1">
                            Payer Account Name
                          </label>
                          <input
                            type="text"
                            value={senderAccountName}
                            onChange={(e) => setSenderAccountName(e.target.value)}
                            placeholder="e.g. John Doe"
                            className="w-full border border-zinc-300 rounded px-3 py-2 text-xs focus:outline-none focus:border-[var(--fl-orange)]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-zinc-700 mb-1">
                          Upload Transfer Receipt / Proof Image <span className="text-red-500">*</span>
                        </label>
                        <div className="flex items-center gap-2">
                          <label className="flex-1 cursor-pointer bg-zinc-50 border border-dashed border-zinc-300 hover:border-[var(--fl-orange)] rounded px-3 py-2 text-xs flex items-center justify-center gap-2 transition-colors">
                            <UploadCloud className="w-4 h-4 text-[var(--fl-orange)]" />
                            <span className="text-zinc-700 font-medium">
                              {isUploadingReceipt ? 'Uploading receipt file...' : proofUrl ? 'Change Receipt File' : 'Choose Receipt Image / PDF'}
                            </span>
                            <input
                              type="file"
                              accept="image/*,.pdf"
                              className="hidden"
                              onChange={handleReceiptFileUpload}
                            />
                          </label>
                          {uploadSuccess && (
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-1 rounded flex items-center gap-1">
                              <Check className="w-3 h-3 text-emerald-600" />
                              <span>Uploaded</span>
                            </span>
                          )}
                        </div>
                        {proofUrl && (
                          <p className="text-[10px] font-mono text-zinc-500 mt-1 truncate">
                            Attached: {proofUrl}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-zinc-700 mb-1">
                          Additional Notes (Optional)
                        </label>
                        <input
                          type="text"
                          value={transferNotes}
                          onChange={(e) => setTransferNotes(e.target.value)}
                          placeholder="e.g. Transferred via mobile app at 14:30"
                          className="w-full border border-zinc-300 rounded px-3 py-2 text-xs focus:outline-none focus:border-[var(--fl-orange)]"
                        />
                      </div>
                    </div>

                    {/* Submit Actions */}
                    <div className="flex gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setActivePaymentShipment(null)}
                        className="w-1/3 py-2.5 bg-zinc-100 text-zinc-700 text-xs font-bold rounded-lg hover:bg-zinc-200 transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isSubmittingProof || !transferRef.trim()}
                        className="w-2/3 py-2.5 bg-finish-red text-white text-xs font-bold rounded-lg hover:bg-[var(--fl-orange-dark)] transition-colors shadow-md disabled:opacity-50 flex items-center justify-center gap-1.5"
                      >
                        {isSubmittingProof ? (
                          <span>Submitting Reference...</span>
                        ) : (
                          <span>Submit Transfer for Verification</span>
                        )}
                      </button>
                    </div>
                  </form>
                )}

              </div>
            )}

          </div>
        </div>
      )}

      <PublicFooter />
    </div>
  )
}

