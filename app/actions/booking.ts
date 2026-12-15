"use server"

import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { revalidatePath } from "next/cache"
import { sendBookingEmails } from "@/lib/email"
import type { AddOn, Staff } from "@/lib/types/database"

import { PENDING_HOLD_MS, appointmentStarts, serviceMinutes } from '@/lib/appointment-times'
import { services } from '@/lib/services'
import { getDepositAmountInCents } from '@/lib/deposits'

export interface BookingFormData {
  staffId: string
  serviceName: string
  serviceCategory?: string
  servicePrice: number // in cents
  serviceDuration: number // in minutes
  addOns: AddOn[]
  bookingDate: string
  bookingTime: string
  clientName: string
  clientEmail: string
  clientPhone: string
  notes?: string
  depositAmount?: number // in cents
}

/** Returns staff members eligible to perform the given service category. */
export async function getEligibleStaff(serviceCategory: string): Promise<Staff[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("staff")
    .select("*, staff_service_categories!inner(category)")
    .eq("staff_service_categories.category", serviceCategory)
    .eq("is_active", true)
    .order("name")

  if (error || !data) throw new Error('Stylist lookup unavailable')
  // Strip the joined table out of the return type
  return data.map(({ staff_service_categories: _ssc, ...s }) => s as Staff)
}

/** Returns available time slots for the given date and staff member. */
export async function getAvailableTimeSlots(date: string, staffId: string, duration = 180): Promise<string[]> {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !staffId) return []
  const day = new Date(`${date}T12:00:00Z`)
  if (!Number.isFinite(day.getTime()) || day.toISOString().slice(0,10) !== date) return []
  const supabase = await createClient()
  const { data: weekly, error } = await supabase
    .from("staff_availability")
    .select("open_time, close_time")
    .eq("staff_id", staffId)
    .eq("day_of_week", day.getUTCDay())
    .maybeSingle()
  if (error) throw new Error('Schedule unavailable')
  let avail = weekly

  // 1.5 — Check for a date-specific override that takes priority over weekly hours.
  //       Uses the admin client so RLS on the new table doesn't block public callers.
  const adminForOverride = createAdminClient()
  const { data: override, error: overrideError } = await adminForOverride
    .from("staff_availability_overrides")
    .select("type, start_time, end_time")
    .eq("staff_id", staffId)
    .lte("start_date", date)
    .gte("end_date", date)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle()

  if (overrideError) throw new Error('Special hours unavailable')
  if (override?.type === 'unavailable') return []
  if (override?.type === 'custom_hours') {
    avail = { open_time: override.start_time, close_time: override.end_time }
  }
  if (!avail || (!override && [0,1].includes(day.getUTCDay()))) return []

  // 3. Remove slots blocked by existing bookings for this staff member.
  //    Use the admin client so RLS never hides another client's booking — the
  //    display must match exactly what the DB exclusion constraint enforces,
  //    otherwise a "free" slot could throw slot_taken on insert.
  const adminForBookings = createAdminClient()
  const { data: bookings } = await adminForBookings
    .from("bookings")
    .select("booking_time, service_duration, status, created_at")
    .eq("booking_date", date)
    .eq("staff_id", staffId)
    .neq("status", "cancelled")

  if (!bookings) throw new Error('Appointments unavailable')
  return appointmentStarts(date, avail.open_time, avail.close_time, duration, bookings)
}

export async function createBooking(data: BookingFormData) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Server-side guard: staffId is required
  if (!data.staffId) {
    return { error: "staff_required" }
  }

  const service = services.find(s => s.category === data.serviceCategory &&
    (s.name.fr === data.serviceName || s.name.en === data.serviceName))
  if (!service) return { error: 'invalid_service' }
  if (!Array.isArray(data.addOns) || data.addOns.length > (service.options?.length ?? 0)) return { error: 'invalid_options' }
  const ids = new Set(data.addOns.map(a => a?.id))
  const options = service.options?.filter(o => ids.has(o.id)) ?? []
  if (options.length !== data.addOns.length || ids.size !== options.length) return { error: 'invalid_options' }
  const lang = service.name.fr === data.serviceName ? 'fr' : 'en'
  data.addOns = options.map(o => ({ id: o.id, name: o.name[lang], price: o.priceModifier }))
  data.servicePrice = Math.round((service.priceFrom + options.reduce((sum,o) => sum + o.priceModifier, 0)) * 100)
  data.depositAmount = getDepositAmountInCents(service.category, service.depositAmount)
  data.serviceDuration = serviceMinutes(service.duration)
  const eligible = await getEligibleStaff(service.category)
  if (!eligible.some(s => s.id === data.staffId)) return { error: 'staff_not_eligible' }
  const starts = await getAvailableTimeSlots(data.bookingDate, data.staffId, data.serviceDuration)
  if (!starts.includes(data.bookingTime)) return { error: 'slot_taken' }

  // Check if the logged-in user has the no_deposit privilege
  let skipDeposit = false
  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("no_deposit")
      .eq("id", user.id)
      .single()
    skipDeposit = !!profile?.no_deposit
  }

  // Use admin client for insert to bypass RLS for guest bookings
  const admin = createAdminClient()

  // Clear pending holds that would otherwise trip the exclusion constraint.
  // The exclusion constraint blocks any OVERLAPPING time range for this staff
  // member, not just the exact start time — so we clear across the whole day.
  const staleThreshold = new Date(Date.now() - PENDING_HOLD_MS).toISOString()

  // 1) Abandoned pending holds (older than the hold window) anywhere that day.
  await admin
    .from("bookings")
    .delete()
    .eq("staff_id", data.staffId)
    .eq("booking_date", data.bookingDate)
    .eq("status", "pending")
    .lt("created_at", staleThreshold)

  const { data: booking, error } = await admin
    .from("bookings")
    .insert({
      user_id: user?.id ?? null,
      staff_id: data.staffId,
      service_name: data.serviceName,
      service_category: data.serviceCategory ?? null,
      service_price: data.servicePrice,
      service_duration: data.serviceDuration,
      add_ons: data.addOns,
      booking_date: data.bookingDate,
      booking_time: data.bookingTime,
      client_name: data.clientName,
      client_email: data.clientEmail,
      client_phone: data.clientPhone,
      notes: data.notes ?? null,
      status: skipDeposit ? "confirmed" : "pending",
      deposit_amount: skipDeposit ? 0 : (data.depositAmount ?? 2500),
      deposit_paid: skipDeposit,
      seen: false,
    })
    .select()
    .single()

  if (error) {
    if (error.code === "23P01") {
      return { error: "slot_taken" }
    }
    return { error: error.message }
  }

  if (booking && skipDeposit) {
    // No deposit required (VIP/no-deposit users) — send confirmation email immediately
    // since there is no Stripe webhook that will fire for this booking.
    let staffEmail: string | null = null
    let staffName: string | null = null
    if (data.staffId) {
      const { data: staffProfile, error: staffErr } = await admin
        .from("profiles")
        .select("email, first_name, last_name")
        .eq("staff_id", data.staffId)
        .maybeSingle()
      if (staffErr) {
        console.error("[v0:booking] Staff profile lookup failed for staff_id", data.staffId, staffErr)
      }
      if (staffProfile) {
        staffEmail = staffProfile.email ?? null
        staffName = [staffProfile.first_name, staffProfile.last_name].filter(Boolean).join(" ") || null
      }
      if (!staffEmail) {
        console.warn(
          "[v0:booking] No stylist email found for staff_id",
          data.staffId,
          "— stylist will NOT be notified. Ensure the stylist has a profile row with staff_id set and an email.",
        )
      }
    }

    await sendBookingEmails({
      bookingId: booking.id,
      clientName: data.clientName,
      clientEmail: data.clientEmail,
      clientPhone: data.clientPhone,
      serviceName: data.serviceName,
      bookingDate: data.bookingDate,
      bookingTime: data.bookingTime,
      servicePriceCents: data.servicePrice,
      depositCents: 0,
      depositPaid: true,
      notes: data.notes,
      staffEmail,
      staffName,
    })
  }
  // For regular bookings (deposit required): email is sent by the Stripe webhook
  // after checkout.session.completed fires — so the client gets a confirmed email
  // with depositPaid: true rather than a premature pending one.

  revalidatePath("/admin")
  revalidatePath("/admin/calendar")
  return { booking, skipDeposit }
}

/** Returns true if the logged-in user has the no_deposit privilege. */
export async function getUserNoDepositStatus(): Promise<boolean> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return false
    const { data } = await supabase
      .from("profiles")
      .select("no_deposit")
      .eq("id", user.id)
      .single()
    return !!data?.no_deposit
  } catch {
    return false
  }
}

export async function updateBookingDepositStatus(
  bookingId: string,
  paymentIntentId: string,
) {
  // Use admin client to bypass RLS (user may not be signed in yet at this point)
  const admin = createAdminClient()

  // Read first so we can be idempotent — if already confirmed, skip the write.
  const { data: booking } = await admin
    .from("bookings")
    .select("id, deposit_paid")
    .eq("id", bookingId)
    .single()

  // Already processed (webhook may have fired first) — nothing to do.
  if (booking?.deposit_paid) {
    return { success: true }
  }

  const { error } = await admin
    .from("bookings")
    .update({
      deposit_paid: true,
      stripe_payment_intent_id: paymentIntentId,
      status: "confirmed",
    })
    .eq("id", bookingId)

  if (error) {
    return { error: error.message }
  }

  // Loyalty points are awarded exclusively by the webhook handler
  // (app/api/webhooks/stripe/route.ts) to avoid double-crediting.
  // This function intentionally does NOT award points.

  revalidatePath("/dashboard")
  revalidatePath("/admin")
  return { success: true }
}

export async function getUserBookings() {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) return []

    const { data: bookings } = await supabase
      .from("bookings")
      .select("*")
      .eq("user_id", user.id)
      .order("booking_date", { ascending: true })

    return bookings ?? []
  } catch (error) {
    return []
  }
}

export async function cancelBooking(bookingId: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: "Not authenticated" }
  }

  const { error } = await supabase
    .from("bookings")
    .update({ status: "cancelled" })
    .eq("id", bookingId)
    .eq("user_id", user.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath("/dashboard")
  return { success: true }
}

/**
 * Creates an auth account from a completed booking and links the booking
 * to the new user. Awards a small signup bonus + booking loyalty points.
 *
 * Called after a successful Stripe deposit payment, on the booking success
 * page, when the customer chooses a password.
 */
export async function createAccountFromBooking(params: {
  bookingId: string
  password: string
}) {
  const { bookingId, password } = params

  if (!password || password.length < 6) {
    return { error: "Password must be at least 6 characters." }
  }

  // Use admin client to bypass RLS (user isn't logged in yet)
  const admin = createAdminClient()
  const supabase = await createClient()

  const { data: booking, error: readError } = await admin
    .from("bookings")
    .select(
      "id, user_id, client_email, client_name, client_phone, service_price",
    )
    .eq("id", bookingId)
    .single()

  if (readError || !booking) {
    return { error: "Booking not found." }
  }

  // If a user is already attached, nothing to do.
  if (booking.user_id) {
    return { success: true, alreadyLinked: true }
  }

  const email = booking.client_email?.trim().toLowerCase()
  if (!email) {
    return { error: "Booking is missing a client email." }
  }

  // Split full name into first/last for the profile.
  const fullName = (booking.client_name || "").trim()
  const firstSpace = fullName.indexOf(" ")
  const firstName =
    firstSpace === -1 ? fullName : fullName.slice(0, firstSpace)
  const lastName =
    firstSpace === -1 ? "" : fullName.slice(firstSpace + 1)

  // Create the auth user. We auto-confirm because the customer just paid a
  // deposit on the same flow with this email.
  const { data: created, error: createError } =
    await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        first_name: firstName || null,
        last_name: lastName || null,
        phone: booking.client_phone || null,
      },
    })

  let userId: string | null = created?.user?.id ?? null

  // If the email is already registered, surface a clear error so the user
  // can sign in with their existing account on the dashboard later.
  if (createError) {
    const msg = createError.message.toLowerCase()
    if (
      msg.includes("already") ||
      msg.includes("registered") ||
      msg.includes("exists")
    ) {
      return {
        error:
          "An account with this email already exists. Please sign in to claim this booking.",
      }
    }
    return { error: createError.message }
  }

  if (!userId) {
    return { error: "Could not create account." }
  }

  // Link the booking to the new user (use admin client to bypass RLS, since
  // the customer is not signed in yet in this server action).
  const { error: linkError } = await admin
    .from("bookings")
    .update({ user_id: userId })
    .eq("id", bookingId)

  if (linkError) {
    return { error: linkError.message }
  }

  // Award a flat 50 pts per booking — the only way to earn points.
  const POINTS_PER_BOOKING = 50
  await admin.rpc("award_loyalty_points", {
    p_profile_id: userId,
    p_points: POINTS_PER_BOOKING,
    p_reason: "booking_confirmed",
    p_appointment_id: bookingId,
  })
  await admin
    .from("bookings")
    .update({ loyalty_points_earned: POINTS_PER_BOOKING })
    .eq("id", bookingId)

  // Sign the user into THIS browser session by issuing tokens.
  // Use signInWithPassword on the cookie-bound server client so the
  // session is persisted in the response cookies.
  const { error: signInError } = await supabase.auth.signInWithPassword({
    email,
    password,
  })
  if (signInError) {
    // Account was created successfully even if auto sign-in failed.
    return { success: true, signedIn: false }
  }

  revalidatePath("/dashboard")
  revalidatePath("/admin")
  return { success: true, signedIn: true }
}
