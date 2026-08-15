import { NextRequest, NextResponse } from 'next/server'
import { recordPayment, getConsignmentByTracking, saveToDisk } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

export async function POST(
  req: NextRequest,
  { params }: { params: { tracking: string } }
) {
  try {
    const body = await req.json()
    const { action, amount, provider, reference, type, payer_name, notes, adminName } = body

    if (action === 'submit_proof') {
      const consignment = await getConsignmentByTracking(params.tracking)
      if (!consignment) {
        return NextResponse.json({ error: 'Shipment not found' }, { status: 404 })
      }

      const txRef = reference || `PROOF_${Date.now()}`
      const proofNote = `Bank Transfer Proof Submitted by ${payer_name || consignment.sender.name}. Ref: ${txRef}.${notes ? ` Notes: ${notes}` : ''}`

      if (!consignment.audit_logs) consignment.audit_logs = []
      consignment.audit_logs.push({
        id: `audit-${Date.now()}`,
        shipment_id: consignment.id,
        actor_id: consignment.customer_id || 'customer',
        actor_name: payer_name || consignment.sender.name,
        actor_role: 'CUSTOMER',
        action: 'PAYMENT_PROOF_SUBMITTED',
        notes: proofNote,
        metadata: {
          reference: txRef,
          amount: amount || consignment.balance_due || consignment.price_estimated,
          payer_name: payer_name || consignment.sender.name,
        },
        timestamp: new Date().toISOString(),
      })

      consignment.statusHistory.push({
        id: `log-${Date.now()}`,
        status: consignment.shipment_status || 'AWAITING_VERIFICATION',
        location: 'Finish Logistics Customer Portal',
        timestamp: new Date().toISOString(),
        description: `Customer submitted manual bank transfer proof (Ref: ${txRef}). Pending admin verification and clearance.`,
      })

      saveToDisk(new Map([[consignment.trackingNumber, consignment]]))

      return NextResponse.json({
        success: true,
        message: 'Payment proof submitted successfully. Admin verification pending.',
        consignment,
      })
    }

    // Standard payment or Admin manual clearance
    const payAmount = Number(amount)
    if (isNaN(payAmount) || payAmount <= 0) {
      return NextResponse.json(
        { error: 'Valid payment amount is required' },
        { status: 400 }
      )
    }

    const payProvider = action === 'manual_confirm' ? 'BANK_TRANSFER' : (provider || 'PAYSTACK')
    const payRef = reference || (action === 'manual_confirm' ? `ADMIN_CLR_${Date.now()}` : `TX_${Date.now()}`)

    const result = await recordPayment(
      params.tracking,
      payAmount,
      payProvider,
      payRef,
      type || (action === 'manual_confirm' ? 'ADJUSTMENT' : 'INITIAL')
    )

    if (!result.success) {
      return NextResponse.json({ error: result.error || 'Payment recording failed' }, { status: 400 })
    }

    return NextResponse.json({
      success: true,
      consignment: result.consignment,
      payment: result.payment,
    })
  } catch (err: any) {
    console.error('POST /api/shipments/[tracking]/pay error:', err)
    return NextResponse.json(
      { error: err?.message || 'Payment processing failed' },
      { status: 500 }
    )
  }
}
