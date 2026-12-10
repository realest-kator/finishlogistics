'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import { Trash2, Copy, Check, Upload, Film, FileText, Image as ImageIcon, Loader2 } from 'lucide-react'

interface MediaItem {
  id: string
  url: string
  fileName: string
  mimeType: string
  size: number
  source: string
  uploadedAt: string
}

type FilterTab = 'all' | 'images' | 'videos' | 'documents'

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function getMediaType(mimeType: string): 'image' | 'video' | 'document' {
  if (mimeType.startsWith('image/')) return 'image'
  if (mimeType.startsWith('video/')) return 'video'
  return 'document'
}

export default function AdminMediaPage() {
  const [items, setItems] = useState<MediaItem[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<FilterTab>('all')
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const fetchMedia = useCallback(async () => {
    try {
      const res = await fetch('/api/media')
      const data = await res.json()
      if (data.success) setItems(data.items || [])
    } catch (err) {
      console.error('Failed to load media library:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchMedia()
  }, [fetchMedia])

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return
    setUploading(true)
    for (const file of Array.from(files)) {
      try {
        const formData = new FormData()
        formData.append('file', file)
        const res = await fetch('/api/upload', { method: 'POST', body: formData })
        const data = await res.json()
        if (!data.success) {
          alert(`Failed to upload ${file.name}: ${data.error || 'Unknown error'}`)
        }
      } catch (err) {
        alert(`Upload failed for ${file.name}`)
      }
    }
    setUploading(false)
    await fetchMedia()
  }

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    await handleFiles(e.dataTransfer.files)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Remove this file from the media library?')) return
    try {
      const res = await fetch(`/api/media/${id}`, { method: 'DELETE' })
      const data = await res.json()
      if (data.success) {
        setItems((prev) => prev.filter((item) => item.id !== id))
      } else {
        alert(data.error || 'Delete failed')
      }
    } catch (err) {
      alert('Delete request failed')
    }
  }

  const handleCopy = (item: MediaItem) => {
    navigator.clipboard.writeText(item.url)
    setCopiedId(item.id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const filtered = items.filter((item) => {
    if (filter === 'all') return true
    const type = getMediaType(item.mimeType)
    if (filter === 'images') return type === 'image'
    if (filter === 'videos') return type === 'video'
    if (filter === 'documents') return type === 'document'
    return true
  })

  const tabs: { key: FilterTab; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'images', label: 'Images' },
    { key: 'videos', label: 'Videos' },
    { key: 'documents', label: 'Documents' },
  ]

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div>
        <h1 className="text-2xl font-black text-finish-charcoal">Media Library</h1>
        <p className="text-sm text-zinc-500 mt-1">All uploaded files from shipments and manual uploads.</p>
      </div>

      {/* Upload zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded p-8 text-center cursor-pointer transition-colors ${
          isDragging
            ? 'border-[var(--fl-orange)] bg-orange-50'
            : 'border-zinc-300 bg-zinc-50 hover:bg-zinc-100 hover:border-zinc-400'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*,video/mp4,video/webm,video/quicktime,video/x-msvideo,application/pdf"
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
        {uploading ? (
          <div className="flex items-center justify-center gap-2 text-sm font-bold text-zinc-600">
            <Loader2 className="w-5 h-5 animate-spin text-[var(--fl-orange)]" />
            <span>Uploading...</span>
          </div>
        ) : (
          <>
            <Upload className="w-8 h-8 text-[var(--fl-orange)] mx-auto mb-2" />
            <p className="text-sm font-bold text-zinc-700">Drag & drop files here, or click to browse</p>
            <p className="text-xs text-zinc-500 mt-1">Images, videos (MP4, WEBM, MOV), PDFs — up to 10 MB each</p>
          </>
        )}
      </div>

      {/* Filter tabs */}
      <div className="flex items-center gap-2 border-b border-zinc-200 pb-2">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={`px-3 py-1.5 text-xs font-bold rounded transition-colors ${
              filter === tab.key
                ? 'bg-[var(--fl-orange)] text-white'
                : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
        <span className="ml-auto text-xs text-zinc-400">{filtered.length} file{filtered.length !== 1 ? 's' : ''}</span>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="aspect-square bg-zinc-200 rounded animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-16 text-center text-zinc-400">
          <ImageIcon className="w-10 h-10 mx-auto mb-3 text-zinc-300" />
          <p className="text-sm font-bold text-zinc-500">No media files yet. Upload the first one above.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {filtered.map((item) => {
            const type = getMediaType(item.mimeType)
            const isCopied = copiedId === item.id
            return (
              <div
                key={item.id}
                className="relative group aspect-square bg-zinc-100 border border-[var(--fl-border)] rounded overflow-hidden"
              >
                {/* Thumbnail */}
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
                    <Film className="w-8 h-8 text-zinc-300 mb-1" />
                    <span className="text-[10px] text-zinc-400 px-2 text-center truncate w-full">{item.fileName}</span>
                  </div>
                )}
                {type === 'document' && (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-100 text-zinc-600">
                    <FileText className="w-8 h-8 text-zinc-400 mb-1" />
                    <span className="text-[10px] text-zinc-500 px-2 text-center truncate w-full">{item.fileName}</span>
                  </div>
                )}

                {/* Hover overlay */}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 p-2">
                  <button
                    type="button"
                    onClick={() => handleCopy(item)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-white text-zinc-900 text-[11px] font-bold rounded hover:bg-zinc-100 transition-colors w-full justify-center"
                    title="Copy URL"
                  >
                    {isCopied ? <Check className="w-3.5 h-3.5 text-green-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{isCopied ? 'Copied!' : 'Copy URL'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-red-600 text-white text-[11px] font-bold rounded hover:bg-red-700 transition-colors w-full justify-center"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>

                {/* File size badge */}
                <div className="absolute bottom-1 left-1 bg-black/60 text-white text-[9px] font-bold px-1.5 py-0.5 rounded pointer-events-none">
                  {formatBytes(item.size)}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
