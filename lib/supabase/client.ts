import { createBrowserClient } from "@supabase/ssr"
import type { SupabaseClient } from "@supabase/supabase-js"
import { hasSupabaseEnv } from "@/lib/env"

let cachedClient: SupabaseClient | null = null

/**
 * Returns a Supabase browser client, or null if the public env vars are not
 * configured. Returning null (rather than a fake placeholder client) keeps the
 * app renderable for anonymous/public flows while still surfacing a clear
 * console warning so the misconfiguration is not hidden. Callers must handle
 * the null case (auth-dependent UI is then disabled).
 */
export function createClient(): SupabaseClient | null {
  if (cachedClient) return cachedClient

  if (!hasSupabaseEnv()) {
    if (typeof window !== "undefined") {
      console.warn(
        "[Config] Supabase env vars missing — auth features disabled. Set " +
          "NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in your " +
          "Vercel project or the v0 Vars panel.",
      )
    }
    return null
  }

  cachedClient = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )
  return cachedClient
}
