'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { X, Film, FileText, Image as ImageIcon, Loader2 } from 'lucide-react'

interface MediaItem {
  id: string
  url: string
  fileName: string
  mimeType: string
  size: number
  source: string
  uploadedAt: string
}

interface MediaPickerProps {
  onSelect: (url: string) => void
  onClose: () => void
  accept?: 'image' | 'all'
}

type FilterTab = 'all' | 'images' | 'videos'

function getMediaType(mimeType: string): 'image' | 'video' | 'document' {
  if (mimeType.startsWith('image/')) return 'image'
  if (mimeType.startsWith('video/')) return 'video'
  return 'document'
}

export default function MediaPicker({ onSelect, onClose, accept = 'image' }: MediaPickerProps) {
  const [items, setItems] = useState<MediaItem[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<FilterTab>('all')

  const fetchMedia = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/media')
      const data = await res.json()
      if (data.success) setItems(data.items || [])
    } catch (err) {
      console.error('MediaPicker: failed to load media library', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchMedia()
  }, [fetchMedia])

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [onClose])

  const filtered = items.filter((item) => {
    const type = getMediaType(item.mimeType)
    // If accept === 'image', only show images
    if (accept === 'image') return type === 'image'
    // Otherwise respect tab filter
    if (filter === 'images') return type === 'image'
    if (filter === 'videos') return type === 'video'
    return true
  })

  const handleSelect = (item: MediaItem) => {
    onSelect(item.url)
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="bg-white rounded max-w-3xl w-full max-h-[80vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-200 flex-shrink-0">
          <h2 className="text-base font-black text-zinc-900">Select from Media Library</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter tabs — only shown when accept === 'all' */}
        {accept === 'all' && (
          <div className="flex items-center gap-2 px-5 py-3 border-b border-zinc-100 flex-shrink-0">
            {(['all', 'images', 'videos'] as FilterTab[]).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`px-3 py-1 text-xs font-bold rounded transition-colors capitalize ${
                  filter === tab
                    ? 'bg-[var(--fl-orange)] text-white'
                    : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        )}

        {/* Grid */}
        <div className="flex-1 overflow-y-auto p-4">
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="w-6 h-6 animate-spin text-[var(--fl-orange)]" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-16 text-center text-zinc-400">
              <ImageIcon className="w-10 h-10 mx-auto mb-3 text-zinc-300" />
              <p className="text-sm font-bold text-zinc-500">
                {accept === 'image' ? 'No images in the library yet.' : 'No media files found.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
              {filtered.map((item) => {
                const type = getMediaType(item.mimeType)
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item)}
                    className="relative aspect-square bg-zinc-100 border border-zinc-200 rounded overflow-hidden hover:border-[var(--fl-orange)] hover:ring-2 hover:ring-[var(--fl-orange)] transition-all focus:outline-none focus:ring-2 focus:ring-[var(--fl-orange)]"
                    title={item.fileName}
                  >
                    {type === 'image' && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.url}
                        alt={item.fileName}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    )}
                    {type === 'video' && (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-800 text-white">
                        <Film className="w-7 h-7 text-zinc-300" />
                      </div>
                    )}
                    {type === 'document' && (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-50 text-zinc-500">
                        <FileText className="w-7 h-7 text-zinc-400" />
                      </div>
                    )}
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
