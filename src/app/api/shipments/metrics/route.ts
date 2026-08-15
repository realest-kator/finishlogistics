import { NextResponse } from 'next/server'
import { getOperationsMetrics } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const metrics = await getOperationsMetrics()
    return NextResponse.json(
      { data: metrics },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate',
        },
      }
    )
  } catch (err: any) {
    console.error('GET /api/shipments/metrics error:', err)
    return NextResponse.json(
      { error: err?.message || 'Failed to fetch metrics' },
      { status: 500 }
    )
  }
}
