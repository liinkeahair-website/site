import "server-only"
import { db } from "./db"
import { bookings, profiles } from "./db/schema"
import { and, eq } from "drizzle-orm"
import { sendBookingEmails } from "./email"
import { revalidatePath } from "next/cache"
export async function confirmDeposit(sessionId: string, id: string) {
  if (
    typeof sessionId !== "string" ||
    !/^cs_(test|live)_[a-zA-Z0-9]+$/.test(sessionId) ||
    typeof id !== "string"
  )
    return false
  const { stripe } = await import("./stripe")
  const session = await stripe.checkout.sessions.retrieve(sessionId)
  if (
    session.metadata?.booking_id !== id ||
    session.status !== "complete" ||
    session.mode !== "payment" ||
    session.payment_status !== "paid" ||
    session.currency !== "cad" ||
    !session.amount_total ||
    typeof session.payment_intent !== "string" ||
    session.livemode !==
      process.env.STRIPE_SECRET_KEY?.startsWith("sk_live_") ||
    (!session.livemode && process.env.VERCEL_ENV === "production")
  )
    return false
  const match = and(
    eq(bookings.id, id),
    eq(bookings.checkout_id, sessionId),
    eq(bookings.deposit_amount, session.amount_total),
  )
  const [b] = await db
    .update(bookings)
    .set({
      deposit_paid: true,
      status: "confirmed",
      stripe_payment_intent_id: session.payment_intent,
    })
    .where(
      and(
        match,
        eq(bookings.status, "pending"),
        eq(bookings.deposit_paid, false),
      ),
    )
    .returning()
  if (!b) {
    const [existing] = await db
      .select({ id: bookings.id })
      .from(bookings)
      .where(
        and(
          match,
          eq(bookings.deposit_paid, true),
          eq(bookings.stripe_payment_intent_id, session.payment_intent),
          eq(bookings.status, "confirmed"),
        ),
      )
    return !!existing
  }
  try {
    const [stylist] = await db
      .select()
      .from(profiles)
      .where(eq(profiles.staff_id, b.staff_id!))
    await sendBookingEmails({
      bookingId: id,
      clientName: b.client_name!,
      clientEmail: b.client_email!,
      clientPhone: b.client_phone!,
      serviceName: b.service_name!,
      bookingDate: b.booking_date!,
      bookingTime: b.booking_time!,
      servicePriceCents: b.service_price!,
      depositCents: b.deposit_amount!,
      depositPaid: true,
      notes: b.notes,
      staffEmail: stylist?.email,
      staffName: stylist?.full_name,
    })
  } catch {
    console.error("Confirmation notification failed", id)
  }
  for (const path of ["/dashboard", "/admin", "/admin/calendar"])
    revalidatePath(path)
  return true
}
