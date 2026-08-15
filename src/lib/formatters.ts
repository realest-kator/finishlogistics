/**
 * Centralized Status Formatter & Badge Styling System
 * Translates raw database enum keys into human-readable titles and WCAG compliant badge styles.
 */

export function sanitizeUtf8(text: string | null | undefined): string {
  if (!text) return ''
  return text
    .replace(/â\u0081\u00A6/g, '₦')
    .replace(/â\u0082\u00A6/g, '₦')
    .replace(/â‚₦/g, '₦')
    .replace(/â‚¦/g, '₦')
    .replace(/â‚/g, '₦')
    .replace(/â\u0082/g, '₦')
    .replace(/â€”/g, '—')
    .replace(/â€“/g, '–')
    .replace(/Â/g, '')
    .replace(/\u00A0/g, ' ')
}

export function formatCurrency(amount: number | null | undefined): string {
  const val = Number(amount) || 0
  return `₦${val.toLocaleString()}`
}

export const STATUS_LABEL_MAP: Record<string, string> = {
  // Database Enums & Legacy Keys
  PENDING_APPROVAL: 'Pending Review',
  created: 'Pending Review',
  AWAITING_VERIFICATION: 'Awaiting Verification',
  VERIFIED: 'Verified & Inspected',
  AWAITING_PAYMENT: 'Awaiting Payment',
  APPROVED_AWAITING_PAYMENT: 'Awaiting Payment',
  AWAITING_ADDITIONAL_PAYMENT: 'Additional Payment Required',
  AWAITING_PAYMENT_VERIFICATION: 'Payment Proof Submitted (Awaiting Verification)',
  PAYMENT_CONFIRMED: 'Payment Confirmed',
  PAID: 'Paid in Full',
  PARTIALLY_PAID: 'Partially Paid',
  APPROVED: 'Approved for Export',
  PROCESSING: 'Processing Shipment',
  sorted_at_facility: 'Processing Shipment',
  picked_up: 'Package Intake Complete',
  IN_TRANSIT: 'In Transit',
  in_transit: 'In Transit',
  OUT_FOR_DELIVERY: 'Out for Delivery',
  out_for_delivery: 'Out for Delivery',
  DELIVERED: 'Delivered',
  delivered: 'Delivered',
  CANCELLED: 'Cancelled',
  exception: 'Exception Event',
  EXCEPTION: 'Exception Event',
  returned: 'Returned to Sender',
}

export function formatStatusLabel(status: string | undefined | null): string {
  if (!status) return 'Unknown'
  if (STATUS_LABEL_MAP[status]) {
    return STATUS_LABEL_MAP[status]
  }
  // Fallback: replace underscores with spaces and capitalize titlecase
  return status
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ')
}

export interface StatusBadgeStyle {
  bg: string
  text: string
  border: string
  dotBg: string
}

export function getStatusBadgeStyle(status: string | undefined | null): StatusBadgeStyle {
  const normalized = status ? status.toUpperCase() : ''

  // Violet/Indigo: Awaiting Payment Verification
  if (normalized === 'AWAITING_PAYMENT_VERIFICATION') {
    return {
      bg: 'bg-indigo-50',
      text: 'text-indigo-800',
      border: 'border-indigo-200',
      dotBg: 'bg-indigo-500',
    }
  }

  // Green: Payment Confirmed, Delivered, Approved
  if (
    normalized === 'DELIVERED' ||
    normalized === 'PAYMENT_CONFIRMED' ||
    normalized === 'PAID' ||
    normalized === 'APPROVED' ||
    normalized === 'VERIFIED'
  ) {
    return {
      bg: 'bg-emerald-50',
      text: 'text-emerald-700',
      border: 'border-emerald-200',
      dotBg: 'bg-emerald-500',
    }
  }

  // Amber/Orange: Awaiting Payment, Additional Payment Required, Pending Review, Awaiting Verification
  if (
    normalized === 'AWAITING_PAYMENT' ||
    normalized === 'APPROVED_AWAITING_PAYMENT' ||
    normalized === 'AWAITING_ADDITIONAL_PAYMENT' ||
    normalized === 'AWAITING_VERIFICATION' ||
    normalized === 'PENDING_APPROVAL' ||
    normalized === 'CREATED'
  ) {
    return {
      bg: 'bg-amber-50',
      text: 'text-amber-800',
      border: 'border-amber-200',
      dotBg: 'bg-amber-500',
    }
  }

  // Blue: Processing Shipment, In Transit, Out for Delivery
  if (
    normalized === 'IN_TRANSIT' ||
    normalized === 'OUT_FOR_DELIVERY' ||
    normalized === 'PROCESSING' ||
    normalized === 'SORTED_AT_FACILITY' ||
    normalized === 'PICKED_UP'
  ) {
    return {
      bg: 'bg-sky-50',
      text: 'text-sky-800',
      border: 'border-sky-200',
      dotBg: 'bg-sky-500',
    }
  }

  // Red/Gray: Cancelled, Exception, Returned
  return {
    bg: 'bg-rose-50',
    text: 'text-rose-700',
    border: 'border-rose-200',
    dotBg: 'bg-rose-500',
  }
}
