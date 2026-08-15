import { SignJWT, jwtVerify } from 'jose'

function getSecretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET

  if (!secret) {
    if (process.env.NODE_ENV === 'production') {
      console.warn(
        '[AUTH] WARNING: JWT_SECRET is not set. Falling back to default key. Set JWT_SECRET in your production environment variables.'
      )
    }
    return new TextEncoder().encode('fallback-finish-logistics-hardened-jwt-signing-secret-key-32-chars')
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