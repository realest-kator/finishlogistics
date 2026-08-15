import { siteConfig } from '@/config/site'
import { getSystemSettings } from './settings'

/**
 * Helper to validate Resend API Key format.
 * Valid Resend API keys start with 're_' and contain no whitespace.
 */
export function isMalformedApiKey(key?: string | null): boolean {
  if (!key || typeof key !== 'string') return true
  const trimmed = key.trim()
  if (!trimmed) return true
  if (!trimmed.startsWith('re_') || trimmed.length < 10) return true
  if (/\s/.test(trimmed)) return true
  return false
}

/**
 * Logs a structured critical monitoring error payload for production failures
 * (compatible with observability platforms like Sentry, Axiom, Datadog).
 */
export function logCriticalMailError(
  action: string,
  reason: string,
  metadata: Record<string, any>
) {
  const errorPayload = {
    timestamp: new Date().toISOString(),
    level: 'CRITICAL',
    system: 'EMAIL_DISPATCH_SERVICE',
    action,
    reason,
    environment: process.env.NODE_ENV || 'development',
    metadata,
  }

  console.error(`[CRITICAL_MAIL_ERROR] ${JSON.stringify(errorPayload)}`)

  if (typeof (globalThis as any).Sentry?.captureException === 'function') {
    (globalThis as any).Sentry.captureException(new Error(`[${action}] ${reason}`), {
      extra: errorPayload,
    })
  }
}

/**
 * Validates and sanitizes email subject lines to prevent header injection vulnerabilities.
 * Strips newlines (\r, \n), carriage returns (\r), null bytes (\0), tabs (\t), and URL-encoded line breaks (%0a, %0d).
 * Collapses consecutive whitespace and trims leading/trailing spaces.
 */
export function sanitizeSubjectLine(subject?: string | null): string {
  if (!subject || typeof subject !== 'string') return ''

  return subject
    .replace(/%0a/gi, ' ')
    .replace(/%0d/gi, ' ')
    .replace(/[\r\n\t\0]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

interface BaseNotificationParams {
  type?: 'AWAITING_VERIFICATION' | 'AWAITING_PAYMENT_DIFFERENCE' | 'PAYMENT_CONFIRMED_APPROVED' | 'IN_TRANSIT_UPDATE' | 'DELIVERED' | 'CUSTOM'
  recipientEmail: string
  recipientName: string
  trackingNumber: string
  origin?: string
  destination?: string
  currentLocation?: string
  statusDescription?: string
  declaredWeight?: string
  verifiedWeight?: string
  estimatedPrice?: number
  finalPrice?: number
  balanceDue?: number
  subject?: string
  customMessage?: string
}

export async function sendShipmentNotification(params: BaseNotificationParams): Promise<{ success: boolean; error?: string }> {
  try {
    const apiKey = process.env.RESEND_API_KEY || ''
    const settings = await getSystemSettings()
    const appUrl = settings.app_url || process.env.NEXT_PUBLIC_APP_URL || siteConfig.url
    const supportEmail = settings.support_email || process.env.SUPPORT_EMAIL || siteConfig.supportEmail
    const senderEmail = settings.sender_email || process.env.SENDER_EMAIL || siteConfig.senderEmail
    const companyName = (settings.company_name || siteConfig.companyName || 'Finish Logistics').trim()

    const baseUrl = appUrl.endsWith('/') ? appUrl.slice(0, -1) : appUrl
    const trackingRoutePrefix = process.env.TRACKING_ROUTE_PREFIX || process.env.NEXT_PUBLIC_TRACKING_ROUTE_PREFIX || '/track'
    const formattedRoutePrefix = trackingRoutePrefix.startsWith('/') ? trackingRoutePrefix : `/${trackingRoutePrefix}`
    const trackingNumberClean = (params.trackingNumber || '').trim() || 'N/A'
    const cleanTrackingNumberParam = encodeURIComponent(trackingNumberClean)

    const trackingLink = `${baseUrl}${formattedRoutePrefix}/${cleanTrackingNumberParam}`
    const paymentLink = `${baseUrl}/dashboard`
    const logoUrl = `${baseUrl}/logo.png`

    let defaultSubject = ''
    let headerTitle = 'Shipment Status Update'
    let bannerBg = '#111111'
    let bannerStatus = 'Status Notification'
    let bodyContent = ''

    if (params.type === 'AWAITING_VERIFICATION') {
      defaultSubject = `${companyName} - Shipment Received & Awaiting Intake Verification [${trackingNumberClean}]`
      headerTitle = 'Shipment Received & Awaiting Verification'
      bannerBg = '#0B192C'
      bannerStatus = 'Pending Verification'
      bodyContent = `
        <p style="margin:0 0 16px 0;font-size:15px;color:#333;line-height:1.6;">
          Your shipment order has been registered in the ${companyName} network. Our intake team will inspect and verify the physical dimensions and weight upon drop-off.
        </p>
        <div style="background-color:#fff8e6;border-left:4px solid #FFCC00;padding:14px 18px;margin-bottom:20px;border-radius:0 4px 4px 0;">
          <p style="margin:0;font-size:13px;color:#855d00;line-height:1.5;">
            <strong>Estimated Shipping Price:</strong> ₦${params.estimatedPrice?.toLocaleString() || '0'}<br/>
            <strong>Declared Weight:</strong> ${params.declaredWeight || 'N/A'}<br/>
            <em>Note: No payment is required immediately. Once our team verifies your package at the intake hub, we will finalize your invoice.</em>
          </p>
        </div>
      `
    } else if (params.type === 'AWAITING_PAYMENT_DIFFERENCE') {
      const balanceFormatted = params.balanceDue ? `₦${params.balanceDue.toLocaleString()}` : 'Outstanding Balance'
      defaultSubject = `${companyName} - Goods Verified: Payment Difference Required (${balanceFormatted}) [${trackingNumberClean}]`
      headerTitle = 'Physical Verification Completed'
      bannerBg = '#D40000'
      bannerStatus = 'Payment Difference Required'
      bodyContent = `
        <p style="margin:0 0 16px 0;font-size:15px;color:#333;line-height:1.6;">
          Our weighing terminal has completed physical intake inspection for your consignment.
        </p>
        <div style="background-color:#fef2f2;border-left:4px solid #D40000;padding:16px 20px;margin-bottom:24px;border-radius:0 4px 4px 0;">
          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="font-size:13px;">
            <tr>
              <td style="padding:4px 0;color:#666;">Declared Weight:</td>
              <td align="right" style="font-weight:bold;color:#111;">${params.declaredWeight || 'N/A'}</td>
            </tr>
            <tr>
              <td style="padding:4px 0;color:#666;">Verified Actual Weight:</td>
              <td align="right" style="font-weight:bold;color:#D40000;">${params.verifiedWeight || 'N/A'}</td>
            </tr>
            <tr>
              <td style="padding:4px 0;color:#666;">Estimated Price:</td>
              <td align="right" style="color:#555;">₦${params.estimatedPrice?.toLocaleString() || '0'}</td>
            </tr>
            <tr>
              <td style="padding:4px 0;color:#666;">Verified Final Price:</td>
              <td align="right" style="font-weight:bold;color:#111;">₦${params.finalPrice?.toLocaleString() || '0'}</td>
            </tr>
            <tr style="border-top:1px dashed #fca5a5;">
              <td style="padding:8px 0 0 0;font-weight:900;color:#D40000;font-size:14px;">Balance Due:</td>
              <td align="right" style="padding:8px 0 0 0;font-weight:900;color:#D40000;font-size:16px;">${balanceFormatted}</td>
            </tr>
          </table>
        </div>
        <p style="margin:0 0 20px 0;font-size:14px;color:#444;">
          Please settle the outstanding balance via Paystack or direct bank transfer to authorize immediate dispatch.
        </p>
      `
    } else if (params.type === 'PAYMENT_CONFIRMED_APPROVED') {
      defaultSubject = `${companyName} - Payment Received & Shipment Approved for Dispatch [${trackingNumberClean}]`
      headerTitle = 'Payment Confirmed & Approved'
      bannerBg = '#16a34a'
      bannerStatus = 'Approved for Dispatch'
      bodyContent = `
        <p style="margin:0 0 16px 0;font-size:15px;color:#333;line-height:1.6;">
          Thank you! Your payment of ₦${params.finalPrice?.toLocaleString() || '0'} has been confirmed. Your shipment has been released from holding and is now queued for immediate line-haul transport.
        </p>
        <div style="background-color:#f0fdf4;border-left:4px solid #16a34a;padding:14px 18px;margin-bottom:20px;border-radius:0 4px 4px 0;">
          <p style="margin:0;font-size:13px;color:#166534;line-height:1.5;">
            <strong>Status:</strong> Approved for Dispatch &bull; In Transit Queue<br/>
            <strong>Tracking AWB:</strong> ${trackingNumberClean}
          </p>
        </div>
      `
    } else if (params.type === 'IN_TRANSIT_UPDATE') {
      const statusText = params.statusDescription ? `: ${params.statusDescription}` : ''
      defaultSubject = `${companyName} - In Transit Checkpoint Update${statusText} [${trackingNumberClean}]`
      headerTitle = 'In Transit Checkpoint Milestone'
      bannerBg = '#0284c7'
      bannerStatus = 'Active In Transit'
      bodyContent = `
        <p style="margin:0 0 16px 0;font-size:15px;color:#333;line-height:1.6;">
          Your package has reached a new operational checkpoint in the ${companyName} network.
        </p>
        <div style="background-color:#f0f9ff;border-left:4px solid #0284c7;padding:14px 18px;margin-bottom:20px;border-radius:0 4px 4px 0;">
          <p style="margin:0;font-size:13px;color:#0369a1;line-height:1.6;">
            <strong>Current Facility:</strong> ${params.currentLocation || 'Line-Haul Transit Center'}<br/>
            <strong>Activity:</strong> ${params.statusDescription || 'Package processed through sorting facility'}<br/>
            <strong>Tracking AWB:</strong> ${trackingNumberClean}
          </p>
        </div>
      `
    } else if (params.type === 'DELIVERED') {
      defaultSubject = `${companyName} - Shipment Delivered Successfully [${trackingNumberClean}]`
      headerTitle = 'Shipment Delivered & Signed'
      bannerBg = '#15803d'
      bannerStatus = 'Delivered & Complete'
      bodyContent = `
        <p style="margin:0 0 16px 0;font-size:15px;color:#333;line-height:1.6;">
          Your consignment has been successfully delivered and signed for at destination.
        </p>
        <div style="background-color:#f0fdf4;border-left:4px solid #15803d;padding:14px 18px;margin-bottom:20px;border-radius:0 4px 4px 0;">
          <p style="margin:0;font-size:13px;color:#166534;line-height:1.5;">
            <strong>Destination:</strong> ${params.destination || 'Consignee Address'}<br/>
            <strong>Status:</strong> Delivered & Completed<br/>
            <strong>Tracking AWB:</strong> ${trackingNumberClean}
          </p>
        </div>
      `
    } else {
      defaultSubject = `${companyName} - ${params.statusDescription || 'Shipment Status Update'} [${trackingNumberClean}]`
      bodyContent = `<p style="margin:0 0 16px 0;font-size:14px;color:#444;line-height:1.6;">${params.customMessage || 'Your shipment status has been updated.'}</p>`
    }

    // User-provided subject strictly takes precedence over all notification defaults
    const sanitizedUserSubject = sanitizeSubjectLine(params.subject)
    const sanitizedDefaultSubject = sanitizeSubjectLine(defaultSubject)
    const subject = sanitizedUserSubject || sanitizedDefaultSubject

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>${subject}</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f4f4f5;padding:32px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" border="0" style="background-color:#ffffff;border-radius:8px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.06);max-width:600px;width:100%;">
          
          <!-- BRAND HEADER -->
          <tr>
            <td style="background-color:#FFCC00;padding:20px 32px;border-bottom:4px solid #D40000;">
              <table width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td>
                    <span style="font-size:20px;font-weight:900;color:#D40000;letter-spacing:0.04em;text-transform:uppercase;">FINISH LOGISTICS</span>
                  </td>
                  <td align="right" style="font-size:11px;font-weight:bold;color:#111111;text-transform:uppercase;letter-spacing:0.08em;">
                    Express & Cargo
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- STATUS BANNER -->
          <tr>
            <td style="background-color:${bannerBg};padding:12px 32px;">
              <table width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td style="color:#ffffff;font-size:12px;font-weight:bold;text-transform:uppercase;letter-spacing:0.08em;">
                    ${headerTitle}
                  </td>
                  <td align="right" style="color:#FFCC00;font-size:11px;font-weight:bold;text-transform:uppercase;">
                    ${bannerStatus}
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- CONTENT BODY -->
          <tr>
            <td style="padding:32px;">
              <p style="margin:0 0 6px 0;font-size:11px;font-weight:bold;color:#71717a;text-transform:uppercase;letter-spacing:0.06em;">Consignee Notification</p>
              <h2 style="margin:0 0 16px 0;font-size:20px;font-weight:900;color:#18181b;">Hello ${params.recipientName},</h2>

              ${bodyContent}

              <!-- TRACKING AWB CARD -->
              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:6px;margin:24px 0;">
                <tr>
                  <td style="padding:16px 20px;">
                    <p style="margin:0 0 4px 0;font-size:10px;font-weight:bold;color:#64748b;text-transform:uppercase;letter-spacing:0.06em;">Waybill Tracking Number</p>
                    <p style="margin:0;font-size:18px;font-weight:900;font-family:'Courier New',Courier,monospace;color:#D40000;letter-spacing:0.05em;">${params.trackingNumber}</p>
                    ${params.origin && params.destination ? `
                      <p style="margin:8px 0 0 0;font-size:12px;color:#475569;">
                        <strong>Route:</strong> ${params.origin} &rarr; ${params.destination}
                      </p>
                    ` : ''}
                  </td>
                </tr>
              </table>

              <!-- ACTION BUTTONS -->
              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:28px;">
                <tr>
                  <td align="center">
                    ${params.type === 'AWAITING_PAYMENT_DIFFERENCE' ? `
                      <a href="${paymentLink}" style="display:inline-block;background-color:#D40000;color:#ffffff;text-decoration:none;font-weight:900;font-size:13px;text-transform:uppercase;letter-spacing:0.08em;padding:14px 36px;border-radius:4px;box-shadow:0 2px 8px rgba(212,0,0,0.3);">
                        Settle Balance (₦${params.balanceDue?.toLocaleString() || '0'}) &rarr;
                      </a>
                    ` : `
                      <a href="${trackingLink}" style="display:inline-block;background-color:#D40000;color:#ffffff;text-decoration:none;font-weight:900;font-size:13px;text-transform:uppercase;letter-spacing:0.08em;padding:14px 36px;border-radius:4px;">
                        Track Consignment &rarr;
                      </a>
                    `}
                  </td>
                </tr>
              </table>

            </td>
          </tr>

          <!-- FOOTER -->
          <tr>
            <td style="background-color:#111111;padding:24px 32px;border-top:1px solid #27272a;">
              <p style="margin:0 0 6px 0;color:#ffffff;font-size:12px;font-weight:bold;">${companyName} Support Desk</p>
              <p style="margin:0 0 8px 0;font-size:11px;color:#a1a1aa;">
                For enquiries, contact <a href="mailto:${supportEmail}" style="color:#FFCC00;text-decoration:none;">${supportEmail}</a>
              </p>
              <p style="margin:0;font-size:10px;color:#71717a;">
                &copy; ${new Date().getFullYear()} ${companyName}. All rights reserved.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`

    const isProd = process.env.NODE_ENV === 'production'
    const keyIsInvalid = isMalformedApiKey(apiKey)

    if (isProd) {
      if (keyIsInvalid) {
        const errorReason = !apiKey
          ? 'RESEND_API_KEY is missing'
          : 'RESEND_API_KEY is malformed (must start with re_ and contain valid key structure)'

        logCriticalMailError('sendShipmentNotification', errorReason, {
          trackingNumber: params.trackingNumber,
          recipientEmail: params.recipientEmail,
          notificationType: params.type,
        })

        return {
          success: false,
          error: `[MAIL_SERVICE_CRITICAL] ${errorReason}. Email dispatch halted.`,
        }
      }
    } else {
      // In non-production environments, print complete debug info to stdout without making network calls
      const previewBodyText = (params.customMessage || params.statusDescription || bodyContent || '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 300)

      console.log('\n==================================================')
      console.log('[SIMULATED EMAIL DISPATCH - NON-PRODUCTION MODE]')
      console.log(`Timestamp : ${new Date().toISOString()}`)
      console.log(`Recipient : ${params.recipientName} <${params.recipientEmail}>`)
      console.log(`Subject   : ${subject}`)
      console.log(`Tracking  : ${params.trackingNumber}`)
      console.log(`Preview   : ${previewBodyText}...`)
      console.log('==================================================\n')

      return { success: true }
    }

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: senderEmail,
        reply_to: supportEmail,
        to: [params.recipientEmail],
        subject,
        html,
      }),
    })

    if (!res.ok) {
      const err = await res.text()
      console.error('Resend email error:', err)
      return { success: false, error: err }
    }

    return { success: true }
  } catch (err: any) {
    console.error('Email dispatch error:', err)
    return { success: false, error: err?.message || 'Email dispatch failed' }
  }
}

export async function sendInvoiceNotification({
  to,
  trackingNumber,
  receiverName,
  invoiceHtml,
  subject
}: {
  to: string
  trackingNumber: string
  receiverName: string
  invoiceHtml: string
  subject?: string
}): Promise<{ success: boolean; error?: string }> {
  try {
    const apiKey = (process.env.RESEND_API_KEY || '').trim()
    const isProd = process.env.NODE_ENV === 'production'
    const keyIsInvalid = isMalformedApiKey(apiKey)

    const settings = await getSystemSettings()
    const companyName = (settings.company_name || siteConfig.companyName || 'Finish Logistics').trim()
    const supportEmail = settings.support_email || process.env.SUPPORT_EMAIL || siteConfig.supportEmail
    const senderEmail = settings.sender_email || process.env.SENDER_EMAIL || siteConfig.senderEmail
    
    const rawSubject = subject || `Official ${companyName} Invoice for Shipment ${trackingNumber}`
    const activeSubject = sanitizeSubjectLine(rawSubject)

    if (isProd) {
      if (keyIsInvalid) {
        const errorReason = !apiKey
          ? 'RESEND_API_KEY is missing'
          : 'RESEND_API_KEY is malformed (must start with re_ and contain valid key structure)'

        logCriticalMailError('sendInvoiceNotification', errorReason, {
          trackingNumber,
          recipientEmail: to,
          receiverName,
        })

        return {
          success: false,
          error: `[MAIL_SERVICE_CRITICAL] ${errorReason}. Invoice email dispatch halted.`,
        }
      }
    } else {
      // In non-production environments, print complete debug info to stdout without making network calls
      const previewText = invoiceHtml
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 300)

      console.log('\n==================================================')
      console.log('[SIMULATED INVOICE DISPATCH - NON-PRODUCTION MODE]')
      console.log(`Timestamp : ${new Date().toISOString()}`)
      console.log(`Recipient : ${receiverName} <${to}>`)
      console.log(`Subject   : ${activeSubject}`)
      console.log(`Tracking  : ${trackingNumber}`)
      console.log(`Preview   : ${previewText}...`)
      console.log('==================================================\n')

      return { success: true }
    }

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: senderEmail,
        reply_to: supportEmail,
        to: [to],
        subject: activeSubject,
        html: invoiceHtml,
      }),
    })

    if (!response.ok) {
      const err = await response.text()
      return { success: false, error: err }
    }

    return { success: true }
  } catch (error: any) {
    return { success: false, error: error?.message || 'Invoice email failed' }
  }
}

interface ConsignmentMinimalForMail {
  trackingNumber: string
  sender: { name: string; email: string; city: string; country: string }
  receiver: { name: string; email: string; city: string; country: string }
  declared_weight?: number
  declared_weight_unit?: string
  price_estimated?: number
  price_final?: number | null
  balance_due?: number
  currentLocation?: string
}

export async function sendDoubleSidedNotification({
  consignment,
  type,
  customMessage,
  statusDescription,
  currentLocation,
  balanceDue,
  verifiedWeight,
}: {
  consignment: ConsignmentMinimalForMail
  type: 'AWAITING_VERIFICATION' | 'AWAITING_PAYMENT_DIFFERENCE' | 'PAYMENT_CONFIRMED_APPROVED' | 'IN_TRANSIT_UPDATE' | 'DELIVERED' | 'CUSTOM'
  customMessage?: string
  statusDescription?: string
  currentLocation?: string
  balanceDue?: number
  verifiedWeight?: string
}): Promise<{ senderSent: boolean; recipientSent: boolean }> {
  const origin = `${consignment.sender.city}, ${consignment.sender.country}`
  const destination = `${consignment.receiver.city}, ${consignment.receiver.country}`
  const declaredWeight = `${consignment.declared_weight || ''} ${consignment.declared_weight_unit || 'kg'}`.trim()
  const price = consignment.price_final || consignment.price_estimated || 0

  // Prepare sender email dispatch
  const senderPromise = consignment.sender?.email
    ? sendShipmentNotification({
        type,
        recipientEmail: consignment.sender.email,
        recipientName: consignment.sender.name,
        trackingNumber: consignment.trackingNumber,
        origin,
        destination,
        currentLocation: currentLocation || consignment.currentLocation,
        statusDescription,
        declaredWeight,
        verifiedWeight,
        estimatedPrice: consignment.price_estimated,
        finalPrice: price,
        balanceDue: balanceDue ?? consignment.balance_due,
        customMessage,
      })
    : Promise.resolve(null)

  // Prepare recipient email subject and dispatch
  let recipientSubject = `Incoming Package Update [${consignment.trackingNumber}] - ${consignment.sender.name}`
  if (type === 'DELIVERED') {
    recipientSubject = `Your Package Has Been Delivered! [${consignment.trackingNumber}]`
  } else if (type === 'IN_TRANSIT_UPDATE' || type === 'PAYMENT_CONFIRMED_APPROVED') {
    recipientSubject = `Package En Route from ${consignment.sender.name} [${consignment.trackingNumber}]`
  }

  const recipientPromise = consignment.receiver?.email
    ? sendShipmentNotification({
        type,
        recipientEmail: consignment.receiver.email,
        recipientName: consignment.receiver.name,
        trackingNumber: consignment.trackingNumber,
        origin,
        destination,
        currentLocation: currentLocation || consignment.currentLocation,
        statusDescription,
        declaredWeight,
        verifiedWeight,
        estimatedPrice: consignment.price_estimated,
        finalPrice: price,
        subject: recipientSubject,
        customMessage,
      })
    : Promise.resolve(null)

  // Execute email dispatches concurrently using Promise.allSettled
  const [senderResult, recipientResult] = await Promise.allSettled([
    senderPromise,
    recipientPromise,
  ])

  let senderSent = false
  let recipientSent = false

  // Process sender dispatch result
  if (senderResult.status === 'fulfilled') {
    if (senderResult.value?.success) {
      senderSent = true
    } else if (senderResult.value !== null) {
      console.error(`[Mail] Sender notification dispatch failed`, {
        recipientType: 'sender',
        trackingNumber: consignment.trackingNumber,
        recipientEmail: consignment.sender?.email,
        error: senderResult.value?.error || 'Unknown dispatch failure',
      })
    }
  } else {
    console.error(`[Mail] Sender notification dispatch error`, {
      recipientType: 'sender',
      trackingNumber: consignment.trackingNumber,
      recipientEmail: consignment.sender?.email,
      error: senderResult.reason instanceof Error ? senderResult.reason.message : String(senderResult.reason),
    })
  }

  // Process recipient dispatch result
  if (recipientResult.status === 'fulfilled') {
    if (recipientResult.value?.success) {
      recipientSent = true
    } else if (recipientResult.value !== null) {
      console.error(`[Mail] Recipient notification dispatch failed`, {
        recipientType: 'recipient',
        trackingNumber: consignment.trackingNumber,
        recipientEmail: consignment.receiver?.email,
        error: recipientResult.value?.error || 'Unknown dispatch failure',
      })
    }
  } else {
    console.error(`[Mail] Recipient notification dispatch error`, {
      recipientType: 'recipient',
      trackingNumber: consignment.trackingNumber,
      recipientEmail: consignment.receiver?.email,
      error: recipientResult.reason instanceof Error ? recipientResult.reason.message : String(recipientResult.reason),
    })
  }

  return { senderSent, recipientSent }
}
