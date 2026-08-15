import { NextRequest, NextResponse } from 'next/server'
import { createConsignment } from '@/lib/supabase'
import type { CreateConsignmentInput } from '@/lib/types'

export const dynamic = 'force-dynamic'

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
    console.error('POST /api/shipments/create error:', err)
    return NextResponse.json(
      { error: err?.message || 'Failed to create shipment' },
      { status: 500 }
    )
  }
}
