import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { signToken } from '@/lib/jwt'
import { ADMIN_CREDENTIALS } from '@/lib/constants'
import { rateLimit } from '@/lib/rateLimit'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || '127.0.0.1'
    if (!rateLimit(`login:${ip}`, 5, 15 * 60 * 1000)) {
      return NextResponse.json({ success: false, error: 'Too many requests' }, { status: 429 })
    }

    const body = await req.json().catch(() => ({}))
    const { email, password } = body

    const adminEmail = process.env.ADMIN_EMAIL || ADMIN_CREDENTIALS.email
    const adminPassword = process.env.ADMIN_PASSWORD || ADMIN_CREDENTIALS.password

    if (email === adminEmail && password === adminPassword) {
      const token = await signToken({ email })

      cookies().set('admin_token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 24 * 60 * 60,
        path: '/',
      })

      return NextResponse.json({ success: true })
    }

    return NextResponse.json(
      { success: false, error: 'Invalid admin credentials' },
      { status: 401 }
    )
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || 'Login error' },
      { status: 500 }
    )
  }
}
