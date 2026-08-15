'use server'

import { cookies } from 'next/headers'
import { signToken, verifyToken } from './jwt'
import { ADMIN_CREDENTIALS } from './constants'

export async function loginAdminAction(email: string, password: string): Promise<{ success: boolean; error?: string }> {
  const adminEmail = process.env.ADMIN_EMAIL || ADMIN_CREDENTIALS.email
  const adminPassword = process.env.ADMIN_PASSWORD || ADMIN_CREDENTIALS.password

  if (email === adminEmail && password === adminPassword) {
    const token = await signToken({ email })
    
    // Set secure HTTP-only cookie
    cookies().set('admin_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 24 * 60 * 60, // 24 hours
      path: '/',
    })

    return { success: true }
  }

  return { success: false, error: 'Invalid admin credentials' }
}

export async function logoutAdminAction(): Promise<void> {
  cookies().delete('admin_token')
}

export async function checkSessionAction(): Promise<boolean> {
  const token = cookies().get('admin_token')?.value
  if (!token) return false
  
  const payload = await verifyToken(token)
  return !!payload
}