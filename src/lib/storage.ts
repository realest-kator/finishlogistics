import { writeFile, mkdir } from 'fs/promises'
import { join } from 'path'
import { supabaseAdmin, isRealSupabaseConfigured } from './supabase-client'

export interface UploadResult {
  url: string
  provider: 'cloudinary' | 'supabase' | 'google-drive' | 'local'
  fileName: string
  size: number
  mimeType: string
  publicId?: string
}

export interface StorageStatus {
  activeProvider: 'cloudinary' | 'supabase' | 'google-drive' | 'local'
  maxFileSizeMb: number
  maxFileSizeBytes: number
  cloudinaryConfigured: boolean
  supabaseConfigured: boolean
  googleDriveConfigured: boolean
}

// ── File Size and MIME Type Validation ───────────────────────────────────────
export function getMaxFileSizeMb(): number {
  const envVal = process.env.MAX_FILE_SIZE_MB
  if (envVal && !isNaN(Number(envVal)) && Number(envVal) > 0) {
    return Number(envVal)
  }
  return 10 // Default: 10MB
}

export function getMaxFileSizeBytes(): number {
  return getMaxFileSizeMb() * 1024 * 1024
}

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'application/pdf',
  'video/mp4',
  'video/webm',
  'video/quicktime',
  'video/x-msvideo',
]

// ── Provider Checkers ────────────────────────────────────────────────────────
export function isCloudinaryConfigured(): boolean {
  if (process.env.CLOUDINARY_URL) return true
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
  )
}

export function isGoogleDriveConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_DRIVE_FOLDER_ID &&
    process.env.GOOGLE_DRIVE_CLIENT_EMAIL &&
    process.env.GOOGLE_DRIVE_PRIVATE_KEY
  )
}

export function getActiveStorageProvider(): 'cloudinary' | 'supabase' | 'google-drive' | 'local' {
  if (isCloudinaryConfigured()) return 'cloudinary'
  if (isRealSupabaseConfigured) return 'supabase'
  if (isGoogleDriveConfigured()) return 'google-drive'
  return 'local'
}

export function getStorageStatus(): StorageStatus {
  return {
    activeProvider: getActiveStorageProvider(),
    maxFileSizeMb: getMaxFileSizeMb(),
    maxFileSizeBytes: getMaxFileSizeBytes(),
    cloudinaryConfigured: isCloudinaryConfigured(),
    supabaseConfigured: isRealSupabaseConfigured,
    googleDriveConfigured: isGoogleDriveConfigured(),
  }
}

// ── Lazy Cloudinary Config ───────────────────────────────────────────────────
let isCloudinaryInitialized = false
let cloudinaryInstance: any = null

function getCloudinary() {
  if (cloudinaryInstance) return cloudinaryInstance
  try {
    // eslint-disable-next-line
    cloudinaryInstance = require('cloudinary').v2
    return cloudinaryInstance
  } catch (err) {
    return null
  }
}

function initCloudinary() {
  if (isCloudinaryInitialized) return
  const cld = getCloudinary()
  if (!cld) return

  if (process.env.CLOUDINARY_URL) {
    cld.config({
      url: process.env.CLOUDINARY_URL,
      secure: true,
    })
    isCloudinaryInitialized = true
  } else if (
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
  ) {
    cld.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
      secure: true,
    })
    isCloudinaryInitialized = true
  }
}

// ── Cloudinary Uploader ──────────────────────────────────────────────────────
async function uploadToCloudinary(
  buffer: Buffer,
  fileName: string,
  mimeType: string
): Promise<UploadResult> {
  initCloudinary()
  const cld = getCloudinary()
  if (!cld) {
    throw new Error('Cloudinary package is not installed')
  }

  const folder = process.env.CLOUDINARY_FOLDER || 'finish_logistics_shipments'

  return new Promise((resolve, reject) => {
    const uploadStream = cld.uploader.upload_stream(
      {
        folder,
        resource_type: 'auto',
        filename_override: fileName,
        use_filename: true,
        unique_filename: true,
      },
      (error: any, result: any) => {
        if (error || !result) {
          console.error('[STORAGE:CLOUDINARY] Upload error:', error)
          reject(new Error(error?.message || 'Cloudinary upload failed'))
          return
        }
        resolve({
          url: result.secure_url || result.url,
          provider: 'cloudinary',
          fileName,
          size: result.bytes || buffer.length,
          mimeType,
          publicId: result.public_id,
        })
      }
    )

    uploadStream.end(buffer)
  })
}

// ── Supabase Storage Uploader ────────────────────────────────────────────────
async function uploadToSupabaseStorage(
  buffer: Buffer,
  fileName: string,
  mimeType: string
): Promise<UploadResult> {
  const bucketName = process.env.SUPABASE_STORAGE_BUCKET || 'shipment-uploads'
  const path = `uploads/${Date.now()}_${fileName.replace(/[^a-zA-Z0-9.-]/g, '_')}`

  try {
    // Ensure bucket exists or attempt upload
    const { data, error } = await supabaseAdmin.storage
      .from(bucketName)
      .upload(path, buffer, {
        contentType: mimeType,
        upsert: true,
      })

    if (error) {
      console.error('[STORAGE:SUPABASE] Upload error:', error)
      throw error
    }

    const { data: publicUrlData } = supabaseAdmin.storage
      .from(bucketName)
      .getPublicUrl(data.path)

    return {
      url: publicUrlData.publicUrl,
      provider: 'supabase',
      fileName,
      size: buffer.length,
      mimeType,
      publicId: data.path,
    }
  } catch (err: any) {
    console.error('[STORAGE:SUPABASE] Falling back to local storage due to:', err?.message)
    throw err
  }
}

// ── Local File System Uploader (Dev / Sandbox Fallback) ──────────────────────
async function uploadToLocalStorage(
  buffer: Buffer,
  fileName: string,
  mimeType: string
): Promise<UploadResult> {
  const uploadDir = join(process.cwd(), 'public', 'uploads')
  try {
    await mkdir(uploadDir, { recursive: true })
  } catch {
    // Directory already exists
  }

  const cleanExt = fileName.includes('.') ? fileName.split('.').pop() : 'jpg'
  const safeName = `pkg_${Date.now()}_${Math.floor(Math.random() * 100000)}.${cleanExt}`
  const filePath = join(uploadDir, safeName)

  await writeFile(filePath, buffer)

  return {
    url: `/uploads/${safeName}`,
    provider: 'local',
    fileName: safeName,
    size: buffer.length,
    mimeType,
  }
}

// ── Main Unified Storage Dispatcher ──────────────────────────────────────────
export async function uploadBufferToStorage(
  buffer: Buffer,
  originalName: string,
  mimeType: string
): Promise<UploadResult> {
  // Validate file size limit
  const maxBytes = getMaxFileSizeBytes()
  if (buffer.length > maxBytes) {
    throw new Error(
      `File size (${(buffer.length / (1024 * 1024)).toFixed(2)} MB) exceeds the maximum allowed limit of ${getMaxFileSizeMb()} MB.`
    )
  }

  // 1. Try Cloudinary if API keys configured
  if (isCloudinaryConfigured()) {
    try {
      const res = await uploadToCloudinary(buffer, originalName, mimeType)
      console.log('[STORAGE] Uploaded successfully to Cloudinary:', res.url)
      return res
    } catch (err: any) {
      console.warn('[STORAGE] Cloudinary upload failed, checking fallbacks:', err?.message)
    }
  }

  // 2. Try Supabase Storage if configured
  if (isRealSupabaseConfigured) {
    try {
      const res = await uploadToSupabaseStorage(buffer, originalName, mimeType)
      console.log('[STORAGE] Uploaded successfully to Supabase Storage:', res.url)
      return res
    } catch (err: any) {
      console.warn('[STORAGE] Supabase storage upload failed, falling back to local:', err?.message)
    }
  }

  // 3. Fallback to Local Disk Storage
  return await uploadToLocalStorage(buffer, originalName, mimeType)
}
