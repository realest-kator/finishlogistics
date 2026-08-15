import { NextRequest, NextResponse } from 'next/server'
import { getSystemSettings } from '@/lib/settings'

export const dynamic = 'force-dynamic'

/**
 * GET /api/settings
 * Public endpoint that returns safe customer-facing settings including
 * bank transfer coordinates, company branding, and active gateway availability.
 */
export async function GET(req: NextRequest) {
  try {
    const settings = await getSystemSettings()
    
    // Check if Paystack backend secret key is configured
    const paystackSecret = process.env.PAYSTACK_SECRET_KEY || ''
    const isPaystackConfigured = Boolean(
      paystackSecret &&
      paystackSecret.trim().startsWith('sk_') &&
      paystackSecret.trim().length > 10
    )

    const paystackPublicKey = process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY || process.env.PAYSTACK_PUBLIC_KEY || ''

    return NextResponse.json({
      success: true,
      settings: {
        company_name: settings.company_name,
        company_phone: settings.company_phone,
        company_address: settings.company_address,
        support_email: settings.support_email,
        express_speed_fee_percentage: settings.express_speed_fee_percentage ?? 25,
        next_day_air_fee_percentage: settings.next_day_air_fee_percentage ?? 50,
        fragile_fee_percentage: settings.fragile_fee_percentage ?? 15,
        valuable_fee_percentage: settings.valuable_fee_percentage ?? 10,
        perishable_fee_percentage: settings.perishable_fee_percentage ?? 20,
        hazardous_fee_percentage: settings.hazardous_fee_percentage ?? 35,
        minimum_route_fare: settings.minimum_route_fare ?? 5000,
        manual_payment_enabled: settings.manual_payment_enabled !== false,
        bank_name: settings.bank_name || 'Zenith Bank Plc',
        account_number: settings.account_number || '1018492019',
        account_name: settings.account_name || 'Finish Logistics Services Ltd',
        payment_instructions: settings.payment_instructions || 'Please include your Tracking Number (AWB) in the transfer description/narration. Once transferred, submit your transaction reference or receipt below for instant processing.',
        sort_code: settings.sort_code,
        swift_code: settings.swift_code,
        isPaystackConfigured,
        paystackPublicKey: paystackPublicKey.startsWith('pk_') ? paystackPublicKey : '',
      },
    })
  } catch (error: any) {
    console.error('Failed to get public settings:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to retrieve public settings',
        settings: {
          company_name: 'Finish Logistics Inc.',
          company_phone: '+1 (800) 555-0199',
          support_email: 'support@finishlogistics.com',
          manual_payment_enabled: true,
          bank_name: 'Zenith Bank Plc',
          account_number: '1018492019',
          account_name: 'Finish Logistics Services Ltd',
          payment_instructions: 'Please include your Tracking Number (AWB) in the transfer description/narration.',
          isPaystackConfigured: false,
          paystackPublicKey: '',
        },
      },
      { status: 200 }
    )
  }
}
