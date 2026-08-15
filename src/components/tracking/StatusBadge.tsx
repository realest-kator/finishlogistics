'use client'

import React from 'react'
import { twMerge } from 'tailwind-merge'
import { STATUS_ORDER } from '@/lib/constants'
import type { ShipmentStatus } from '@/lib/types'
import { Badge } from '@/components/ui/Badge'
import { formatStatusLabel, getStatusBadgeStyle } from '@/lib/formatters'

interface StatusBadgeProps {
  status: ShipmentStatus | string
  size?: 'sm' | 'md' | 'lg'
  showIcon?: boolean
}

// Map status to Badge variant using the same semantic rules as getStatusBadgeStyle
function variantFromStatus(status: string): 'default' | 'success' | 'warning' | 'danger' | 'info' {
  const n = status.toUpperCase()
  if (n === 'DELIVERED' || n === 'PAYMENT_CONFIRMED' || n === 'APPROVED' || n === 'VERIFIED') return 'success'
  if (
    n === 'AWAITING_PAYMENT' || n === 'APPROVED_AWAITING_PAYMENT' ||
    n === 'AWAITING_ADDITIONAL_PAYMENT' || n === 'AWAITING_VERIFICATION' ||
    n === 'PENDING_APPROVAL' || n === 'CREATED'
  ) return 'warning'
  if (n === 'IN_TRANSIT' || n === 'OUT_FOR_DELIVERY' || n === 'PROCESSING' || n === 'SORTED_AT_FACILITY' || n === 'PICKED_UP') return 'info'
  if (n === 'CANCELLED' || n === 'EXCEPTION' || n === 'RETURNED') return 'danger'
  return 'default'
}

export function StatusBadge({ status, size = 'md', showIcon = true }: StatusBadgeProps) {
  const variant = variantFromStatus(status)
  const label = formatStatusLabel(status)

  return (
    <Badge variant={variant} size={size} dot={showIcon}>
      {label}
    </Badge>
  )
}

export function StatusBadgeWithProgress({ status, className }: { status: ShipmentStatus | string; className?: string }) {
  const variant = variantFromStatus(status)
  const label = formatStatusLabel(status)
  const progress = (STATUS_ORDER.indexOf(status as ShipmentStatus) + 1) / (STATUS_ORDER.filter(s => s !== 'exception' && s !== 'returned').length) * 100

  return (
    <div className={twMerge('inline-flex items-center gap-2', className)}>
      <Badge variant={variant} size="md" dot>
        {label}
      </Badge>
      <div className="hidden sm:block w-24 h-1.5 bg-logistics-slate-200 rounded-full overflow-hidden">
        <div
          className={twMerge(
            'h-full rounded-full transition-all duration-500',
            variant === 'success' && 'bg-logistics-success-500',
            variant === 'warning' && 'bg-logistics-warning-500',
            variant === 'info' && 'bg-logistics-accent-500',
            variant === 'default' && 'bg-logistics-navy-500',
            variant === 'danger' && 'bg-red-500'
          )}
          style={{ width: `${progress}%` }}
          role="progressbar"
          aria-valuenow={Math.round(progress)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${label} progress`}
        />
      </div>
    </div>
  )
}