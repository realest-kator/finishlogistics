import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { verifyToken } from '@/lib/jwt'
import { getSystemSettings, updateSystemSettings, type SystemSettings } from '@/lib/settings'

export const dynamic = 'force-dynamic'

/**
 * Verifies admin session token from cookies
 */
async function authenticateAdmin(req: NextRequest): Promise<boolean> {
  const cookieStore = cookies()
  const token = cookieStore.get('admin_token')?.value || req.cookies.get('admin_token')?.value
  if (!token) return false
  const verified = await verifyToken(token)
  return !!verified
}

// GET /api/admin/settings - Retrieve current system settings
export async function GET(req: NextRequest) {
  try {
    const isAuthenticated = await authenticateAdmin(req)
    if (!isAuthenticated) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized. Admin session required.' },
        { status: 401 }
      )
    }
    const settings = await getSystemSettings()
    return NextResponse.json({ success: true, settings })
  } catch (error: any) {
    console.error('Failed to get system settings:', error)
    return NextResponse.json(
      { success: false, error: error?.message || 'Failed to retrieve system settings' },
      { status: 500 }
    )
  }
}

// POST / PUT /api/admin/settings - Update system settings
export async function POST(req: NextRequest) {
  return handleUpdate(req)
}

export async function PUT(req: NextRequest) {
  return handleUpdate(req)
}

async function handleUpdate(req: NextRequest) {
  try {
    const isAuthenticated = await authenticateAdmin(req)
    if (!isAuthenticated) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized. Admin session required.' },
        { status: 401 }
      )
    }

    let body: any
    try {
      body = await req.json()
    } catch {
      return NextResponse.json(
        { success: false, error: 'Invalid or missing JSON payload in request body.' },
        { status: 400 }
      )
    }

    const {
      app_url,
      support_email,
      sender_email,
      company_name,
      company_phone,
      company_address,
      handling_fee_percentage,
      express_speed_fee_percentage,
      manual_payment_enabled,
      bank_name,
      account_number,
      account_name,
      payment_instructions,
      sort_code,
      swift_code,
    } = body as Partial<SystemSettings>

    // Validation
    const errors: Record<string, string> = {}

    if (app_url !== undefined) {
      if (!app_url.trim()) {
        errors.app_url = 'App URL cannot be empty.'
      } else {
        try {
          new URL(app_url.trim())
        } catch {
          errors.app_url = 'App URL must be a valid URL (e.g., https://finishlogistics.com).'
        }
      }
    }

    if (support_email !== undefined) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!support_email.trim()) {
        errors.support_email = 'Support email cannot be empty.'
      } else if (!emailRegex.test(support_email.trim())) {
        errors.support_email = 'Please provide a valid support email address.'
      }
    }

    if (sender_email !== undefined) {
      if (!sender_email.trim()) {
        errors.sender_email = 'Sender email cannot be empty.'
      }
    }

    if (company_name !== undefined && !company_name.trim()) {
      errors.company_name = 'Company name cannot be empty.'
    }

    if (company_phone !== undefined && !company_phone.trim()) {
      errors.company_phone = 'Company phone cannot be empty.'
    }

    if (manual_payment_enabled && bank_name !== undefined && !bank_name.trim()) {
      errors.bank_name = 'Bank name cannot be empty when manual transfer is enabled.'
    }

    if (manual_payment_enabled && account_number !== undefined && !account_number.trim()) {
      errors.account_number = 'Account number cannot be empty when manual transfer is enabled.'
    }

    if (manual_payment_enabled && account_name !== undefined && !account_name.trim()) {
      errors.account_name = 'Account name cannot be empty when manual transfer is enabled.'
    }

    if (Object.keys(errors).length > 0) {
      return NextResponse.json(
        { success: false, errors, message: 'Validation failed. Please correct the highlighted fields.' },
        { status: 400 }
      )
    }

    const updatedSettings = await updateSystemSettings({
      app_url,
      support_email,
      sender_email,
      company_name,
      company_phone,
      company_address,
      handling_fee_percentage: handling_fee_percentage !== undefined ? Number(handling_fee_percentage) : undefined,
      express_speed_fee_percentage: express_speed_fee_percentage !== undefined ? Number(express_speed_fee_percentage) : undefined,
      manual_payment_enabled: manual_payment_enabled !== undefined ? Boolean(manual_payment_enabled) : undefined,
      bank_name,
      account_number,
      account_name,
      payment_instructions,
      sort_code,
      swift_code,
    })

    return NextResponse.json({
      success: true,
      message: 'System settings updated successfully.',
      settings: updatedSettings,
    })
  } catch (error: any) {
    console.error('Failed to update system settings:', error)
    return NextResponse.json(
      { success: false, error: error?.message || 'Failed to update system settings' },
      { status: 500 }
    )
  }
}