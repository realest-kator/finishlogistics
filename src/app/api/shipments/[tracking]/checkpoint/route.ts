import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { verifyToken } from '@/lib/jwt'
import { addTrackingCheckpoint } from '@/lib/supabase'
import type { FinishShipmentStatus } from '@/lib/types'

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
    const { status, location, description, estimatedDelivery, adminName } = body

    if (!status || !location) {
      return NextResponse.json(
        { error: 'Status and location are required fields' },
        { status: 400 }
      )
    }

    const trackingNumber = params.tracking?.trim()
    if (!trackingNumber) {
      return NextResponse.json({ error: 'Tracking number is required' }, { status: 400 })
    }

    const result = await addTrackingCheckpoint(trackingNumber, {
      status: status as FinishShipmentStatus,
      location: String(location).trim(),
      description: description ? String(description).trim() : `Package status updated to ${status} at ${location}`,
      estimatedDelivery,
      adminName: adminName || 'Admin Dispatch Controller',
    })

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Failed to add checkpoint' },
        { status: 400 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Checkpoint milestone recorded successfully',
      consignment: result.consignment,
    })
  } catch (err: any) {
    console.error('POST /api/shipments/[tracking]/checkpoint error:', err)
    return NextResponse.json(
      { error: err?.message || 'Checkpoint creation failed' },
      { status: 500 }
    )
  }
}
