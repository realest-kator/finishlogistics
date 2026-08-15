'use client'

import React, { useState, useEffect, useMemo, useCallback } from 'react'
import Link from 'next/link'
import {
  Truck,
  Package,
  MapPin,
  Clock,
  CheckCircle,
  AlertTriangle,
  RefreshCw,
  Search,
  PlusCircle,
  ArrowLeft,
  ChevronRight,
  ShieldCheck,
  Send,
  Calendar,
  Layers,
  History,
  FileText,
  Navigation,
  Globe,
  Radio,
  CheckCircle2,
  Filter,
} from 'lucide-react'
import type { Consignment, FinishShipmentStatus } from '@/lib/types'

const HUB_SUGGESTIONS = [
  'Finish Central Departure Hub, Lagos',
  'Murtala Muhammed International Airport Air Cargo Terminal',
  'Finish Northern Regional Sorting Center, Abuja',
  'Port Harcourt Line-Haul Transit Facility',
  'Kano Freight Distribution Center',
  'Ibadan Logistics Depot',
  'Enugu Regional Dispatch Depot',
  'Heathrow Cargo Logistics Hub, London (UK)',
  'JFK International Air Cargo Gateway, New York (US)',
]

const STATUS_OPTIONS: { value: FinishShipmentStatus; label: string; description: string }[] = [
  { value: 'IN_TRANSIT', label: 'IN TRANSIT', description: 'Package is moving along line-haul corridor or air cargo flight' },
  { value: 'OUT_FOR_DELIVERY', label: 'OUT FOR DELIVERY', description: 'Package is on courier van for final destination drop-off' },
  { value: 'DELIVERED', label: 'DELIVERED', description: 'Package has been signed and delivered to consignee' },
  { value: 'APPROVED', label: 'APPROVED (AT HUB)', description: 'Package approved & queued in sorting bay for dispatch' },
  { value: 'EXCEPTION', label: 'EXCEPTION / HOLD', description: 'Customs inspection, address clarification, or delay hold' },
]

export default function AdminTrackingConsolePage() {
  const [shipments, setShipments] = useState<Consignment[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterTab, setFilterTab] = useState<'ACTIVE' | 'IN_TRANSIT' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'ALL'>('ACTIVE')
  
  // Checkpoint Modal State
  const [selectedShipment, setSelectedShipment] = useState<Consignment | null>(null)
  const [checkpointStatus, setCheckpointStatus] = useState<FinishShipmentStatus>('IN_TRANSIT')
  const [checkpointLocation, setCheckpointLocation] = useState('')
  const [checkpointDesc, setCheckpointDesc] = useState('')
  const [estimatedDelivery, setEstimatedDelivery] = useState('')
  const [adminName, setAdminName] = useState('Admin Dispatch Controller')
  const [isSubmittingCheckpoint, setIsSubmittingCheckpoint] = useState(false)
  const [checkpointSuccessMsg, setCheckpointSuccessMsg] = useState<string | null>(null)

  // Quick Approval State
  const [approvingTracking, setApprovingTracking] = useState<string | null>(null)

  const fetchData = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/shipments?pageSize=100')
      const json = await res.json()
      if (json.data) {
        setShipments(json.data)
      }
    } catch (err) {
      console.error('Failed to fetch shipments:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  // Filter Shipments
  const filteredShipments = useMemo(() => {
    return shipments.filter((s) => {
      const q = searchQuery.toLowerCase().trim()
      const status = s.shipment_status || s.status
      const matchesSearch =
        !q ||
        s.trackingNumber.toLowerCase().includes(q) ||
        s.sender.name.toLowerCase().includes(q) ||
        s.receiver.name.toLowerCase().includes(q) ||
        s.currentLocation.toLowerCase().includes(q)

      let matchesTab = true
      if (filterTab === 'ACTIVE') {
        matchesTab = ['APPROVED', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'in_transit', 'out_for_delivery'].includes(status)
      } else if (filterTab === 'IN_TRANSIT') {
        matchesTab = status === 'IN_TRANSIT' || status === 'in_transit'
      } else if (filterTab === 'OUT_FOR_DELIVERY') {
        matchesTab = status === 'OUT_FOR_DELIVERY' || status === 'out_for_delivery'
      } else if (filterTab === 'DELIVERED') {
        matchesTab = status === 'DELIVERED' || status === 'delivered'
      }

      return matchesSearch && matchesTab
    })
  }, [shipments, searchQuery, filterTab])

  // Count pending unapproved consignments
  const pendingConsignments = useMemo(() => {
    return shipments.filter(
      (s) =>
        s.shipment_status === 'AWAITING_VERIFICATION' ||
        s.shipment_status === 'AWAITING_PAYMENT' ||
        s.shipment_status === 'AWAITING_ADDITIONAL_PAYMENT' ||
        s.shipment_status === 'VERIFIED'
    )
  }, [shipments])

  // Open Checkpoint Modal
  const openCheckpointModal = (shipment: Consignment) => {
    setSelectedShipment(shipment)
    setCheckpointStatus(
      shipment.shipment_status === 'APPROVED' ? 'IN_TRANSIT' : shipment.shipment_status || 'IN_TRANSIT'
    )
    setCheckpointLocation(shipment.currentLocation || 'Finish Logistics Central Hub')
    setCheckpointDesc('')
    setEstimatedDelivery(shipment.estimatedDelivery ? shipment.estimatedDelivery.slice(0, 10) : '')
    setCheckpointSuccessMsg(null)
  }

  // Handle Checkpoint Submission
  const handlePostCheckpoint = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedShipment) return

    setIsSubmittingCheckpoint(true)
    try {
      const res = await fetch(`/api/shipments/${selectedShipment.trackingNumber}/checkpoint`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: checkpointStatus,
          location: checkpointLocation.trim(),
          description: checkpointDesc.trim() || `Package status updated to ${checkpointStatus} at ${checkpointLocation.trim()}`,
          estimatedDelivery: estimatedDelivery ? new Date(estimatedDelivery).toISOString() : undefined,
          adminName: adminName.trim(),
        }),
      })

      const json = await res.json()
      if (json.success && json.consignment) {
        setCheckpointSuccessMsg('Checkpoint posted & customer notified via email!')
        // Update local list
        setShipments((prev) =>
          prev.map((s) => (s.trackingNumber === json.consignment.trackingNumber ? json.consignment : s))
        )
        setTimeout(() => {
          setSelectedShipment(null)
          setCheckpointSuccessMsg(null)
        }, 1200)
      } else {
        alert(json.error || 'Failed to post checkpoint')
      }
    } catch (err: any) {
      alert(err?.message || 'Checkpoint network request failed')
    } finally {
      setIsSubmittingCheckpoint(false)
    }
  }

  // Handle Quick Approval
  const handleQuickApprove = async (tracking: string) => {
    setApprovingTracking(tracking)
    try {
      const res = await fetch(`/api/shipments/${tracking}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          adminName: 'Operations Controller',
          notes: 'Consignment approved via Active Tracking Console. Package converted for line-haul dispatch.',
        }),
      })

      const json = await res.json()
      if (json.success && json.consignment) {
        setShipments((prev) =>
          prev.map((s) => (s.trackingNumber === json.consignment.trackingNumber ? json.consignment : s))
        )
      } else {
        alert(json.error || 'Approval failed')
      }
    } catch (err: any) {
      alert('Approval request failed')
    } finally {
      setApprovingTracking(null)
    }
  }

  return (
    <div className="min-h-screen bg-zinc-100 flex flex-col font-sans">
      
      {/* Top Bar */}
      <header className="bg-finish-dark text-white border-b-2 border-finish-orange sticky top-0 z-40 px-4 sm:px-8 py-3.5 shadow-md">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/admin"
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
              title="Return to Dashboard"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-finish-orange tracking-wider">
                  PACKAGE TRACKING CONSOLE
                </span>
                <span className="text-slate-500 font-mono text-xs">/</span>
                <span className="text-xs font-bold text-slate-300">Live Line-Haul & Checkpoints</span>
              </div>
              <h1 className="text-sm sm:text-base font-black text-white tracking-tight flex items-center gap-2">
                <Radio className="w-4 h-4 text-finish-orange animate-pulse" />
                Active Package Tracking & Checkpoint Dispatch
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchData}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 rounded-lg flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            <Link
              href="/shipments/new"
              className="px-3.5 py-1.5 bg-finish-orange hover:bg-finish-orange-dark text-xs font-bold text-white rounded-lg flex items-center gap-1.5 shadow-sm"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>New Consignment</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        
        {/* Quick Triage Banner if unapproved consignments exist */}
        {pendingConsignments.length > 0 && (
          <div className="bg-amber-50 border border-amber-300 rounded-xl p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-amber-200 text-amber-900 flex items-center justify-center font-bold flex-shrink-0">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <div className="text-xs">
                <p className="font-bold text-zinc-900">
                  {pendingConsignments.length} Pending Intake Consignment{pendingConsignments.length > 1 ? 's' : ''} Awaiting Activation
                </p>
                <p className="text-zinc-600 mt-0.5">
                  Submissions convert automatically upon scale verification, full payment, or manual admin approval.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href="/admin"
                className="px-3 py-1.5 bg-amber-700 hover:bg-amber-800 text-white font-bold text-xs rounded-lg transition-colors"
              >
                Go to Verification Hub
              </Link>
            </div>
          </div>
        )}

        {/* Filter Controls & Search */}
        <div className="bg-white border border-zinc-200 rounded-xl p-4 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
            
            {/* Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 text-xs font-bold">
              <button
                type="button"
                onClick={() => setFilterTab('ACTIVE')}
                className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-all flex items-center gap-1.5 ${
                  filterTab === 'ACTIVE' ? 'bg-zinc-900 text-white' : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                }`}
              >
                <Truck className="w-3.5 h-3.5" />
                <span>Active Packages</span>
              </button>
              <button
                type="button"
                onClick={() => setFilterTab('IN_TRANSIT')}
                className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-all flex items-center gap-1.5 ${
                  filterTab === 'IN_TRANSIT' ? 'bg-blue-700 text-white' : 'bg-blue-50 text-blue-800 hover:bg-blue-100'
                }`}
              >
                <span>In Transit ({shipments.filter(s => s.shipment_status === 'IN_TRANSIT').length})</span>
              </button>
              <button
                type="button"
                onClick={() => setFilterTab('OUT_FOR_DELIVERY')}
                className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-all flex items-center gap-1.5 ${
                  filterTab === 'OUT_FOR_DELIVERY' ? 'bg-amber-700 text-white' : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
                }`}
              >
                <span>Out for Delivery ({shipments.filter(s => s.shipment_status === 'OUT_FOR_DELIVERY').length})</span>
              </button>
              <button
                type="button"
                onClick={() => setFilterTab('DELIVERED')}
                className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-all flex items-center gap-1.5 ${
                  filterTab === 'DELIVERED' ? 'bg-emerald-700 text-white' : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                }`}
              >
                <span>Delivered ({shipments.filter(s => s.shipment_status === 'DELIVERED').length})</span>
              </button>
              <button
                type="button"
                onClick={() => setFilterTab('ALL')}
                className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-all ${
                  filterTab === 'ALL' ? 'bg-zinc-800 text-white' : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                }`}
              >
                All Consignments
              </button>
            </div>

            {/* Search Input */}
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-zinc-400" />
              <input
                type="text"
                placeholder="Search AWB, Shipper, Receiver, Location..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 bg-zinc-50 border border-zinc-300 rounded-lg text-xs text-zinc-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-finish-yellow"
              />
            </div>

          </div>
        </div>

        {/* Tracking Records Table */}
        <div className="bg-white border border-zinc-200 rounded-xl shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-zinc-500">
              <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-finish-red" />
              <p className="text-xs font-bold">Loading active tracking network...</p>
            </div>
          ) : filteredShipments.length === 0 ? (
            <div className="p-12 text-center text-zinc-500">
              <Truck className="w-8 h-8 mx-auto mb-2 text-zinc-300" />
              <p className="text-sm font-bold text-zinc-800">No shipments found matching filters</p>
              <p className="text-xs text-zinc-400 mt-1">Approve pending submissions to activate tracking.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500 font-bold uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="px-4 py-3">AWB Tracking #</th>
                    <th className="px-4 py-3">Route (Origin &rarr; Dest)</th>
                    <th className="px-4 py-3">Current Location & Last Activity</th>
                    <th className="px-4 py-3">Package Status</th>
                    <th className="px-4 py-3">Est. Delivery</th>
                    <th className="px-4 py-3 text-right">Checkpoint Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 text-zinc-800 font-medium">
                  {filteredShipments.map((s) => {
                    const status = s.shipment_status || s.status
                    const lastCheckpoint = s.statusHistory?.[s.statusHistory.length - 1]
                    const isPending = ['AWAITING_VERIFICATION', 'AWAITING_PAYMENT', 'AWAITING_ADDITIONAL_PAYMENT', 'VERIFIED'].includes(status)

                    return (
                      <tr key={s.id || s.trackingNumber} className="hover:bg-zinc-50/80 transition-colors">
                        <td className="px-4 py-3.5">
                          <span className="font-mono font-black text-finish-red text-xs">
                            {s.trackingNumber}
                          </span>
                          <p className="text-[10px] text-zinc-400 mt-0.5">
                            {s.package?.description} ({s.verified_weight_kg || s.declared_weight_kg || s.package?.weight} kg)
                          </p>
                        </td>

                        <td className="px-4 py-3.5">
                          <p className="font-bold text-zinc-900">
                            {s.sender.city} &rarr; {s.receiver.city}
                          </p>
                          <p className="text-[10px] text-zinc-500">
                            {s.sender.country} to {s.receiver.country}
                          </p>
                        </td>

                        <td className="px-4 py-3.5 max-w-xs">
                          <div className="flex items-start gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-finish-red flex-shrink-0 mt-0.5" />
                            <div>
                              <p className="font-bold text-zinc-900">{s.currentLocation || 'Line-Haul Departure Bay'}</p>
                              {lastCheckpoint && (
                                <p className="text-[11px] text-zinc-500 line-clamp-1">
                                  {lastCheckpoint.description}
                                </p>
                              )}
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-3.5">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                              status === 'IN_TRANSIT'
                                ? 'bg-blue-100 text-blue-900 border border-blue-300'
                                : status === 'OUT_FOR_DELIVERY'
                                ? 'bg-amber-100 text-amber-900 border border-amber-300'
                                : status === 'DELIVERED'
                                ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                                : status === 'APPROVED'
                                ? 'bg-purple-100 text-purple-900 border border-purple-300'
                                : 'bg-zinc-100 text-zinc-800'
                            }`}
                          >
                            {status}
                          </span>
                        </td>

                        <td className="px-4 py-3.5">
                          <p className="font-bold text-zinc-900">
                            {s.estimatedDelivery
                              ? new Date(s.estimatedDelivery).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })
                              : 'Pending Schedule'}
                          </p>
                          <p className="text-[10px] text-zinc-400">
                            {s.statusHistory?.length || 0} Checkpoints
                          </p>
                        </td>

                        <td className="px-4 py-3.5 text-right space-x-2">
                          {/* If pending, offer Quick Approve & Activate */}
                          {isPending && (
                            <button
                              onClick={() => handleQuickApprove(s.trackingNumber)}
                              disabled={approvingTracking === s.trackingNumber}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold transition-colors shadow-xs disabled:opacity-50"
                              title="Convert and activate shipment into line-haul package network"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>{approvingTracking === s.trackingNumber ? 'Activating...' : 'Approve & Activate'}</span>
                            </button>
                          )}

                          {/* Append Milestone Button */}
                          <button
                            onClick={() => openCheckpointModal(s)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 bg-finish-red hover:bg-red-800 text-white rounded-lg text-xs font-bold transition-colors shadow-xs"
                          >
                            <MapPin className="w-3.5 h-3.5" />
                            <span>Add Checkpoint</span>
                          </button>

                          {/* Public Tracking Link */}
                          <Link
                            href={`/tracking/${s.trackingNumber}`}
                            target="_blank"
                            className="inline-flex items-center p-1.5 text-zinc-500 hover:text-zinc-900 bg-zinc-100 hover:bg-zinc-200 rounded-lg transition-colors"
                            title="Public Customer Tracking View"
                          >
                            <Globe className="w-3.5 h-3.5" />
                          </Link>

                          {/* Scale Terminal Detail */}
                          <Link
                            href={`/admin/shipments/${s.trackingNumber}`}
                            className="inline-flex items-center p-1.5 text-zinc-500 hover:text-zinc-900 bg-zinc-100 hover:bg-zinc-200 rounded-lg transition-colors"
                            title="Detailed Inspection Terminal"
                          >
                            <FileText className="w-3.5 h-3.5" />
                          </Link>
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

      {/* Append Location Checkpoint Milestone Modal */}
      {selectedShipment && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-zinc-200 max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100 mb-4">
              <div>
                <span className="text-[10px] font-mono font-bold text-finish-red uppercase">
                  OPERATIONAL MILESTONE DISPATCH
                </span>
                <h3 className="font-black text-base text-zinc-900">
                  Append Checkpoint: {selectedShipment.trackingNumber}
                </h3>
                <p className="text-xs text-zinc-500">
                  {selectedShipment.sender.city} &rarr; {selectedShipment.receiver.city} ({selectedShipment.receiver.name})
                </p>
              </div>
              <button
                onClick={() => setSelectedShipment(null)}
                className="text-zinc-400 hover:text-zinc-700 text-sm font-bold p-1"
              >
                ✕
              </button>
            </div>

            {checkpointSuccessMsg ? (
              <div className="p-8 text-center bg-emerald-50 border border-emerald-300 rounded-xl my-4">
                <CheckCircle className="w-10 h-10 text-emerald-600 mx-auto mb-2" />
                <p className="text-sm font-bold text-emerald-900">{checkpointSuccessMsg}</p>
              </div>
            ) : (
              <form onSubmit={handlePostCheckpoint} className="space-y-4 text-xs">
                
                {/* Milestone Status */}
                <div>
                  <label className="block font-bold text-zinc-800 mb-1">
                    Shipment Status Milestone <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={checkpointStatus}
                    onChange={(e) => setCheckpointStatus(e.target.value as FinishShipmentStatus)}
                    className="w-full px-3 py-2.5 bg-zinc-50 border border-zinc-300 rounded-lg text-xs font-bold text-zinc-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-finish-red"
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label} - {opt.description}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Current Facility Location */}
                <div>
                  <label className="block font-bold text-zinc-800 mb-1">
                    Facility / Hub / City Location <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={checkpointLocation}
                    onChange={(e) => setCheckpointLocation(e.target.value)}
                    placeholder="e.g. Finish Logistics Central Hub, Lagos"
                    className="w-full px-3 py-2.5 bg-zinc-50 border border-zinc-300 rounded-lg text-xs text-zinc-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-finish-red"
                  />
                  {/* Quick Suggestions Chips */}
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {HUB_SUGGESTIONS.slice(0, 4).map((hub) => (
                      <button
                        key={hub}
                        type="button"
                        onClick={() => setCheckpointLocation(hub)}
                        className="px-2 py-0.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-[10px] rounded font-medium transition-colors"
                      >
                        + {hub.split(',')[0]}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Milestone Activity Description */}
                <div>
                  <label className="block font-bold text-zinc-800 mb-1">
                    Activity Description / Public Tracking Update
                  </label>
                  <textarea
                    rows={3}
                    value={checkpointDesc}
                    onChange={(e) => setCheckpointDesc(e.target.value)}
                    placeholder="e.g. Package arrived at airport sorting hub and prepared for morning line-haul dispatch."
                    className="w-full px-3 py-2 bg-zinc-50 border border-zinc-300 rounded-lg text-xs text-zinc-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-finish-red"
                  />
                </div>

                {/* Estimated Delivery Date */}
                <div>
                  <label className="block font-bold text-zinc-800 mb-1">
                    Updated Estimated Delivery Date
                  </label>
                  <input
                    type="date"
                    value={estimatedDelivery}
                    onChange={(e) => setEstimatedDelivery(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-50 border border-zinc-300 rounded-lg text-xs text-zinc-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-finish-red"
                  />
                </div>

                {/* Admin Controller Name */}
                <div>
                  <label className="block font-bold text-zinc-800 mb-1">
                    Dispatch Controller Staff ID / Name
                  </label>
                  <input
                    type="text"
                    required
                    value={adminName}
                    onChange={(e) => setAdminName(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-50 border border-zinc-300 rounded-lg text-xs text-zinc-900"
                  />
                </div>

                {/* Notification confirmation badge */}
                <div className="bg-zinc-50 border border-zinc-200 rounded-lg p-3 flex items-center gap-2.5 text-zinc-700">
                  <Send className="w-4 h-4 text-finish-red flex-shrink-0" />
                  <p className="text-[11px] leading-tight">
                    Publishing this milestone will <strong>instantly update the public tracking screen</strong> and dispatch an automated email notification to <strong>{selectedShipment.sender.email}</strong>.
                  </p>
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedShipment(null)}
                    className="px-4 py-2 bg-zinc-100 text-zinc-700 font-bold rounded-lg hover:bg-zinc-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingCheckpoint || !checkpointLocation}
                    className="px-5 py-2.5 bg-finish-red text-white font-bold rounded-lg hover:bg-red-800 disabled:opacity-50 flex items-center gap-1.5 shadow-sm"
                  >
                    {isSubmittingCheckpoint ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Publishing & Notifying...</span>
                      </>
                    ) : (
                      <>
                        <MapPin className="w-3.5 h-3.5" />
                        <span>Publish Checkpoint</span>
                      </>
                    )}
                  </button>
                </div>

              </form>
            )}

          </div>
        </div>
      )}

    </div>
  )
}
