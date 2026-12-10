import { createClient } from '@supabase/supabase-js'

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

// Admin/Server client — requires service role key.
// The check is deferred to request time so the build succeeds without env vars.
function getAdminKey(): string {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!serviceKey) {
    if (process.env.NODE_ENV === 'production') {
      // Log prominently but don't throw at module load time (would break build).
      // The admin client will fall back to the anon key and RLS will apply.
      console.error(
        '[SUPABASE] CRITICAL: SUPABASE_SERVICE_ROLE_KEY is not set in production. ' +
          'Admin operations will use the anon key — RLS will NOT be bypassed.'
      )
    } else {
      console.warn('[SUPABASE] SUPABASE_SERVICE_ROLE_KEY not set — falling back to anon key in dev.')
    }
    return supabaseAnonKey
  }

  return serviceKey
}

export const supabaseAdmin = createClient(
  supabaseUrl,
  getAdminKey(),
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
