/**
 * Persists data to a local JSON file to guarantee permanent storage across server restarts.
 * Safe for client-side inclusion (bypasses fs in browser context).
 */
export function saveJsonFile<T>(filename: string, data: T): void {
  if (typeof window !== 'undefined') return
  try {
    const fs = require('fs')
    const path = require('path')
    const DATA_DIR = path.join(process.cwd(), '.data')
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true })
    }
    const filePath = path.join(DATA_DIR, filename)
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8')
  } catch (err) {
    console.warn(`[persistent-store] Failed to write ${filename}:`, err)
  }
}

/**
 * Loads persisted data from local JSON file in Node.js server context.
 */
export function loadJsonFile<T>(filename: string, fallback: T): T {
  if (typeof window !== 'undefined') return fallback
  try {
    const fs = require('fs')
    const path = require('path')
    const DATA_DIR = path.join(process.cwd(), '.data')
    const filePath = path.join(DATA_DIR, filename)
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf-8')
      const parsed = JSON.parse(content)
      if (parsed) return parsed as T
    }
  } catch (err) {
    console.warn(`[persistent-store] Failed to read ${filename}:`, err)
  }
  return fallback
}
