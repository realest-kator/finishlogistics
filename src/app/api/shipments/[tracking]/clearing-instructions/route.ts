import { NextRequest, NextResponse } from 'next/server'
import { fetchShipmentWithLogs, updateShipmentDb, supabaseAdmin } from '@/lib/supabase'
import type { UpdateConsignmentInput } from '@/lib/types'

export const dynamic = 'force-dynamic'

// GET /api/shipments/[tracking]/clearing-instructions
export async function GET(
  req: NextRequest,
  { params }: { params: { tracking: string } }
) {
  try {
    const consignment = await fetchShipmentWithLogs(params.tracking)
    if (!consignment) {
      return NextResponse.json({ error: 'Shipment not found' }, { status: 404 })
    }

    // Return the shipment info along with any pre-existing clearing instructions
    // or customs configurations stored in package_description
    return NextResponse.json({ 
      data: {
        consignment,
        customsConfig: (consignment as any).customsConfig || getDefaultCustomsConfig(consignment.receiver.country),
        clearingInstructions: (consignment as any).clearingInstructions || null
      }
    })
  } catch (err: any) {
    console.error('GET clearing-instructions error:', err)
    return NextResponse.json({ error: err?.message || 'Failed to fetch clearing instructions' }, { status: 500 })
  }
}

// POST /api/shipments/[tracking]/clearing-instructions
// Handles both saving config (from admin) and submitting instructions (from customer)
export async function POST(
  req: NextRequest,
  { params }: { params: { tracking: string } }
) {
  try {
    const body = await req.json()
    const { type, data } = body as {
      type: 'save_config' | 'submit_instructions'
      data: any
    }

    const consignment = await fetchShipmentWithLogs(params.tracking)
    if (!consignment) {
      return NextResponse.json({ error: 'Shipment not found' }, { status: 404 })
    }

    // Merge new config/instructions into package_description
    let currentDesc = (consignment as any).package_description || ''
    // Wait, let's load current raw shipment info to modify package_description
    const { data: rawShipment, error: fetchErr } = await supabaseAdmin
      .from('shipments')
      .select('*')
      .eq('tracking_number', params.tracking)
      .single()

    let parsed: any = { packages: [] }
    try {
      const { data: rawShipment } = await supabaseAdmin
        .from('shipments')
        .select('*')
        .eq('tracking_number', params.tracking)
        .single()

      if (rawShipment && rawShipment.package_description.startsWith('{')) {
        parsed = JSON.parse(rawShipment.package_description)
      } else if (rawShipment) {
        parsed = {
          description: rawShipment.package_description,
          weight: Number(rawShipment.weight),
          packages: [
            {
              description: rawShipment.package_description,
              weight: Number(rawShipment.weight),
              dimensions: { length: 30, width: 20, height: 10 },
              fragile: false,
              value: 0,
            },
          ],
        }
      }
    } catch {}

    if (!parsed.description && consignment.package?.description) {
      parsed = {
        description: consignment.package.description,
        weight: consignment.package.weight,
        packages: consignment.packages || [consignment.package],
        invoice: consignment.invoice,
        customsConfig: (consignment as any).customsConfig,
        clearingInstructions: (consignment as any).clearingInstructions,
      }
    }

    if (type === 'save_config') {
      parsed.customsConfig = data
      ;(consignment as any).customsConfig = data
    } else if (type === 'submit_instructions') {
      parsed.clearingInstructions = data
      ;(consignment as any).clearingInstructions = data
    }

    try {
      await supabaseAdmin
        .from('shipments')
        .update({ package_description: JSON.stringify(parsed) })
        .eq('tracking_number', params.tracking)
    } catch {}

    // If client submitted instructions, log a milestone in the tracking logs!
    if (type === 'submit_instructions') {
      await updateShipmentDb(params.tracking, {
        statusHistoryEntry: {
          status: consignment.status,
          location: consignment.currentLocation,
          description: `Customs clearing instruction submitted by consignee (${data.declarantName || 'Authorized Declarant'})`,
        },
      })
    }

    const finalConsignment = await fetchShipmentWithLogs(params.tracking)

    return NextResponse.json({ success: true, data: finalConsignment || consignment })
  } catch (err: any) {
    console.error('POST clearing-instructions error:', err)
    return NextResponse.json({ error: err?.message || 'Failed to update instructions' }, { status: 500 })
  }
}

// Fallback dynamic configurations based on recipient's country
function getDefaultCustomsConfig(country: string) {
  const c = country.toLowerCase()
  if (c.includes('united kingdom') || c.includes('gb') || c.includes('uk')) {
    return {
      country: 'United Kingdom',
      customsBodyName: 'HM Revenue & Customs (HMRC)',
      customsLogoUrl: 'https://upload.wikimedia.org/wikipedia/commons/e/e1/HM_Revenue_and_Customs_logo.svg',
      customsLawReference: 'Section 167 of the Customs and Excise Management Act 1979',
      customsActUrl: 'https://www.legislation.gov.uk/ukpga/1979/2/section/167'
    }
  }
  if (c.includes('united states') || c.includes('usa') || c.includes('us')) {
    return {
      country: 'United States',
      customsBodyName: 'U.S. Customs and Border Protection (CBP)',
      customsLogoUrl: 'https://upload.wikimedia.org/wikipedia/commons/e/eb/Seal_of_U.S._Customs_and_Border_Protection.svg',
      customsLawReference: '19 U.S. Code § 1484 - Entry of Merchandise',
      customsActUrl: 'https://www.law.cornell.edu/uscode/text/19/1484'
    }
  }
  // Default to South Africa (SARS)
  return {
    country: 'South Africa',
    customsBodyName: 'South African Revenue Service (SARS)',
    customsLogoUrl: 'https://www.sars.gov.za/wp-content/uploads/sars-logo.png',
    customsLawReference: 'Section 39 of the Customs & Excise Act of 1964',
    customsActUrl: 'https://www.sars.gov.za/legal-counsel/customs-excise/'
  }
}
