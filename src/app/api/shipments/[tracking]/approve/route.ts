import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { verifyToken } from '@/lib/jwt'
import { approveShipment } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

async function authenticateAdmin(req: NextRequest): Promise<boolean> {
  const cookieStore = cookies()
  const token = cookieStore.get('admin_token')?.value || req.cookies.get('admin_token')?.value
  if (!token) return false
  const verified = await verifyToken(token)
  return !!verified
}

export async function POST(
  req: NextRequest,
  { params }: { params: { tracking: string } }
) {
  try {
    const isAuthenticated = await authenticateAdmin(req)
    if (!isAuthenticated) {
      return NextResponse.json(
        { error: 'Unauthorized. Admin session required.' },
        { status: 401 }
      )
    }

    const body = await req.json().catch(() => ({}))
    const {
      adminName,
      notes,
      dispatchLocation,
      targetStatus,
      overridePaymentStatus,
    } = body

    const trackingNumber = params.tracking?.trim()
    if (!trackingNumber) {
      return NextResponse.json({ error: 'Tracking number is required' }, { status: 400 })
    }

    const result = await approveShipment(trackingNumber, {
      adminName: adminName || 'Operations Administrator',
      notes: notes || 'Shipment approved & converted to active package for dispatch',
      dispatchLocation: dispatchLocation || 'Finish Logistics Central Departure Hub',
      targetStatus: targetStatus || 'APPROVED',
      overridePaymentStatus,
    })

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Approval failed' },
        { status: 400 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Shipment successfully approved and activated into package network',
      consignment: result.consignment,
    })
  } catch (err: any) {
    console.error('POST /api/shipments/[tracking]/approve error:', err)
    return NextResponse.json(
      { error: err?.message || 'Shipment approval failed' },
      { status: 500 }
    )
  }
}
