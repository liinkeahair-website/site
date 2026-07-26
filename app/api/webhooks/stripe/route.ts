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
import { sendBookingEmails } from "@/lib/email"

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
      .select("id, user_id, service_price, deposit_paid, loyalty_points_earned, client_name, client_email, client_phone, service_name, booking_date, booking_time, deposit_amount, notes, staff_id")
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

    // ── Award loyalty points (flat 50 pts per booking, only once) ───────────
    if (
      booking.user_id &&
      (booking.loyalty_points_earned ?? 0) === 0
    ) {
      const POINTS_PER_BOOKING = 50
      await admin.rpc("award_loyalty_points", {
        p_profile_id: booking.user_id,
        p_points: POINTS_PER_BOOKING,
        p_reason: "booking_confirmed",
        p_appointment_id: bookingId,
      })
      await admin
        .from("bookings")
        .update({ loyalty_points_earned: POINTS_PER_BOOKING })
        .eq("id", bookingId)
    }

    // ── Send confirmation emails now that deposit is confirmed paid ──────────
    try {
      let staffEmail: string | null = null
      let staffName: string | null = null
      if (booking.staff_id) {
        // The stylist's contact email lives in profiles (profiles.staff_id ->
        // staff.id). Use maybeSingle so a missing/duplicate profile doesn't
        // throw and abort the whole email flow.
        const { data: staffProfile, error: staffErr } = await admin
          .from("profiles")
          .select("email, first_name, last_name")
          .eq("staff_id", booking.staff_id)
          .maybeSingle()
        if (staffErr) {
          console.error("[Webhook] Staff profile lookup failed for staff_id", booking.staff_id, staffErr)
        }
        if (staffProfile) {
          staffEmail = staffProfile.email ?? null
          staffName = [staffProfile.first_name, staffProfile.last_name].filter(Boolean).join(" ") || null
        }
        if (!staffEmail) {
          console.warn(
            "[Webhook] No stylist email found for staff_id",
            booking.staff_id,
            "— stylist will NOT be notified. Ensure the stylist has a profile row with staff_id set and an email.",
          )
        }
      }
      await sendBookingEmails({
        bookingId: booking.id,
        clientName: booking.client_name,
        clientEmail: booking.client_email,
        clientPhone: booking.client_phone ?? undefined,
        serviceName: booking.service_name,
        bookingDate: booking.booking_date,
        bookingTime: booking.booking_time,
        servicePriceCents: booking.service_price ?? 0,
        depositCents: booking.deposit_amount ?? 0,
        depositPaid: true,
        notes: booking.notes ?? null,
        staffEmail,
        staffName,
      })
    } catch (emailErr) {
      console.error("[Webhook] Email send failed (booking still confirmed):", emailErr)
    }

    revalidatePath("/admin")
    revalidatePath("/admin/calendar")
    revalidatePath("/dashboard")

    console.log("[Webhook] Booking confirmed via webhook:", bookingId)
  }

  return NextResponse.json({ received: true })
}
