/**
 * Stripe Webhook Handler
 *
 * Required environment variables:
 *   STRIPE_SECRET_KEY      — Stripe secret key (already used by lib/stripe.ts)
 *   STRIPE_WEBHOOK_SECRET  — Signing secret for this endpoint (whsec_...)
 *                            Get it from: Stripe Dashboard → Developers → Webhooks
 *                            → your endpoint → Signing secret
 *
 * Events handled:
 *   checkout.session.completed — marks deposit paid, confirms booking, awards loyalty points
 *
 * Idempotency:
 *   The handler reads `deposit_paid` before writing. If already true it returns 200
 *   immediately without re-writing or re-awarding points.
 *
 * Protected routes this enables:
 *   If the client pays and closes the tab before /booking/success loads,
 *   this webhook fires anyway and the booking is confirmed automatically.
 *   /booking/success remains a secondary confirmation path.
 */

import { NextRequest, NextResponse } from "next/server"
import Stripe from "stripe"
import { stripe } from "@/lib/stripe"
import { createAdminClient } from "@/lib/supabase/admin"
import { revalidatePath } from "next/cache"

// Read the webhook secret at module level so a missing value is caught on
// first request with a clear error rather than silently failing later.
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET

export async function POST(req: NextRequest) {
  if (!webhookSecret) {
    console.error(
      "[Webhook] STRIPE_WEBHOOK_SECRET is not set. " +
        "Add it in Vercel → Project → Settings → Environment Variables.",
    )
    return NextResponse.json(
      { error: "Webhook secret not configured." },
      { status: 500 },
    )
  }

  const body = await req.text()
  const sig = req.headers.get("stripe-signature")

  if (!sig) {
    return NextResponse.json({ error: "Missing stripe-signature header." }, { status: 400 })
  }

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(body, sig, webhookSecret)
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Unknown error"
    console.error("[Webhook] Signature verification failed:", msg)
    return NextResponse.json({ error: `Webhook Error: ${msg}` }, { status: 400 })
  }

  // ─── Handle events ────────────────────────────────────────────────────────

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session

    // Only handle deposit payments for bookings (not inauguration subscriptions)
    const bookingId = session.metadata?.booking_id
    if (!bookingId) {
      // Not a booking deposit session — ignore silently
      return NextResponse.json({ received: true })
    }

    const paymentIntentId =
      typeof session.payment_intent === "string"
        ? session.payment_intent
        : session.payment_intent?.id ?? session.id

    const admin = createAdminClient()

    // ── Idempotency: read current state before writing ──────────────────────
    const { data: booking, error: readError } = await admin
      .from("bookings")
      .select("id, user_id, service_price, deposit_paid, loyalty_points_earned")
      .eq("id", bookingId)
      .maybeSingle()

    if (readError || !booking) {
      console.error("[Webhook] Booking not found:", bookingId, readError?.message)
      // Return 200 so Stripe does not keep retrying for a non-existent booking
      return NextResponse.json({ received: true })
    }

    if (booking.deposit_paid) {
      // Already processed (e.g. /booking/success fired first) — idempotent return
      return NextResponse.json({ received: true })
    }

    // ── Mark deposit paid and confirm booking ───────────────────────────────
    const { error: updateError } = await admin
      .from("bookings")
      .update({
        deposit_paid: true,
        stripe_payment_intent_id: paymentIntentId,
        status: "confirmed",
      })
      .eq("id", bookingId)

    if (updateError) {
      console.error("[Webhook] Failed to update booking:", updateError.message)
      return NextResponse.json({ error: "DB update failed." }, { status: 500 })
    }

    // ── Award loyalty points (only for logged-in users, only once) ──────────
    if (
      booking.user_id &&
      (booking.loyalty_points_earned ?? 0) === 0
    ) {
      const points = Math.max(0, Math.floor((booking.service_price ?? 0) / 100))
      if (points > 0) {
        await admin.rpc("award_loyalty_points", {
          p_profile_id: booking.user_id,
          p_points: points,
          p_reason: "booking_confirmed",
          p_appointment_id: bookingId,
        })
        await admin
          .from("bookings")
          .update({ loyalty_points_earned: points })
          .eq("id", bookingId)
      }
    }

    revalidatePath("/admin")
    revalidatePath("/admin/calendar")
    revalidatePath("/dashboard")

    console.log("[Webhook] Booking confirmed via webhook:", bookingId)
  }

  return NextResponse.json({ received: true })
}
