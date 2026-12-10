/* eslint-disable */
import { randomUUID } from 'crypto'

export interface MediaItem {
  id: string
  url: string
  fileName: string
  mimeType: string
  size: number
  source: string
  uploadedAt: string
}

function getMediaFilePath(): string {
  const nodePath = require('path') as typeof import('path')
  return nodePath.join(process.cwd(), '.data', 'media_library.json')
}

export function loadMediaLibrary(): MediaItem[] {
  if (typeof window !== 'undefined') return []
  try {
    const fs = require('fs') as typeof import('fs')
    const filePath = getMediaFilePath()
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, 'utf-8')
      const items = JSON.parse(raw)
      if (Array.isArray(items)) return items as MediaItem[]
    }
  } catch (err) {
    console.error('[MEDIA] Error loading media library from disk:', err)
  }
  return []
}

export function saveMediaLibrary(items: MediaItem[]): void {
  if (typeof window !== 'undefined') return
  try {
    const fs = require('fs') as typeof import('fs')
    const nodePath = require('path') as typeof import('path')
    const dir = nodePath.join(process.cwd(), '.data')
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true })
    }
    const filePath = getMediaFilePath()
    fs.writeFileSync(filePath, JSON.stringify(items, null, 2), 'utf-8')
  } catch (err) {
    console.error('[MEDIA] Error saving media library to disk:', err)
  }
}

export function appendMediaItem(item: MediaItem): void {
  const items = loadMediaLibrary()
  items.unshift(item)
  saveMediaLibrary(items)
}

export function createMediaItem(params: {
  url: string
  fileName: string
  mimeType: string
  size: number
  source?: string
}): MediaItem {
  return {
    id: randomUUID(),
    url: params.url,
    fileName: params.fileName,
    mimeType: params.mimeType,
    size: params.size,
    source: params.source || 'manual',
    uploadedAt: new Date().toISOString(),
  }
}
