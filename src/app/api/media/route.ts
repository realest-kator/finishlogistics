import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { verifyToken } from '@/lib/jwt'
import {
  loadMediaLibrary,
  saveMediaLibrary,
  appendMediaItem,
  createMediaItem,
} from '@/lib/media'

export { type MediaItem } from '@/lib/media'

export const dynamic = 'force-dynamic'

async function authenticateAdmin(req: NextRequest): Promise<boolean> {
  const cookieStore = cookies()
  const token = cookieStore.get('admin_token')?.value || req.cookies.get('admin_token')?.value
  if (!token) return false
  const verified = await verifyToken(token)
  return !!verified
}

// GET /api/media — list all media files (no auth required)
export async function GET() {
  try {
    const items = loadMediaLibrary()
    return NextResponse.json({ success: true, items })
  } catch (err: any) {
    console.error('[API:MEDIA] GET error:', err)
    return NextResponse.json(
      { success: false, error: err?.message || 'Failed to load media library' },
      { status: 500 }
    )
  }
}

// POST /api/media — manually record a new upload (admin only)
export async function POST(req: NextRequest) {
  try {
    const isAuthenticated = await authenticateAdmin(req)
    if (!isAuthenticated) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized. Admin session required.' },
        { status: 401 }
      )
    }

    const body = await req.json()
    const { url, fileName, mimeType, size, source } = body

    if (!url || !fileName || !mimeType || size === undefined) {
      return NextResponse.json(
        { success: false, error: 'url, fileName, mimeType, and size are required.' },
        { status: 400 }
      )
    }

    const item = createMediaItem({ url, fileName, mimeType, size: Number(size), source })
    appendMediaItem(item)

    return NextResponse.json({ success: true, item })
  } catch (err: any) {
    console.error('[API:MEDIA] POST error:', err)
    return NextResponse.json(
      { success: false, error: err?.message || 'Failed to record media item' },
      { status: 500 }
    )
  }
}
