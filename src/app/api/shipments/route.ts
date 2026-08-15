import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { verifyToken } from '@/lib/jwt'
import { getConsignments, createConsignment } from '@/lib/supabase'
import type { CreateConsignmentInput } from '@/lib/types'

export const dynamic = 'force-dynamic'

async function authenticateAdmin(req: NextRequest): Promise<boolean> {
  const cookieStore = cookies()
  const token = cookieStore.get('admin_token')?.value || req.cookies.get('admin_token')?.value
  if (!token) return false
  const verified = await verifyToken(token)
  return !!verified
}

// GET /api/shipments — List shipments with filtering and pagination (admin only)
export async function GET(req: NextRequest) {
  try {
    const isAuthenticated = await authenticateAdmin(req)
    if (!isAuthenticated) {
      return NextResponse.json(
        { data: [], total: 0, authenticated: false },
        { status: 200 }
      )
    }

    const { searchParams } = new URL(req.url)
    const page = parseInt(searchParams.get('page') || '1', 10)
    const pageSize = parseInt(searchParams.get('pageSize') || '20', 10)
    const search = searchParams.get('search') || undefined
    const status = searchParams.get('status') || undefined
    const paymentStatus = searchParams.get('paymentStatus') || undefined

    const result = await getConsignments(page, pageSize, search, status, paymentStatus)
    return NextResponse.json(result, {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate',
      },
    })
  } catch (err: any) {
    console.error('GET /api/shipments error:', err)
    return NextResponse.json(
      { error: err?.message || 'Failed to fetch shipments' },
      { status: 500 }
    )
  }
}

// POST /api/shipments — Creates a new shipment (public — customers submit shipment declarations)
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const input: CreateConsignmentInput = body.input || body

    if (!input || !input.sender || !input.receiver) {
      return NextResponse.json(
        { error: 'Missing required sender, receiver or goods details' },
        { status: 400 }
      )
    }

    const created = await createConsignment(input)
    return NextResponse.json({ data: created }, { status: 201 })
  } catch (err: any) {
    console.error('POST /api/shipments error:', err)
    return NextResponse.json(
      { error: err?.message || 'Failed to create shipment' },
      { status: 500 }
    )
  }
}
