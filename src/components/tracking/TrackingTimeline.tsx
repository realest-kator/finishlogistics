'use client'

import React from 'react'
import { twMerge } from 'tailwind-merge'
import {
  Package,
  Truck,
  Warehouse,
  Navigation,
  CheckCircle,
  AlertTriangle,
  RotateCcw,
  Scale,
  ShieldCheck,
  CreditCard,
  CheckCircle2,
  XCircle,
  Clock,
} from 'lucide-react'
import { SHIPMENT_STATUSES, STATUS_ORDER } from '@/lib/constants'
import type { Consignment, ShipmentStatus } from '@/lib/types'
import { formatStatusLabel } from '@/lib/formatters'

const statusIcons: Record<ShipmentStatus, React.ElementType> = {
  // Finish Logistics Core Statuses
  AWAITING_VERIFICATION: Scale,
  VERIFIED: ShieldCheck,
  AWAITING_PAYMENT: CreditCard,
  AWAITING_ADDITIONAL_PAYMENT: AlertTriangle,
  AWAITING_PAYMENT_VERIFICATION: Clock,
  APPROVED: CheckCircle2,
  IN_TRANSIT: Truck,
  OUT_FOR_DELIVERY: Navigation,
  DELIVERED: CheckCircle,
  CANCELLED: XCircle,
  EXCEPTION: AlertTriangle,

  // Legacy Statuses
  created: Package,
  picked_up: Truck,
  sorted_at_facility: Warehouse,
  in_transit: Truck,
  out_for_delivery: Navigation,
  delivered: CheckCircle,
  exception: AlertTriangle,
  returned: RotateCcw,
}

interface TrackingTimelineProps {
  consignment: Consignment
}

export function TrackingTimeline({ consignment }: TrackingTimelineProps) {
  const statusHistory = [...consignment.statusHistory].sort(
    (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  )

  const currentStatusIndex = STATUS_ORDER.indexOf(consignment.status)
  const totalSteps = STATUS_ORDER.filter(s => s !== 'exception' && s !== 'returned').length

  return (
    <div className="space-y-6" role="timeline" aria-label="Shipment tracking timeline">
      <div className="relative">
        <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-logistics-slate-200" aria-hidden="true" />
        <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-logistics-accent-500" style={{ height: `${(currentStatusIndex / (totalSteps - 1)) * 100}%` }} aria-hidden="true" />

        {statusHistory.map((entry, index) => {
          const statusConfig = SHIPMENT_STATUSES[entry.status]
          const isCurrent = entry.status === consignment.status
          const isCompleted = STATUS_ORDER.indexOf(entry.status) < currentStatusIndex
          const Icon = statusIcons[entry.status] || Package
          const stepNumber = STATUS_ORDER.indexOf(entry.status) + 1

          return (
            <div key={entry.id} className="relative flex gap-4 animate-slide-up" style={{ animationDelay: `${index * 100}ms` }}>
              <div className={twMerge(
                'relative flex-shrink-0 w-16 h-16 rounded-full flex items-center justify-center z-10 transition-all duration-300',
                isCurrent
                  ? 'bg-logistics-accent-500 text-white ring-4 ring-logistics-accent-500/20'
                  : isCompleted
                  ? 'bg-logistics-success-500 text-white'
                  : 'bg-logistics-slate-100 text-logistics-slate-400'
              )}>
                <Icon className="w-7 h-7" aria-hidden="true" />
              </div>

              <div className="flex-1 min-w-0 pt-1">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className={twMerge(
                      'font-semibold text-logistics-slate-900',
                      isCurrent && 'text-logistics-accent-600'
                    )}>
                      {statusConfig?.label || formatStatusLabel(entry.status)}
                    </h3>
                    <p className="text-sm text-logistics-slate-500 mt-0.5">{entry.description}</p>
                  </div>
                  <time className="text-sm text-logistics-slate-500 whitespace-nowrap" dateTime={entry.timestamp}>
                    {new Date(entry.timestamp).toLocaleString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </time>
                </div>

                <p className="mt-1 text-sm text-logistics-slate-600 flex items-center gap-1">
                  <span className="font-medium text-logistics-slate-700">{entry.location}</span>
                </p>

                {entry.estimatedDelivery && (
                  <p className="mt-2 text-sm text-logistics-accent-600 flex items-center gap-1.5">
                    <span className="font-medium">Estimated delivery:</span>
                    <time dateTime={entry.estimatedDelivery}>
                      {new Date(entry.estimatedDelivery).toLocaleString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </time>
                  </p>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {consignment.status === 'delivered' && consignment.actualDelivery && (
        <div className="mt-6 p-4 bg-logistics-success-50 border border-logistics-success-200 rounded-xl animate-slide-up">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-logistics-success-100 flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-logistics-success-600" aria-hidden="true" />
            </div>
            <div>
              <h4 className="font-semibold text-logistics-success-800">Delivered Successfully</h4>
              <p className="text-sm text-logistics-success-700 mt-0.5">
                Delivered on {new Date(consignment.actualDelivery).toLocaleString('en-US', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}