import { NextRequest, NextResponse } from 'next/server'
import { getConsignments } from '@/lib/supabase'
import { rateLimit } from '@/lib/rateLimit'

export const dynamic = 'force-dynamic'

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
}

// POST /api/shipments/lookup
// Body: { email: string }
// Returns public-safe shipment list for that sender email
// Rate limited: 5 requests per 5 minutes per IP
export async function POST(req: NextRequest) {
  // Rate limit
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || '127.0.0.1'
  const allowed = rateLimit(`lookup:${ip}`, 5, 5 * 60 * 1000)
  if (!allowed) {
    return NextResponse.json(
      { success: false, error: 'Too many lookups. Please wait a few minutes and try again.' },
      { status: 429 }
    )
  }

  try {
    const body = await req.json()
    const email = (body?.email || '').trim().toLowerCase()

    if (!email || !isValidEmail(email)) {
      return NextResponse.json(
        { success: false, error: 'Please enter a valid email address.' },
        { status: 400 }
      )
    }

    // Fetch all shipments and filter by sender email server-side
    const { data: all } = await getConsignments(1, 500)
    const matched = all.filter(
      c => c.sender?.email?.toLowerCase() === email
    )

    // Return only public-safe fields — no prices, no payment data
    const sanitized = matched.slice(0, 50).map(c => ({
      trackingNumber: c.trackingNumber,
      shipment_status: c.shipment_status || c.status,
      createdAt: c.createdAt,
      receiver: {
        name: c.receiver.name,
        city: c.receiver.city,
        country: c.receiver.country,
      },
      package: {
        description: c.package.description,
        weight: c.package.weight,
      },
    }))

    return NextResponse.json({ success: true, shipments: sanitized })
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: 'Lookup failed. Please try again.' },
      { status: 500 }
    )
  }
}
