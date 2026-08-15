import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { verifyToken } from '@/lib/jwt'
import { verifyShipment } from '@/lib/supabase'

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

    const body = await req.json()
    const { verified_weight_kg, notes, admin_name } = body

    if (verified_weight_kg === undefined || verified_weight_kg === null || isNaN(Number(verified_weight_kg))) {
      return NextResponse.json(
        { error: 'verified_weight_kg is required and must be a valid number' },
        { status: 400 }
      )
    }

    const weightNum = parseFloat(verified_weight_kg)
    if (weightNum <= 0) {
      return NextResponse.json(
        { error: 'verified_weight_kg must be greater than 0' },
        { status: 400 }
      )
    }

    const result = await verifyShipment(
      params.tracking,
      weightNum,
      notes || '',
      admin_name || 'Admin Specialist'
    )

    if (!result.success) {
      return NextResponse.json({ error: result.error || 'Verification failed' }, { status: 400 })
    }

    return NextResponse.json({
      success: true,
      consignment: result.consignment,
      priceAdjustment: result.priceAdjustment,
    })
  } catch (err: any) {
    console.error('POST /api/shipments/[tracking]/verify error:', err)
    return NextResponse.json(
      { error: err?.message || 'Verification processing failed' },
      { status: 500 }
    )
  }
}
