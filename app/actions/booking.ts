"use server"

import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { revalidatePath } from "next/cache"
import { sendBookingEmails } from "@/lib/email"
import type { AddOn, Staff } from "@/lib/types/database"

// How long an unpaid "pending" booking holds a slot before it's considered
// abandoned and the slot is freed. Availability display and the insert-time
// cleanup both use this window so they never disagree.
const PENDING_HOLD_MS = 20 * 60 * 1000 // 20 minutes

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

  if (error || !data) return []
  // Strip the joined table out of the return type
  return data.map(({ staff_service_categories: _ssc, ...s }) => s as Staff)
}

/** Returns available time slots for the given date and staff member. */
export async function getAvailableTimeSlots(date: string, staffId: string): Promise<string[]> {
  const supabase = await createClient()

  // 1. Get staff availability for this day-of-week
  const dayOfWeek = new Date(date + "T12:00:00").getDay() // noon avoids DST edge
  const { data: avail } = await supabase
    .from("staff_availability")
    .select("open_time, close_time")
    .eq("staff_id", staffId)
    .eq("day_of_week", dayOfWeek)
    .single()

  if (!avail) return [] // staff not working that day

  // 1.5 — Check for a date-specific override that takes priority over weekly hours.
  //       Uses the admin client so RLS on the new table doesn't block public callers.
  const adminForOverride = createAdminClient()
  const { data: override } = await adminForOverride
    .from("staff_availability_overrides")
    .select("type, start_time, end_time")
    .eq("staff_id", staffId)
    .lte("start_date", date)
    .gte("end_date", date)
    .order("created_at", { ascending: false })
    .limit(1)
    .single()

  if (override) {
    if (override.type === "unavailable") {
      return [] // staff marked this date as time off — no bookable slots
    }
    if (override.type === "custom_hours" && override.start_time && override.end_time) {
      // Replace the weekly hours with the override's custom window
      avail.open_time = override.start_time
      avail.close_time = override.end_time
    }
  }

  // 2. Build slot list from open_time to (close_time - 30min) in 30-min steps
  const toMins = (t: string) => {
    const [h, m] = t.split(":").map(Number)
    return h * 60 + m
  }
  const openMins = toMins(avail.open_time)
  const closeMins = toMins(avail.close_time)
  const allSlots: string[] = []
  for (let m = openMins; m < closeMins; m += 30) {
    const hh = String(Math.floor(m / 60)).padStart(2, "0")
    const mm = String(m % 60).padStart(2, "0")
    allSlots.push(`${hh}:${mm}`)
  }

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

  if (!bookings) return allSlots

  const MIN_DURATION = 180 // every booking blocks at least 3 hours of availability
  const bookedSlots = new Set<string>()
  const now = Date.now()
  bookings.forEach((booking) => {
    // A "pending" booking is an unpaid hold from a Stripe checkout in progress.
    // If it's older than the hold window the client abandoned it, so the slot
    // must be freed — otherwise ghost slots stay blocked forever.
    if (booking.status === "pending" && booking.created_at) {
      const age = now - new Date(booking.created_at).getTime()
      if (age > PENDING_HOLD_MS) return
    }
    const startIndex = allSlots.indexOf(booking.booking_time)
    if (startIndex === -1) return
    const effectiveDuration = Math.max(booking.service_duration ?? 0, MIN_DURATION)
    const slotsNeeded = Math.ceil(effectiveDuration / 30)
    for (let i = 0; i < slotsNeeded; i++) {
      if (startIndex + i < allSlots.length) {
        bookedSlots.add(allSlots[startIndex + i])
      }
    }
  })

  const availableSlots = allSlots.filter((slot) => !bookedSlots.has(slot))

  // 4. Remove slots that are less than 16 hours from now (America/Toronto).
  //    Clients must book at least 16 hours in advance.
  //    We build the slot's wall-clock time in Toronto then compare against
  //    the current UTC instant + 16 h.
  const ADVANCE_MS = 16 * 60 * 60 * 1000
  const cutoffMs = Date.now() + ADVANCE_MS

  return availableSlots.filter((slot) => {
    // `date` is "YYYY-MM-DD", `slot` is "HH:MM" in Toronto local time.
    // Build an ISO string that Intl can convert to UTC milliseconds.
    // We use a trick: pass the string to Date as UTC, then subtract
    // the Toronto offset for that instant to get the true UTC ms.
    const naiveUtcMs = new Date(`${date}T${slot}:00Z`).getTime()
    // Get Toronto's UTC offset in minutes at that nominal instant.
    // (Using the naive UTC instant is close enough for offset lookup.)
    const sampleDate = new Date(naiveUtcMs)
    const torontoStr = sampleDate.toLocaleString("en-US", { timeZone: "America/Toronto", hour12: false })
    // torontoStr example: "6/10/2026, 14:00:00"
    const utcStr = sampleDate.toLocaleString("en-US", { timeZone: "UTC", hour12: false })
    const torontoMs = new Date(torontoStr).getTime()
    const utcMs = new Date(utcStr).getTime()
    const offsetMs = torontoMs - utcMs // Toronto ahead of UTC by this many ms (negative in winter)
    // True UTC ms for this slot
    const slotUtcMs = naiveUtcMs - offsetMs
    return slotUtcMs >= cutoffMs
  })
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

  // Server-side guard: verify staff is eligible for this service category
  if (data.serviceCategory) {
    const supabaseCheck = await createClient()
    const { count } = await supabaseCheck
      .from("staff_service_categories")
      .select("id", { count: "exact", head: true })
      .eq("staff_id", data.staffId)
      .eq("category", data.serviceCategory)

    if (!count || count === 0) {
      return { error: "staff_not_eligible" }
    }
  }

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

  // 2) This client's own prior pending attempt for the same slot — so an
  //    immediate retry (e.g. after backing out of checkout) succeeds first shot
  //    instead of colliding with their own unpaid hold.
  if (data.clientEmail) {
    await admin
      .from("bookings")
      .delete()
      .eq("staff_id", data.staffId)
      .eq("booking_date", data.bookingDate)
      .eq("booking_time", data.bookingTime)
      .eq("status", "pending")
      .eq("client_email", data.clientEmail)
  }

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
