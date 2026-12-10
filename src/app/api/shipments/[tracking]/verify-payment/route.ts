import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { verifyToken } from '@/lib/jwt'
import { getConsignmentByTracking, recordPayment, saveToDisk } from '@/lib/supabase'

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
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const { action, rejection_reason, verified_by } = body

    const consignment = await getConsignmentByTracking(params.tracking)
    if (!consignment) {
      return NextResponse.json({ error: 'Shipment not found' }, { status: 404 })
    }

    const adminName = verified_by || 'Admin Accounts Officer'
    const balance = consignment.balance_due || consignment.price_final || consignment.price_estimated || 0

    if (action === 'APPROVE') {
      const payResult = await recordPayment(
        params.tracking,
        balance > 0 ? balance : 1,
        'BANK_TRANSFER',
        `ADMIN_CLR_${Date.now()}`,
        'ADJUSTMENT'
      )

      if (!payResult.success) {
        return NextResponse.json({ error: payResult.error || 'Payment clearance failed' }, { status: 400 })
      }

      return NextResponse.json({
        success: true,
        message: 'Payment verified and reconciled.',
        consignment: payResult.consignment,
      })
    } else if (action === 'REJECT') {
      const nowIso = new Date().toISOString()
      const reason = rejection_reason || 'Payment proof mismatch or invalid reference'

      consignment.payment_status = 'PENDING'
      consignment.shipment_status = 'AWAITING_PAYMENT'
      consignment.status = 'AWAITING_PAYMENT'
      consignment.updatedAt = nowIso

      if (!consignment.audit_logs) consignment.audit_logs = []
      consignment.audit_logs.push({
        id: `audit-${Date.now()}`,
        shipment_id: consignment.id,
        actor_id: 'admin',
        actor_name: adminName,
        actor_role: 'ADMIN',
        action: 'PAYMENT_PROOF_REJECTED',
        notes: `Payment proof rejected by ${adminName}. Reason: ${reason}`,
        timestamp: nowIso,
      })

      consignment.statusHistory.push({
        id: `log-${Date.now()}`,
        status: 'AWAITING_PAYMENT',
        location: 'Finish Logistics Finance Desk',
        timestamp: nowIso,
        description: `Bank transfer payment proof rejected by Finance. Reason: ${reason}. Please re-submit valid proof.`,
      })

      saveToDisk(new Map([[consignment.trackingNumber, consignment]]))

      return NextResponse.json({
        success: true,
        message: 'Payment proof rejected.',
        consignment,
      })
    } else {
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
    }
  } catch (err: any) {
    console.error('POST /api/shipments/[tracking]/verify-payment error:', err)
    return NextResponse.json(
      { error: err?.message || 'Payment verification processing failed' },
      { status: 500 }
    )
  }
}
