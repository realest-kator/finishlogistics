import {
  supabase,
  supabaseAdmin,
  isRealSupabaseConfigured,
} from './supabase-client'
export { supabase, supabaseAdmin, isRealSupabaseConfigured }
import type {
  Consignment,
  DbShipment,
  CreateConsignmentInput,
  UpdateConsignmentInput,
  PackageDetails,
  FinishShipmentStatus,
  FinishPaymentStatus,
  AuditLog,
  PaymentRecord,
  GoodsInfo,
  Address,
  StatusHistoryEntry,
} from './types'
import { convertToCanonicalKg, getBillableWeight } from './weight'
import { calculateShippingPrice, calculatePriceAdjustment, detectDestinationZone } from './pricing'
import { sendShipmentNotification, sendDoubleSidedNotification } from './mail'

// â”€â”€ Atomic Disk Persistence Helper â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const DATA_DIR_NAME = 'data'
const DATA_FILE_NAME = 'db_consignments.json'

function getDataPaths() {
  // eslint-disable-next-line
  const nodePath = require('path') as typeof import('path')
  const dir = nodePath.join(process.cwd(), DATA_DIR_NAME)
  return { dir, file: nodePath.join(dir, DATA_FILE_NAME) }
}

function loadFromDisk(): Map<string, Consignment> {
  if (typeof window !== 'undefined') return new Map()
  try {
    // eslint-disable-next-line
    const fs = require('fs') as typeof import('fs')
    const { file } = getDataPaths()
    if (fs.existsSync(file)) {
      const raw = fs.readFileSync(file, 'utf-8')
      const items: Consignment[] = JSON.parse(raw)
      const map = new Map<string, Consignment>()
      if (Array.isArray(items)) {
        for (const item of items) {
          if (item && item.trackingNumber) {
            map.set(item.trackingNumber.toUpperCase().trim(), item)
          }
        }
      }
      return map
    }
  } catch (err) {
    console.error('[DATABASE] Error loading consignments from disk:', err)
  }
  return new Map()
}

export function saveToDisk(map: Map<string, Consignment>) {
  if (typeof window !== 'undefined') return
  try {
    // eslint-disable-next-line
    const fs = require('fs') as typeof import('fs')
    const { dir, file } = getDataPaths()
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true })
    }
    const items = Array.from(map.values())
    fs.writeFileSync(file, JSON.stringify(items, null, 2), 'utf-8')
  } catch (err) {
    console.error('[DATABASE] Error saving consignments to disk:', err)
  }
}

// In-Memory Storage Map hydrated from disk storage
const inMemoryConsignments: Map<string, Consignment> = loadFromDisk()

function ensureHydrated() {
  if (inMemoryConsignments.size === 0) {
    const loaded = loadFromDisk()
    loaded.forEach((value, key) => {
      inMemoryConsignments.set(key, value)
    })
  }
}

// daysFromNow used by createConsignment for estimatedDelivery
const daysFromNow = (d: number) => new Date(Date.now() + d * 86400000).toISOString()

/**
 * Generates official Finish Logistics tracking numbers (AWB)
 * Format: FIN-YYYY-XXXXXXXX (e.g., FIN-2026-88491024)
 * Collision Check: Verifies against stored records before assignment.
 */
export function generateTrackingNumber(): string {
  const currentYear = new Date().getFullYear()
  let attempts = 0
  while (attempts < 50) {
    const randomNum = Math.floor(10000000 + Math.random() * 90000000)
    const candidate = `FIN-${currentYear}-${randomNum}`
    if (!inMemoryConsignments.has(candidate)) {
      return candidate
    }
    attempts++
  }
  const entropy = Math.floor(Math.random() * 1000).toString().padStart(3, '0')
  return `FIN-${currentYear}-${Date.now().toString().slice(-5)}${entropy}`
}

/**
 * Retrieves all consignments with search, filter, and pagination
 */
export async function getConsignments(
  page = 1,
  pageSize = 10,
  search?: string,
  status?: string,
  paymentStatus?: string
): Promise<{
  data: Consignment[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}> {
  ensureHydrated()
  let all = Array.from(inMemoryConsignments.values())

  if (search && search.trim()) {
    const q = search.toLowerCase().trim()
    all = all.filter(
      (c) =>
        c.trackingNumber.toLowerCase().includes(q) ||
        c.sender.name.toLowerCase().includes(q) ||
        c.sender.email.toLowerCase().includes(q) ||
        c.receiver.name.toLowerCase().includes(q) ||
        c.receiver.email.toLowerCase().includes(q) ||
        c.package.description.toLowerCase().includes(q)
    )
  }

  if (status && status !== 'all') {
    all = all.filter(
      (c) =>
        c.status === status ||
        c.shipment_status === status
    )
  }

  if (paymentStatus && paymentStatus !== 'all') {
    all = all.filter((c) => c.payment_status === paymentStatus)
  }

  // Sort newest first
  all.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )

  const total = all.length
  const totalPages = Math.ceil(total / pageSize) || 1
  const start = (page - 1) * pageSize
  const data = all.slice(start, start + pageSize)

  return {
    data,
    total,
    page,
    pageSize,
    totalPages,
  }
}

/**
 * Finds a consignment by tracking number
 */
export async function getConsignmentByTracking(
  trackingNumber: string
): Promise<Consignment | null> {
  ensureHydrated()
  const cleanTracking = trackingNumber.trim().toUpperCase()
  const found = inMemoryConsignments.get(cleanTracking)
  if (found) return found

  // Case-insensitive lookup
  const allConsignments = Array.from(inMemoryConsignments.values())
  for (const c of allConsignments) {
    if (c.trackingNumber.toUpperCase() === cleanTracking) {
      return c
    }
  }

  return null
}

/**
 * Creates a new shipment following Finish Logistics submission rules
 */
export async function createConsignment(
  input: CreateConsignmentInput
): Promise<Consignment> {
  // Input Validation (Pass 1)
  if (!input.sender?.name || !input.sender?.email || !input.sender?.country) {
    throw new Error('Invalid sender details: Name, Email, and Country are required.')
  }
  if (!input.receiver?.name || !input.receiver?.email || !input.receiver?.country) {
    throw new Error('Invalid receiver details: Name, Email, and Country are required.')
  }

  const rawWeight = input.goods_info?.declared_weight || input.package?.weight || 0
  if (rawWeight <= 0) {
    throw new Error('Declared weight must be greater than zero kg.')
  }

  const trackingNumber = generateTrackingNumber()
  const id = `fin-ship-${Date.now().toString(36)}`
  const nowIso = new Date().toISOString()

  // Calculate canonical weight
  const weightUnit = input.goods_info?.declared_weight_unit || 'kg'
  const canonicalDeclaredKg = convertToCanonicalKg(rawWeight, weightUnit)

  const dimensions = input.goods_info?.dimensions || input.package.dimensions
  const handlingFlags = input.goods_info?.handling_flags || {
    fragile: input.package.fragile,
  }

  // Calculate pricing estimate
  const pricingBreakdown = calculateShippingPrice({
    weight_kg: canonicalDeclaredKg,
    dimensions: dimensions,
    origin_country: input.sender.country,
    origin_state: input.sender.state,
    destination_country: input.receiver.country,
    destination_state: input.receiver.state,
    handling_flags: handlingFlags,
    declared_value: input.goods_info?.declared_value || input.package.value,
    service_tier: input.service_tier || 'STANDARD',
  })

  const goodsInfo: GoodsInfo = {
    title: input.goods_info?.title || input.package.description,
    category: input.goods_info?.category || 'General Cargo',
    quantity: input.goods_info?.quantity || 1,
    declared_weight: rawWeight,
    declared_weight_unit: weightUnit,
    declared_weight_kg: canonicalDeclaredKg,
    dimensions,
    handling_flags: handlingFlags,
    declared_value: input.goods_info?.declared_value || input.package.value,
    notes: input.goods_info?.notes || '',
    image_urls: input.goods_info?.image_urls || [],
  }

  const initialStatus: FinishShipmentStatus = 'AWAITING_VERIFICATION'
  const initialPaymentStatus: FinishPaymentStatus = 'PENDING'

  const safeEstimatedPrice = Number.isFinite(pricingBreakdown.totalPrice) ? pricingBreakdown.totalPrice : 0

  const newConsignment: Consignment = {
    id,
    trackingNumber,
    customer_id: input.customer_id || 'guest-customer',
    sender: input.sender,
    receiver: input.receiver,
    package: {
      description: goodsInfo.title,
      weight: canonicalDeclaredKg,
      dimensions: dimensions || { length: 20, width: 20, height: 20, unit: 'cm' },
      fragile: Boolean(handlingFlags.fragile),
      value: goodsInfo.declared_value || 0,
    },
    packages: input.packages || [
      {
        description: goodsInfo.title,
        weight: canonicalDeclaredKg,
        dimensions: dimensions || { length: 20, width: 20, height: 20, unit: 'cm' },
        fragile: Boolean(handlingFlags.fragile),
        value: goodsInfo.declared_value || 0,
      },
    ],
    goods_info: goodsInfo,
    declared_weight: rawWeight,
    declared_weight_unit: weightUnit,
    declared_weight_kg: canonicalDeclaredKg,
    verified_weight_kg: null,
    price_estimated: safeEstimatedPrice,
    price_final: null,
    amount_paid: 0,
    balance_due: safeEstimatedPrice,
    shipment_status: initialStatus,
    payment_status: initialPaymentStatus,
    status: initialStatus,
    currentLocation: 'Finish Logistics Drop-off Hub',
    estimatedDelivery: input.estimatedDelivery || daysFromNow(3),
    createdAt: nowIso,
    updatedAt: nowIso,
    statusHistory: [
      {
        id: `log-${Date.now()}`,
        status: initialStatus,
        location: 'Finish Logistics Customer Portal',
        timestamp: nowIso,
        description: `Shipment submitted online. Estimated price: ₦${safeEstimatedPrice.toLocaleString()}. Awaiting physical inspection and intake verification.`,
      },
    ],
    audit_logs: [
      {
        id: `audit-${Date.now()}`,
        shipment_id: id,
        actor_id: input.customer_id || 'customer',
        actor_name: input.sender.name,
        actor_role: 'CUSTOMER',
        action: 'SHIPMENT_CREATED',
        notes: `Customer created shipment declaration. Declared: ${rawWeight} ${weightUnit} (${canonicalDeclaredKg} kg). Est Price: ₦${safeEstimatedPrice.toLocaleString()}`,
        timestamp: nowIso,
      },
    ],
    payments: [],
    invoice: input.invoice,
  }

  inMemoryConsignments.set(trackingNumber, newConsignment)
  saveToDisk(inMemoryConsignments)

  // Dispatch automated double-sided notification email asynchronously
  try {
    await sendDoubleSidedNotification({
      consignment: newConsignment,
      type: 'AWAITING_VERIFICATION',
      statusDescription: `Shipment submitted online. Awaiting physical inspection and intake verification.`,
    })
  } catch (err) {
    console.error('Failed to send double-sided notification email:', err)
  }

  return newConsignment
}

/**
 * Admin Verification Terminal Logic:
 * Verifies actual weight, dynamic price recalculation, status resolution, and audit trail.
 */
export async function verifyShipment(
  trackingNumber: string,
  verifiedWeightKg: number,
  notes: string = '',
  adminName: string = 'Admin Staff'
): Promise<{
  success: boolean
  consignment?: Consignment
  priceAdjustment?: ReturnType<typeof calculatePriceAdjustment>
  error?: string
}> {
  const consignment = await getConsignmentByTracking(trackingNumber)
  if (!consignment) {
    return { success: false, error: 'Shipment not found' }
  }

  const nowIso = new Date().toISOString()
  const canonicalVerifiedKg = Math.round(verifiedWeightKg * 1000) / 1000

  // Calculate final pricing based on verified weight
  const finalPricing = calculateShippingPrice({
    weight_kg: canonicalVerifiedKg,
    dimensions: consignment.goods_info?.dimensions || consignment.package.dimensions,
    origin_country: consignment.sender.country,
    origin_state: consignment.sender.state,
    destination_country: consignment.receiver.country,
    destination_state: consignment.receiver.state,
    handling_flags: consignment.goods_info?.handling_flags,
    declared_value: consignment.goods_info?.declared_value || consignment.package.value,
  })

  const estimatedPrice = consignment.price_estimated || 0
  const finalPrice = finalPricing.totalPrice
  const amountPaid = consignment.amount_paid || 0

  const adjustment = calculatePriceAdjustment(estimatedPrice, finalPrice, amountPaid)

  // Determine updated status
  let newShipmentStatus: FinishShipmentStatus = adjustment.recommendedShipmentStatus
  let newPaymentStatus: FinishPaymentStatus = adjustment.recommendedPaymentStatus

  consignment.verified_weight_kg = canonicalVerifiedKg
  consignment.price_final = finalPrice
  consignment.balance_due = adjustment.balanceDue
  consignment.shipment_status = newShipmentStatus
  consignment.payment_status = newPaymentStatus
  consignment.status = newShipmentStatus
  consignment.updatedAt = nowIso

  // Add history log
  const weightDiff = Math.round((canonicalVerifiedKg - (consignment.declared_weight_kg || 0)) * 1000) / 1000
  let historyDesc = ''
  if (weightDiff > 0) {
    historyDesc = `Inspection verified weight: ${canonicalVerifiedKg} kg (declared: ${consignment.declared_weight_kg} kg, +${weightDiff} kg). Additional balance of â‚¦${adjustment.balanceDue.toLocaleString()} required.`
  } else if (weightDiff < 0) {
    historyDesc = `Inspection verified weight: ${canonicalVerifiedKg} kg (declared: ${consignment.declared_weight_kg} kg, ${weightDiff} kg). Final price adjusted to â‚¦${finalPrice.toLocaleString()}.`
  } else {
    historyDesc = `Inspection verified weight: ${canonicalVerifiedKg} kg. Exact match with customer declaration. Ready for payment/dispatch.`
  }

  consignment.statusHistory.push({
    id: `log-${Date.now()}`,
    status: newShipmentStatus,
    location: 'Finish Logistics Central Hub Weighing Terminal',
    timestamp: nowIso,
    description: historyDesc,
  })

  // Add audit log
  if (!consignment.audit_logs) consignment.audit_logs = []
  consignment.audit_logs.push({
    id: `audit-${Date.now()}`,
    shipment_id: consignment.id,
    actor_id: 'admin',
    actor_name: adminName,
    actor_role: 'ADMIN',
    action: weightDiff > 0 ? 'WEIGHT_VERIFIED_SURCHARGE' : 'WEIGHT_VERIFIED_APPROVED',
    notes: `${historyDesc}${notes ? ` Notes: ${notes}` : ''}`,
    metadata: {
      declared_kg: consignment.declared_weight_kg,
      verified_kg: canonicalVerifiedKg,
      price_estimated: estimatedPrice,
      price_final: finalPrice,
      balance_due: adjustment.balanceDue,
    },
    timestamp: nowIso,
  })

  inMemoryConsignments.set(consignment.trackingNumber, consignment)
  saveToDisk(inMemoryConsignments)

  // Dispatch double-sided email notification
  try {
    await sendDoubleSidedNotification({
      consignment,
      type: adjustment.balanceDue > 0 ? 'AWAITING_PAYMENT_DIFFERENCE' : 'AWAITING_VERIFICATION',
      statusDescription: historyDesc,
      verifiedWeight: `${canonicalVerifiedKg} kg`,
      balanceDue: adjustment.balanceDue,
    })
  } catch (err) {
    console.error('Failed to send verification double-sided notification email:', err)
  }

  return {
    success: true,
    consignment,
    priceAdjustment: adjustment,
  }
}

/**
 * Automatically converts a user-submitted shipment intake request into an active,
 * manageable Package Shipment as soon as it is approved or paid for.
 * Handles idempotency, weight/price finalization fallback, tracking checkpoint initialization,
 * audit trail logging, and customer email notification.
 */
export async function activateShipment(
  trackingNumber: string,
  options?: {
    activationSource?: 'PAYMENT_GATEWAY' | 'ADMIN_APPROVAL' | 'WEBHOOK' | 'SYSTEM'
    actorName?: string
    actorRole?: 'ADMIN' | 'SYSTEM' | 'CUSTOMER'
    notes?: string
    initialLocation?: string
    targetStatus?: FinishShipmentStatus
    markFullyPaid?: boolean
    paymentReference?: string
    paymentAmount?: number
  }
): Promise<{
  success: boolean
  consignment?: Consignment
  isAlreadyActive?: boolean
  error?: string
}> {
  const consignment = await getConsignmentByTracking(trackingNumber)
  if (!consignment) {
    return { success: false, error: 'Shipment not found' }
  }

  const nowIso = new Date().toISOString()
  const source = options?.activationSource || 'SYSTEM'
  const actorName = options?.actorName || (source === 'PAYMENT_GATEWAY' ? 'Paystack Automated Gateway' : 'Operations Supervisor')
  const actorRole = options?.actorRole || (source === 'ADMIN_APPROVAL' ? 'ADMIN' : 'SYSTEM')
  const targetStatus = options?.targetStatus || 'APPROVED'
  const initialLocation = options?.initialLocation || consignment.currentLocation || 'Finish Logistics Central Hub'

  // Ensure verified weight and price are established
  if (consignment.verified_weight_kg === null || consignment.verified_weight_kg === undefined) {
    consignment.verified_weight_kg = consignment.declared_weight_kg || consignment.package.weight
  }
  if (consignment.price_final === null || consignment.price_final === undefined) {
    consignment.price_final = consignment.price_estimated || 0
  }

  if (options?.markFullyPaid) {
    const finalAmount = consignment.price_final || consignment.price_estimated || 0
    consignment.amount_paid = finalAmount
    consignment.balance_due = 0
    consignment.payment_status = 'PAID'
  }

  // Idempotency check: check if already active and approved/in-transit
  const currentStatus = consignment.shipment_status || consignment.status
  const isActiveAlready =
    ['APPROVED', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED'].includes(currentStatus) &&
    consignment.statusHistory.some((h) => h.status === 'APPROVED' || h.status === 'IN_TRANSIT')

  if (isActiveAlready && !options?.targetStatus) {
    return {
      success: true,
      consignment,
      isAlreadyActive: true,
    }
  }

  // Update shipment status to target active status
  consignment.shipment_status = targetStatus
  consignment.status = targetStatus
  consignment.currentLocation = initialLocation
  consignment.updatedAt = nowIso

  // Create the official active package tracking activation checkpoint
  const activationCheckpointDescription =
    options?.notes ||
    (source === 'ADMIN_APPROVAL'
      ? `Consignment manually approved and activated by ${actorName}. Package assigned to active dispatch manifest at ${initialLocation}.`
      : `Payment confirmed and consignment officially activated into line-haul transport network at ${initialLocation}.`)

  consignment.statusHistory.push({
    id: `log-${Date.now()}`,
    status: targetStatus,
    location: initialLocation,
    timestamp: nowIso,
    description: activationCheckpointDescription,
  })

  // Add audit log entry
  if (!consignment.audit_logs) consignment.audit_logs = []
  consignment.audit_logs.push({
    id: `audit-${Date.now()}`,
    shipment_id: consignment.id,
    actor_id: source.toLowerCase(),
    actor_name: actorName,
    actor_role: actorRole,
    action: 'CONSIGNMENT_ACTIVATED_TO_PACKAGE_SHIPMENT',
    notes: activationCheckpointDescription,
    metadata: {
      activationSource: source,
      trackingNumber: consignment.trackingNumber,
      status: targetStatus,
      paymentStatus: consignment.payment_status,
      verifiedWeight: consignment.verified_weight_kg,
      priceFinal: consignment.price_final,
      paymentReference: options?.paymentReference,
    },
    timestamp: nowIso,
  })

  inMemoryConsignments.set(consignment.trackingNumber, consignment)
  saveToDisk(inMemoryConsignments)

  // Dispatch double-sided notification email
  try {
    await sendDoubleSidedNotification({
      consignment,
      type: 'PAYMENT_CONFIRMED_APPROVED',
      statusDescription: activationCheckpointDescription,
      currentLocation: initialLocation,
    })
  } catch (err) {
    console.error('Failed to send activation email notification:', err)
  }

  return {
    success: true,
    consignment,
    isAlreadyActive: false,
  }
}

/**
 * Admin action: Manually approves and converts a pending consignment into an active shipment.
 */
export async function approveShipment(
  trackingNumber: string,
  options?: {
    adminName?: string
    notes?: string
    dispatchLocation?: string
    targetStatus?: FinishShipmentStatus
    overridePaymentStatus?: FinishPaymentStatus
  }
): Promise<{
  success: boolean
  consignment?: Consignment
  error?: string
}> {
  const consignment = await getConsignmentByTracking(trackingNumber)
  if (!consignment) {
    return { success: false, error: 'Shipment not found' }
  }

  const markPaid = options?.overridePaymentStatus === 'PAID' || consignment.payment_status === 'PAID' || consignment.balance_due === 0

  const res = await activateShipment(trackingNumber, {
    activationSource: 'ADMIN_APPROVAL',
    actorName: options?.adminName || 'Admin Operations Officer',
    actorRole: 'ADMIN',
    notes: options?.notes,
    initialLocation: options?.dispatchLocation || 'Finish Logistics Central Departure Terminal',
    targetStatus: options?.targetStatus || 'APPROVED',
    markFullyPaid: markPaid,
  })

  if (res.success && options?.overridePaymentStatus && res.consignment) {
    res.consignment.payment_status = options.overridePaymentStatus
    inMemoryConsignments.set(res.consignment.trackingNumber, res.consignment)
  }

  return res
}

/**
 * Adds an operational milestone checkpoint to an active shipment and notifies customer.
 */
export async function addTrackingCheckpoint(
  trackingNumber: string,
  checkpoint: {
    status: FinishShipmentStatus
    location: string
    description: string
    estimatedDelivery?: string
    adminName?: string
  }
): Promise<{
  success: boolean
  consignment?: Consignment
  error?: string
}> {
  const consignment = await getConsignmentByTracking(trackingNumber)
  if (!consignment) {
    return { success: false, error: 'Shipment not found' }
  }

  const nowIso = new Date().toISOString()
  const status = checkpoint.status
  const location = checkpoint.location.trim()
  const description = checkpoint.description.trim()

  consignment.shipment_status = status
  consignment.status = status
  consignment.currentLocation = location
  consignment.updatedAt = nowIso

  if (checkpoint.estimatedDelivery) {
    consignment.estimatedDelivery = checkpoint.estimatedDelivery
  }
  if (status === 'DELIVERED') {
    consignment.actualDelivery = nowIso
  }

  const entry: StatusHistoryEntry = {
    id: `log-${Date.now()}`,
    status,
    location,
    timestamp: nowIso,
    description,
    estimatedDelivery: checkpoint.estimatedDelivery,
  }

  consignment.statusHistory.push(entry)

  if (!consignment.audit_logs) consignment.audit_logs = []
  consignment.audit_logs.push({
    id: `audit-${Date.now()}`,
    shipment_id: consignment.id,
    actor_id: 'admin',
    actor_name: checkpoint.adminName || 'Admin Operations Hub',
    actor_role: 'ADMIN',
    action: `CHECKPOINT_${status}`,
    notes: `${location}: ${description}`,
    timestamp: nowIso,
  })

  inMemoryConsignments.set(consignment.trackingNumber, consignment)
  saveToDisk(inMemoryConsignments)

  // Dispatch double-sided notification email
  try {
    const isDelivered = status === 'DELIVERED'
    await sendDoubleSidedNotification({
      consignment,
      type: isDelivered ? 'DELIVERED' : 'IN_TRANSIT_UPDATE',
      statusDescription: description,
      currentLocation: location,
    })
  } catch (err) {
    console.error('Failed to send checkpoint double-sided notification email:', err)
  }

  return { success: true, consignment }
}

/**
 * Records a customer or gateway payment and advances workflow
 */
export async function recordPayment(
  trackingNumber: string,
  amount: number,
  provider: 'PAYSTACK' | 'BANK_TRANSFER' | 'CARD' = 'PAYSTACK',
  reference?: string,
  type: 'INITIAL' | 'ADJUSTMENT' | 'REFUND' = 'INITIAL'
): Promise<{
  success: boolean
  consignment?: Consignment
  payment?: PaymentRecord
  isDuplicate?: boolean
  error?: string
}> {
  const consignment = await getConsignmentByTracking(trackingNumber)
  if (!consignment) {
    return { success: false, error: 'Shipment not found' }
  }

  // Idempotency: Check if transaction reference already recorded
  if (reference && consignment.payments?.some((p) => p.transaction_reference === reference)) {
    const existingPayment = consignment.payments.find((p) => p.transaction_reference === reference)
    return {
      success: true,
      consignment,
      payment: existingPayment,
      isDuplicate: true,
    }
  }

  const nowIso = new Date().toISOString()
  const txRef = reference || `TX_${Date.now()}_${Math.floor(Math.random() * 100000)}`
  const targetPrice = consignment.price_final || consignment.price_estimated || 0
  const currentPaid = (consignment.amount_paid || 0) + amount
  const newBalance = Math.max(0, targetPrice - currentPaid)

  const paymentRecord: PaymentRecord = {
    id: `pay-${Date.now()}`,
    shipment_id: consignment.id,
    amount_paid: amount,
    payment_type: type,
    provider,
    transaction_reference: txRef,
    status: 'SUCCESS',
    payer_email: consignment.sender.email,
    created_at: nowIso,
  }

  if (!consignment.payments) consignment.payments = []
  consignment.payments.push(paymentRecord)

  consignment.amount_paid = currentPaid
  consignment.balance_due = newBalance
  consignment.updatedAt = nowIso

  if (newBalance === 0 && currentPaid >= targetPrice && targetPrice > 0) {
    consignment.payment_status = 'PAID'
    // Automatically trigger package shipment activation!
    await activateShipment(trackingNumber, {
      activationSource: 'PAYMENT_GATEWAY',
      actorName: `${provider} Gateway`,
      actorRole: 'SYSTEM',
      targetStatus: 'APPROVED',
      paymentReference: txRef,
      paymentAmount: amount,
      notes: `Full payment of â‚¦${currentPaid.toLocaleString()} confirmed via ${provider} (Ref: ${txRef}). Package activated and queued for dispatch.`,
    })
  } else if (currentPaid > 0) {
    consignment.payment_status = 'PARTIALLY_PAID'

    // Add history log for partial payment
    consignment.statusHistory.push({
      id: `log-${Date.now()}`,
      status: consignment.shipment_status || 'AWAITING_ADDITIONAL_PAYMENT',
      location: 'Finish Logistics Payment Processing Hub',
      timestamp: nowIso,
      description: `Partial payment of â‚¦${amount.toLocaleString()} confirmed via ${provider} (Ref: ${txRef}). Remaining balance: â‚¦${newBalance.toLocaleString()}.`,
    })

    // Add audit log
    if (!consignment.audit_logs) consignment.audit_logs = []
    consignment.audit_logs.push({
      id: `audit-${Date.now()}`,
      shipment_id: consignment.id,
      actor_id: 'payment_gateway',
      actor_name: `${provider} Gateway`,
      actor_role: 'SYSTEM',
      action: 'PAYMENT_RECORDED_PARTIAL',
      notes: `Recorded ${type} partial payment of â‚¦${amount.toLocaleString()}. Total Paid: â‚¦${currentPaid.toLocaleString()}, Balance Due: â‚¦${newBalance.toLocaleString()}`,
      metadata: {
        amount,
        provider,
        reference: txRef,
        new_balance: newBalance,
      },
      timestamp: nowIso,
    })

    inMemoryConsignments.set(consignment.trackingNumber, consignment)
    saveToDisk(inMemoryConsignments)
  } else {
    inMemoryConsignments.set(consignment.trackingNumber, consignment)
    saveToDisk(inMemoryConsignments)
  }

  return {
    success: true,
    consignment: await getConsignmentByTracking(trackingNumber) || consignment,
    payment: paymentRecord,
  }
}

/**
 * Updates a consignment
 */
export async function updateConsignment(
  trackingNumber: string,
  input: UpdateConsignmentInput
): Promise<Consignment | null> {
  const existing = await getConsignmentByTracking(trackingNumber)
  if (!existing) return null

  const nowIso = new Date().toISOString()

  if (input.status) {
    existing.status = input.status
  }
  if (input.shipment_status) {
    existing.shipment_status = input.shipment_status
    existing.status = input.shipment_status
  }
  if (input.payment_status) {
    existing.payment_status = input.payment_status
  }
  if (input.verified_weight_kg !== undefined) {
    existing.verified_weight_kg = input.verified_weight_kg
  }
  if (input.price_final !== undefined) {
    existing.price_final = input.price_final
  }
  if (input.balance_due !== undefined) {
    existing.balance_due = input.balance_due
  }
  if (input.amount_paid !== undefined) {
    existing.amount_paid = input.amount_paid
  }
  if (input.currentLocation) {
    existing.currentLocation = input.currentLocation
  }
  if (input.estimatedDelivery) {
    existing.estimatedDelivery = input.estimatedDelivery
  }
  if (input.actualDelivery) {
    existing.actualDelivery = input.actualDelivery
  }
  if (input.invoice) {
    existing.invoice = input.invoice
  }

  existing.updatedAt = nowIso

  if (input.statusHistoryEntry) {
    existing.statusHistory.push({
      id: `log-${Date.now()}`,
      status: input.statusHistoryEntry.status,
      location: input.statusHistoryEntry.location,
      description: input.statusHistoryEntry.description,
      timestamp: nowIso,
      estimatedDelivery: input.statusHistoryEntry.estimatedDelivery,
    })
  }

  if (input.admin_notes || input.verification_notes) {
    if (!existing.audit_logs) existing.audit_logs = []
    existing.audit_logs.push({
      id: `audit-${Date.now()}`,
      shipment_id: existing.id,
      actor_id: 'admin',
      actor_name: 'Admin Supervisor',
      actor_role: 'ADMIN',
      action: 'SHIPMENT_UPDATED',
      notes: input.verification_notes || input.admin_notes || 'Shipment record updated',
      timestamp: nowIso,
    })
  }

  inMemoryConsignments.set(existing.trackingNumber, existing)
  saveToDisk(inMemoryConsignments)
  return existing
}

/**
 * Deletes a consignment
 */
export async function deleteConsignment(trackingNumber: string): Promise<boolean> {
  const existing = await getConsignmentByTracking(trackingNumber)
  if (!existing) return false
  const res = inMemoryConsignments.delete(existing.trackingNumber)
  if (res) saveToDisk(inMemoryConsignments)
  return res
}

/**
 * Aggregates operations metrics for the admin dashboard
 */
export async function getOperationsMetrics(): Promise<{
  totalShipments: number
  pendingVerification: number
  awaitingPayment: number
  weightAdjustments: number
  readyForDispatch: number
  inTransit: number
  delivered: number
  totalRevenue: number
  unpaidBalance: number
}> {
  const all = Array.from(inMemoryConsignments.values())

  let pendingVerification = 0
  let awaitingPayment = 0
  let weightAdjustments = 0
  let readyForDispatch = 0
  let inTransit = 0
  let delivered = 0
  let totalRevenue = 0
  let unpaidBalance = 0

  for (const c of all) {
    const status = c.shipment_status || c.status

    if (status === 'AWAITING_VERIFICATION') pendingVerification++
    if (status === 'AWAITING_PAYMENT' || status === 'AWAITING_ADDITIONAL_PAYMENT') awaitingPayment++
    if (c.verified_weight_kg && c.declared_weight_kg && c.verified_weight_kg !== c.declared_weight_kg) {
      weightAdjustments++
    }
    if (status === 'APPROVED') readyForDispatch++
    if (status === 'IN_TRANSIT' || status === 'in_transit' || status === 'out_for_delivery') inTransit++
    if (status === 'DELIVERED' || status === 'delivered') delivered++

    totalRevenue += c.amount_paid || 0
    unpaidBalance += c.balance_due || 0
  }

  return {
    totalShipments: all.length,
    pendingVerification,
    awaitingPayment,
    weightAdjustments,
    readyForDispatch,
    inTransit,
    delivered,
    totalRevenue,
    unpaidBalance,
  }
}

/**
 * Submits a manual direct bank transfer proof & transaction reference from customer.
 */
export async function submitManualPaymentProof(
  trackingNumber: string,
  params: {
    amount: number
    transactionReference: string
    payerName?: string
    payerEmail?: string
    payerBank?: string
    proofUrl?: string
    notes?: string
  }
): Promise<{
  success: boolean
  consignment?: Consignment
  payment?: PaymentRecord
  error?: string
}> {
  const consignment = await getConsignmentByTracking(trackingNumber)
  if (!consignment) {
    return { success: false, error: 'Consignment not found' }
  }

  const nowIso = new Date().toISOString()
  const txRef = params.transactionReference?.trim() || `BT_${Date.now()}_${Math.floor(Math.random() * 10000)}`

  // Build payment record in PENDING state awaiting admin verification
  const paymentRecord: PaymentRecord = {
    id: `pay-manual-${Date.now()}`,
    shipment_id: consignment.id,
    amount_paid: Number(params.amount) || consignment.balance_due || consignment.price_estimated || 0,
    payment_type: 'MANUAL_BANK_TRANSFER',
    provider: 'BANK_TRANSFER',
    transaction_reference: txRef,
    status: 'PENDING',
    payer_email: params.payerEmail || consignment.sender.email,
    payer_name: params.payerName || consignment.sender.name,
    payer_bank: params.payerBank || 'Direct Bank Wire',
    proof_url: params.proofUrl,
    notes: params.notes,
    created_at: nowIso,
  }

  if (!consignment.payments) consignment.payments = []
  
  // Replace or add pending payment
  const existingIdx = consignment.payments.findIndex((p) => p.transaction_reference === txRef)
  if (existingIdx >= 0) {
    consignment.payments[existingIdx] = paymentRecord
  } else {
    consignment.payments.push(paymentRecord)
  }

  // Update payment status to AWAITING_PAYMENT_VERIFICATION
  consignment.payment_status = 'AWAITING_PAYMENT_VERIFICATION'
  consignment.updatedAt = nowIso

  // Add history log entry for customer & admin transparency
  const formattedAmt = (paymentRecord.amount_paid || 0).toLocaleString()
  consignment.statusHistory.push({
    id: `log-${Date.now()}`,
    status: consignment.shipment_status || 'AWAITING_VERIFICATION',
    location: consignment.currentLocation || 'Finish Logistics Accounts Department',
    timestamp: nowIso,
    description: `Manual Direct Bank Transfer submitted (Ref: ${txRef}, Amount: â‚¦${formattedAmt}). Financial desk is verifying bank credit.`,
  })

  // Add audit log entry
  if (!consignment.audit_logs) consignment.audit_logs = []
  consignment.audit_logs.push({
    id: `audit-${Date.now()}`,
    shipment_id: consignment.id,
    actor_id: 'customer',
    actor_name: params.payerName || consignment.sender.name,
    actor_role: 'CUSTOMER',
    action: 'MANUAL_BANK_TRANSFER_PROOF_SUBMITTED',
    notes: `Customer submitted bank transfer proof for â‚¦${formattedAmt} (Ref: ${txRef}). Payer Bank: ${params.payerBank || 'N/A'}`,
    metadata: {
      transaction_reference: txRef,
      amount: paymentRecord.amount_paid || 0,
      payer_bank: params.payerBank,
      proof_url: params.proofUrl,
      notes: params.notes,
    },
    timestamp: nowIso,
  })

  inMemoryConsignments.set(consignment.trackingNumber, consignment)
  saveToDisk(inMemoryConsignments)

  return {
    success: true,
    consignment,
    payment: paymentRecord,
  }
}

/**
 * Admin action: Verifies and approves a manual bank transfer in one click,
 * updates balance to 0, sets status to PAID and APPROVED, logs audit, and sends double-sided email notifications.
 */
export async function verifyManualPayment(
  trackingNumber: string,
  options?: {
    adminId?: string
    adminName?: string
    notes?: string
    verifiedAmount?: number
  }
): Promise<{
  success: boolean
  consignment?: Consignment
  error?: string
}> {
  const consignment = await getConsignmentByTracking(trackingNumber)
  if (!consignment) {
    return { success: false, error: 'Consignment not found' }
  }

  const nowIso = new Date().toISOString()
  const adminName = options?.adminName || 'Financial Operations Desk'
  const adminId = options?.adminId || 'admin'
  const targetPrice = consignment.price_final || consignment.price_estimated || 0
  const verifiedAmount = options?.verifiedAmount !== undefined ? options.verifiedAmount : targetPrice

  // Update or create payment record as SUCCESS
  if (!consignment.payments) consignment.payments = []
  const pendingPayment = consignment.payments.find((p) => p.provider === 'BANK_TRANSFER' && p.status === 'PENDING')

  if (pendingPayment) {
    pendingPayment.status = 'SUCCESS'
    pendingPayment.amount_paid = verifiedAmount
    pendingPayment.verified_by = adminName
    pendingPayment.verified_at = nowIso
    if (options?.notes) pendingPayment.notes = options.notes
  } else {
    consignment.payments.push({
      id: `pay-manual-verified-${Date.now()}`,
      shipment_id: consignment.id,
      amount_paid: verifiedAmount,
      payment_type: 'MANUAL_BANK_TRANSFER',
      provider: 'BANK_TRANSFER',
      transaction_reference: `MANUAL_VERIFIED_${Date.now()}`,
      status: 'SUCCESS',
      payer_email: consignment.sender.email,
      payer_name: consignment.sender.name,
      verified_by: adminName,
      verified_at: nowIso,
      notes: options?.notes || 'Manually verified and confirmed by operations administrator.',
      created_at: nowIso,
    })
  }

  // Update balances and payment status
  consignment.amount_paid = targetPrice > 0 ? targetPrice : verifiedAmount
  consignment.balance_due = 0
  consignment.payment_status = 'PAID'
  consignment.shipment_status = 'APPROVED'
  consignment.status = 'APPROVED'
  consignment.updatedAt = nowIso

  const approvalDescription = options?.notes ||
    `Direct Bank Transfer payment of â‚¦${verifiedAmount.toLocaleString()} verified and approved by ${adminName}. Consignment released from holding and approved for line-haul dispatch.`

  // Add history log
  consignment.statusHistory.push({
    id: `log-${Date.now()}`,
    status: 'APPROVED',
    location: consignment.currentLocation || 'Finish Logistics Central Hub',
    timestamp: nowIso,
    description: approvalDescription,
  })

  // Add audit log
  if (!consignment.audit_logs) consignment.audit_logs = []
  consignment.audit_logs.push({
    id: `audit-${Date.now()}`,
    shipment_id: consignment.id,
    actor_id: adminId,
    actor_name: adminName,
    actor_role: 'ADMIN',
    action: 'MANUAL_PAYMENT_VERIFIED_AND_APPROVED',
    notes: approvalDescription,
    metadata: {
      verifiedAmount,
      previousBalanceDue: consignment.balance_due,
      trackingNumber: consignment.trackingNumber,
      notes: options?.notes,
    },
    timestamp: nowIso,
  })

  inMemoryConsignments.set(consignment.trackingNumber, consignment)
  saveToDisk(inMemoryConsignments)

  // Dispatch double-sided notification email to both sender and receiver
  try {
    await sendDoubleSidedNotification({
      consignment,
      type: 'PAYMENT_CONFIRMED_APPROVED',
      statusDescription: approvalDescription,
      currentLocation: consignment.currentLocation || 'Finish Logistics Central Hub',
      balanceDue: 0,
    })
  } catch (err) {
    console.error('Failed to send payment approval double-sided notification email:', err)
  }

  return {
    success: true,
    consignment,
  }
}

/**
 * Admin action: Rejects an invalid bank payment proof and resets status
 */
export async function rejectManualPaymentProof(
  trackingNumber: string,
  options: {
    adminId?: string
    adminName?: string
    reason: string
  }
): Promise<{
  success: boolean
  consignment?: Consignment
  error?: string
}> {
  const consignment = await getConsignmentByTracking(trackingNumber)
  if (!consignment) {
    return { success: false, error: 'Consignment not found' }
  }

  const nowIso = new Date().toISOString()
  const adminName = options.adminName || 'Financial Operations Desk'
  const reason = options.reason?.trim() || 'Payment receipt could not be verified on corporate bank ledger.'

  if (consignment.payments) {
    const pendingPayment = consignment.payments.find((p) => p.provider === 'BANK_TRANSFER' && p.status === 'PENDING')
    if (pendingPayment) {
      pendingPayment.status = 'REJECTED'
      pendingPayment.rejection_reason = reason
      pendingPayment.verified_by = adminName
      pendingPayment.verified_at = nowIso
    }
  }

  consignment.payment_status = (consignment.amount_paid || 0) > 0 ? 'PARTIALLY_PAID' : 'PENDING'
  consignment.updatedAt = nowIso

  consignment.statusHistory.push({
    id: `log-${Date.now()}`,
    status: consignment.shipment_status || 'AWAITING_PAYMENT',
    location: consignment.currentLocation || 'Finish Logistics Accounts Department',
    timestamp: nowIso,
    description: `Bank transfer payment verification failed: ${reason}. Please re-submit a valid payment proof.`,
  })

  if (!consignment.audit_logs) consignment.audit_logs = []
  consignment.audit_logs.push({
    id: `audit-${Date.now()}`,
    shipment_id: consignment.id,
    actor_id: options.adminId || 'admin',
    actor_name: adminName,
    actor_role: 'ADMIN',
    action: 'MANUAL_PAYMENT_PROOF_REJECTED',
    notes: `Rejected manual payment proof: ${reason}`,
    timestamp: nowIso,
  })

  inMemoryConsignments.set(consignment.trackingNumber, consignment)
  saveToDisk(inMemoryConsignments)

  return {
    success: true,
    consignment,
  }
}

export const fetchShipmentWithLogs = getConsignmentByTracking
export const updateShipmentDb = updateConsignment
export const createShipmentDb = createConsignment
export const deleteShipmentDb = deleteConsignment
