export type WeightUnit = 'kg' | 'lb'

/**
 * Smart Weight Converter Utility
 * Accepts weight and unit ('lb' | 'kg') and computes canonical_kg rounded to 3 decimal places.
 * 1 lb = 0.45359237 kg
 */
export function convertToCanonicalKg(weight: number, unit: WeightUnit = 'kg'): number {
  if (isNaN(weight) || weight <= 0) return 0
  
  if (unit === 'lb') {
    const kg = weight * 0.45359237
    return Math.round(kg * 1000) / 1000
  }
  
  return Math.round(weight * 1000) / 1000
}

/**
 * Converts kilograms to pounds rounded to 3 decimal places.
 */
export function convertKgToLb(kg: number): number {
  if (isNaN(kg) || kg <= 0) return 0
  const lb = kg / 0.45359237
  return Math.round(lb * 1000) / 1000
}

/**
 * Formats weight for display with unit.
 */
export function formatWeight(kg: number, unit: WeightUnit = 'kg'): string {
  if (unit === 'lb') {
    return `${convertKgToLb(kg).toFixed(2)} lb`
  }
  return `${Number(kg).toFixed(2)} kg`
}

export interface DimensionInput {
  length: number
  width: number
  height: number
  unit?: 'cm' | 'in'
}

/**
 * Calculates volumetric (dimensional) weight in kg.
 * Standard IATA divisor = 5000 for cm, or 139 for cubic inches.
 */
export function calculateVolumetricWeight(
  dimensions: DimensionInput,
  divisor: number = 5000
): number {
  const { length, width, height, unit = 'cm' } = dimensions
  if (!length || !width || !height || length <= 0 || width <= 0 || height <= 0) {
    return 0
  }

  let l = length
  let w = width
  let h = height

  // Convert inches to cm if necessary (1 in = 2.54 cm)
  if (unit === 'in') {
    l = l * 2.54
    w = w * 2.54
    h = h * 2.54
  }

  const cubicCm = l * w * h
  const volKg = cubicCm / divisor
  return Math.round(volKg * 1000) / 1000
}

/**
 * Determines the billable weight (higher of actual weight vs volumetric weight).
 */
export function getBillableWeight(
  actualKg: number,
  dimensions?: DimensionInput
): {
  billableWeightKg: number
  isVolumetric: boolean
  volumetricWeightKg: number
  actualWeightKg: number
} {
  const canonicalActual = Math.round(actualKg * 1000) / 1000
  const volWeight = dimensions ? calculateVolumetricWeight(dimensions) : 0
  const billable = Math.max(canonicalActual, volWeight)

  return {
    billableWeightKg: Math.round(billable * 1000) / 1000,
    isVolumetric: volWeight > canonicalActual,
    volumetricWeightKg: volWeight,
    actualWeightKg: canonicalActual,
  }
}
