export type UserRole = 'CUSTOMER' | 'ADMIN'

export interface User {
  id: string
  email: string
  name: string
  phone?: string
  role: UserRole
  createdAt: string
}

export type WeightUnit = 'kg' | 'lb'

export interface Address {
  name: string
  email: string
  phone: string
  address: string
  city: string
  state?: string
  postalCode?: string
  country: string
}

export interface PackageDimensions {
  length: number
  width: number
  height: number
  unit?: 'cm' | 'in'
}

export interface SpecialHandlingFlags {
  fragile?: boolean
  perishable?: boolean
  valuable?: boolean
  hazardous?: boolean
}

export interface GoodsInfo {
  title: string
  category: string
  quantity: number
  declared_weight: number
  declared_weight_unit: WeightUnit
  declared_weight_kg: number
  dimensions?: PackageDimensions
  handling_flags?: SpecialHandlingFlags
  declared_value?: number
  notes?: string
  image_urls?: string[]
}

export type FinishShipmentStatus =
  | 'AWAITING_VERIFICATION'
  | 'AWAITING_PAYMENT_VERIFICATION'
  | 'VERIFIED'
  | 'AWAITING_PAYMENT'
  | 'AWAITING_ADDITIONAL_PAYMENT'
  | 'APPROVED'
  | 'IN_TRANSIT'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'EXCEPTION'

export type FinishPaymentStatus =
  | 'PENDING'
  | 'AWAITING_PAYMENT_VERIFICATION'
  | 'PARTIALLY_PAID'
  | 'PAID'
  | 'OVERPAID'
  | 'REFUNDED'

export type PaymentType = 'INITIAL' | 'ADJUSTMENT' | 'REFUND' | 'MANUAL_BANK_TRANSFER'
export type PaymentProvider = 'PAYSTACK' | 'BANK_TRANSFER' | 'CARD'
export type PaymentRecordStatus = 'SUCCESS' | 'PENDING' | 'FAILED' | 'REJECTED'

export interface PaymentRecord {
  id: string
  shipment_id?: string
  amount_paid?: number
  amount?: number
  payment_type?: PaymentType
  provider?: PaymentProvider | string
  channel?: string
  transaction_reference?: string
  reference?: string
  status: PaymentRecordStatus | 'PAID' | 'PENDING' | 'FAILED' | 'REJECTED' | string
  created_at?: string
  timestamp?: string
  payer_email?: string
  payer_name?: string
  sender_name?: string
  payer_bank?: string
  sender_bank?: string
  notes?: string
  proof_url?: string
  verified_by?: string
  verified_at?: string
  rejection_reason?: string
}

export interface ShipmentImage {
  id: string
  shipment_id: string
  image_url: string
  image_type: 'DECLARED' | 'VERIFICATION' | 'RECEIPT'
  uploaded_at: string
}

export interface AuditLog {
  id: string
  shipment_id: string
  actor_id: string
  actor_name: string
  actor_role: 'CUSTOMER' | 'ADMIN' | 'SYSTEM'
  action: string
  notes: string
  metadata?: Record<string, unknown>
  timestamp: string
}

export interface PricingRule {
  id: string
  destination_zone: string
  weight_min_kg: number
  weight_max_kg: number
  base_price: number
  price_per_kg: number
}

export interface ShippingRate {
  id: string
  country_name: string
  price_per_kg: number
  currency: 'NGN' | 'USD'
  flag_emoji?: string
  delivery_time_days?: string
  region?: string
  is_active: boolean
  created_at?: string
  updated_at?: string
}

export interface CreateShippingRateInput {
  country_name: string
  price_per_kg: number
  currency?: 'NGN' | 'USD'
  flag_emoji?: string
  delivery_time_days?: string
  region?: string
  is_active?: boolean
}

export interface UpdateShippingRateInput {
  country_name?: string
  price_per_kg?: number
  currency?: 'NGN' | 'USD'
  flag_emoji?: string
  delivery_time_days?: string
  region?: string
  is_active?: boolean
}

export interface PackageDetails {
  description: string
  weight: number
  dimensions: PackageDimensions
  fragile: boolean
  value: number
  imageUrl?: string
}

export type PackageItem = PackageDetails

// Legacy / Compatible Statuses mapped to Finish Logistics statuses
export type LegacyShipmentStatus =
  | 'created'
  | 'picked_up'
  | 'sorted_at_facility'
  | 'in_transit'
  | 'out_for_delivery'
  | 'delivered'
  | 'exception'
  | 'returned'

export type ShipmentStatus = LegacyShipmentStatus | FinishShipmentStatus

export type Division =
  | 'express_linehaul'
  | 'standard_freight'
  | 'regional_economy'

export type FinishDivision = Division
export type DhlDivision = Division // Backwards compatibility alias

export interface StatusHistoryEntry {
  id: string
  status: ShipmentStatus
  location: string
  timestamp: string
  description: string
  estimatedDelivery?: string
}

export interface InvoiceCharges {
  shipping: number
  fuel: number
  vatRate: number
  other: number
}

export interface InvoiceDetails {
  invoiceNumber: string
  vatNumber?: string
  incoterms?: string
  reasonForExport?: string
  declarationName?: string
  signatureData?: string
  sendInvoiceEmail?: boolean
  selectedTemplate: 'finish_express' | 'dhl_express' | 'commercial'
  dutiesTaxesPaidBy?: 'shipper' | 'receiver'
  invoiceDate: string
  paymentDueDate?: string
  charges?: InvoiceCharges
}

export interface FinishShipment {
  id: string
  tracking_number: string
  customer_id?: string
  sender_info: Address
  recipient_info: Address
  goods_info: GoodsInfo
  declared_weight: number
  declared_weight_unit: WeightUnit
  declared_weight_kg: number
  verified_weight_kg: number | null
  volumetric_weight_kg: number | null
  billable_weight_kg: number
  price_estimated: number
  price_final: number | null
  amount_paid: number
  balance_due: number
  shipment_status: FinishShipmentStatus
  payment_status: FinishPaymentStatus
  service_tier: 'STANDARD' | 'EXPRESS' | 'PRIORITY_FREIGHT'
  destination_zone: 'ZONE_1_LOCAL' | 'ZONE_2_NATIONAL' | 'ZONE_3_REGIONAL' | 'ZONE_4_INTERNATIONAL'
  admin_notes?: string
  verification_notes?: string
  current_location: string
  estimated_delivery: string
  actual_delivery?: string | null
  created_at: string
  updated_at: string
  images?: ShipmentImage[]
  payments?: PaymentRecord[]
  audit_logs?: AuditLog[]
  statusHistory?: StatusHistoryEntry[]
  invoice?: InvoiceDetails
}

// Master Consignment Model
export interface Consignment {
  id: string
  trackingNumber: string
  customer_id?: string
  sender: Address
  receiver: Address
  package: PackageDetails
  packages: PackageItem[]
  goods_info?: GoodsInfo
  declared_weight?: number
  declared_weight_unit?: WeightUnit
  declared_weight_kg?: number
  verified_weight_kg?: number | null
  price_estimated?: number
  price_final?: number | null
  amount_paid?: number
  balance_due?: number
  shipment_status?: FinishShipmentStatus
  payment_status?: FinishPaymentStatus
  status: ShipmentStatus
  currentLocation: string
  estimatedDelivery: string
  actualDelivery?: string
  createdAt: string
  updatedAt: string
  statusHistory: StatusHistoryEntry[]
  images?: ShipmentImage[]
  payments?: PaymentRecord[]
  audit_logs?: AuditLog[]
  invoice?: InvoiceDetails
}

export interface CreateConsignmentInput {
  sender: Address
  receiver: Address
  package: PackageDetails
  packages?: PackageItem[]
  goods_info?: GoodsInfo
  estimatedDelivery: string
  currentLocation: string
  division?: Division
  invoice?: InvoiceDetails
  service_tier?: 'STANDARD' | 'EXPRESS' | 'PRIORITY_FREIGHT'
  customer_id?: string
}

export interface UpdateConsignmentInput {
  status?: ShipmentStatus
  shipment_status?: FinishShipmentStatus
  payment_status?: FinishPaymentStatus
  verified_weight_kg?: number | null
  price_final?: number | null
  balance_due?: number
  amount_paid?: number
  currentLocation?: string
  estimatedDelivery?: string
  actualDelivery?: string
  admin_notes?: string
  verification_notes?: string
  statusHistoryEntry?: Omit<StatusHistoryEntry, 'id' | 'timestamp'>
  invoice?: InvoiceDetails
}

export interface TrackingResult {
  consignment: Consignment | null
  error?: string
}

export interface AdminCredentials {
  email: string
  password: string
}

export interface PaginatedConsignments {
  data: Consignment[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export interface DbShipment {
  id: string
  tracking_number: string
  customer_id?: string
  sender_info: Address
  recipient_info: Address
  goods_info: GoodsInfo
  declared_weight: number
  declared_weight_unit: WeightUnit
  declared_weight_kg: number
  verified_weight_kg: number | null
  volumetric_weight_kg: number | null
  billable_weight_kg: number
  price_estimated: number
  price_final: number | null
  amount_paid: number
  balance_due: number
  shipment_status: FinishShipmentStatus
  payment_status: FinishPaymentStatus
  service_tier: 'STANDARD' | 'EXPRESS' | 'PRIORITY_FREIGHT'
  destination_zone: string
  admin_notes?: string
  current_location: string
  estimated_delivery: string
  actual_delivery?: string | null
  created_at: string
  updated_at: string
}

export interface DbTrackingLog {
  id: string
  shipment_id: string
  status: ShipmentStatus
  location: string
  description: string
  timestamp: string
}
