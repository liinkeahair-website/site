import { createClient } from "@supabase/supabase-js"
import { getSupabaseServiceEnv } from "@/lib/env"

/**
 * Server-only Supabase admin client using the service role key.
 * Use sparingly and only inside server actions / route handlers.
 * NEVER import this from client components.
 */
export function createAdminClient() {
  const { url, serviceRoleKey } = getSupabaseServiceEnv()

  return createClient(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })
}
