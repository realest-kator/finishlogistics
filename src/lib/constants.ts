import type { ShipmentStatus } from './types'

export const SHIPMENT_STATUSES: Record<ShipmentStatus, { label: string; description: string; color: string; bgColor: string; icon: string; order: number }> = {
  // Finish Logistics Core Freight Statuses
  AWAITING_VERIFICATION: {
    label: 'Awaiting Verification',
    description: 'Shipment declared online. Scheduled for physical scale & dimensions inspection',
    color: 'logistics.warning.600',
    bgColor: 'logistics.warning.50',
    icon: 'scale',
    order: 1,
  },
  VERIFIED: {
    label: 'Verified',
    description: 'Physical weight and dimensions confirmed by logistics hub scale',
    color: 'logistics.accent.600',
    bgColor: 'logistics.accent.50',
    icon: 'shield-check',
    order: 2,
  },
  AWAITING_PAYMENT: {
    label: 'Awaiting Payment',
    description: 'Awaiting initial shipping charge payment from consignor',
    color: 'logistics.warning.600',
    bgColor: 'logistics.warning.50',
    icon: 'credit-card',
    order: 3,
  },
  AWAITING_ADDITIONAL_PAYMENT: {
    label: 'Awaiting Price Adjustment',
    description: 'Weight discrepancy detected. Additional balance payment due before dispatch',
    color: 'logistics.warning.700',
    bgColor: 'logistics.warning.100',
    icon: 'alert-circle',
    order: 4,
  },
  AWAITING_PAYMENT_VERIFICATION: {
    label: 'Payment Proof Verification',
    description: 'Bank transfer receipt submitted. Awaiting finance team confirmation',
    color: 'logistics.warning.800',
    bgColor: 'logistics.warning.100',
    icon: 'clock',
    order: 4.5,
  },
  APPROVED: {
    label: 'Approved for Dispatch',
    description: 'Weight verified and full payment settled. Manifest approved for transit',
    color: 'logistics.success.600',
    bgColor: 'logistics.success.50',
    icon: 'check-circle-2',
    order: 5,
  },
  IN_TRANSIT: {
    label: 'In Transit',
    description: 'Consignment is in route via air cargo or ground freight fleet',
    color: 'logistics.accent.500',
    bgColor: 'logistics.accent.100',
    icon: 'truck',
    order: 6,
  },
  OUT_FOR_DELIVERY: {
    label: 'Out for Delivery',
    description: 'Dispatched with regional delivery courier for final destination handover',
    color: 'logistics.warning.500',
    bgColor: 'logistics.warning.100',
    icon: 'navigation',
    order: 7,
  },
  DELIVERED: {
    label: 'Delivered',
    description: 'Package delivered and proof of delivery signed by consignee',
    color: 'logistics.success.600',
    bgColor: 'logistics.success.100',
    icon: 'check-circle',
    order: 8,
  },
  CANCELLED: {
    label: 'Cancelled',
    description: 'Consignment booking cancelled or refunded',
    color: 'logistics.slate.500',
    bgColor: 'logistics.slate.100',
    icon: 'x-circle',
    order: 9,
  },
  EXCEPTION: {
    label: 'Customs / Transit Exception',
    description: 'Customs inspection hold or weather delay encountered',
    color: 'logistics.slate.600',
    bgColor: 'logistics.slate.100',
    icon: 'alert-triangle',
    order: 10,
  },

  // Legacy / Express Compatibility Statuses
  created: {
    label: 'Shipment Created',
    description: 'Order has been placed and is awaiting pickup',
    color: 'logistics.navy.600',
    bgColor: 'logistics.navy.50',
    icon: 'package',
    order: 11,
  },
  picked_up: {
    label: 'Picked Up',
    description: 'Package has been collected from sender',
    color: 'logistics.navy.700',
    bgColor: 'logistics.navy.100',
    icon: 'truck',
    order: 12,
  },
  sorted_at_facility: {
    label: 'Sorted at Facility',
    description: 'Package processed at sorting center',
    color: 'logistics.accent.600',
    bgColor: 'logistics.accent.50',
    icon: 'warehouse',
    order: 13,
  },
  in_transit: {
    label: 'In Transit',
    description: 'Package is on the way to destination',
    color: 'logistics.accent.500',
    bgColor: 'logistics.accent.100',
    icon: 'truck',
    order: 14,
  },
  out_for_delivery: {
    label: 'Out for Delivery',
    description: 'Package is with driver for final delivery',
    color: 'logistics.warning.500',
    bgColor: 'logistics.warning.100',
    icon: 'navigation',
    order: 15,
  },
  delivered: {
    label: 'Delivered',
    description: 'Package has been successfully delivered',
    color: 'logistics.success.600',
    bgColor: 'logistics.success.100',
    icon: 'check-circle',
    order: 16,
  },
  exception: {
    label: 'Delivery Exception',
    description: 'Issue encountered during delivery',
    color: 'logistics.slate.600',
    bgColor: 'logistics.slate.100',
    icon: 'alert-triangle',
    order: 17,
  },
  returned: {
    label: 'Returned to Sender',
    description: 'Package returned to original sender',
    color: 'logistics.slate.500',
    bgColor: 'logistics.slate.100',
    icon: 'rotate-ccw',
    order: 18,
  },
}

export const STATUS_ORDER: ShipmentStatus[] = [
  'AWAITING_VERIFICATION',
  'VERIFIED',
  'AWAITING_PAYMENT',
  'AWAITING_ADDITIONAL_PAYMENT',
  'APPROVED',
  'IN_TRANSIT',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
]


export const ADMIN_CREDENTIALS = {
  email: process.env.ADMIN_EMAIL || 'admin@finishlogistics.com',
  password: process.env.ADMIN_PASSWORD || 'admin123',
}

export const TRACKING_NUMBER_PREFIX = 'CST'
export const TRACKING_NUMBER_FORMAT = /^CST-\d{4}-\d{6}$/

export const PAGE_SIZE = 10
export const DEMO_CONSIGNMENTS_COUNT = 5

export const DATE_FORMATS = {
  display: 'MMM d, yyyy h:mm a',
  dateOnly: 'MMM d, yyyy',
  timeOnly: 'h:mm a',
  iso: "yyyy-MM-dd'T'HH:mm:ss.SSSxxx",
}