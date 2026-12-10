import { NextRequest, NextResponse } from 'next/server'
import {
  uploadBufferToStorage,
  getMaxFileSizeMb,
  getMaxFileSizeBytes,
  ALLOWED_IMAGE_MIME_TYPES,
  getStorageStatus,
} from '@/lib/storage'
import { createMediaItem, appendMediaItem } from '@/lib/media'

export const dynamic = 'force-dynamic'

export async function GET() {
  return NextResponse.json({
    status: 'ok',
    storage: getStorageStatus(),
  })
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData()
    const file = formData.get('file') as File | null

    if (!file) {
      return NextResponse.json({ error: 'No file was provided for upload.' }, { status: 400 })
    }

    const maxFileSizeMb = getMaxFileSizeMb()
    const maxFileSizeBytes = getMaxFileSizeBytes()

    // Validate MIME type
    const mimeType = (file.type || '').toLowerCase()
    if (!ALLOWED_IMAGE_MIME_TYPES.includes(mimeType)) {
      return NextResponse.json(
        {
          error: `Invalid file format (${mimeType || 'unknown'}). Allowed formats: JPEG, PNG, WEBP, GIF, PDF, MP4, WEBM, MOV.`,
        },
        { status: 400 }
      )
    }

    // Validate file size
    if (file.size > maxFileSizeBytes) {
      return NextResponse.json(
        {
          error: `File size (${(file.size / (1024 * 1024)).toFixed(2)} MB) exceeds the maximum allowed limit of ${maxFileSizeMb} MB.`,
        },
        { status: 413 }
      )
    }

    // Convert file buffer
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    const uploadResult = await uploadBufferToStorage(
      buffer,
      file.name || `photo_${Date.now()}.jpg`,
      mimeType
    )

    // Record in media library — source from tracking number header if present
    try {
      const trackingNumber = req.headers.get('x-tracking-number') || undefined
      const mediaItem = createMediaItem({
        url: uploadResult.url,
        fileName: uploadResult.fileName,
        mimeType,
        size: uploadResult.size,
        source: trackingNumber || 'manual',
      })
      appendMediaItem(mediaItem)
    } catch (mediaErr) {
      console.warn('[API:UPLOAD] Failed to record upload in media library:', mediaErr)
    }

    return NextResponse.json({
      success: true,
      url: uploadResult.url,
      provider: uploadResult.provider,
      fileName: uploadResult.fileName,
      size: uploadResult.size,
      publicId: uploadResult.publicId,
      maxLimitMb: maxFileSizeMb,
    })
  } catch (err: any) {
    console.error('[API:UPLOAD] Upload processing failure:', err)
    return NextResponse.json(
      { error: err?.message || 'File upload failed due to an internal server error.' },
      { status: 500 }
    )
  }
}
