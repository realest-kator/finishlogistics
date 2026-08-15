import { supabaseAdmin, isRealSupabaseConfigured } from './supabase-client'
import type { ShippingRate, CreateShippingRateInput, UpdateShippingRateInput } from './types'
import { loadJsonFile, saveJsonFile } from './persistent-store'

/**
 * Official Finish Logistics Default Database Seed Rates (Customer NGN / KG)
 * These serve as the initial database state and runtime persistence fallback.
 */
export const DEFAULT_SHIPPING_RATES: ShippingRate[] = [
  { id: 'usa', country_name: 'USA', price_per_kg: 19000, currency: 'NGN', flag_emoji: '🇺🇸', region: 'North America', delivery_time_days: '3-5 Business Days', is_active: true, updated_at: new Date().toISOString() },
  { id: 'canada', country_name: 'Canada', price_per_kg: 19000, currency: 'NGN', flag_emoji: '🇨🇦', region: 'North America', delivery_time_days: '3-5 Business Days', is_active: true, updated_at: new Date().toISOString() },
  { id: 'holland', country_name: 'Holland', price_per_kg: 20000, currency: 'NGN', flag_emoji: '🇳🇱', region: 'Western Europe', delivery_time_days: '3-5 Business Days', is_active: true, updated_at: new Date().toISOString() },
  { id: 'uk', country_name: 'UK', price_per_kg: 10000, currency: 'NGN', flag_emoji: '🇬🇧', region: 'United Kingdom', delivery_time_days: '2-4 Business Days', is_active: true, updated_at: new Date().toISOString() },
  { id: 'germany', country_name: 'Germany', price_per_kg: 14000, currency: 'NGN', flag_emoji: '🇩🇪', region: 'Central Europe', delivery_time_days: '3-5 Business Days', is_active: true, updated_at: new Date().toISOString() },
  { id: 'italy', country_name: 'Italy', price_per_kg: 14000, currency: 'NGN', flag_emoji: '🇮🇹', region: 'Southern Europe', delivery_time_days: '3-5 Business Days', is_active: true, updated_at: new Date().toISOString() },
  { id: 'belgium', country_name: 'Belgium', price_per_kg: 14000, currency: 'NGN', flag_emoji: '🇧🇪', region: 'Western Europe', delivery_time_days: '3-5 Business Days', is_active: true, updated_at: new Date().toISOString() },
  { id: 'netherland', country_name: 'Netherland', price_per_kg: 16000, currency: 'NGN', flag_emoji: '🇳🇱', region: 'Western Europe', delivery_time_days: '3-5 Business Days', is_active: true, updated_at: new Date().toISOString() },
  { id: 'france', country_name: 'France', price_per_kg: 15000, currency: 'NGN', flag_emoji: '🇫🇷', region: 'Western Europe', delivery_time_days: '3-5 Business Days', is_active: true, updated_at: new Date().toISOString() },
  { id: 'ireland', country_name: 'Ireland (Dublin)', price_per_kg: 16700, currency: 'NGN', flag_emoji: '🇮🇪', region: 'Western Europe', delivery_time_days: '3-5 Business Days', is_active: true, updated_at: new Date().toISOString() },
  { id: 'czech', country_name: 'Czech Rep', price_per_kg: 16500, currency: 'NGN', flag_emoji: '🇨🇿', region: 'Central Europe', delivery_time_days: '4-6 Business Days', is_active: true, updated_at: new Date().toISOString() },
  { id: 'denmark', country_name: 'Denmark', price_per_kg: 17000, currency: 'NGN', flag_emoji: '🇩🇰', region: 'Northern Europe', delivery_time_days: '3-5 Business Days', is_active: true, updated_at: new Date().toISOString() },
  { id: 'austria', country_name: 'Austria', price_per_kg: 17000, currency: 'NGN', flag_emoji: '🇦🇹', region: 'Central Europe', delivery_time_days: '3-5 Business Days', is_active: true, updated_at: new Date().toISOString() },
  { id: 'hungary', country_name: 'Hungary', price_per_kg: 17000, currency: 'NGN', flag_emoji: '🇭🇺', region: 'Central Europe', delivery_time_days: '4-6 Business Days', is_active: true, updated_at: new Date().toISOString() },
  { id: 'poland', country_name: 'Poland', price_per_kg: 17000, currency: 'NGN', flag_emoji: '🇵🇱', region: 'Central Europe', delivery_time_days: '3-5 Business Days', is_active: true, updated_at: new Date().toISOString() },
  { id: 'sweden', country_name: 'Sweden', price_per_kg: 17000, currency: 'NGN', flag_emoji: '🇸🇪', region: 'Northern Europe', delivery_time_days: '3-5 Business Days', is_active: true, updated_at: new Date().toISOString() },
]

const initialRates = loadJsonFile<ShippingRate[]>('shipping_rates.json', DEFAULT_SHIPPING_RATES)

// In-Memory & File-backed persistent rate storage Map
const inMemoryRates: Map<string, ShippingRate> = new Map(
  initialRates.map((rate) => [rate.id, { ...rate }])
)

/**
 * Normalizes a country name into a standardized key/id
 */
export function normalizeCountryId(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}

/**
 * Returns matching flag emoji for common country queries
 */
export function inferCountryFlagEmoji(countryName: string): string {
  const q = countryName.toLowerCase().trim()
  const flagMap: Record<string, string> = {
    usa: '🇺🇸',
    'united states': '🇺🇸',
    us: '🇺🇸',
    canada: '🇨🇦',
    uk: '🇬🇧',
    'united kingdom': '🇬🇧',
    britain: '🇬🇧',
    england: '🇬🇧',
    germany: '🇩🇪',
    france: '🇫🇷',
    italy: '🇮🇹',
    holland: '🇳🇱',
    netherland: '🇳🇱',
    netherlands: '🇳🇱',
    belgium: '🇧🇪',
    ireland: '🇮🇪',
    'czech rep': '🇨🇿',
    czech: '🇨🇿',
    'czech republic': '🇨🇿',
    denmark: '🇩🇰',
    austria: '🇦🇹',
    hungary: '🇭🇺',
    poland: '🇵🇱',
    sweden: '🇸🇪',
    spain: '🇪🇸',
    portugal: '🇵🇹',
    norway: '🇳🇴',
    finland: '🇫🇮',
    switzerland: '🇨🇭',
    australia: '🇦🇺',
    china: '🇨🇳',
    japan: '🇯🇵',
    uae: '🇦🇪',
    dubai: '🇦🇪',
    ghana: '🇬🇭',
    nigeria: '🇳🇬',
    kenya: '🇰🇪',
    southafrica: '🇿🇦',
    'south africa': '🇿🇦',
    turkey: '🇹🇷',
    singapore: '🇸🇬',
    india: '🇮🇳',
    brazil: '🇧🇷',
    mexico: '🇲🇽',
  }
  return flagMap[q] || '🌍'
}

/**
 * Helper to match country query against dynamic shipping rates array with alias support
 */
export function findMatchingShippingRate(
  rates: ShippingRate[],
  countryQuery?: string
): ShippingRate | null {
  if (!countryQuery || !countryQuery.trim() || !rates || rates.length === 0) {
    return null
  }
  const q = countryQuery.trim().toLowerCase()

  // 1. Direct ID or exact Country Name match
  const exact = rates.find(
    (r) =>
      r.id.toLowerCase() === q ||
      r.country_name.toLowerCase() === q ||
      normalizeCountryId(r.country_name) === q
  )
  if (exact) return exact

  // 2. Standard Aliases & Synonyms
  if (q.includes('united states') || q === 'us' || q === 'usa' || q.includes('america')) {
    const match = rates.find(
      (r) => r.country_name.toLowerCase() === 'usa' || r.id === 'usa'
    )
    if (match) return match
  }

  if (
    q.includes('united kingdom') ||
    q === 'gb' ||
    q === 'gbr' ||
    q === 'great britain' ||
    q.includes('england') ||
    q.includes('london')
  ) {
    const match = rates.find(
      (r) => r.country_name.toLowerCase() === 'uk' || r.id === 'uk'
    )
    if (match) return match
  }

  if (q === 'holland') {
    const match = rates.find(
      (r) => r.country_name.toLowerCase() === 'holland' || r.id === 'holland'
    )
    if (match) return match
  }

  if (q === 'netherland' || q === 'netherlands' || q.includes('amsterdam')) {
    const match = rates.find(
      (r) =>
        r.country_name.toLowerCase().includes('netherland') ||
        r.id.includes('netherland') ||
        r.id === 'holland'
    )
    if (match) return match
  }

  if (q.includes('ireland') || q.includes('dublin')) {
    const match = rates.find(
      (r) =>
        r.country_name.toLowerCase().includes('ireland') ||
        r.id.includes('ireland')
    )
    if (match) return match
  }

  if (q.includes('czech') || q.includes('prague')) {
    const match = rates.find(
      (r) =>
        r.country_name.toLowerCase().includes('czech') ||
        r.id.includes('czech')
    )
    if (match) return match
  }

  // 3. Substring inclusion
  return (
    rates.find(
      (r) =>
        q.includes(r.country_name.toLowerCase()) ||
        r.country_name.toLowerCase().includes(q)
    ) || null
  )
}

/**
 * Fetch all shipping rates from the database (or in-memory cache)
 */
export async function getShippingRates(options?: {
  activeOnly?: boolean
  search?: string
  region?: string
}): Promise<ShippingRate[]> {
  let rates: ShippingRate[] = []

  if (isRealSupabaseConfigured) {
    try {
      let query = supabaseAdmin
        .from('shipping_rates')
        .select('*')
        .order('country_name', { ascending: true })

      if (options?.activeOnly) {
        query = query.eq('is_active', true)
      }

      if (options?.region && options.region !== 'ALL') {
        query = query.eq('region', options.region)
      }

      const { data, error } = await query

      if (!error && data && data.length > 0) {
        rates = data.map((d: any) => ({
          id: d.id,
          country_name: d.country_name,
          price_per_kg: Number(d.price_per_kg),
          currency: d.currency || 'NGN',
          flag_emoji: d.flag_emoji || inferCountryFlagEmoji(d.country_name),
          delivery_time_days: d.delivery_time_days || '3-5 Business Days',
          region: d.region || 'International',
          is_active: d.is_active ?? true,
          created_at: d.created_at,
          updated_at: d.updated_at,
        }))

        // Sync in-memory map
        rates.forEach((r) => inMemoryRates.set(r.id, r))
      } else {
        // If table exists but empty, return in-memory
        rates = Array.from(inMemoryRates.values())
      }
    } catch (err) {
      console.warn('Could not read shipping_rates from database, using cached runtime rates:', err)
      rates = Array.from(inMemoryRates.values())
    }
  } else {
    rates = Array.from(inMemoryRates.values())
  }

  // Apply filters in memory
  if (options?.activeOnly) {
    rates = rates.filter((r) => r.is_active)
  }

  if (options?.region && options.region !== 'ALL') {
    rates = rates.filter((r) => r.region?.toLowerCase() === options.region?.toLowerCase())
  }

  if (options?.search && options.search.trim()) {
    const q = options.search.trim().toLowerCase()
    rates = rates.filter(
      (r) =>
        r.country_name.toLowerCase().includes(q) ||
        r.region?.toLowerCase().includes(q) ||
        r.id.toLowerCase().includes(q)
    )
  }

  // Sort alphabetically by country name
  return rates.sort((a, b) => a.country_name.localeCompare(b.country_name))
}

/**
 * Get a specific shipping rate by ID
 */
export async function getShippingRateById(id: string): Promise<ShippingRate | null> {
  const rates = await getShippingRates()
  return rates.find((r) => r.id === id) || null
}

/**
 * Look up a shipping rate by country name or query
 */
export async function getShippingRateByCountry(
  countryQuery?: string,
  activeOnly: boolean = true
): Promise<ShippingRate | null> {
  const rates = await getShippingRates({ activeOnly })
  return findMatchingShippingRate(rates, countryQuery)
}

/**
 * Create a new destination shipping rate
 */
export async function createShippingRate(
  input: CreateShippingRateInput
): Promise<ShippingRate> {
  const trimmedName = input.country_name.trim()
  if (!trimmedName) {
    throw new Error('Country name is required.')
  }
  const numericPrice = Number(input.price_per_kg)
  if (isNaN(numericPrice) || numericPrice <= 0) {
    throw new Error('Price per KG must be a positive number.')
  }

  const id = normalizeCountryId(trimmedName)
  const nowStr = new Date().toISOString()

  const newRate: ShippingRate = {
    id,
    country_name: trimmedName,
    price_per_kg: Math.round(numericPrice),
    currency: input.currency || 'NGN',
    flag_emoji: input.flag_emoji || inferCountryFlagEmoji(trimmedName),
    delivery_time_days: input.delivery_time_days?.trim() || '3-5 Business Days',
    region: input.region?.trim() || 'International',
    is_active: input.is_active !== undefined ? input.is_active : true,
    created_at: nowStr,
    updated_at: nowStr,
  }

  // Save to in-memory map & persist to disk
  inMemoryRates.set(id, newRate)
  saveJsonFile('shipping_rates.json', Array.from(inMemoryRates.values()))

  // Persist to Supabase if configured
  if (isRealSupabaseConfigured) {
    try {
      const { error } = await supabaseAdmin.from('shipping_rates').upsert({
        id: newRate.id,
        country_name: newRate.country_name,
        price_per_kg: newRate.price_per_kg,
        currency: newRate.currency,
        flag_emoji: newRate.flag_emoji,
        delivery_time_days: newRate.delivery_time_days,
        region: newRate.region,
        is_active: newRate.is_active,
        updated_at: newRate.updated_at,
      })

      if (error) {
        console.warn('Error persisting shipping rate to Supabase:', error.message)
      }
    } catch (err) {
      console.warn('Could not insert shipping_rate to database:', err)
    }
  }

  return newRate
}

/**
 * Update an existing destination shipping rate
 */
export async function updateShippingRate(
  id: string,
  updates: UpdateShippingRateInput
): Promise<ShippingRate> {
  const existing = inMemoryRates.get(id) || (await getShippingRateById(id))
  if (!existing) {
    throw new Error(`Shipping rate for ID '${id}' not found.`)
  }

  const nowStr = new Date().toISOString()
  const updatedRate: ShippingRate = {
    ...existing,
    country_name: updates.country_name !== undefined ? updates.country_name.trim() : existing.country_name,
    price_per_kg:
      updates.price_per_kg !== undefined
        ? Math.max(0, Math.round(Number(updates.price_per_kg)))
        : existing.price_per_kg,
    currency: updates.currency || existing.currency,
    flag_emoji: updates.flag_emoji || existing.flag_emoji,
    delivery_time_days:
      updates.delivery_time_days !== undefined
        ? updates.delivery_time_days.trim()
        : existing.delivery_time_days,
    region: updates.region !== undefined ? updates.region.trim() : existing.region,
    is_active: updates.is_active !== undefined ? updates.is_active : existing.is_active,
    updated_at: nowStr,
  }

  // Update in-memory map & persist to disk
  inMemoryRates.set(id, updatedRate)
  saveJsonFile('shipping_rates.json', Array.from(inMemoryRates.values()))

  // Persist to Supabase if configured
  if (isRealSupabaseConfigured) {
    try {
      const { error } = await supabaseAdmin
        .from('shipping_rates')
        .update({
          country_name: updatedRate.country_name,
          price_per_kg: updatedRate.price_per_kg,
          currency: updatedRate.currency,
          flag_emoji: updatedRate.flag_emoji,
          delivery_time_days: updatedRate.delivery_time_days,
          region: updatedRate.region,
          is_active: updatedRate.is_active,
          updated_at: updatedRate.updated_at,
        })
        .eq('id', id)

      if (error) {
        console.warn('Error updating shipping rate in Supabase:', error.message)
      }
    } catch (err) {
      console.warn('Could not update shipping_rate in database:', err)
    }
  }

  return updatedRate
}

/**
 * Delete or deactivate a destination shipping rate
 */
export async function deleteShippingRate(
  id: string,
  hardDelete: boolean = false
): Promise<boolean> {
  if (hardDelete) {
    inMemoryRates.delete(id)
    saveJsonFile('shipping_rates.json', Array.from(inMemoryRates.values()))
    if (isRealSupabaseConfigured) {
      try {
        await supabaseAdmin.from('shipping_rates').delete().eq('id', id)
      } catch (err) {
        console.warn('Could not hard delete rate from Supabase:', err)
      }
    }
    return true
  } else {
    // Soft delete / deactivate
    await updateShippingRate(id, { is_active: false })
    return true
  }
}

/**
 * Resets/re-seeds the shipping rates to the official Finish Logistics defaults
 */
export async function resetDefaultShippingRates(): Promise<ShippingRate[]> {
  inMemoryRates.clear()
  DEFAULT_SHIPPING_RATES.forEach((rate) => {
    inMemoryRates.set(rate.id, { ...rate, updated_at: new Date().toISOString() })
  })
  saveJsonFile('shipping_rates.json', Array.from(inMemoryRates.values()))

  if (isRealSupabaseConfigured) {
    try {
      for (const rate of DEFAULT_SHIPPING_RATES) {
        await supabaseAdmin.from('shipping_rates').upsert({
          id: rate.id,
          country_name: rate.country_name,
          price_per_kg: rate.price_per_kg,
          currency: rate.currency,
          flag_emoji: rate.flag_emoji,
          delivery_time_days: rate.delivery_time_days,
          region: rate.region,
          is_active: rate.is_active,
          updated_at: new Date().toISOString(),
        })
      }
    } catch (err) {
      console.warn('Could not reset shipping rates in Supabase:', err)
    }
  }

  return Array.from(inMemoryRates.values())
}
