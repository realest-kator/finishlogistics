import { NextRequest, NextResponse } from 'next/server'
import { calculateShippingPrice } from '@/lib/pricing'
import { convertToCanonicalKg } from '@/lib/weight'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const {
      weight,
      weight_unit = 'kg',
      dimensions,
      origin_country,
      origin_state,
      destination_country,
      destination_state,
      handling_flags,
      declared_value,
      service_tier,
    } = body

    const canonicalKg = convertToCanonicalKg(Number(weight) || 0, weight_unit)
    const breakdown = calculateShippingPrice({
      weight_kg: canonicalKg,
      dimensions,
      origin_country,
      origin_state,
      destination_country,
      destination_state,
      handling_flags,
      declared_value: Number(declared_value) || 0,
      service_tier,
    })

    return NextResponse.json({
      canonical_weight_kg: canonicalKg,
      breakdown,
    })
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Price calculation failed' },
      { status: 500 }
    )
  }
}
