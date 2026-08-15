import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { verifyToken } from '@/lib/jwt'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  try {
    const token = cookies().get('admin_token')?.value
    if (!token) {
      return NextResponse.json({ authenticated: false })
    }

    const payload = await verifyToken(token)
    return NextResponse.json({
      authenticated: !!payload,
      user: payload ? { email: (payload as any).email } : null,
    })
  } catch (err) {
    return NextResponse.json({ authenticated: false })
  }
}
