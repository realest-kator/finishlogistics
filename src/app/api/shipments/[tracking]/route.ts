import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { verifyToken } from '@/lib/jwt'
import { getConsignmentByTracking, updateConsignment, deleteConsignment } from '@/lib/supabase'
import type { UpdateConsignmentInput } from '@/lib/types'

export const dynamic = 'force-dynamic'

async function authenticateAdmin(req: NextRequest): Promise<boolean> {
  const cookieStore = await cookies()
  const token = cookieStore.get('admin_token')?.value || req.cookies.get('admin_token')?.value
  if (!token) return false
  const verified = await verifyToken(token)
  return !!verified
}

// GET /api/shipments/[tracking] - Admin detail view
export async function GET(
  req: NextRequest,
  props: { params: Promise<{ tracking: string }> | { tracking: string } }
) {
  try {
    const resolvedParams = await props.params
    const tracking = resolvedParams?.tracking || ''
    const isAuthenticated = await authenticateAdmin(req)
    if (!isAuthenticated) {
      return NextResponse.json(
        { error: 'Unauthorized. Admin session required.' },
        { status: 401 }
      )
    }

    const shipment = await getConsignmentByTracking(tracking)
    if (!shipment) {
      return NextResponse.json({ error: 'Shipment not found' }, { status: 404 })
    }
    return NextResponse.json(
      { data: shipment },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate',
        },
      }
    )
  } catch (err: any) {
    console.error('GET /api/shipments/[tracking] error:', err)
    return NextResponse.json(
      { error: err?.message || 'Failed to fetch shipment' },
      { status: 500 }
    )
  }
}

// PUT /api/shipments/[tracking] - Admin update
export async function PUT(
  req: NextRequest,
  props: { params: Promise<{ tracking: string }> | { tracking: string } }
) {
  try {
    const resolvedParams = await props.params
    const tracking = resolvedParams?.tracking || ''
    const isAuthenticated = await authenticateAdmin(req)
    if (!isAuthenticated) {
      return NextResponse.json(
        { error: 'Unauthorized. Admin session required.' },
        { status: 401 }
      )
    }

    const input: UpdateConsignmentInput = await req.json()
    const result = await updateConsignment(tracking, input)
    if (!result) {
      return NextResponse.json({ error: 'Shipment not found' }, { status: 404 })
    }
    return NextResponse.json({ data: result })
  } catch (err: any) {
    console.error('PUT /api/shipments/[tracking] error:', err)
    return NextResponse.json(
      { error: err?.message || 'Failed to update shipment' },
      { status: 500 }
    )
  }
}

// DELETE /api/shipments/[tracking] - Admin delete
export async function DELETE(
  req: NextRequest,
  props: { params: Promise<{ tracking: string }> | { tracking: string } }
) {
  try {
    const resolvedParams = await props.params
    const tracking = resolvedParams?.tracking || ''
    const isAuthenticated = await authenticateAdmin(req)
    if (!isAuthenticated) {
      return NextResponse.json(
        { error: 'Unauthorized. Admin session required.' },
        { status: 401 }
      )
    }

    const success = await deleteConsignment(tracking)
    if (!success) {
      return NextResponse.json({ error: 'Shipment not found or delete failed' }, { status: 404 })
    }
    return NextResponse.json({ success: true })
  } catch (err: any) {
    console.error('DELETE /api/shipments/[tracking] error:', err)
    return NextResponse.json(
      { error: err?.message || 'Failed to delete shipment' },
      { status: 500 }
    )
  }
}
