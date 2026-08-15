import { NextRequest, NextResponse } from 'next/server'
import {
  getShippingRates,
  getShippingRateByCountry,
  findMatchingShippingRate,
} from '@/lib/shipping-rates'
import {
  calculateCountryShippingCost,
  formatCurrency,
  mapShippingRateToCountryRate,
} from '@/lib/pricing'

export const dynamic = 'force-dynamic'

/**
 * GET /api/rates
 * Returns active database-driven Finish Logistics customer shipping rates per kilogram.
 * Strictly excludes any internal costs, partnership base rates, or margins.
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const countryQuery = searchParams.get('country')
    const weightParam = searchParams.get('weight')

    // Fetch all active shipping rates from the database/storage
    const activeRates = await getShippingRates({ activeOnly: true })

    if (countryQuery) {
      const match = findMatchingShippingRate(activeRates, countryQuery)
      if (!match) {
        return NextResponse.json(
          {
            success: false,
            error: `Destination country '${countryQuery}' not found in active customer price list.`,
          },
          { status: 404 }
        )
      }

      const weightKg = weightParam ? parseFloat(weightParam) : 1
      const calculation = calculateCountryShippingCost(match.country_name, weightKg, activeRates)

      return NextResponse.json({
        success: true,
        countryRate: {
          id: match.id,
          country: match.country_name,
          ratePerKg: match.price_per_kg,
          currency: match.currency,
          formattedRatePerKg: formatCurrency(match.price_per_kg, match.currency),
          flagEmoji: match.flag_emoji,
          region: match.region,
          deliveryTimeDays: match.delivery_time_days,
        },
        calculation,
      })
    }

    // Map to public customer rate models
    const customerRates = activeRates.map((item) => ({
      id: item.id,
      country: item.country_name,
      ratePerKg: item.price_per_kg,
      currency: item.currency,
      formattedRatePerKg: formatCurrency(item.price_per_kg, item.currency),
      flagEmoji: item.flag_emoji,
      region: item.region,
      deliveryTimeDays: item.delivery_time_days,
      updatedAt: item.updated_at,
    }))

    return NextResponse.json({
      success: true,
      currency: 'NGN',
      count: customerRates.length,
      rates: customerRates,
    })
  } catch (err: any) {
    console.error('Error in GET /api/rates:', err)
    return NextResponse.json(
      { success: false, error: err?.message || 'Failed to retrieve rates' },
      { status: 500 }
    )
  }
}

/**
 * POST /api/rates
 * Calculates instant customer shipping rate based on destination country and weight in KG using dynamic database rates.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { destination_country, weight_kg } = body

    if (!destination_country) {
      return NextResponse.json(
        { success: false, error: 'Destination country is required.' },
        { status: 400 }
      )
    }

    const weight = typeof weight_kg === 'number' ? weight_kg : parseFloat(weight_kg) || 0
    const activeRates = await getShippingRates({ activeOnly: true })
    const calculation = calculateCountryShippingCost(destination_country, weight, activeRates)

    if (!calculation) {
      return NextResponse.json(
        {
          success: false,
          error: `Destination country '${destination_country}' is not recognized in active customer pricing catalog.`,
        },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      country: calculation.country,
      ratePerKg: calculation.ratePerKg,
      weightKg: calculation.weightKg,
      totalCost: calculation.totalCost,
      currency: calculation.currency,
      formattedRatePerKg: calculation.formattedRatePerKg,
      formattedTotalCost: calculation.formattedTotalCost,
      deliveryTimeDays: calculation.deliveryTimeDays,
      flagEmoji: calculation.flagEmoji,
    })
  } catch (err: any) {
    console.error('Error in POST /api/rates:', err)
    return NextResponse.json(
      { success: false, error: err?.message || 'Failed to calculate shipping cost' },
      { status: 500 }
    )
  }
}
