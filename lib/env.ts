/**
 * Central environment variable validation for Supabase.
 *
 * Goal: missing configuration should fail clearly instead of silently
 * returning fake/placeholder clients that hide real problems.
 *
 * ─────────────────────────────────────────────────────────────────────────
 * REQUIRED ENVIRONMENT VARIABLES (set these in Vercel → Project → Settings →
 * Environment Variables, or in v0 via the "Vars" panel):
 *
 *   Supabase (auth + database):
 *     - NEXT_PUBLIC_SUPABASE_URL            (public)  e.g. https://xxxx.supabase.co
 *     - NEXT_PUBLIC_SUPABASE_ANON_KEY       (public)
 *     - SUPABASE_SERVICE_ROLE_KEY           (SERVER ONLY — never exposed to client)
 *
 *   Stripe (deposits / subscriptions):
 *     - STRIPE_SECRET_KEY                   (SERVER ONLY)
 *     - NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY  (public)
 *
 *   Email (Resend):
 *     - RESEND_API_KEY                      (SERVER ONLY)
 *     - RESEND_FROM_EMAIL                   (optional, has a default)
 *     - ADMIN_EMAIL                         (optional, defaults to liinkea_hair@hotmail.com)
 *
 *   Optional:
 *     - NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL  (optional, dev email-redirect override)
 * ─────────────────────────────────────────────────────────────────────────
 */

export const REQUIRED_ENV_VARS = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
  "STRIPE_SECRET_KEY",
  "NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY",
  "RESEND_API_KEY",
] as const

/**
 * Returns the public Supabase project URL.
 * Only NEXT_PUBLIC_SUPABASE_URL is accepted — the non-prefixed SUPABASE_URL
 * alias is intentionally NOT used as a fallback because it is server-only and
 * the browser client would still get undefined, creating a silent split-brain
 * where middleware passes but client auth fails.
 */
function resolveSupabaseUrl(): string | undefined {
  return process.env.NEXT_PUBLIC_SUPABASE_URL
}

/**
 * Returns the public Supabase anon key.
 * Only NEXT_PUBLIC_SUPABASE_ANON_KEY is accepted — same reasoning as above.
 */
function resolveSupabaseAnonKey(): string | undefined {
  return process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
}

/**
 * Soft check — true when the public Supabase env vars are present.
 * Use this where the app may legitimately run anonymously (e.g. public pages),
 * and where you want to branch instead of throw.
 */
export function hasSupabaseEnv(): boolean {
  return Boolean(resolveSupabaseUrl() && resolveSupabaseAnonKey())
}

/**
 * Returns the public Supabase credentials, or throws a clear developer-facing
 * error if they are missing. Use this when a real authenticated client is
 * required (server client, sign-in, protected data access).
 */
export function getSupabaseEnv(): { url: string; anonKey: string } {
  const url = resolveSupabaseUrl()
  const anonKey = resolveSupabaseAnonKey()

  if (!url || !anonKey) {
    throw new Error(
      "[Config] Missing Supabase environment variables. " +
        "Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in your " +
        "Vercel project (Settings → Environment Variables) or the v0 Vars panel. " +
        "Auth and database access cannot work without them.",
    )
  }

  return { url, anonKey }
}

/**
 * Returns the Supabase service-role credentials for server-only admin access,
 * or throws a clear developer-facing error if missing.
 * NEVER import this from a client component.
 */
export function getSupabaseServiceEnv(): { url: string; serviceRoleKey: string } {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url || !serviceRoleKey) {
    throw new Error(
      "[Config] Missing Supabase admin credentials. " +
        "Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in your " +
        "Vercel project (Settings → Environment Variables) or the v0 Vars panel. " +
        "The service-role key is server-only and must never be exposed to the client.",
    )
  }

  return { url, serviceRoleKey }
}
