import { NextRequest, NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"

/**
 * GET /api/keep-alive
 *
 * Lightweight Supabase ping called by a Vercel Cron Job every 3 days.
 * Prevents free-tier Supabase projects from pausing due to inactivity
 * (Supabase pauses after 7 days of no activity on the free plan).
 *
 * The cron schedule is defined in vercel.json.
 * This route is protected by a CRON_SECRET env var that Vercel sets
 * automatically on the Authorization header for cron invocations.
 */
export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function GET(req: NextRequest) {
  // Verify the request is coming from Vercel Cron (or an authorized caller).
  const authHeader = req.headers.get("authorization")
  const cronSecret = process.env.CRON_SECRET

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const supabase = createAdminClient()

    // A minimal query — just enough to prove the project is alive.
    // We select from auth.users with a limit of 1 via the admin API.
    const { count, error } = await supabase
      .from("profiles")
      .select("id", { count: "exact", head: true })

    if (error) {
      // If the profiles table doesn't exist, fall back to a raw health check.
      if (error.code === "42P01") {
        // Table doesn't exist — do a no-op rpc call instead.
        await supabase.rpc("version").maybeSingle()
      } else {
        console.error("[keep-alive] Supabase query error:", error.message)
        return NextResponse.json(
          { ok: false, error: error.message, ts: new Date().toISOString() },
          { status: 500 }
        )
      }
    }

    console.log(
      `[keep-alive] Supabase pinged successfully at ${new Date().toISOString()}` +
        (count !== null ? ` — ${count} profiles` : "")
    )

    return NextResponse.json({
      ok: true,
      ts: new Date().toISOString(),
      profiles: count ?? "n/a",
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    console.error("[keep-alive] Unexpected error:", message)
    return NextResponse.json(
      { ok: false, error: message, ts: new Date().toISOString() },
      { status: 500 }
    )
  }
}
