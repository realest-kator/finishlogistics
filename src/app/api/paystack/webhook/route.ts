import { NextRequest, NextResponse } from 'next/server'
import { createHmac } from 'crypto'
import { recordPayment, getConsignmentByTracking } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

/**
 * Verify Paystack webhook HMAC-SHA512 signature.
 * Paystack sends X-Paystack-Signature header with HMAC of the raw body.
 * In development (no secret configured), signature check is skipped with a warning.
 */
function verifyPaystackSignature(rawBody: string, signature: string | null): boolean {
  const secret = process.env.PAYSTACK_SECRET_KEY
  if (!secret) {
    if (process.env.NODE_ENV === 'production') {
      console.error('[WEBHOOK] CRITICAL: PAYSTACK_SECRET_KEY not configured. Cannot verify webhook signature.')
      return false
    }
    console.warn('[WEBHOOK][DEV] PAYSTACK_SECRET_KEY not set — skipping signature verification in development.')
    return true
  }
  if (!signature) return false
  const hash = createHmac('sha512', secret).update(rawBody).digest('hex')
  return hash === signature
}

export async function POST(req: NextRequest) {
  try {
    // Read raw body BEFORE parsing JSON (required for HMAC verification)
    const rawBody = await req.text()
    const signature = req.headers.get('x-paystack-signature')

    // Verify webhook authenticity
    if (!verifyPaystackSignature(rawBody, signature)) {
      console.warn('[WEBHOOK] Rejected: Invalid or missing Paystack signature.')
      return NextResponse.json(
        { error: 'Invalid webhook signature' },
        { status: 401 }
      )
    }

    let body: any
    try {
      body = JSON.parse(rawBody)
    } catch {
      return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 })
    }

    // Support Paystack event envelope or direct payload
    const event = body.event || 'charge.success'
    const eventData = body.data || body

    if (event !== 'charge.success' && event !== 'payment.success') {
      return NextResponse.json({ received: true, ignored: true, event })
    }

    // Extract transaction reference
    const reference = eventData.reference || eventData.transaction_reference || `WEBHOOK_${Date.now()}`
    
    // Extract amount (Paystack sends amounts in kobo; if > 100,000 and has kobo structure, convert or check target price)
    let rawAmount = Number(eventData.amount || 0)
    let normalizedAmount = rawAmount

    // Extract tracking number
    let trackingNumber =
      eventData.metadata?.trackingNumber ||
      eventData.metadata?.tracking_number ||
      eventData.metadata?.awb ||
      eventData.metadata?.custom_fields?.find?.((f: any) => f.variable_name === 'trackingNumber')?.value

    if (!trackingNumber && typeof reference === 'string' && reference.startsWith('FIN-')) {
      trackingNumber = reference
    }

    if (!trackingNumber) {
      return NextResponse.json({
        error: 'Tracking number not found in webhook metadata',
        received: true,
      }, { status: 400 })
    }

    const consignment = await getConsignmentByTracking(trackingNumber)
    if (!consignment) {
      return NextResponse.json({
        error: `Shipment ${trackingNumber} not found`,
        received: true,
      }, { status: 404 })
    }

    // Paystack currency normalization: if rawAmount / 100 matches the balance or price closely, use divided amount
    const targetPrice = consignment.price_final || consignment.price_estimated || 0
    if (rawAmount >= targetPrice * 90 && rawAmount % 100 === 0) {
      normalizedAmount = rawAmount / 100
    }

    // Guard: reject a zero-amount payment event
    if (normalizedAmount <= 0) {
      console.warn(`[WEBHOOK] Zero-amount event received for ${trackingNumber}. Ref: ${reference}. Rejecting.`)
      return NextResponse.json({
        error: 'Payment amount resolved to zero — event rejected.',
        received: true,
      }, { status: 400 })
    }

    // Record payment and trigger automated conversion & activation
    const result = await recordPayment(
      trackingNumber,
      normalizedAmount,
      'PAYSTACK',
      reference,
      consignment.amount_paid && consignment.amount_paid > 0 ? 'ADJUSTMENT' : 'INITIAL'
    )

    if (!result.success) {
      return NextResponse.json({
        error: result.error || 'Payment processing failed',
        received: true,
      }, { status: 500 })
    }

    return NextResponse.json({
      received: true,
      success: true,
      isDuplicate: result.isDuplicate || false,
      trackingNumber: result.consignment?.trackingNumber,
      status: result.consignment?.shipment_status,
      paymentStatus: result.consignment?.payment_status,
      amountRecorded: normalizedAmount,
    })
  } catch (err: any) {
    console.error('Paystack webhook error:', err)
    return NextResponse.json(
      { error: err?.message || 'Webhook processing failed' },
      { status: 500 }
    )
  }
}
