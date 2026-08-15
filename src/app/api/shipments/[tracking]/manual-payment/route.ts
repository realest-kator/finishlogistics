import { NextRequest, NextResponse } from 'next/server'
import { getConsignmentByTracking, saveToDisk } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

export async function POST(
  req: NextRequest,
  { params }: { params: { tracking: string } }
) {
  try {
    const body = await req.json()
    const { reference, amount, sender_bank, sender_name, proof_url, notes } = body

    if (!reference || typeof reference !== 'string' || !reference.trim()) {
      return NextResponse.json({ error: 'Transaction reference is required' }, { status: 400 })
    }

    const consignment = await getConsignmentByTracking(params.tracking)
    if (!consignment) {
      return NextResponse.json({ error: 'Shipment not found' }, { status: 404 })
    }

    const nowIso = new Date().toISOString()
    const cleanRef = reference.trim().toUpperCase()

    // Update payment status to AWAITING_PAYMENT_VERIFICATION
    consignment.payment_status = 'PENDING'
    consignment.shipment_status = 'AWAITING_PAYMENT_VERIFICATION'
    consignment.status = 'AWAITING_PAYMENT_VERIFICATION'
    consignment.updatedAt = nowIso

    const proofNote = `Bank Transfer Proof Submitted by ${sender_name || consignment.sender.name} (${sender_bank || 'Bank Transfer'}). Ref: ${cleanRef}. Amount: ₦${Number(amount || consignment.balance_due || 0).toLocaleString()}.${notes ? ` Notes: ${notes}` : ''}${proof_url ? ` Proof URL: ${proof_url}` : ''}`

    if (!consignment.audit_logs) consignment.audit_logs = []
    consignment.audit_logs.push({
      id: `audit-${Date.now()}`,
      shipment_id: consignment.id,
      actor_id: consignment.customer_id || 'customer',
      actor_name: sender_name || consignment.sender.name,
      actor_role: 'CUSTOMER',
      action: 'MANUAL_PAYMENT_PROOF_SUBMITTED',
      notes: proofNote,
      metadata: {
        reference: cleanRef,
        amount: Number(amount || consignment.balance_due || 0),
        sender_bank,
        sender_name,
        proof_url,
      },
      timestamp: nowIso,
    })

    consignment.statusHistory.push({
      id: `log-${Date.now()}`,
      status: 'AWAITING_PAYMENT_VERIFICATION',
      location: 'Finish Logistics Customer Portal',
      timestamp: nowIso,
      description: `Customer submitted manual bank transfer reference ${cleanRef}. Awaiting admin payment clearance.`,
    })

    saveToDisk(new Map([[consignment.trackingNumber, consignment]]))

    return NextResponse.json({
      success: true,
      message: 'Bank transfer proof submitted successfully.',
      consignment,
    })
  } catch (err: any) {
    console.error('POST /api/shipments/[tracking]/manual-payment error:', err)
    return NextResponse.json(
      { error: err?.message || 'Manual payment proof submission failed' },
      { status: 500 }
    )
  }
}
