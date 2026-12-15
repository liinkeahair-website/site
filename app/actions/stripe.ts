"use server"

import { createAdminClient } from "@/lib/supabase/admin"
import { revalidatePath } from "next/cache"
import { PENDING_HOLD_MS } from '@/lib/appointment-times'

interface DepositCheckoutParams {
  bookingId: string
  returnUrl: string
  depositAmount: number // in cents
  serviceName: string
  serviceCategory?: string
}

export async function createDepositCheckoutSession(params: DepositCheckoutParams) {
  const { bookingId, returnUrl } = params
  try {
    const { data: booking } = await createAdminClient().from('bookings')
      .select('service_name, service_category, deposit_amount, created_at')
      .eq('id', bookingId).eq('status', 'pending').eq('deposit_paid', false).maybeSingle()
    if (!booking || !(Date.parse(booking.created_at) >= Date.now() - PENDING_HOLD_MS)) return { error: 'Booking unavailable' }
    const { service_name: serviceName, service_category: serviceCategory, deposit_amount: depositAmount } = booking
    if (!Number.isSafeInteger(depositAmount) || depositAmount <= 0) return { error: 'Invalid deposit' }
    const { stripe } = await import('@/lib/stripe')
    const session = await stripe.checkout.sessions.create({
      ui_mode: "embedded_page",
      line_items: [
        {
          price_data: {
            currency: "cad",
            product_data: {
              name: `Booking Deposit - ${serviceName}`,
              description: `Deposit for ${serviceName} at Liinkea Hair. This amount will be deducted from your final service price.`,
            },
            unit_amount: depositAmount,
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      return_url: `${returnUrl}?session_id={CHECKOUT_SESSION_ID}&booking_id=${bookingId}`,
      metadata: {
        booking_id: bookingId,
        service_name: serviceName,
        service_category: serviceCategory || "",
        deposit_amount: depositAmount.toString(),
      },
    }, { idempotencyKey: `booking-deposit-${bookingId}` })

    return { clientSecret: session.client_secret, depositAmount }
  } catch (error) {
    console.error("Stripe error:", error)
    return { error: error instanceof Error ? error.message : "Failed to create checkout session" }
  }
}

export async function getCheckoutSession(sessionId: string) {
  try {
    const session = await (await import('@/lib/stripe')).stripe.checkout.sessions.retrieve(sessionId)
    return {
      status: session.status,
      paymentStatus: session.payment_status,
      paymentIntentId: session.payment_intent as string,
      bookingId: session.metadata?.booking_id,
      depositAmount: session.metadata?.deposit_amount ? parseInt(session.metadata.deposit_amount) : 0,
    }
  } catch (error) {
    console.error("Stripe error:", error)
    return { error: "Failed to retrieve session" }
  }
}

export async function createInaugurationCheckoutSession(params: {
  returnUrl: string
  email?: string
  firstName?: string
  lastName?: string
  phone?: string
  service?: string
  bookingDate?: string
  bookingTime?: string
}) {
  try {
    // Use a unique coupon ID to avoid conflicts
    const couponId = `inaug_24may2026_${Date.now()}`
    
    let coupon
    try {
      coupon = await (await import('@/lib/stripe')).stripe.coupons.create({
        id: couponId,
        amount_off: 3500, // $35 off in cents (CAD) — so $75 - $35 = $40
        currency: "cad",
        duration: "once", // only applies to first invoice
        name: "Offre Inauguration 24-25 mai 2026",
      })
    } catch (couponError: any) {
      console.error("Coupon error:", couponError?.message || couponError)
      throw new Error(`Coupon failed: ${couponError?.message || "Unknown error"}`)
    }

    const session = await (await import('@/lib/stripe')).stripe.checkout.sessions.create({
      mode: "subscription",
      customer_email: params.email,
      line_items: [
        {
          price_data: {
            currency: "cad",
            product_data: {
              name: "Plan Annuel Liinkea Hair",
              description:
                "Priorité réservations · Remises membres · Points doublés · Accès VIP. Premier mois à 40$, ensuite 75$/mois.",
            },
            unit_amount: 7500, // $75 CAD/month
            recurring: {
              interval: "month",
            },
          },
          quantity: 1,
        },
      ],
      discounts: [{ coupon: coupon.id }],
      metadata: {
        type: "inauguration_plan",
        promo: "inauguration_may24_2026",
        first_name: params.firstName ?? "",
        last_name: params.lastName ?? "",
        phone: params.phone ?? "",
        service: params.service ?? "",
        booking_date: params.bookingDate ?? "",
        booking_time: params.bookingTime ?? "",
      },
      success_url: `${params.returnUrl}/inauguration/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${params.returnUrl}/#inauguration`,
    })

    return { url: session.url }
  } catch (error) {
    console.error("Stripe inauguration error:", error instanceof Error ? error.message : error)
    return { error: error instanceof Error ? error.message : "Failed to create checkout session" }
  }
}

export async function completeInaugurationSignup(params: {
  sessionId: string
  password: string
}) {
  try {
    // 1. Retrieve Stripe session to get metadata
    const session = await (await import('@/lib/stripe')).stripe.checkout.sessions.retrieve(params.sessionId)

    if (session.payment_status !== "paid" && session.status !== "complete") {
      return { error: "Payment not completed." }
    }

    const meta = session.metadata ?? {}
    const email = session.customer_details?.email ?? meta.email ?? ""
    const firstName = meta.first_name ?? ""
    const lastName = meta.last_name ?? ""
    const phone = meta.phone ?? ""
    const service = meta.service ?? ""
    const bookingDate = meta.booking_date ?? ""
    const bookingTime = meta.booking_time ?? ""

    if (!email) return { error: "No email found in session." }

    const admin = createAdminClient()

    // 2. Check if account already exists (idempotent)
    const { data: existingUsers } = await admin.auth.admin.listUsers()
    const existing = existingUsers?.users?.find(u => u.email === email)

    let userId: string

    if (existing) {
      userId = existing.id
      // Update password if re-submitting
      await admin.auth.admin.updateUserById(userId, { password: params.password })
    } else {
      // 3. Create auth account
      const { data: authData, error: authError } = await admin.auth.admin.createUser({
        email,
        password: params.password,
        email_confirm: true,
        user_metadata: {
          full_name: `${firstName} ${lastName}`.trim(),
          first_name: firstName,
          last_name: lastName,
          phone,
        },
      })
      if (authError) return { error: authError.message }
      userId = authData.user.id

      // 4. Upsert profile
      await admin.from("profiles").upsert({
        id: userId,
        email,
        first_name: firstName,
        last_name: lastName,
        full_name: `${firstName} ${lastName}`.trim(),
        phone,
        loyalty_points: 100,
        is_admin: false,
        is_vip: true, // annual plan = VIP
      }, { onConflict: "id" })
    }

    // 5. Create booking if date was selected (idempotent via stripe session check)
    if (bookingDate && bookingTime) {
      const { data: existingBooking } = await admin
        .from("bookings")
        .select("id")
        .eq("stripe_payment_intent_id", session.subscription as string ?? session.id)
        .maybeSingle()

      if (!existingBooking) {
        await admin.from("bookings").insert({
          user_id: userId,
          service_name: service || "Plan Annuel",
          service_category: "inauguration",
          service_price: 7500,
          service_duration: 60,
          booking_date: bookingDate,
          booking_time: bookingTime,
          client_name: `${firstName} ${lastName}`.trim(),
          client_email: email,
          client_phone: phone,
          notes: "Abonnement Plan Annuel — Offre Inauguration 24-25 mai 2026",
          status: "confirmed",
          deposit_amount: 4000,
          deposit_paid: true,
          stripe_payment_intent_id: (session.subscription as string) ?? session.id,
        })
      }
    }

    revalidatePath("/admin")
    revalidatePath("/admin/calendar")
    revalidatePath("/dashboard")
    return { success: true, email }
  } catch (error) {
    console.error("completeInaugurationSignup error:", error)
    return { error: error instanceof Error ? error.message : "Unknown error" }
  }
}
