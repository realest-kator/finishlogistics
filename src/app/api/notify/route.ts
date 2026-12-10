import { NextRequest, NextResponse } from 'next/server'
import { sendShipmentNotification } from '@/lib/mail'
import { rateLimit } from '@/lib/rateLimit'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  try {
    const internalToken = process.env.INTERNAL_NOTIFY_TOKEN
    if (internalToken) {
      const provided = req.headers.get('x-internal-token')
      if (provided !== internalToken) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
      }
    }

    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || '127.0.0.1'
    if (!rateLimit(`notify:${ip}`, 10, 60 * 1000)) {
      return NextResponse.json({ success: false, error: 'Too many requests' }, { status: 429 })
    }

    const body = await req.json()
    const {
      type,
      recipientEmail,
      recipientName,
      trackingNumber,
      origin,
      destination,
      declaredWeight,
      verifiedWeight,
      estimatedPrice,
      finalPrice,
      balanceDue,
      subject,
      customMessage,
    } = body

    if (!recipientEmail || !trackingNumber) {
      return NextResponse.json(
        { success: false, error: 'recipientEmail and trackingNumber are required' },
        { status: 400 }
      )
    }

    const result = await sendShipmentNotification({
      type,
      recipientEmail,
      recipientName: recipientName || 'Valued Customer',
      trackingNumber,
      origin,
      destination,
      declaredWeight,
      verifiedWeight,
      estimatedPrice,
      finalPrice,
      balanceDue,
      subject,
      customMessage,
    })

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || 'Failed to dispatch email' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      message: `Notification email dispatched successfully to ${recipientEmail}`,
    })
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error?.message || 'Internal server error' },
      { status: 500 }
    )
  }
}
