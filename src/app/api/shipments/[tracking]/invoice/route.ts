import { NextRequest, NextResponse } from 'next/server'
import { fetchShipmentWithLogs, updateShipmentDb } from '@/lib/supabase'
import { sendInvoiceNotification } from '@/lib/mail'
import { getFinishExpressInvoiceHtml, getCommercialInvoiceHtml } from '@/lib/invoiceTemplates'
import { getSystemSettings } from '@/lib/settings'
import { siteConfig } from '@/config/site'
import type { InvoiceDetails } from '@/lib/types'

export const dynamic = 'force-dynamic'

// POST /api/shipments/[tracking]/invoice
export async function POST(
  req: NextRequest,
  { params }: { params: { tracking: string } }
) {
  try {
    const body = await req.json()
    const { action, invoice } = body as {
      action: 'save' | 'email' | 'email_clearing_link'
      invoice?: InvoiceDetails
    }

    // 1. Fetch current consignment
    const consignment = await fetchShipmentWithLogs(params.tracking)
    if (!consignment) {
      return NextResponse.json({ error: 'Shipment not found' }, { status: 404 })
    }

    if (action === 'email_clearing_link') {
      const settings = await getSystemSettings()
      const appUrl = settings.app_url || process.env.NEXT_PUBLIC_APP_URL || siteConfig.url
      const supportEmail = settings.support_email || process.env.SUPPORT_EMAIL || siteConfig.supportEmail
      const companyName = settings.company_name || siteConfig.companyName
      const secureLink = `${appUrl}/customs/clearing-instructions/${consignment.trackingNumber}`
      const logoUrl = `${appUrl}/logo.png`

      const clearingHtml = `<!DOCTYPE html>
<html>
<body style="font-family: Arial, sans-serif; padding: 20px; line-height: 1.5; color: #1a1a1a;">
  <div style="max-width: 600px; margin: 0 auto; border: 1px solid #ddd; border-radius: 6px; overflow: hidden; box-shadow: 0 4px 10px rgba(0,0,0,0.05);">
    <div style="background-color: #FFCC00; border-bottom: 5px solid #D40000; padding: 20px;">
      <img src="${logoUrl}" alt="${companyName}" width="130" style="border-radius: 4px;" />
    </div>
    <div style="padding: 30px;">
      <h2 style="color: #D40000; margin-top: 0; font-weight: 900; text-transform: uppercase; font-size: 18px;">Action Required: Customs Clearing Instructions</h2>
      <p>Dear ${consignment.receiver.name},</p>
      <p>To ensure we can clear your incoming shipment (Airwaybill: <strong style="color: #D40000; font-family: monospace;">${consignment.trackingNumber}</strong>) effectively, we invite you to provide your details and sign the Customs Clearing Instruction document.</p>
      
      <div style="background-color: #f9f9f9; border-left: 4px solid #FFCC00; padding: 15px; margin: 20px 0;">
        <strong style="color: #1a1a1a;">Consignment Summary:</strong><br/>
        • <strong>Origin:</strong> ${consignment.sender.city}, ${consignment.sender.country}<br/>
        • <strong>Description:</strong> ${consignment.package.description}<br/>
        • <strong>Weight:</strong> ${consignment.package.weight} kg
      </div>

      <p>Please click the button below to access our secure customs portal, complete the masterfile inputs, and apply your digital signature:</p>
      
      <div style="text-align: center; margin: 30px 0;">
        <a href="${secureLink}" style="background-color: #D40000; color: #ffffff; text-decoration: none; font-weight: bold; font-size: 13px; text-transform: uppercase; padding: 14px 28px; border-radius: 3px; display: inline-block;">Complete Clearing Instructions Online</a>
      </div>

      <p style="font-size: 11px; color: #666; margin-top: 25px; border-top: 1px solid #eee; padding-top: 15px;">
        This is a secure, automated request. If you have questions, please reach out to <a href="mailto:${supportEmail}" style="color: #D40000; text-decoration: none; font-weight: bold;">${supportEmail}</a>.
      </p>
    </div>
  </div>
</body>
</html>`

      const emailResult = await sendInvoiceNotification({
        to: consignment.receiver.email,
        trackingNumber: consignment.trackingNumber,
        receiverName: consignment.receiver.name,
        invoiceHtml: clearingHtml,
        subject: `Action Required: Finish Logistics Customs Clearance Instruction for AWB ${consignment.trackingNumber}`
      })

      if (!emailResult.success) {
        return NextResponse.json({ error: `Failed to email client clearing link: ${emailResult.error}` }, { status: 502 })
      }
      
      return NextResponse.json({ success: true })
    }

    if (!invoice) {
      return NextResponse.json({ error: 'Missing invoice details' }, { status: 400 })
    }

    // 2. Save/Update invoice details in DB
    const updatedConsignment = await updateShipmentDb(params.tracking, { invoice })
    if (!updatedConsignment) {
      return NextResponse.json({ error: 'Failed to update invoice in database' }, { status: 500 })
    }

    // 3. If action is 'email', render template and send via Resend
    if (action === 'email') {
      const isExpress = invoice.selectedTemplate === 'finish_express' || invoice.selectedTemplate === 'dhl_express'
      const invoiceHtml = isExpress
        ? getFinishExpressInvoiceHtml(updatedConsignment, invoice)
        : getCommercialInvoiceHtml(updatedConsignment, invoice)

      const emailResult = await sendInvoiceNotification({
        to: updatedConsignment.receiver.email,
        trackingNumber: updatedConsignment.trackingNumber,
        receiverName: updatedConsignment.receiver.name,
        invoiceHtml,
        subject: `Official Finish Logistics Invoice for Shipment ${updatedConsignment.trackingNumber}`
      })

      if (!emailResult.success) {
        return NextResponse.json({ 
          error: `Saved details but failed to email recipient: ${emailResult.error}`,
          data: updatedConsignment 
        }, { status: 502 })
      }
    }

    return NextResponse.json({ success: true, data: updatedConsignment })
  } catch (err: any) {
    console.error('Invoice API error:', err)
    return NextResponse.json({ error: err?.message || 'Invoice operations failed' }, { status: 500 })
  }
}
