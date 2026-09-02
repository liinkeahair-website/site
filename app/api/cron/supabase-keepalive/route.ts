import { NextRequest, NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
  const cronSecret = process.env.CRON_SECRET
  const authorization = request.headers.get("authorization")

  if (!cronSecret || authorization !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  }

  try {
    const supabase = createAdminClient()

    // Three independent, read-only queries. Only the existence of a row is
    // needed; returned data is intentionally never logged or sent to clients.
    const queries = await Promise.all([
      supabase.from("profiles").select("id").limit(1),
      supabase.from("bookings").select("id").limit(1),
      supabase.from("staff").select("id").limit(1),
    ])

    if (queries.some(({ error }) => error)) {
      console.error("[cron/supabase-keepalive] Supabase read failed")
      return NextResponse.json(
        { success: false, error: "Supabase keep-alive failed" },
        { status: 500 },
      )
    }

    console.log("[cron/supabase-keepalive] Supabase keep-alive completed")
    return NextResponse.json({
      success: true,
      message: "Supabase keep-alive completed",
    })
  } catch {
    console.error("[cron/supabase-keepalive] Supabase keep-alive failed")
    return NextResponse.json(
      { success: false, error: "Supabase keep-alive failed" },
      { status: 500 },
    )
  }
}
