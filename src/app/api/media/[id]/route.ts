import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { verifyToken } from '@/lib/jwt'
import { loadMediaLibrary, saveMediaLibrary } from '@/lib/media'

export const dynamic = 'force-dynamic'

async function authenticateAdmin(req: NextRequest): Promise<boolean> {
  const cookieStore = cookies()
  const token = cookieStore.get('admin_token')?.value || req.cookies.get('admin_token')?.value
  if (!token) return false
  const verified = await verifyToken(token)
  return !!verified
}

// DELETE /api/media/[id] — remove a media item by id (admin only)
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const isAuthenticated = await authenticateAdmin(req)
    if (!isAuthenticated) {
      return NextResponse.json({ success: false, error: 'Unauthorized. Admin session required.' }, { status: 401 })
    }

    const { id } = params
    if (!id) {
      return NextResponse.json({ success: false, error: 'Media item ID is required.' }, { status: 400 })
    }

    const items = loadMediaLibrary()
    const index = items.findIndex((item) => item.id === id)
    if (index === -1) {
      return NextResponse.json({ success: false, error: 'Media item not found.' }, { status: 404 })
    }

    const removed = items.splice(index, 1)[0]
    saveMediaLibrary(items)

    return NextResponse.json({ success: true, removed })
  } catch (err: any) {
    console.error('[API:MEDIA:DELETE] error:', err)
    return NextResponse.json({ success: false, error: err?.message || 'Failed to delete media item' }, { status: 500 })
  }
}
