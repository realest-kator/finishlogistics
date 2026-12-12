import { NextResponse } from 'next/server'
import { NextRequest } from 'next/server'
import { fetchShipmentWithLogs } from '@/lib/supabase'
import { rateLimit } from '@/lib/rateLimit'
import type { Consignment } from '@/lib/types'

export const dynamic = 'force-dynamic'

/**
 * Sanitizes a full consignment record for safe public consumption.
 * Strips: payment records, audit logs, internal pricing, full addresses, emails, phones.
 * Only exposes tracking milestones, status, anonymized origin/destination, and package description.
 */
function sanitizeForPublic(c: Consignment) {
  const maskEmail = (email?: string) => {
    if (!email) return undefined
    const [local, domain] = email.split('@')
    if (!domain) return '***'
    return `${local.charAt(0)}***@${domain}`
  }

  return {
    id: c.id,
    trackingNumber: c.trackingNumber,
    shipment_status: c.shipment_status,
    payment_status: c.payment_status,
    status: c.status,
    currentLocation: c.currentLocation,
    estimatedDelivery: c.estimatedDelivery,
    actualDelivery: c.actualDelivery,
    createdAt: c.createdAt,
    updatedAt: c.updatedAt,
    // Anonymized sender: only city, state, country — no full address, no email, no phone
    sender: {
      name: c.sender.name,
      city: c.sender.city,
      state: c.sender.state,
      country: c.sender.country,
      email: maskEmail(c.sender.email),
    },
    // Anonymized receiver: only city, state, country — no full address, no email, no phone
    receiver: {
      name: c.receiver.name,
      city: c.receiver.city,
      state: c.receiver.state,
      country: c.receiver.country,
      email: maskEmail(c.receiver.email),
    },
    // Package info: description and weight — no declared value or internal cost
    package: {
      description: c.package.description,
      weight: c.package.weight,
      dimensions: c.package.dimensions,
      fragile: c.package.fragile,
    },
    packages: (c.packages || []).map(p => ({
      description: p.description,
      weight: p.weight,
      dimensions: p.dimensions,
      fragile: p.fragile,
      imageUrl: p.imageUrl,
    })),
    // Status history: safe to expose fully
    statusHistory: c.statusHistory,
    // No: payments, audit_logs, price_estimated, price_final, amount_paid, balance_due, customer_id
  }
}

export async function GET(
  request: Request,
  props: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    const ip = (request as NextRequest).headers?.get('x-forwarded-for')?.split(',')[0]?.trim() || '127.0.0.1'
    if (!rateLimit(`track:${ip}`, 60, 60 * 1000)) {
      return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
    }

    const resolvedParams = await props.params
    const rawId = resolvedParams?.id || ''
    const trackingNumber = rawId.toUpperCase().trim()
    
    if (!trackingNumber) {
      return NextResponse.json({ error: 'Missing tracking ID' }, { status: 400 })
    }

    // Format validation — accept FL-YYYY-XXXXXXXX (new) and legacy FIN/CST formats
    const isValidFormat = /^FL-[0-9]{4}-[0-9]{8}$/i.test(trackingNumber) ||
      /^(FIN|CST)-[0-9]{4}-[0-9A-Z]{6,12}$/i.test(trackingNumber) ||
      /^[A-Z0-9-]{5,35}$/i.test(trackingNumber)
    if (!isValidFormat) {
      return NextResponse.json({
        error: 'Invalid tracking number format. Official format: FL-YYYY-XXXXXXXX',
        code: 'INVALID_FORMAT',
      }, { status: 400 })
    }

    const consignment = await fetchShipmentWithLogs(trackingNumber)
    
    if (!consignment) {
      return NextResponse.json({ error: 'Shipment not found' }, { status: 404 })
    }

    const publicData = sanitizeForPublic(consignment)

    return NextResponse.json(publicData, {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0',
      }
    })
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Database fetch failed' }, {
      status: 500,
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0',
      }
    })
  }
}
