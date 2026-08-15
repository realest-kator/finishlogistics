import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { revalidatePath, revalidateTag } from 'next/cache'
import { verifyToken } from '@/lib/jwt'
import {
  getShippingRates,
  getShippingRateById,
  createShippingRate,
  updateShippingRate,
  deleteShippingRate,
  resetDefaultShippingRates,
} from '@/lib/shipping-rates'

export const dynamic = 'force-dynamic'

function triggerRateRevalidation() {
  try {
    revalidatePath('/dashboard')
    revalidatePath('/shipments/new')
    revalidatePath('/admin/rates')
    revalidateTag('shipping_rates')
  } catch (e) {
    // Ignore in non-SSG environments
  }
}

/**
 * Verifies admin session token from cookies
 */
async function authenticateAdmin(req: NextRequest): Promise<boolean> {
  const cookieStore = cookies()
  const token = cookieStore.get('admin_token')?.value || req.cookies.get('admin_token')?.value
  if (!token) return false

  const verified = await verifyToken(token)
  return !!verified
}

/**
 * GET /api/admin/rates
 * Returns all destination shipping rates from database, with optional filtering
 */
export async function GET(req: NextRequest) {
  try {
    const isAuthenticated = await authenticateAdmin(req)
    if (!isAuthenticated) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized. Admin session required.' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(req.url)
    const search = searchParams.get('search') || undefined
    const region = searchParams.get('region') || undefined
    const activeOnly = searchParams.get('activeOnly') === 'true'

    const rates = await getShippingRates({ search, region, activeOnly })

    return NextResponse.json({
      success: true,
      count: rates.length,
      rates,
    })
  } catch (err: any) {
    console.error('Error fetching admin shipping rates:', err)
    return NextResponse.json(
      { success: false, error: err?.message || 'Failed to fetch shipping rates' },
      { status: 500 }
    )
  }
}

/**
 * POST /api/admin/rates
 * Creates a new country shipping rate or handles reset action
 */
export async function POST(req: NextRequest) {
  try {
    const isAuthenticated = await authenticateAdmin(req)
    if (!isAuthenticated) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized. Admin session required.' },
        { status: 401 }
      )
    }

    const body = await req.json()

    // Handle Reset Action
    if (body.action === 'reset_defaults') {
      const resetRates = await resetDefaultShippingRates()
      return NextResponse.json({
        success: true,
        message: 'Shipping rates successfully reset to default Finish Logistics customer price list.',
        rates: resetRates,
      })
    }

    const { country_name, price_per_kg, currency, flag_emoji, delivery_time_days, region, is_active } = body

    if (!country_name || !country_name.trim()) {
      return NextResponse.json(
        { success: false, error: 'Country name is required.' },
        { status: 400 }
      )
    }

    const price = Number(price_per_kg)
    if (isNaN(price) || price <= 0) {
      return NextResponse.json(
        { success: false, error: 'Price per KG must be a positive number.' },
        { status: 400 }
      )
    }

    const createdRate = await createShippingRate({
      country_name: country_name.trim(),
      price_per_kg: price,
      currency: currency || 'NGN',
      flag_emoji,
      delivery_time_days,
      region,
      is_active: is_active !== undefined ? is_active : true,
    })

    triggerRateRevalidation()

    return NextResponse.json({
      success: true,
      message: `Shipping rate for '${createdRate.country_name}' created successfully.`,
      rate: createdRate,
    })
  } catch (err: any) {
    console.error('Error creating shipping rate:', err)
    return NextResponse.json(
      { success: false, error: err?.message || 'Failed to create shipping rate' },
      { status: 500 }
    )
  }
}

/**
 * PUT / PATCH /api/admin/rates
 * Updates an existing country shipping rate (e.g. price per kg, active status)
 */
export async function PUT(req: NextRequest) {
  return handleRateUpdate(req)
}

export async function PATCH(req: NextRequest) {
  return handleRateUpdate(req)
}

async function handleRateUpdate(req: NextRequest) {
  try {
    const isAuthenticated = await authenticateAdmin(req)
    if (!isAuthenticated) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized. Admin session required.' },
        { status: 401 }
      )
    }

    const body = await req.json()
    const { id, country_name, price_per_kg, currency, flag_emoji, delivery_time_days, region, is_active } = body

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Shipping rate ID is required for update.' },
        { status: 400 }
      )
    }

    if (price_per_kg !== undefined) {
      const price = Number(price_per_kg)
      if (isNaN(price) || price <= 0) {
        return NextResponse.json(
          { success: false, error: 'Price per KG must be a positive number.' },
          { status: 400 }
        )
      }
    }

    const updatedRate = await updateShippingRate(id, {
      country_name,
      price_per_kg: price_per_kg !== undefined ? Number(price_per_kg) : undefined,
      currency,
      flag_emoji,
      delivery_time_days,
      region,
      is_active,
    })

    triggerRateRevalidation()

    return NextResponse.json({
      success: true,
      message: `Shipping rate for '${updatedRate.country_name}' updated successfully.`,
      rate: updatedRate,
    })
  } catch (err: any) {
    console.error('Error updating shipping rate:', err)
    return NextResponse.json(
      { success: false, error: err?.message || 'Failed to update shipping rate' },
      { status: 500 }
    )
  }
}

/**
 * DELETE /api/admin/rates
 * Soft-deactivates or deletes a country shipping rate
 */
export async function DELETE(req: NextRequest) {
  try {
    const isAuthenticated = await authenticateAdmin(req)
    if (!isAuthenticated) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized. Admin session required.' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(req.url)
    const id = searchParams.get('id')
    const hardDelete = searchParams.get('hard') === 'true'

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Shipping rate ID is required.' },
        { status: 400 }
      )
    }

    const deleted = await deleteShippingRate(id, hardDelete)

    triggerRateRevalidation()

    return NextResponse.json({
      success: true,
      message: hardDelete
        ? `Shipping rate '${id}' permanently deleted.`
        : `Shipping rate '${id}' has been deactivated.`,
      deleted,
    })
  } catch (err: any) {
    console.error('Error deleting shipping rate:', err)
    return NextResponse.json(
      { success: false, error: err?.message || 'Failed to delete shipping rate' },
      { status: 500 }
    )
  }
}
