import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format, parseISO, isValid } from 'date-fns'
import { DATE_FORMATS } from './constants'
import type { Consignment, ShipmentStatus } from './types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(dateString: string, formatStr: string = DATE_FORMATS.display): string {
  try {
    const date = parseISO(dateString)
    if (!isValid(date)) return 'Invalid date'
    return format(date, formatStr)
  } catch {
    return 'Invalid date'
  }
}

export function generateTrackingNumber(): string {
  const year = new Date().getFullYear()
  const random = Math.floor(10000000 + Math.random() * 90000000).toString()
  return `FL-${year}-${random}`
}

export function generateId(): string {
  return crypto.randomUUID()
}

export function getStatusProgress(status: Consignment['status']): number {
  const statusOrder = [
    'created',
    'picked_up',
    'sorted_at_facility',
    'in_transit',
    'out_for_delivery',
    'delivered',
  ]
  const index = statusOrder.indexOf(status)
  if (index === -1) return 0
  return ((index + 1) / statusOrder.length) * 100
}

export function getNextStatus(currentStatus: Consignment['status']): Consignment['status'] | null {
  const statusOrder = [
    'created',
    'picked_up',
    'sorted_at_facility',
    'in_transit',
    'out_for_delivery',
    'delivered',
  ]
  const index = statusOrder.indexOf(currentStatus)
  if (index === -1 || index === statusOrder.length - 1) return null
  return statusOrder[index + 1] as ShipmentStatus
}

export function getPreviousStatus(currentStatus: Consignment['status']): Consignment['status'] | null {
  const statusOrder = [
    'created',
    'picked_up',
    'sorted_at_facility',
    'in_transit',
    'out_for_delivery',
    'delivered',
  ]
  const index = statusOrder.indexOf(currentStatus)
  if (index <= 0) return null
  return statusOrder[index - 1] as ShipmentStatus
}

export function validateTrackingNumber(trackingNumber: string): boolean {
  if (!trackingNumber || trackingNumber.trim().length < 5) return false
  const clean = trackingNumber.trim().toUpperCase()
  // Primary format: FL-YYYY-XXXXXXXX (e.g. FL-2025-88491024)
  if (/^FL-\d{4}-\d{8}$/.test(clean)) return true
  // Legacy formats still accepted for existing shipments
  return /^[A-Z0-9-]{5,35}$/.test(clean)
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str
  return str.slice(0, length) + '...'
}

export function formatWeight(weight: number): string {
  // Weight is stored in kg in the data model
  if (weight >= 1000) {
    return `${weight.toLocaleString()} kg`
  }
  return `${weight} kg`
}

export function formatDimensions(dimensions: { length: number; width: number; height: number }): string {
  return `${dimensions.length} × ${dimensions.width} × ${dimensions.height} cm`
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout)
    timeout = setTimeout(() => func(...args), wait)
  }
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}