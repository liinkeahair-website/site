"use server"
import { and, eq, isNull, or } from "drizzle-orm"
import { db } from "@/lib/db"
import { bookings } from "@/lib/db/schema"
import { trustedOrigins } from "@/lib/auth"
import { getUser } from "./auth"
import { confirmDeposit } from "@/lib/deposit-confirmation"
import { PENDING_HOLD_MS } from "@/lib/appointment-times"
import { headers } from "next/headers"
export async function createDepositCheckoutSession(params: {
  bookingId: string
  returnUrl: string
  depositAmount: number
  serviceName: string
  serviceCategory?: string
}) {
  const { bookingId, returnUrl } = params
  const origin = (await headers()).get("origin")
  if (
    !origin ||
    !trustedOrigins.includes(origin) ||
    returnUrl !== `${origin}/booking/success` ||
    typeof bookingId !== "string"
  )
    return { error: "Invalid checkout" }
  try {
    const match = and(
      eq(bookings.id, bookingId),
      eq(bookings.status, "pending"),
      eq(bookings.deposit_paid, false),
    )
    const [b] = await db.select().from(bookings).where(match)
    if (
      !b ||
      !b.created_at ||
      Date.parse(b.created_at) < Date.now() - PENDING_HOLD_MS ||
      !b.deposit_amount ||
      b.deposit_amount < 1 ||
      !b.service_name ||
      (b.user_id && b.user_id !== (await getUser())?.id)
    )
      return { error: "Booking unavailable" }
    const { stripe } = await import("@/lib/stripe")
    const session = await stripe.checkout.sessions.create(
      {
        ui_mode: "embedded_page",
        mode: "payment",
        expires_at: Math.floor(
          (Date.parse(b.created_at) + PENDING_HOLD_MS) / 1000,
        ),
        payment_method_types: ["card"],
        line_items: [
          {
            price_data: {
              currency: "cad",
              product_data: { name: `Booking Deposit - ${b.service_name}` },
              unit_amount: b.deposit_amount,
            },
            quantity: 1,
          },
        ],
        return_url: `${returnUrl}?session_id={CHECKOUT_SESSION_ID}&booking_id=${bookingId}`,
        metadata: { booking_id: bookingId },
      },
      { idempotencyKey: `booking-deposit-${bookingId}` },
    )
    const [saved] = await db
      .update(bookings)
      .set({ checkout_id: session.id })
      .where(
        and(
          match,
          or(
            isNull(bookings.checkout_id),
            eq(bookings.checkout_id, session.id),
          ),
        ),
      )
      .returning({ id: bookings.id })
    if (saved && session.client_secret)
      return {
        clientSecret: session.client_secret,
        depositAmount: b.deposit_amount,
      }
  } catch {
    console.error("Checkout unavailable")
  }
  return { error: "Checkout unavailable" }
}
export async function getCheckoutSession(sessionId: string | null, id: string) {
  try {
    const user = await getUser()
    const [b] = await db.select().from(bookings).where(eq(bookings.id, id))
    if (
      b &&
      (sessionId
        ? b.checkout_id === sessionId && (await confirmDeposit(sessionId, id))
        : user &&
          b.user_id === user.id &&
          b.deposit_paid &&
          b.status === "confirmed")
    )
      return { success: true, linked: !!b.user_id }
  } catch {
    console.error("Booking verification failed")
  }
  return { success: false, linked: false }
}
// The May 2026 promotion ended. Old links must not create subscriptions or reset passwords.
export async function createInaugurationCheckoutSession(
  _params: unknown,
): Promise<{ error: string; url?: string }> {
  return { error: "Offre terminée." }
}
export async function completeInaugurationSignup(_params: unknown) {
  return { error: "Offre terminée. Veuillez contacter le salon." }
}
