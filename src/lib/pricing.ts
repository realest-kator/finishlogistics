import { DimensionInput, getBillableWeight } from './weight'
import {
  DEFAULT_SHIPPING_RATES,
  findMatchingShippingRate,
  normalizeCountryId,
  inferCountryFlagEmoji,
} from './shipping-rates'
import type { ShippingRate } from './types'

/**
 * Official Finish Logistics Customer Pricing Type (NGN / KG)
 * Contains strictly customer-facing rates per kilogram for approved international destinations.
 * Dynamically populated from database.
 */
export interface OfficialCountryRate {
  id: string
  country: string
  ratePerKg: number
  currency: 'NGN' | 'USD'
  flagEmoji: string
  region: string
  deliveryTimeDays: string
}

/**
 * Map database ShippingRate model to OfficialCountryRate presentation model
 */
export function mapShippingRateToCountryRate(rate: ShippingRate): OfficialCountryRate {
  return {
    id: rate.id,
    country: rate.country_name,
    ratePerKg: rate.price_per_kg,
    currency: rate.currency || 'NGN',
    flagEmoji: rate.flag_emoji || inferCountryFlagEmoji(rate.country_name),
    region: rate.region || 'International',
    deliveryTimeDays: rate.delivery_time_days || '3-5 Business Days',
  }
}

/**
 * Seed fallback array for backward-compatibility & initial rendering
 */
export const OFFICIAL_COUNTRY_RATES: OfficialCountryRate[] = DEFAULT_SHIPPING_RATES.map(mapShippingRateToCountryRate)

/**
 * Lookup helper to find country rate by query with fuzzy and alias matching.
 * Can search custom dynamic database rates list or fallback to default dataset.
 */
export function findOfficialCountryRate(
  countryQuery?: string,
  dynamicRates?: ShippingRate[] | OfficialCountryRate[]
): OfficialCountryRate | null {
  if (!countryQuery || !countryQuery.trim()) return null

  // If dynamic rates provided, map if needed
  if (dynamicRates && dynamicRates.length > 0) {
    const asShippingRates: ShippingRate[] = dynamicRates.map((r: any) => ({
      id: r.id,
      country_name: r.country_name || r.country,
      price_per_kg: r.price_per_kg !== undefined ? r.price_per_kg : r.ratePerKg,
      currency: r.currency || 'NGN',
      flag_emoji: r.flag_emoji || r.flagEmoji,
      region: r.region,
      delivery_time_days: r.delivery_time_days || r.deliveryTimeDays,
      is_active: r.is_active !== undefined ? r.is_active : true,
    }))

    const match = findMatchingShippingRate(asShippingRates, countryQuery)
    return match ? mapShippingRateToCountryRate(match) : null
  }

  // Fallback to default shipping rates
  const match = findMatchingShippingRate(DEFAULT_SHIPPING_RATES, countryQuery)
  return match ? mapShippingRateToCountryRate(match) : null
}

/**
 * Calculates direct country shipping price given a country and weight in KG
 */
export interface CountryRateCalculationResult {
  country: string
  ratePerKg: number
  weightKg: number
  totalCost: number
  currency: 'NGN' | 'USD'
  formattedRatePerKg: string
  formattedTotalCost: string
  deliveryTimeDays: string
  flagEmoji: string
}

export function calculateCountryShippingCost(
  countryName: string,
  weightKg: number,
  dynamicRates?: ShippingRate[] | OfficialCountryRate[]
): CountryRateCalculationResult | null {
  const rateItem = findOfficialCountryRate(countryName, dynamicRates)
  if (!rateItem) return null

  const validWeight = Math.max(0, Number(weightKg) || 0)
  // Total cost = Rate per KG * total weight
  const totalCost = Math.round(rateItem.ratePerKg * validWeight)

  return {
    country: rateItem.country,
    ratePerKg: rateItem.ratePerKg,
    weightKg: validWeight,
    totalCost,
    currency: rateItem.currency,
    formattedRatePerKg: formatCurrency(rateItem.ratePerKg, rateItem.currency),
    formattedTotalCost: formatCurrency(totalCost, rateItem.currency),
    deliveryTimeDays: rateItem.deliveryTimeDays,
    flagEmoji: rateItem.flagEmoji,
  }
}

export type DestinationZone =
  | 'ZONE_1_LOCAL'
  | 'ZONE_2_NATIONAL'
  | 'ZONE_3_REGIONAL'
  | 'ZONE_4_INTERNATIONAL'

export interface SpecialHandlingFlags {
  fragile?: boolean
  perishable?: boolean
  valuable?: boolean
  hazardous?: boolean
}

export interface PricingTier {
  minKg: number
  maxKg: number
  basePrice: number
  pricePerKg: number
}

export interface ZoneConfig {
  zone: DestinationZone
  name: string
  description: string
  currency: 'NGN' | 'USD'
  fuelSurchargePercent: number
  vatPercent: number
  tiers: PricingTier[]
}

export const ZONE_PRICING_CONFIG: Record<DestinationZone, ZoneConfig> = {
  ZONE_1_LOCAL: {
    zone: 'ZONE_1_LOCAL',
    name: 'Intra-State / Local Express',
    description: 'Same city or state direct delivery',
    currency: 'NGN',
    fuelSurchargePercent: 5,
    vatPercent: 7.5,
    tiers: [
      { minKg: 0, maxKg: 2, basePrice: 3500, pricePerKg: 0 },
      { minKg: 2, maxKg: 10, basePrice: 3500, pricePerKg: 800 },
      { minKg: 10, maxKg: 30, basePrice: 9900, pricePerKg: 650 },
      { minKg: 30, maxKg: 999999, basePrice: 22900, pricePerKg: 500 },
    ],
  },
  ZONE_2_NATIONAL: {
    zone: 'ZONE_2_NATIONAL',
    name: 'National / Inter-State Corridor',
    description: 'Between major commercial state hubs',
    currency: 'NGN',
    fuelSurchargePercent: 7.5,
    vatPercent: 7.5,
    tiers: [
      { minKg: 0, maxKg: 2, basePrice: 6500, pricePerKg: 0 },
      { minKg: 2, maxKg: 10, basePrice: 6500, pricePerKg: 1500 },
      { minKg: 10, maxKg: 30, basePrice: 18500, pricePerKg: 1200 },
      { minKg: 30, maxKg: 999999, basePrice: 42500, pricePerKg: 950 },
    ],
  },
  ZONE_3_REGIONAL: {
    zone: 'ZONE_3_REGIONAL',
    name: 'Regional / West Africa Corridor',
    description: 'Cross-border express within ECOWAS/West Africa',
    currency: 'NGN',
    fuelSurchargePercent: 10,
    vatPercent: 7.5,
    tiers: [
      { minKg: 0, maxKg: 2, basePrice: 22000, pricePerKg: 0 },
      { minKg: 2, maxKg: 10, basePrice: 22000, pricePerKg: 4500 },
      { minKg: 10, maxKg: 30, basePrice: 58000, pricePerKg: 3800 },
      { minKg: 30, maxKg: 999999, basePrice: 134000, pricePerKg: 3000 },
    ],
  },
  ZONE_4_INTERNATIONAL: {
    zone: 'ZONE_4_INTERNATIONAL',
    name: 'Global Express Air Freight',
    description: 'Worldwide door-to-door air express to 220+ countries',
    currency: 'NGN',
    fuelSurchargePercent: 12,
    vatPercent: 7.5,
    tiers: [
      { minKg: 0, maxKg: 1, basePrice: 45000, pricePerKg: 0 },
      { minKg: 1, maxKg: 5, basePrice: 45000, pricePerKg: 12000 },
      { minKg: 5, maxKg: 20, basePrice: 93000, pricePerKg: 9500 },
      { minKg: 20, maxKg: 999999, basePrice: 235500, pricePerKg: 7800 },
    ],
  },
}

export interface PricingCalculationInput {
  weight_kg: number
  dimensions?: DimensionInput
  destination_zone?: DestinationZone
  destination_country?: string
  destination_state?: string
  origin_country?: string
  origin_state?: string
  handling_flags?: SpecialHandlingFlags
  declared_value?: number
  service_tier?: 'STANDARD' | 'EXPRESS' | 'NEXT_DAY_AIR' | 'PRIORITY_FREIGHT' | string
  customRates?: ShippingRate[] | OfficialCountryRate[]
  minimum_route_fare?: number
  express_markup_percent?: number
  next_day_markup_percent?: number
  fragile_markup_percent?: number
  valuable_markup_percent?: number
  perishable_markup_percent?: number
  hazardous_markup_percent?: number
}

export interface PriceBreakdown {
  destinationZone: DestinationZone
  destinationZoneName: string
  actualWeightKg: number
  volumetricWeightKg: number
  billableWeightKg: number
  isVolumetric: boolean
  basePrice: number
  weightCharge: number
  subtotalWeightPrice: number
  handlingSurcharges: {
    fragile: number
    perishable: number
    valuable: number
    hazardous: number
    total: number
  }
  serviceTierMultiplier: number
  fuelSurcharge: number
  vatAmount: number
  insuranceFee: number
  totalPrice: number
  currency: 'NGN' | 'USD'
  formattedTotal: string
}

/**
 * Automatically detects the shipping destination zone based on origin and destination addresses.
 */
export function detectDestinationZone(
  originCountry: string = 'Nigeria',
  originState: string = 'Lagos',
  destinationCountry: string = 'Nigeria',
  destinationState: string = 'Lagos'
): DestinationZone {
  const oCountry = originCountry.trim().toLowerCase()
  const dCountry = destinationCountry.trim().toLowerCase()
  const oState = originState.trim().toLowerCase()
  const dState = destinationState.trim().toLowerCase()

  if (oCountry !== dCountry) {
    const westAfricanCountries = [
      'ghana', 'benin', 'togo', 'cote d\'ivoire', 'ivory coast',
      'senegal', 'cameroon', 'niger', 'mali', 'burkina faso', 'liberia', 'sierra leone'
    ]
    if (westAfricanCountries.includes(dCountry)) {
      return 'ZONE_3_REGIONAL'
    }
    return 'ZONE_4_INTERNATIONAL'
  }

  if (oState && dState && oState === dState) {
    return 'ZONE_1_LOCAL'
  }

  return 'ZONE_2_NATIONAL'
}

/**
 * Calculates itemized shipping price based on billable weight, zone, country, and handling flags.
 * Enforces dynamic base price matrix, route minimum fares, and percentage markups.
 */
export function calculateShippingPrice(input: PricingCalculationInput): PriceBreakdown {
  const officialCountry = findOfficialCountryRate(input.destination_country, input.customRates)
  const zone =
    input.destination_zone ||
    detectDestinationZone(
      input.origin_country || 'Nigeria',
      input.origin_state || 'Lagos',
      input.destination_country || 'Nigeria',
      input.destination_state || 'Lagos'
    )

  const config = ZONE_PRICING_CONFIG[zone]
  const { billableWeightKg, isVolumetric, volumetricWeightKg, actualWeightKg } =
    getBillableWeight(input.weight_kg, input.dimensions)

  let basePrice = 0
  let weightCharge = 0
  let rawBaseCost = 0

  if (officialCountry) {
    // Rate per KG * billable weight
    const ratePerKg = officialCountry.ratePerKg
    rawBaseCost = Math.round(ratePerKg * billableWeightKg)
    basePrice = ratePerKg
    weightCharge = rawBaseCost
  } else {
    // Find matching tier in zone
    const tier =
      config.tiers.find(
        (t) => billableWeightKg >= t.minKg && billableWeightKg < t.maxKg
      ) || config.tiers[config.tiers.length - 1]

    basePrice = tier.basePrice
    const excessWeight = Math.max(0, billableWeightKg - tier.minKg)
    weightCharge = Math.round(excessWeight * tier.pricePerKg)
    rawBaseCost = basePrice + weightCharge
  }

  // Minimum Route Fare Enforcement: Math.max(Base Cost, MinimumRouteFare)
  const minFare = input.minimum_route_fare !== undefined ? input.minimum_route_fare : 5000
  const subtotalBaseCost = Math.max(rawBaseCost, minFare)

  // Dynamic Percentage Markups & Add-On Multipliers
  const expressPercent = (input.express_markup_percent !== undefined ? input.express_markup_percent : 25) / 100
  const nextDayPercent = (input.next_day_markup_percent !== undefined ? input.next_day_markup_percent : 50) / 100
  const fragilePercent = (input.fragile_markup_percent !== undefined ? input.fragile_markup_percent : 15) / 100
  const valuablePercent = (input.valuable_markup_percent !== undefined ? input.valuable_markup_percent : 10) / 100
  const perishablePercent = (input.perishable_markup_percent !== undefined ? input.perishable_markup_percent : 20) / 100
  const hazardousPercent = (input.hazardous_markup_percent !== undefined ? input.hazardous_markup_percent : 35) / 100

  // 1. Delivery Speed Tier Increment
  let speedTierPercent = 0
  if (input.service_tier === 'EXPRESS') {
    speedTierPercent = expressPercent
  } else if (input.service_tier === 'NEXT_DAY_AIR') {
    speedTierPercent = nextDayPercent
  } else if (input.service_tier === 'PRIORITY_FREIGHT') {
    speedTierPercent = 0.60
  }

  // 2. Special Handling & Protection Option Increments
  const flags = input.handling_flags || {}
  const fragileMarkup = flags.fragile ? fragilePercent : 0
  const perishableMarkup = flags.perishable ? perishablePercent : 0
  const valuableMarkup = flags.valuable ? valuablePercent : 0
  const hazardousMarkup = flags.hazardous ? hazardousPercent : 0

  const sumOfHandlingPercentages = fragileMarkup + perishableMarkup + valuableMarkup + hazardousMarkup
  const totalMarkupPercentage = speedTierPercent + sumOfHandlingPercentages

  // Final Estimated Price = Base Cost * (1 + SumOfSelectedPercentages)
  const baseCostWithMarkups = Math.round(subtotalBaseCost * (1 + totalMarkupPercentage))

  const fragileSurcharge = Math.round(subtotalBaseCost * fragileMarkup)
  const perishableSurcharge = Math.round(subtotalBaseCost * perishableMarkup)
  const valuableSurcharge = Math.round(subtotalBaseCost * valuableMarkup)
  const hazardousSurcharge = Math.round(subtotalBaseCost * hazardousMarkup)

  // Optional insurance fee if declared value provided
  let insuranceFee = 0
  if (input.declared_value && input.declared_value > 0) {
    insuranceFee = Math.round(input.declared_value * 0.015)
  }

  const totalPrice = Math.round(baseCostWithMarkups + insuranceFee)

  return {
    destinationZone: zone,
    destinationZoneName: officialCountry ? `${officialCountry.country} Express Air` : config.name,
    actualWeightKg,
    volumetricWeightKg,
    billableWeightKg,
    isVolumetric,
    basePrice,
    weightCharge,
    subtotalWeightPrice: subtotalBaseCost,
    handlingSurcharges: {
      fragile: fragileSurcharge,
      perishable: perishableSurcharge,
      valuable: valuableSurcharge,
      hazardous: hazardousSurcharge,
      total: fragileSurcharge + perishableSurcharge + valuableSurcharge + hazardousSurcharge,
    },
    serviceTierMultiplier: 1 + speedTierPercent,
    fuelSurcharge: 0,
    vatAmount: 0,
    insuranceFee,
    totalPrice,
    currency: config.currency,
    formattedTotal: formatCurrency(totalPrice, config.currency),
  }
}

/**
 * Shared pricing calculation function for client previews & server API routes (createConsignment / /api/shipments/create).
 * Re-evaluates final price on backend booking submission to prevent price tampering.
 */
export const calculateShipmentCost = calculateShippingPrice

/**
 * Formats monetary currency display
 */
export function formatCurrency(amount: number, currency: 'NGN' | 'USD' = 'NGN'): string {
  if (currency === 'USD') {
    return `$${Number(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  }
  return `₦${Number(amount).toLocaleString('en-NG', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`
}

export interface PriceAdjustmentResult {
  estimatedPrice: number
  finalPrice: number
  priceDifference: number // finalPrice - estimatedPrice
  amountPaidSoFar: number
  balanceDue: number
  refundAmount: number
  isAdditionalPaymentRequired: boolean
  isOverpaid: boolean
  isExactMatch: boolean
  recommendedPaymentStatus: 'PENDING' | 'PARTIALLY_PAID' | 'PAID' | 'OVERPAID' | 'REFUNDED'
  recommendedShipmentStatus:
    | 'AWAITING_PAYMENT'
    | 'AWAITING_ADDITIONAL_PAYMENT'
    | 'APPROVED'
}

/**
 * Calculates price adjustments when verified weight differs from declared weight
 */
export function calculatePriceAdjustment(
  estimatedPrice: number,
  finalPrice: number,
  amountPaidSoFar: number = 0
): PriceAdjustmentResult {
  const priceDifference = Math.round(finalPrice - estimatedPrice)
  const balanceDue = Math.max(0, Math.round(finalPrice - amountPaidSoFar))
  const refundAmount = amountPaidSoFar > finalPrice ? Math.round(amountPaidSoFar - finalPrice) : 0

  const isAdditionalPaymentRequired = balanceDue > 0
  const isOverpaid = amountPaidSoFar > finalPrice
  const isExactMatch = priceDifference === 0

  let recommendedPaymentStatus: 'PENDING' | 'PARTIALLY_PAID' | 'PAID' | 'OVERPAID' | 'REFUNDED' = 'PENDING'
  if (amountPaidSoFar >= finalPrice && finalPrice > 0) {
    recommendedPaymentStatus = isOverpaid ? 'OVERPAID' : 'PAID'
  } else if (amountPaidSoFar > 0) {
    recommendedPaymentStatus = 'PARTIALLY_PAID'
  }

  let recommendedShipmentStatus:
    | 'AWAITING_PAYMENT'
    | 'AWAITING_ADDITIONAL_PAYMENT'
    | 'APPROVED' = 'AWAITING_PAYMENT'

  if (balanceDue === 0 && amountPaidSoFar >= finalPrice && finalPrice > 0) {
    recommendedShipmentStatus = 'APPROVED'
  } else if (priceDifference > 0 && amountPaidSoFar > 0) {
    recommendedShipmentStatus = 'AWAITING_ADDITIONAL_PAYMENT'
  } else if (balanceDue > 0) {
    recommendedShipmentStatus = 'AWAITING_PAYMENT'
  }

  return {
    estimatedPrice,
    finalPrice,
    priceDifference,
    amountPaidSoFar,
    balanceDue,
    refundAmount,
    isAdditionalPaymentRequired,
    isOverpaid,
    isExactMatch,
    recommendedPaymentStatus,
    recommendedShipmentStatus,
  }
}
