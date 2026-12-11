'use client'

import React, { useState, useEffect, useMemo, useCallback } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  Package,
  PlusCircle,
  Search,
  RefreshCw,
  Eye,
  Edit2,
  Trash2,
  AlertTriangle,
  CheckCircle,
  Truck,
  Warehouse,
  Navigation,
  RotateCcw,
  MapPin,
  ChevronDown,
  TrendingUp,
  Clock,
  Globe,
  X,
  ChevronLeft,
  ChevronRight,
  Copy,
  Layers,
  CheckSquare,
  FileText,
  Scale,
  ShieldCheck,
  CreditCard,
  DollarSign,
} from 'lucide-react'
import type { Consignment, FinishShipmentStatus, UpdateConsignmentInput } from '@/lib/types'

export default function AdminDashboardPage() {
  const router = useRouter()
  const [shipments, setShipments] = useState<Consignment[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusTab, setStatusTab] = useState<string>('all')
  const [metrics, setMetrics] = useState<any>(null)

  // Status Update Modal State
  const [editingShipment, setEditingShipment] = useState<Consignment | null>(null)
  const [updateStatus, setUpdateStatus] = useState<string>('')
  const [updateLocation, setUpdateLocation] = useState<string>('')
  const [updateDescription, setUpdateDescription] = useState<string>('')
  const [isUpdating, setIsUpdating] = useState(false)

  const fetchData = async () => {
    setLoading(true)
    try {
      const [shipmentsRes, metricsRes] = await Promise.all([
        fetch('/api/shipments?pageSize=100'),
        fetch('/api/shipments/metrics'),
      ])

      const shipmentsJson = await shipmentsRes.json()
      const metricsJson = await metricsRes.json()

      if (shipmentsJson.data) {
        setShipments(shipmentsJson.data)
      }
      if (metricsJson.data) {
        setMetrics(metricsJson.data)
      }
    } catch (err) {
      console.error('Failed to load admin data:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const filteredShipments = useMemo(() => {
    return shipments.filter((item) => {
      const q = searchQuery.toLowerCase().trim()
      const matchesSearch =
        !q ||
        item.trackingNumber.toLowerCase().includes(q) ||
        item.sender.name.toLowerCase().includes(q) ||
        item.receiver.name.toLowerCase().includes(q) ||
        item.package.description.toLowerCase().includes(q)

      const status = item.shipment_status || item.status
      let matchesTab = true
      if (statusTab === 'PENDING_VERIFICATION') {
        matchesTab = status === 'AWAITING_VERIFICATION'
      } else if (statusTab === 'NEEDS_PAYMENT') {
        matchesTab = status === 'AWAITING_PAYMENT' || status === 'AWAITING_ADDITIONAL_PAYMENT'
      } else if (statusTab === 'APPROVED') {
        matchesTab = status === 'APPROVED'
      } else if (statusTab === 'IN_TRANSIT') {
        matchesTab = status === 'IN_TRANSIT' || status === 'in_transit' || status === 'out_for_delivery'
      } else if (statusTab === 'DELIVERED') {
        matchesTab = status === 'DELIVERED' || status === 'delivered'
      }

      return matchesSearch && matchesTab
    })
  }, [shipments, searchQuery, statusTab])

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingShipment) return

    setIsUpdating(true)
    try {
      const payload: UpdateConsignmentInput = {
        shipment_status: updateStatus as FinishShipmentStatus,
        status: updateStatus as any,
        currentLocation: updateLocation.trim(),
        statusHistoryEntry: updateDescription.trim() ? {
          status: updateStatus as any,
          location: updateLocation.trim(),
          description: updateDescription.trim(),
        } : undefined,
      }

      const res = await fetch(`/api/shipments/${editingShipment.trackingNumber}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await res.json()
      if (data.data) {
        setEditingShipment(null)
        await fetchData()
      } else {
        alert(data.error || 'Update failed')
      }
    } catch (err) {
      alert('Status update error')
    } finally {
      setIsUpdating(false)
    }
  }

  const handleDeleteShipment = async (tracking: string) => {
    if (!confirm(`Are you sure you want to delete consignment ${tracking}?`)) return
    try {
      const res = await fetch(`/api/shipments/${tracking}`, { method: 'DELETE' })
      if (res.ok) {
        await fetchData()
      }
    } catch (err) {
      alert('Delete failed')
    }
  }

  return (
    <div className="min-h-screen bg-zinc-100 flex flex-col font-sans">
      
      {/* Top Operations Bar */}
      <header className="bg-zinc-900 text-white border-b-4 border-[var(--fl-orange)] sticky top-0 z-40 px-4 sm:px-8 py-3.5 shadow-md">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2">
              <span className="font-black text-sm text-[var(--fl-orange)] tracking-wider">
                FINISH LOGISTICS
              </span>
              <span className="text-zinc-500 font-mono text-xs">/</span>
              <span className="text-xs font-bold text-zinc-300">Operations Control Center</span>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchData}
              className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-zinc-200 rounded-lg flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Sync</span>
            </button>
            <Link
              href="/shipments/new"
              className="px-3.5 py-1.5 bg-[var(--fl-orange)] hover:bg-[var(--fl-orange-dark)] text-xs font-bold text-white rounded-lg flex items-center gap-1.5 shadow-sm"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>New Consignment</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-8 sm:px-6 lg:px-8 space-y-8">
        
        {/* Metric Cards Banner */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 sm:gap-4">
          <div className="bg-white border border-zinc-200 rounded-xl p-4 shadow-sm">
            <p className="text-[11px] font-bold text-zinc-500 uppercase">Total Shipments</p>
            <p className="text-2xl font-black text-zinc-900 mt-1">
              {metrics?.totalShipments ?? shipments.length}
            </p>
          </div>

          <div className="bg-white border border-amber-300 rounded-xl p-4 shadow-sm bg-amber-50/40">
            <p className="text-[11px] font-bold text-amber-900 uppercase flex items-center gap-1">
              <Scale className="w-3.5 h-3.5 text-amber-700" />
              <span>Pending Verification</span>
            </p>
            <p className="text-2xl font-black text-amber-900 mt-1">
              {metrics?.pendingVerification ?? shipments.filter(s => s.shipment_status === 'AWAITING_VERIFICATION').length}
            </p>
          </div>

          <div className="bg-white border border-red-200 rounded-xl p-4 shadow-sm bg-red-50/40">
            <p className="text-[11px] font-bold text-[var(--fl-orange)] uppercase flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5 text-[var(--fl-orange)]" />
              <span>Awaiting Payment</span>
            </p>
            <p className="text-2xl font-black text-[var(--fl-orange)] mt-1">
              {metrics?.awaitingPayment ?? shipments.filter(s => s.shipment_status === 'AWAITING_PAYMENT' || s.shipment_status === 'AWAITING_ADDITIONAL_PAYMENT').length}
            </p>
          </div>

          <div className="bg-white border border-blue-200 rounded-xl p-4 shadow-sm">
            <p className="text-[11px] font-bold text-blue-900 uppercase">Weight Adjustments</p>
            <p className="text-2xl font-black text-blue-900 mt-1">
              {metrics?.weightAdjustments ?? shipments.filter(s => s.verified_weight_kg && s.verified_weight_kg !== s.declared_weight_kg).length}
            </p>
          </div>

          <div className="bg-white border border-emerald-200 rounded-xl p-4 shadow-sm col-span-2 sm:col-span-1">
            <p className="text-[11px] font-bold text-emerald-900 uppercase">Ready for Dispatch</p>
            <p className="text-2xl font-black text-emerald-900 mt-1">
              {metrics?.readyForDispatch ?? shipments.filter(s => s.shipment_status === 'APPROVED').length}
            </p>
          </div>
        </div>

        {/* Triage Tabs & Search Bar */}
        <div className="bg-white border border-zinc-200 rounded-xl p-4 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
            
            {/* Filter Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 text-xs font-bold">
              <button
                type="button"
                onClick={() => setStatusTab('all')}
                className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-all ${
                  statusTab === 'all' ? 'bg-zinc-900 text-white' : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                }`}
              >
                All Consignments
              </button>
              <button
                type="button"
                onClick={() => setStatusTab('PENDING_VERIFICATION')}
                className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-all flex items-center gap-1.5 ${
                  statusTab === 'PENDING_VERIFICATION' ? 'bg-amber-700 text-white' : 'bg-amber-50 text-amber-900 hover:bg-amber-100'
                }`}
              >
                <Scale className="w-3.5 h-3.5" />
                <span>Verification Queue</span>
              </button>
              <button
                type="button"
                onClick={() => setStatusTab('NEEDS_PAYMENT')}
                className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-all ${
                  statusTab === 'NEEDS_PAYMENT' ? 'bg-[var(--fl-orange)] text-white' : 'bg-red-50 text-[var(--fl-orange)] hover:bg-red-100'
                }`}
              >
                Payment / Surcharge
              </button>
              <button
                type="button"
                onClick={() => setStatusTab('APPROVED')}
                className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-all ${
                  statusTab === 'APPROVED' ? 'bg-emerald-700 text-white' : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                }`}
              >
                Approved Dispatch
              </button>
              <button
                type="button"
                onClick={() => setStatusTab('IN_TRANSIT')}
                className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-all ${
                  statusTab === 'IN_TRANSIT' ? 'bg-blue-700 text-white' : 'bg-blue-50 text-blue-800 hover:bg-blue-100'
                }`}
              >
                In Transit
              </button>
            </div>

            {/* Search Input */}
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-zinc-400" />
              <input
                type="text"
                placeholder="Search AWB, Shipper, Receiver..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 bg-zinc-50 border border-zinc-300 rounded-lg text-xs text-zinc-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--fl-orange)]"
              />
            </div>

          </div>
        </div>

        {/* Master Operations Table */}
        <div className="bg-white border border-zinc-200 rounded-xl shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-zinc-500">
              <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-[var(--fl-orange)]" />
              <p className="text-xs font-bold">Synchronizing active waybill records...</p>
            </div>
          ) : filteredShipments.length === 0 ? (
            <div className="p-12 text-center text-zinc-500">
              <Package className="w-8 h-8 mx-auto mb-2 text-zinc-300" />
              <p className="text-sm font-bold text-zinc-800">No consignments found in this view</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500 font-bold uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="px-4 py-3">Waybill AWB</th>
                    <th className="px-4 py-3">Shipper / Origin</th>
                    <th className="px-4 py-3">Consignee / Dest</th>
                    <th className="px-4 py-3">Weight (Decl vs Ver)</th>
                    <th className="px-4 py-3">Invoice & Balance</th>
                    <th className="px-4 py-3">Current Status</th>
                    <th className="px-4 py-3 text-right">Operational Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 text-zinc-800 font-medium">
                  {filteredShipments.map((s) => {
                    const status = s.shipment_status || s.status
                    const declaredWeight = s.declared_weight_kg || s.package.weight
                    const verifiedWeight = s.verified_weight_kg
                    const isPendingVerification = status === 'AWAITING_VERIFICATION'

                    return (
                      <tr key={s.id || s.trackingNumber} className="hover:bg-zinc-50/80 transition-colors">
                        <td className="px-4 py-3.5">
                          <span className="font-mono font-black text-[var(--fl-orange)]">
                            {s.trackingNumber}
                          </span>
                          <p className="text-[10px] text-zinc-400 mt-0.5">
                            {new Date(s.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
                          </p>
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="font-bold text-zinc-900">{s.sender.name}</p>
                          <p className="text-[11px] text-zinc-500">{s.sender.city}, {s.sender.country}</p>
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="font-bold text-zinc-900">{s.receiver.name}</p>
                          <p className="text-[11px] text-zinc-500">{s.receiver.city}, {s.receiver.country}</p>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-1.5">
                            <span className="text-zinc-600">Decl: {declaredWeight} kg</span>
                            <span className="text-zinc-300">&bull;</span>
                            {verifiedWeight ? (
                              <span className="font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                                Ver: {verifiedWeight} kg
                              </span>
                            ) : (
                              <span className="font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200 text-[10px]">
                                Unverified
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="font-bold text-zinc-900">
                            â‚¦{(s.price_final || s.price_estimated || 0).toLocaleString()}
                          </p>
                          {(s.balance_due || 0) > 0 ? (
                            <p className="text-[11px] font-bold text-[var(--fl-orange)]">
                              Due: â‚¦{(s.balance_due || 0).toLocaleString()}
                            </p>
                          ) : (
                            <p className="text-[10px] font-bold text-emerald-700">Settled / Paid</p>
                          )}
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                              isPendingVerification
                                ? 'bg-amber-100 text-amber-900 border border-amber-300'
                                : status === 'AWAITING_ADDITIONAL_PAYMENT'
                                ? 'bg-red-100 text-[var(--fl-orange)] border border-red-300'
                                : status === 'APPROVED'
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                : 'bg-zinc-100 text-zinc-800'
                            }`}
                          >
                            {status}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-right space-x-2">
                          {/* Scale Verification Button */}
                          <Link
                            href={`/admin/shipments/${s.trackingNumber}`}
                            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors shadow-xs ${
                              isPendingVerification
                                ? 'bg-[var(--fl-orange)] text-white hover:bg-[var(--fl-orange-dark)]'
                                : 'bg-zinc-900 text-white hover:bg-black'
                            }`}
                          >
                            <Scale className="w-3.5 h-3.5" />
                            <span>{isPendingVerification ? 'Verify Scale Weight' : 'Terminal View'}</span>
                          </Link>

                          {/* Quick Edit Status */}
                          <button
                            onClick={() => {
                              setEditingShipment(s)
                              setUpdateStatus(s.shipment_status || s.status)
                              setUpdateLocation(s.currentLocation)
                              setUpdateDescription('')
                            }}
                            className="p-1.5 text-zinc-500 hover:text-zinc-900 bg-zinc-100 hover:bg-zinc-200 rounded-lg transition-colors"
                            title="Update Tracking Milestone"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>

                          {/* Delete */}
                          <button
                            onClick={() => handleDeleteShipment(s.trackingNumber)}
                            className="p-1.5 text-zinc-400 hover:text-red-600 bg-zinc-100 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete Consignment"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </main>

      {/* Update Tracking Milestone Modal */}
      {editingShipment && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-zinc-200">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100 mb-4">
              <div>
                <h3 className="font-black text-sm text-zinc-900">Update Tracking Milestone</h3>
                <p className="text-xs text-zinc-500 font-mono">{editingShipment.trackingNumber}</p>
              </div>
              <button
                onClick={() => setEditingShipment(null)}
                className="text-zinc-400 hover:text-zinc-700 text-xs font-bold"
              >
                âœ•
              </button>
            </div>

            <form onSubmit={handleUpdateStatus} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-zinc-700 mb-1">Select Status Milestone</label>
                <select
                  value={updateStatus}
                  onChange={(e) => setUpdateStatus(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-50 border border-zinc-300 rounded-lg text-xs"
                >
                  <option value="AWAITING_VERIFICATION">AWAITING_VERIFICATION (Intake Scale Pending)</option>
                  <option value="VERIFIED">VERIFIED (Weight Verified, Ready for Billing)</option>
                  <option value="AWAITING_PAYMENT">AWAITING_PAYMENT (Invoice Pending)</option>
                  <option value="AWAITING_ADDITIONAL_PAYMENT">AWAITING_ADDITIONAL_PAYMENT (Surcharge Due)</option>
                  <option value="APPROVED">APPROVED (Authorized for Line-Haul Dispatch)</option>
                  <option value="IN_TRANSIT">IN_TRANSIT (In Flight / Corridor Transport)</option>
                  <option value="OUT_FOR_DELIVERY">OUT_FOR_DELIVERY (Courier Van Dispatched)</option>
                  <option value="DELIVERED">DELIVERED (Signed & Completed)</option>
                  <option value="EXCEPTION">EXCEPTION (Customs / Address Hold)</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-zinc-700 mb-1">Current Facility Location</label>
                <input
                  type="text"
                  required
                  value={updateLocation}
                  onChange={(e) => setUpdateLocation(e.target.value)}
                  placeholder="e.g. Finish Logistics Lekki Intake Hub"
                  className="w-full px-3 py-2 bg-zinc-50 border border-zinc-300 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="block font-bold text-zinc-700 mb-1">Public Activity Description</label>
                <textarea
                  rows={3}
                  value={updateDescription}
                  onChange={(e) => setUpdateDescription(e.target.value)}
                  placeholder="e.g. Consignment processed through international customs and cleared for regional delivery."
                  className="w-full px-3 py-2 bg-zinc-50 border border-zinc-300 rounded-lg text-xs"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingShipment(null)}
                  className="px-4 py-2 bg-zinc-100 text-zinc-700 font-bold rounded-lg hover:bg-zinc-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUpdating}
                  className="px-5 py-2 bg-[var(--fl-orange)] text-white font-bold rounded-lg hover:bg-[var(--fl-orange-dark)] disabled:opacity-50"
                >
                  {isUpdating ? 'Recording Milestone...' : 'Save Milestone'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  )
}

