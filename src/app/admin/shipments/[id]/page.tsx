'use client'

import React, { useState, useEffect, useMemo, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  Scale,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ArrowLeft,
  ArrowRight,
  Package,
  User,
  MapPin,
  RefreshCw,
  FileText,
  DollarSign,
  History,
  Send,
  Printer,
  ChevronRight,
  Info,
  Truck,
  Radio,
  Landmark,
  ExternalLink,
  XCircle,
  FileCheck,
} from 'lucide-react'
import { calculateShippingPrice, calculatePriceAdjustment, formatCurrency } from '@/lib/pricing'
import { formatStatusLabel } from '@/lib/formatters'
import type { Consignment, AuditLog, FinishShipmentStatus } from '@/lib/types'

export default function VerificationTerminalPage() {
  const params = useParams()
  const router = useRouter()
  const trackingNumber = (params?.id ?? '') as string

  const [shipment, setShipment] = useState<Consignment | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Verification Form Inputs
  const [verifiedWeightInput, setVerifiedWeightInput] = useState<number | string>('')
  const [inspectionNotes, setInspectionNotes] = useState('')
  const [adminStaffName, setAdminStaffName] = useState('Admin Specialist')
  const [isVerifying, setIsVerifying] = useState(false)
  const [verificationSuccess, setVerificationSuccess] = useState(false)

  // Tracking Checkpoint & Approval States
  const [isApproving, setIsApproving] = useState(false)
  const [approvalSuccess, setApprovalSuccess] = useState(false)
  const [checkpointStatus, setCheckpointStatus] = useState<FinishShipmentStatus>('IN_TRANSIT')
  const [checkpointLocation, setCheckpointLocation] = useState('')
  const [checkpointDesc, setCheckpointDesc] = useState('')
  const [isPostingCheckpoint, setIsPostingCheckpoint] = useState(false)
  const [checkpointSuccess, setCheckpointSuccess] = useState(false)

  // Payment Verification States
  const [isVerifyingPayment, setIsVerifyingPayment] = useState(false)
  const [paymentActionMessage, setPaymentActionMessage] = useState<string | null>(null)
  const [showRejectModal, setShowRejectModal] = useState(false)
  const [rejectionReason, setRejectionReason] = useState('')

  const fetchShipment = useCallback(async () => {
    if (!trackingNumber) return
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`/api/shipments/${trackingNumber}`)
      const json = await res.json()
      if (json.data) {
        setShipment(json.data)
        if (json.data.verified_weight_kg) {
          setVerifiedWeightInput(json.data.verified_weight_kg)
        } else {
          setVerifiedWeightInput(json.data.declared_weight_kg || json.data.package?.weight || '')
        }
      } else {
        setError(json.error || 'Shipment record not found')
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load consignment')
    } finally {
      setLoading(false)
    }
  }, [trackingNumber])

  useEffect(() => {
    fetchShipment()
  }, [fetchShipment])

  // Live Dynamic Recalculation Engine
  const numericVerifiedWeight = Number(verifiedWeightInput) || 0

  const liveVerificationPricing = useMemo(() => {
    if (!shipment || numericVerifiedWeight <= 0) return null

    const finalBreakdown = calculateShippingPrice({
      weight_kg: numericVerifiedWeight,
      dimensions: shipment.goods_info?.dimensions || shipment.package?.dimensions,
      origin_country: shipment.sender.country,
      origin_state: shipment.sender.state,
      destination_country: shipment.receiver.country,
      destination_state: shipment.receiver.state,
      handling_flags: shipment.goods_info?.handling_flags,
      declared_value: shipment.goods_info?.declared_value || shipment.package?.value,
      service_tier: (shipment as any).service_tier || 'STANDARD',
    })

    const estimatedPrice = shipment.price_estimated || 0
    const finalPrice = finalBreakdown.totalPrice
    const amountPaid = shipment.amount_paid || 0

    const adjustment = calculatePriceAdjustment(estimatedPrice, finalPrice, amountPaid)

    const declaredKg = shipment.declared_weight_kg || shipment.package?.weight || 0
    const weightDiffKg = Math.round((numericVerifiedWeight - declaredKg) * 1000) / 1000

    return {
      breakdown: finalBreakdown,
      adjustment,
      weightDiffKg,
      isWeightHigher: weightDiffKg > 0,
      isWeightEqual: weightDiffKg === 0,
      isWeightLower: weightDiffKg < 0,
    }
  }, [shipment, numericVerifiedWeight])

  // Verification Submission Handler
  const handlePerformVerification = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!shipment || numericVerifiedWeight <= 0) return

    setIsVerifying(true)
    try {
      const res = await fetch(`/api/shipments/${shipment.trackingNumber}/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          verified_weight_kg: numericVerifiedWeight,
          notes: inspectionNotes.trim(),
          admin_name: adminStaffName.trim(),
        }),
      })

      const data = await res.json()
      if (data.success) {
        setShipment(data.consignment)
        setVerificationSuccess(true)
        setTimeout(() => setVerificationSuccess(false), 4000)
      } else {
        alert(data.error || 'Verification update failed')
      }
    } catch (err) {
      alert('Verification submission error')
    } finally {
      setIsVerifying(false)
    }
  }

  // Handle Manual Approval & Activation
  const handleApproveShipment = async () => {
    if (!shipment) return
    setIsApproving(true)
    try {
      const res = await fetch(`/api/shipments/${shipment.trackingNumber}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          adminName: adminStaffName.trim() || 'Operations Administrator',
          notes: 'Shipment manually authorized and converted to active package dispatch.',
          dispatchLocation: shipment.currentLocation || 'Finish Logistics Central Departure Hub',
        }),
      })

      const data = await res.json()
      if (data.success && data.consignment) {
        setShipment(data.consignment)
        setApprovalSuccess(true)
        setTimeout(() => setApprovalSuccess(false), 4000)
      } else {
        alert(data.error || 'Approval failed')
      }
    } catch (err) {
      alert('Approval error')
    } finally {
      setIsApproving(false)
    }
  }

  // Handle Appending Tracking Checkpoint
  const handleAppendCheckpoint = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!shipment || !checkpointLocation.trim()) return

    setIsPostingCheckpoint(true)
    try {
      const res = await fetch(`/api/shipments/${shipment.trackingNumber}/checkpoint`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: checkpointStatus,
          location: checkpointLocation.trim(),
          description: checkpointDesc.trim() || `Package status updated to ${checkpointStatus} at ${checkpointLocation.trim()}`,
          adminName: adminStaffName.trim() || 'Admin Dispatch Controller',
        }),
      })

      const data = await res.json()
      if (data.success && data.consignment) {
        setShipment(data.consignment)
        setCheckpointSuccess(true)
        setCheckpointDesc('')
        setTimeout(() => setCheckpointSuccess(false), 4000)
      } else {
        alert(data.error || 'Failed to post checkpoint')
      }
    } catch (err) {
      alert('Checkpoint error')
    } finally {
      setIsPostingCheckpoint(false)
    }
  }

  // Handle Manual Bank Transfer Verification & Reconciliation
  const handleVerifyPayment = async (action: 'APPROVE' | 'REJECT', rejection_reason?: string) => {
    if (!shipment) return
    setIsVerifyingPayment(true)
    setPaymentActionMessage(null)

    try {
      const res = await fetch(`/api/shipments/${shipment.trackingNumber}/verify-payment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          rejection_reason: rejection_reason || rejectionReason,
          verified_by: adminStaffName.trim() || 'Admin Accounts Officer',
        }),
      })

      const data = await res.json()
      const updatedShipment = data.shipment || data.consignment
      if (data.success && updatedShipment) {
        setShipment(updatedShipment)
        setShowRejectModal(false)
        setRejectionReason('')
        setPaymentActionMessage(
          action === 'APPROVE'
            ? 'Payment successfully verified & reconciled! Shipment invoice marked as PAID.'
            : 'Payment proof rejected. Shipment returned to Awaiting Payment status.'
        )
        setTimeout(() => setPaymentActionMessage(null), 5000)
      } else {
        alert(data.error || 'Payment verification failed')
      }
    } catch (err) {
      alert('Failed to process payment action')
    } finally {
      setIsVerifyingPayment(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-100 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-xl border border-zinc-200 text-center shadow-sm">
          <RefreshCw className="w-8 h-8 animate-spin text-finish-red mx-auto mb-3" />
          <p className="text-sm font-bold text-zinc-900">Loading Verification Terminal...</p>
        </div>
      </div>
    )
  }

  if (error || !shipment) {
    return (
      <div className="min-h-screen bg-zinc-100 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-xl border border-zinc-200 text-center max-w-md shadow-sm">
          <AlertTriangle className="w-10 h-10 text-red-500 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-zinc-900">Shipment Not Found</h2>
          <p className="text-xs text-zinc-600 my-2">{error || 'Could not find requested tracking record.'}</p>
          <Link
            href="/admin"
            className="inline-block mt-4 px-4 py-2 bg-zinc-900 text-white text-xs font-bold rounded-lg hover:bg-black"
          >
            Return to Admin Hub
          </Link>
        </div>
      </div>
    )
  }

  const currentStatus = shipment.shipment_status || shipment.status
  const declaredKg = shipment.declared_weight_kg || shipment.package?.weight || 0

  return (
    <div className="min-h-screen bg-zinc-100 flex flex-col font-sans">
      
      {/* Top Operations Header */}
      <header className="bg-zinc-900 text-white border-b-4 border-finish-red sticky top-0 z-40 px-4 sm:px-8 py-3.5 shadow-md">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/admin"
              className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-finish-yellow tracking-wider">
                  SCALE INTAKE TERMINAL
                </span>
                <span className="text-zinc-500">/</span>
                <span className="text-xs font-bold text-zinc-300">{shipment.trackingNumber}</span>
              </div>
              <h1 className="text-sm sm:text-base font-black text-white tracking-tight">
                Consignment Physical Verification & Dynamic Pricing Engine
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchShipment}
              className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-zinc-200 rounded-lg flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reload</span>
            </button>
            <Link
              href={`/tracking/${shipment.trackingNumber}`}
              target="_blank"
              className="px-3.5 py-1.5 bg-finish-red hover:bg-red-800 text-xs font-bold text-white rounded-lg flex items-center gap-1.5 shadow-sm"
            >
              <span>Public Tracking View</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-8 sm:px-6 lg:px-8 space-y-8">
        
        {/* Status Bar */}
        <div className="bg-white border border-zinc-200 rounded-xl p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-900 flex items-center justify-center font-black">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-bold text-zinc-500 uppercase tracking-wider">Current Shipment Status</p>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-black uppercase tracking-wider bg-zinc-900 text-white">
                  {formatStatusLabel(currentStatus)}
                </span>
                <span className="text-xs text-zinc-500">
                  Payment:{' '}
                  <strong className="text-zinc-900">{formatStatusLabel(shipment.payment_status || 'PENDING')}</strong>
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-6 text-xs text-zinc-600 border-t sm:border-t-0 pt-3 sm:pt-0">
            <div>
              <p className="text-zinc-400 font-bold uppercase text-[10px]">Estimated Price</p>
              <p className="text-sm font-black text-zinc-900">
                ₦{(shipment.price_estimated || 0).toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-zinc-400 font-bold uppercase text-[10px]">Amount Paid</p>
              <p className="text-sm font-black text-emerald-700">
                ₦{(shipment.amount_paid || 0).toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-zinc-400 font-bold uppercase text-[10px]">Balance Due</p>
              <p className="text-sm font-black text-finish-red">
                ₦{(shipment.balance_due || 0).toLocaleString()}
              </p>
            </div>

            {/* Quick Admin Approve & Activate Button */}
            {['AWAITING_VERIFICATION', 'AWAITING_PAYMENT', 'AWAITING_ADDITIONAL_PAYMENT', 'VERIFIED'].includes(currentStatus) && (
              <button
                type="button"
                onClick={handleApproveShipment}
                disabled={isApproving}
                className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-lg transition-colors shadow-sm disabled:opacity-50 flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{isApproving ? 'Activating...' : 'Approve & Activate Package'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Approval Success Alert */}
        {approvalSuccess && (
          <div className="bg-emerald-50 border border-emerald-300 rounded-xl p-4 flex items-center gap-3 text-emerald-900 shadow-sm animate-in fade-in">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            <div className="text-xs">
              <p className="font-bold text-sm">Shipment Successfully Approved & Activated!</p>
              <p className="text-emerald-800 mt-0.5">
                Consignment converted into active line-haul package shipment. Initial dispatch checkpoint generated and customer notification email dispatched.
              </p>
            </div>
          </div>
        )}

        {/* Success Alert */}
        {verificationSuccess && (
          <div className="bg-emerald-50 border border-emerald-300 rounded-xl p-4 flex items-center gap-3 text-emerald-900 shadow-sm animate-in fade-in">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            <div className="text-xs">
              <p className="font-bold text-sm">Physical Intake Verification Recorded Successfully!</p>
              <p className="text-emerald-800 mt-0.5">
                Pricing adjustments have been calculated, status flags updated, and automated customer notifications dispatched.
              </p>
            </div>
          </div>
        )}

        {/* Payment Action Alert */}
        {paymentActionMessage && (
          <div className="bg-emerald-50 border border-emerald-300 rounded-xl p-4 flex items-center gap-3 text-emerald-900 shadow-sm animate-in fade-in">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            <div className="text-xs">
              <p className="font-bold text-sm">Payment Reconciliation Updated!</p>
              <p className="text-emerald-800 mt-0.5">{paymentActionMessage}</p>
            </div>
          </div>
        )}

        {/* Manual Bank Transfer Verification & Reconciliation Terminal */}
        {(currentStatus === 'AWAITING_PAYMENT_VERIFICATION' ||
          shipment.payment_status === 'AWAITING_PAYMENT_VERIFICATION' ||
          (shipment.payments && shipment.payments.some((p) => p.status === 'PENDING'))) && (
          <div className="bg-amber-50/60 border-2 border-amber-400 rounded-xl p-6 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-amber-200 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-amber-500 text-white flex items-center justify-center shadow-xs">
                  <Landmark className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-sm text-zinc-900 uppercase tracking-wider">
                    Direct Bank Transfer Clearance Required
                  </h3>
                  <p className="text-xs text-zinc-600">
                    Customer has submitted proof of manual bank transfer. Please reconcile against corporate bank statement.
                  </p>
                </div>
              </div>
              <span className="px-3 py-1 bg-amber-200 text-amber-900 rounded-full font-black text-xs uppercase tracking-wider self-start sm:self-auto border border-amber-300">
                Action Required
              </span>
            </div>

            {/* Pending Payment Record Summary */}
            {(() => {
              const pendingPayment =
                shipment.payments?.find((p) => p.status === 'PENDING') ||
                shipment.payments?.[shipment.payments.length - 1]

              return (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-white border border-amber-300/80 rounded-xl p-4 text-xs">
                  <div>
                    <span className="text-[10px] font-bold text-zinc-500 uppercase block">Transaction Reference / Session ID</span>
                    <span className="font-mono text-sm font-black text-zinc-900">
                      {pendingPayment?.reference || 'Pending Ref'}
                    </span>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold text-zinc-500 uppercase block">Amount Transferred</span>
                    <span className="font-mono text-base font-black text-emerald-700">
                      ₦{(pendingPayment?.amount || shipment.balance_due || shipment.price_final || 0).toLocaleString()}
                    </span>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold text-zinc-500 uppercase block">Sender Account & Bank</span>
                    <span className="font-bold text-zinc-900">
                      {(pendingPayment as any)?.sender_name || shipment.sender.name}{' '}
                      <span className="text-zinc-500 font-normal">
                        ({(pendingPayment as any)?.sender_bank || 'Direct Wire / Transfer'})
                      </span>
                    </span>
                  </div>

                  {(pendingPayment as any)?.notes && (
                    <div className="md:col-span-2 text-zinc-600 bg-amber-50/50 p-2 rounded border border-amber-100">
                      <span className="font-bold text-zinc-700">Customer Note:</span> {(pendingPayment as any).notes}
                    </div>
                  )}

                  {(pendingPayment as any)?.proof_url && (
                    <div className="md:col-span-1 flex items-center gap-2">
                      <a
                        href={(pendingPayment as any).proof_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-zinc-900 text-white rounded text-xs font-bold hover:bg-black transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>View Payment Receipt</span>
                      </a>
                    </div>
                  )}
                </div>
              )
            })()}

            {/* Verification Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex items-center gap-2 text-xs">
                <label className="font-bold text-zinc-700">Verifying Officer:</label>
                <input
                  type="text"
                  value={adminStaffName}
                  onChange={(e) => setAdminStaffName(e.target.value)}
                  className="px-2.5 py-1 bg-white border border-amber-300 rounded text-xs font-bold text-zinc-900 focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowRejectModal(true)}
                  disabled={isVerifyingPayment}
                  className="px-4 py-2 bg-white hover:bg-red-50 text-red-700 border border-red-300 font-bold text-xs rounded-lg transition-colors disabled:opacity-50 flex items-center gap-1.5"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  <span>Reject Transfer Proof</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleVerifyPayment('APPROVE')}
                  disabled={isVerifyingPayment}
                  className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-lg transition-colors shadow-sm disabled:opacity-50 flex items-center gap-1.5"
                >
                  {isVerifyingPayment ? (
                    <span>Reconciling Credit...</span>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-200" />
                      <span>Confirm Payment &amp; Authorize Shipment</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Rejection Modal */}
        {showRejectModal && (
          <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl border border-zinc-200">
              <div className="flex items-center gap-2 text-red-600 font-bold text-sm mb-3">
                <AlertTriangle className="w-5 h-5" />
                <h3>Reject Bank Transfer Proof</h3>
              </div>
              <p className="text-xs text-zinc-600 mb-4">
                State the reason for rejecting this payment submission (e.g. fund not received on bank statement, mismatched reference, invalid amount). This note will be recorded in the audit trail and emailed to the customer.
              </p>

              <div className="mb-4">
                <label className="block text-xs font-bold text-zinc-700 mb-1">Rejection Reason <span className="text-red-500">*</span></label>
                <textarea
                  rows={3}
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="e.g. Bank statement does not reflect credited amount with reference..."
                  className="w-full border border-zinc-300 rounded-lg p-2.5 text-xs focus:outline-none focus:border-red-500"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowRejectModal(false)}
                  className="px-4 py-2 bg-zinc-100 text-zinc-700 text-xs font-bold rounded-lg hover:bg-zinc-200"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleVerifyPayment('REJECT')}
                  disabled={isVerifyingPayment || !rejectionReason.trim()}
                  className="px-4 py-2 bg-red-600 text-white text-xs font-bold rounded-lg hover:bg-red-700 disabled:opacity-50"
                >
                  {isVerifyingPayment ? 'Processing...' : 'Confirm Rejection'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Side-by-Side Comparison Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Column 1: Customer Declared Data */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-zinc-200 rounded-xl p-5 shadow-sm">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-100 mb-4">
                <div className="flex items-center gap-2">
                  <Package className="w-4 h-4 text-zinc-700" />
                  <h2 className="text-xs font-black uppercase tracking-wider text-zinc-900">
                    Customer Declared Data
                  </h2>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 bg-zinc-100 text-zinc-600 rounded">
                  Web Submission
                </span>
              </div>

              <div className="space-y-4 text-xs">
                {/* Declared Weight Highlight */}
                <div className="bg-zinc-50 border border-zinc-200 rounded-lg p-3.5">
                  <p className="text-[11px] font-bold text-zinc-500 uppercase">Customer Declared Weight</p>
                  <p className="text-2xl font-black text-zinc-900 my-1">
                    {shipment.goods_info?.declared_weight || declaredKg}{' '}
                    {shipment.goods_info?.declared_weight_unit || 'kg'}
                  </p>
                  <p className="text-[11px] text-zinc-500 font-medium">
                    Standardized Canonical Weight: <strong>{declaredKg} kg</strong>
                  </p>
                </div>

                {/* Goods Specs */}
                <div className="space-y-2">
                  <div>
                    <span className="text-zinc-500 font-medium">Item Description:</span>
                    <p className="font-bold text-zinc-900 mt-0.5">{shipment.package.description}</p>
                  </div>
                  <div>
                    <span className="text-zinc-500 font-medium">Category:</span>
                    <p className="font-bold text-zinc-900 mt-0.5">
                      {shipment.goods_info?.category || 'General Cargo'} &bull; Qty: {shipment.goods_info?.quantity || 1}
                    </p>
                  </div>
                  <div>
                    <span className="text-zinc-500 font-medium">Declared Monetary Value:</span>
                    <p className="font-bold text-zinc-900 mt-0.5">
                      ₦{(shipment.goods_info?.declared_value || shipment.package.value || 0).toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <span className="text-zinc-500 font-medium">Declared Dimensions:</span>
                    <p className="font-bold text-zinc-900 mt-0.5">
                      {shipment.package.dimensions.length} × {shipment.package.dimensions.width} × {shipment.package.dimensions.height} cm
                    </p>
                  </div>
                </div>

                {/* Sender & Receiver Summary */}
                <div className="pt-3 border-t border-zinc-100 space-y-2 text-[11px]">
                  <div>
                    <span className="text-zinc-400 font-bold uppercase">Shipper:</span>
                    <p className="font-bold text-zinc-800">
                      {shipment.sender.name} ({shipment.sender.city}, {shipment.sender.country})
                    </p>
                  </div>
                  <div>
                    <span className="text-zinc-400 font-bold uppercase">Consignee:</span>
                    <p className="font-bold text-zinc-800">
                      {shipment.receiver.name} ({shipment.receiver.city}, {shipment.receiver.country})
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Column 2: Admin Physical Intake Verification & Dynamic Engine */}
          <div className="lg:col-span-7 space-y-6">
            <form
              onSubmit={handlePerformVerification}
              className="bg-white border-2 border-finish-red rounded-xl p-6 shadow-sm space-y-6"
            >
              <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
                <div className="flex items-center gap-2">
                  <Scale className="w-5 h-5 text-finish-red" />
                  <h2 className="text-sm font-black uppercase tracking-wider text-zinc-900">
                    Physical Scale Verification & Recalculation
                  </h2>
                </div>
                <span className="text-[10px] font-black uppercase px-2 py-0.5 bg-red-100 text-finish-red rounded">
                  Live Intake Terminal
                </span>
              </div>

              {/* Verified Actual Weight Input */}
              <div className="bg-amber-50/70 border border-amber-300 rounded-xl p-4 space-y-2">
                <label className="block text-xs font-black text-zinc-900 uppercase tracking-wider">
                  Verified Actual Weight on Certified Scales (KG) <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    step="0.001"
                    min={0.01}
                    required
                    value={verifiedWeightInput}
                    onChange={(e) => setVerifiedWeightInput(e.target.value)}
                    placeholder="Enter physical scale weight..."
                    className="flex-1 px-4 py-3 bg-white border-2 border-zinc-400 rounded-lg text-lg font-black font-mono text-zinc-900 focus:outline-none focus:border-finish-red shadow-inner"
                  />
                  <span className="text-sm font-black text-zinc-700 bg-zinc-200 px-4 py-3 rounded-lg">
                    KG
                  </span>
                </div>
                <p className="text-[11px] text-zinc-600">
                  Declared Weight: <strong>{declaredKg} kg</strong> &bull; Any difference will automatically update the invoice.
                </p>
              </div>

              {/* Dynamic Recalculation Engine Output */}
              {liveVerificationPricing && (
                <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-zinc-200">
                    <span className="text-xs font-bold text-zinc-700">Dynamic Pricing Recalculation</span>
                    {liveVerificationPricing.isWeightHigher ? (
                      <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-red-100 text-finish-red border border-red-300">
                        Weight Higher (+{liveVerificationPricing.weightDiffKg} kg)
                      </span>
                    ) : liveVerificationPricing.isWeightLower ? (
                      <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-blue-100 text-blue-800 border border-blue-300">
                        Weight Lower ({liveVerificationPricing.weightDiffKg} kg)
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-emerald-100 text-emerald-800 border border-emerald-300">
                        Exact Match (0.00 kg Diff)
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="bg-white p-2.5 rounded-lg border border-zinc-200">
                      <span className="text-[10px] font-bold text-zinc-400 uppercase">Estimated Price</span>
                      <p className="font-bold text-zinc-800 mt-0.5">
                        ₦{(shipment.price_estimated || 0).toLocaleString()}
                      </p>
                    </div>
                    <div className="bg-white p-2.5 rounded-lg border border-zinc-200">
                      <span className="text-[10px] font-bold text-zinc-400 uppercase">Recalculated Final</span>
                      <p className="font-black text-finish-red mt-0.5">
                        ₦{liveVerificationPricing.breakdown.totalPrice.toLocaleString()}
                      </p>
                    </div>
                    <div className="bg-white p-2.5 rounded-lg border border-zinc-200">
                      <span className="text-[10px] font-bold text-zinc-400 uppercase">Balance Due</span>
                      <p className="font-black text-amber-900 mt-0.5">
                        ₦{liveVerificationPricing.adjustment.balanceDue.toLocaleString()}
                      </p>
                    </div>
                  </div>

                  {/* Automated Trigger Action Description */}
                  <div className="text-[11px] text-zinc-700 bg-white p-3 rounded-lg border border-zinc-200 space-y-1">
                    <p className="font-bold text-zinc-900">Automated Workflow Resolution:</p>
                    {liveVerificationPricing.isWeightHigher ? (
                      <p className="text-finish-red">
                        &bull; Status will update to <strong>AWAITING_ADDITIONAL_PAYMENT</strong>.<br />
                        &bull; Triggers email to shipper: <em>&ldquo;Goods Verified &mdash; Action Required: Payment Difference (₦{liveVerificationPricing.adjustment.balanceDue.toLocaleString()})&rdquo;</em>.
                      </p>
                    ) : (
                      <p className="text-emerald-700">
                        &bull; Status will resolve to <strong>{liveVerificationPricing.adjustment.recommendedShipmentStatus}</strong>.<br />
                        &bull; Shipment authorized for immediate sorting and line-haul flight manifest.
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Physical Inspection Condition Notes */}
              <div className="space-y-1 text-xs">
                <label className="block font-bold text-zinc-700">Physical Inspection Condition & Scale Notes</label>
                <textarea
                  rows={2}
                  value={inspectionNotes}
                  onChange={(e) => setInspectionNotes(e.target.value)}
                  placeholder="e.g. Certified scale intake calibration verified. Packaging intact, seal unbroken."
                  className="w-full px-3 py-2 bg-zinc-50 border border-zinc-300 rounded-lg text-xs focus:bg-white focus:outline-none"
                />
              </div>

              {/* Verifying Staff Name */}
              <div className="space-y-1 text-xs">
                <label className="block font-bold text-zinc-700">Verifying Officer ID / Name</label>
                <input
                  type="text"
                  required
                  value={adminStaffName}
                  onChange={(e) => setAdminStaffName(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-50 border border-zinc-300 rounded-lg text-xs"
                />
              </div>

              {/* Action Button */}
              <button
                type="submit"
                disabled={isVerifying || numericVerifiedWeight <= 0}
                className="w-full py-3.5 bg-finish-red text-white text-xs font-black uppercase tracking-wider rounded-lg hover:bg-red-800 transition-colors shadow-md disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isVerifying ? (
                  <span>Recording Scale Verification & Adjusting Invoice...</span>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>Submit Physical Verification & Trigger Workflow</span>
                  </>
                )}
              </button>
            </form>
          </div>

        </div>

        {/* Active Line-Haul Tracking & Milestone Checkpoint Dispatch */}
        <div className="bg-white border border-zinc-200 rounded-xl p-6 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-zinc-100 gap-3">
            <div className="flex items-center gap-2">
              <Truck className="w-5 h-5 text-finish-red" />
              <div>
                <h3 className="font-black text-sm text-zinc-900 uppercase tracking-wider">
                  Active Package Tracking & Checkpoint Dispatch
                </h3>
                <p className="text-xs text-zinc-500">
                  Append operational milestones and sync customer tracking in real-time.
                </p>
              </div>
            </div>
            <span className="text-xs font-bold text-zinc-600 bg-zinc-100 px-3 py-1 rounded-full">
              {shipment.statusHistory?.length || 0} Journey Checkpoints
            </span>
          </div>

          {checkpointSuccess && (
            <div className="bg-emerald-50 border border-emerald-300 rounded-xl p-4 flex items-center gap-3 text-emerald-900 text-xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span>Milestone appended successfully! Customer notified via email.</span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Form to Append New Checkpoint */}
            <form onSubmit={handleAppendCheckpoint} className="lg:col-span-6 bg-zinc-50 border border-zinc-200 rounded-xl p-4 space-y-3.5 text-xs">
              <h4 className="font-bold text-zinc-900 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-finish-red" />
                <span>Append New Checkpoint Milestone</span>
              </h4>

              <div>
                <label className="block font-bold text-zinc-700 mb-1">Select Milestone Status</label>
                <select
                  value={checkpointStatus}
                  onChange={(e) => setCheckpointStatus(e.target.value as FinishShipmentStatus)}
                  className="w-full px-3 py-2 bg-white border border-zinc-300 rounded-lg text-xs font-bold"
                >
                  <option value="APPROVED">APPROVED (At Origin Hub / Sorting Bay)</option>
                  <option value="IN_TRANSIT">IN_TRANSIT (Line-Haul / Flight Corridor)</option>
                  <option value="OUT_FOR_DELIVERY">OUT_FOR_DELIVERY (Courier Van Dispatched)</option>
                  <option value="DELIVERED">DELIVERED (Signed & Handed Over)</option>
                  <option value="EXCEPTION">EXCEPTION (Customs / Address Hold)</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-zinc-700 mb-1">Current Facility / City Location</label>
                <input
                  type="text"
                  required
                  value={checkpointLocation}
                  onChange={(e) => setCheckpointLocation(e.target.value)}
                  placeholder="e.g. Murtala Muhammed International Cargo Terminal, Lagos"
                  className="w-full px-3 py-2 bg-white border border-zinc-300 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="block font-bold text-zinc-700 mb-1">Public Activity Update</label>
                <textarea
                  rows={2}
                  value={checkpointDesc}
                  onChange={(e) => setCheckpointDesc(e.target.value)}
                  placeholder="e.g. Package cleared export screening and secured into air container."
                  className="w-full px-3 py-2 bg-white border border-zinc-300 rounded-lg text-xs"
                />
              </div>

              <button
                type="submit"
                disabled={isPostingCheckpoint || !checkpointLocation}
                className="w-full py-2.5 bg-zinc-900 hover:bg-black text-white font-bold rounded-lg text-xs transition-colors disabled:opacity-50 flex items-center justify-center gap-1.5"
              >
                {isPostingCheckpoint ? (
                  <span>Publishing Milestone...</span>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5 text-finish-yellow" />
                    <span>Publish Milestone & Notify Customer</span>
                  </>
                )}
              </button>
            </form>

            {/* Live Journey Checkpoints Timeline */}
            <div className="lg:col-span-6 space-y-3 text-xs">
              <h4 className="font-bold text-zinc-900 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-zinc-600" />
                <span>Recorded Journey Milestones</span>
              </h4>

              <div className="max-h-72 overflow-y-auto space-y-2.5 pr-1">
                {(!shipment.statusHistory || shipment.statusHistory.length === 0) ? (
                  <p className="text-zinc-400 italic">No checkpoints recorded yet.</p>
                ) : (
                  [...shipment.statusHistory].reverse().map((entry, idx) => (
                    <div key={entry.id || idx} className="bg-zinc-50 border border-zinc-200 rounded-lg p-3">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-black text-zinc-900 uppercase text-[10px] bg-zinc-200 px-1.5 py-0.5 rounded">
                          {entry.status}
                        </span>
                        <span className="text-[10px] text-zinc-400">
                          {new Date(entry.timestamp).toLocaleString('en-GB', {
                            day: '2-digit',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                      <p className="font-bold text-zinc-800 text-[11px] flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-finish-red" />
                        <span>{entry.location}</span>
                      </p>
                      <p className="text-zinc-600 text-[11px] mt-0.5">{entry.description}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Payments & Financial Transactions Ledger */}
        <div className="bg-white border border-zinc-200 rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between pb-4 border-b border-zinc-100 mb-4">
            <div className="flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-finish-red" />
              <div>
                <h3 className="font-black text-sm text-zinc-900 uppercase tracking-wider">
                  Payments &amp; Financial Ledger
                </h3>
                <p className="text-xs text-zinc-500">
                  Comprehensive record of online gateway charges and manual corporate bank transfers.
                </p>
              </div>
            </div>
            <span className="text-xs font-bold text-zinc-600 bg-zinc-100 px-3 py-1 rounded-full">
              {shipment.payments?.length || 0} Transactions
            </span>
          </div>

          {(!shipment.payments || shipment.payments.length === 0) ? (
            <p className="text-xs text-zinc-500 italic py-2">No payment transactions recorded for this consignment yet.</p>
          ) : (
            <div className="divide-y divide-zinc-100 border border-zinc-200 rounded-lg overflow-hidden">
              {shipment.payments.map((payment, idx) => (
                <div key={payment.id || idx} className="p-3.5 bg-zinc-50/50 hover:bg-zinc-50 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-zinc-900">{payment.reference}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                        payment.status === 'PAID'
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          : payment.status === 'PENDING'
                          ? 'bg-amber-100 text-amber-900 border border-amber-300'
                          : 'bg-red-100 text-red-800 border border-red-300'
                      }`}>
                        {payment.status}
                      </span>
                      <span className="text-zinc-500 font-bold uppercase text-[10px] px-1.5 py-0.5 bg-zinc-200 rounded">
                        {payment.channel || 'BANK_TRANSFER'}
                      </span>
                    </div>

                    <div className="text-[11px] text-zinc-600">
                      {payment.payer_email && <span>Payer: {payment.payer_email} &bull; </span>}
                      {(payment as any).sender_bank && <span>Bank: {(payment as any).sender_bank} &bull; </span>}
                      <span>Recorded: {new Date(payment.created_at || (payment as any).timestamp || Date.now()).toLocaleString()}</span>
                    </div>

                    {(payment as any).verified_by && (
                      <p className="text-[10px] text-emerald-700 font-bold">
                        Reconciled by: {(payment as any).verified_by} at {new Date((payment as any).verified_at || Date.now()).toLocaleString()}
                      </p>
                    )}
                    {(payment as any).rejection_reason && (
                      <p className="text-[10px] text-red-600 font-bold">
                        Rejection reason: {(payment as any).rejection_reason}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-3 self-start md:self-auto">
                    <div className="text-right">
                      <span className="text-[10px] text-zinc-400 font-bold uppercase block">Amount</span>
                      <span className="font-black text-sm text-zinc-900">
                        ₦{(payment.amount || 0).toLocaleString()}
                      </span>
                    </div>

                    {(payment as any).proof_url && (
                      <a
                        href={(payment as any).proof_url}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2 bg-white border border-zinc-200 hover:border-zinc-400 rounded text-zinc-700 text-[11px] font-bold flex items-center gap-1 transition-colors"
                        title="View uploaded proof"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Proof</span>
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Immutable Audit Trail Component */}
        <div className="bg-white border border-zinc-200 rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between pb-4 border-b border-zinc-100 mb-6">
            <div className="flex items-center gap-2">
              <History className="w-5 h-5 text-finish-red" />
              <div>
                <h3 className="font-black text-sm text-zinc-900 uppercase tracking-wider">
                  Immutable Audit Trail & Chain of Custody
                </h3>
                <p className="text-xs text-zinc-500">
                  Cryptographically referenced event log tracking all customer submissions, scale verifications, and payments.
                </p>
              </div>
            </div>
            <span className="text-xs font-bold text-zinc-500">
              {shipment.audit_logs?.length || 0} Recorded Actions
            </span>
          </div>

          <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-zinc-200">
            {(!shipment.audit_logs || shipment.audit_logs.length === 0) ? (
              <p className="text-xs text-zinc-500 italic">No audit trail records logged yet.</p>
            ) : (
              shipment.audit_logs.map((log: AuditLog, idx: number) => {
                const isCustomer = log.actor_role === 'CUSTOMER'
                const isAdmin = log.actor_role === 'ADMIN'
                const isSystem = log.actor_role === 'SYSTEM'

                return (
                  <div key={log.id || idx} className="relative group">
                    {/* Bullet marker */}
                    <div
                      className={`absolute -left-6 top-0.5 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold text-white border-2 border-white shadow-xs ${
                        isAdmin
                          ? 'bg-finish-red'
                          : isCustomer
                          ? 'bg-blue-600'
                          : 'bg-emerald-600'
                      }`}
                    >
                      {isAdmin ? 'A' : isCustomer ? 'C' : 'S'}
                    </div>

                    <div className="bg-zinc-50 border border-zinc-200 rounded-lg p-3.5 hover:bg-zinc-100/80 transition-colors">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-black text-zinc-900">
                            {log.action}
                          </span>
                          <span
                            className={`px-2 py-0.2 rounded text-[10px] font-bold uppercase ${
                              isAdmin
                                ? 'bg-red-100 text-finish-red'
                                : isCustomer
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            {log.actor_role}: {log.actor_name}
                          </span>
                        </div>
                        <span className="text-[11px] text-zinc-400">
                          {new Date(log.timestamp).toLocaleString('en-GB', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                            second: '2-digit',
                          })}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-700 leading-relaxed">{log.notes}</p>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>

      </main>
    </div>
  )
}
