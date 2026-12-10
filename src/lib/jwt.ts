import { SignJWT, jwtVerify } from 'jose'

function getSecretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET

  if (!secret) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('[AUTH] JWT_SECRET must be set in production.')
    }
    console.warn('[AUTH] JWT_SECRET not set — using insecure dev fallback.')
    return new TextEncoder().encode('dev-only-fallback-not-for-production')
  }

  return new TextEncoder().encode(secret)
}

export async function signToken(payload: { email: string }): Promise<string> {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('24h')
    .sign(getSecretKey())
}

export async function verifyToken(token: string): Promise<{ email: string } | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey())
    return payload as { email: string }
  } catch (err) {
    return null
  }
}