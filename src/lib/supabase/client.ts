import { createBrowserClient } from '@supabase/ssr'
import { requiredEnv, supabasePublishableKey } from '@/src/lib/env'

export function createClient() {
  return createBrowserClient(
    requiredEnv('NEXT_PUBLIC_SUPABASE_URL'),
    supabasePublishableKey(),
  )
}
