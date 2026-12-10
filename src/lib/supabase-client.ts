import { createClient, SupabaseClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder-project-id.supabase.co'
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-anon-key-string'

export const isRealSupabaseConfigured =
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
  Boolean(!process.env.NEXT_PUBLIC_SUPABASE_URL?.includes('placeholder')) &&
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) &&
  Boolean(!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.includes('placeholder'))

// Public client for realtime subscriptions
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  global: {
    fetch: (url, options) => fetch(url, { ...options, cache: 'no-store' }),
  },
})

// Admin/Server client — lazy factory so the throw happens at request time, not module load.
// This ensures builds succeed without env vars while failing hard in production at runtime.
let _adminClient: SupabaseClient | null = null

export function getSupabaseAdmin(): SupabaseClient {
  if (_adminClient) return _adminClient

  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!serviceKey) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error(
        '[SUPABASE] SUPABASE_SERVICE_ROLE_KEY is not set in production. ' +
          'Admin operations cannot proceed without the service role key.'
      )
    }
    console.warn('[SUPABASE] SUPABASE_SERVICE_ROLE_KEY not set — falling back to anon key in dev.')
  }

  _adminClient = createClient(
    supabaseUrl,
    serviceKey || supabaseAnonKey,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
      global: {
        fetch: (url, options) => fetch(url, { ...options, cache: 'no-store' }),
      },
    }
  )

  return _adminClient
}

// Backwards-compatible export — routes that import supabaseAdmin directly still work,
// but each access now goes through the lazy factory.
export const supabaseAdmin = new Proxy({} as SupabaseClient, {
  get(_target, prop) {
    return (getSupabaseAdmin() as any)[prop]
  },
})
