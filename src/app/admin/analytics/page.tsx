'use client'

import React, { useMemo } from 'react'
import { Package, Truck, CheckCircle, AlertTriangle, TrendingUp, Globe, Clock } from 'lucide-react'
import { useShipments } from '@/contexts/ShipmentContext'
import type { ShipmentStatus } from '@/lib/types'
import { SHIPMENT_STATUSES, STATUS_ORDER } from '@/lib/constants'

const STATUS_COLORS: Record<ShipmentStatus, string> = {
  // Finish Logistics Core Freight Statuses
  AWAITING_VERIFICATION:       'bg-amber-500',
  VERIFIED:                    'bg-sky-500',
  AWAITING_PAYMENT:            'bg-amber-600',
  AWAITING_ADDITIONAL_PAYMENT: 'bg-orange-500',
  AWAITING_PAYMENT_VERIFICATION: 'bg-amber-700',
  APPROVED:                    'bg-emerald-600',
  IN_TRANSIT:                  'bg-blue-600',
  OUT_FOR_DELIVERY:            'bg-purple-600',
  DELIVERED:                   'bg-green-500',
  CANCELLED:                   'bg-gray-400',
  EXCEPTION:                   'bg-red-600',

  // Legacy Statuses
  created:            'bg-blue-400',
  picked_up:          'bg-blue-500',
  sorted_at_facility: 'bg-finish-yellow-dark',
  in_transit:         'bg-finish-yellow',
  out_for_delivery:   'bg-orange-400',
  delivered:          'bg-green-500',
  exception:          'bg-finish-red',
  returned:           'bg-gray-400',
}

export default function AnalyticsPage() {
  const { shipments, loading } = useShipments()

  const stats = useMemo(() => {
    if (!shipments.length) return null
    const byStatus: Record<string, number> = {}
    let totalWeight = 0
    let totalValue = 0
    const countries = new Set<string>()

    shipments.forEach(s => {
      byStatus[s.status] = (byStatus[s.status] || 0) + 1
      totalWeight += s.package.weight
      totalValue += s.package.value
      countries.add(s.sender.country)
      countries.add(s.receiver.country)
    })

    const deliveredCount = byStatus['delivered'] || 0
    const successRate = shipments.length > 0 ? Math.round((deliveredCount / shipments.length) * 100) : 0

    return { byStatus, totalWeight, totalValue, countries: countries.size, successRate }
  }, [shipments])

  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-24 rounded-finish" />)}
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* KPI row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Shipments',     value: shipments.length,                   icon: Package,       color: 'bg-finish-charcoal' },
          { label: 'Delivery Rate',       value: `${stats?.successRate ?? 0}%`,       icon: TrendingUp,    color: 'bg-green-500' },
          { label: 'Countries Served',    value: stats?.countries ?? 0,               icon: Globe,         color: 'bg-finish-red' },
          { label: 'Total Weight (kg)',   value: `${stats?.totalWeight?.toFixed(1) ?? 0}`, icon: Package, color: 'bg-finish-charcoal' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-white border border-finish-gray-light rounded-finish p-5 shadow-finish">
            <div className={`w-9 h-9 ${color} rounded-finish flex items-center justify-center mb-3`}>
              <Icon className="w-4.5 h-4.5 text-white" />
            </div>
            <p className="text-2xl font-black text-finish-charcoal">{value}</p>
            <p className="text-xs text-finish-gray font-medium mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Status breakdown */}
      <div className="bg-white border border-finish-gray-light rounded-finish shadow-finish overflow-hidden">
        <div className="px-5 py-4 border-b border-finish-gray-light bg-finish-gray-pale">
          <h2 className="font-black text-finish-charcoal text-base">Shipment Status Breakdown</h2>
          <p className="text-xs text-finish-gray mt-0.5">{shipments.length} total active consignments</p>
        </div>
        <div className="p-5 space-y-4">
          {STATUS_ORDER.map(status => {
            const count = stats?.byStatus?.[status] ?? 0
            const pct = shipments.length > 0 ? (count / shipments.length) * 100 : 0
            const barColor = STATUS_COLORS[status]
            return (
              <div key={status}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-semibold text-finish-charcoal">
                    {SHIPMENT_STATUSES[status]?.label ?? status}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-finish-charcoal">{count}</span>
                    <span className="text-xs text-finish-gray">({Math.round(pct)}%)</span>
                  </div>
                </div>
                <div className="h-2 bg-finish-gray-light rounded-full overflow-hidden">
                  <div
                    className={`h-full ${barColor} rounded-full transition-all duration-700`}
                    style={{ width: `${pct}%` }}
                    role="progressbar"
                    aria-valuenow={Math.round(pct)}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Value breakdown */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white border border-finish-gray-light rounded-finish shadow-finish p-5">
          <h2 className="font-black text-finish-charcoal text-base mb-4">Financial Overview</h2>
          <div className="space-y-4">
            <div className="bg-finish-yellow-light border border-finish-yellow-dark rounded-finish p-4">
              <p className="text-xs font-bold text-finish-charcoal uppercase tracking-wider">Total Declared Value</p>
              <p className="text-2xl font-black text-finish-charcoal mt-1">${stats?.totalValue?.toLocaleString() ?? 0}</p>
              <p className="text-xs text-finish-gray mt-0.5">Across all active shipments</p>
            </div>
            <div className="bg-finish-red-light border border-red-200 rounded-finish p-4">
              <p className="text-xs font-bold text-finish-red uppercase tracking-wider">Exception Rate</p>
              <p className="text-2xl font-black text-finish-red mt-1">
                {shipments.length > 0
                  ? Math.round(((stats?.byStatus?.exception ?? 0) / shipments.length) * 100)
                  : 0}%
              </p>
              <p className="text-xs text-finish-gray mt-0.5">{stats?.byStatus?.exception ?? 0} exception(s) logged</p>
            </div>
          </div>
        </div>

        {/* Dynamic SVG Bar Chart */}
        <div className="bg-white border border-finish-gray-light rounded-finish shadow-finish p-5">
          <h2 className="font-black text-finish-charcoal text-base">Logistics Volumetric Capacity</h2>
          <p className="text-[10px] text-finish-gray font-bold uppercase tracking-wider mb-4">Real-time distributed volume by status</p>
          
          <div className="w-full flex justify-center">
            <svg viewBox="0 0 360 200" className="w-full max-w-[280px] h-auto font-sans">
              <line x1="30" y1="20" x2="340" y2="20" stroke="#f3f4f6" strokeWidth="1" />
              <line x1="30" y1="60" x2="340" y2="60" stroke="#f3f4f6" strokeWidth="1" />
              <line x1="30" y1="100" x2="340" y2="100" stroke="#f3f4f6" strokeWidth="1" />
              <line x1="30" y1="140" x2="340" y2="140" stroke="#f3f4f6" strokeWidth="1" />
              <line x1="30" y1="160" x2="340" y2="160" stroke="#e5e7eb" strokeWidth="1.5" />
              
              {(() => {
                const statuses = ['created', 'in_transit', 'delivered', 'exception']
                const colors = ['#60a5fa', '#eab308', '#22c55e', '#d40000']
                const maxVal = Math.max(...statuses.map(s => stats?.byStatus?.[s] || 0), 1)
                
                return statuses.map((status, index) => {
                  const val = stats?.byStatus?.[status] || 0
                  const barHeight = (val / maxVal) * 120
                  const x = 50 + index * 75
                  const y = 160 - barHeight
                  
                  return (
                    <g key={status}>
                      <rect
                        x={x}
                        y={y}
                        width="30"
                        height={barHeight}
                        fill={colors[index]}
                        rx="2"
                        className="transition-all duration-300 hover:opacity-80"
                      />
                      <text
                        x={x + 15}
                        y={y - 6}
                        textAnchor="middle"
                        fontSize="9"
                        fontWeight="bold"
                        fill="#1a1a1a"
                      >
                        {val}
                      </text>
                      <text
                        x={x + 15}
                        y="176"
                        textAnchor="middle"
                        fontSize="8"
                        fontWeight="bold"
                        fill="#666666"
                        className="uppercase"
                      >
                        {status === 'in_transit' ? 'Transit' : status}
                      </text>
                    </g>
                  )
                })
              })()}
            </svg>
          </div>
        </div>
      </div>
    </div>
  )
}
