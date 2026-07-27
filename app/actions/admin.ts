"use server"

import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { revalidatePath } from "next/cache"
import { localDateStr, localDateStrOffset } from "@/lib/date"
import type { Booking } from "@/lib/types/database"

/** Minimal booking shape for calendar grid rendering (avoids fetching notes, add_ons, etc.) */
export type CalendarBooking = Pick<
  Booking,
  "id" | "booking_date" | "booking_time" | "client_name" | "staff_id" | "status" | "deposit_paid" | "service_name" | "booking_source"
>

// ──────────────────────────────────────────
// INTERNAL ROLE HELPER
// ──────────────────────────────────────────

/**
 * Verify the caller is an admin and return their role context.
 * All server actions that touch admin data must call this first.
 */
async function requireAdmin() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return {
      supabase,
      user: null,
      isAdmin: false,
      isSuperAdmin: false,
      isStaff: false,
      role: null as string | null,
      staffId: null as string | null,
    }
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("is_admin, role, staff_id")
    .eq("id", user.id)
    .single()

  const isAdmin = !!profile?.is_admin
  const role = profile?.role ?? null
  const isSuperAdmin = role === "super_admin"
  const isStaff = role === "staff"
  const staffId = (profile?.staff_id ?? null) as string | null

  return { supabase, user, isAdmin, isSuperAdmin, isStaff, role, staffId }
}

export async function isAdmin() {
  const { isAdmin } = await requireAdmin()
  return isAdmin
}

// ──────────────────────────────────────────
// STAFF
// ──────────────────────────────────────────
export async function getStaff() {
  const admin = createAdminClient()
  const { data } = await admin
    .from("staff")
    .select("*")
    .eq("is_active", true)
    .order("name")
  return data ?? []
}

// ──────────────────────────────────────────
// BOOKINGS
// Staff sees only their own bookings (filtered by staff_id).
// Super admin sees all bookings.
// ──────────────────────────────────────────
export async function getBookings(startDate?: string, endDate?: string) {
  const { isAdmin, isStaff, staffId } = await requireAdmin()
  if (!isAdmin) return { error: "Unauthorized", data: [] as any[] }

  const admin = createAdminClient()
  let query = admin
    .from("bookings")
    .select("*")
    .order("booking_date", { ascending: true })
    .order("booking_time", { ascending: true })

  if (startDate) query = query.gte("booking_date", startDate)
  if (endDate) query = query.lte("booking_date", endDate)
  // Staff can only see their own bookings
  if (isStaff && staffId) query = query.eq("staff_id", staffId)

  const { data: bookings, error } = await query
  if (error) return { error: error.message, data: [] as any[] }
  return { data: bookings ?? [] }
}

export async function getAllBookings(status?: string) {
  const { isAdmin, isStaff, staffId } = await requireAdmin()
  if (!isAdmin) return []

  const admin = createAdminClient()
  let query = admin
    .from("bookings")
    .select("*")
    .order("booking_date", { ascending: true })
    .order("booking_time", { ascending: true })

  if (status) query = query.eq("status", status)
  // Staff can only see their own bookings
  if (isStaff && staffId) query = query.eq("staff_id", staffId)

  const { data: bookings } = await query
  return bookings ?? []
}

export async function getBookingsByDate(date: string) {
  const { isAdmin, isStaff, staffId } = await requireAdmin()
  if (!isAdmin) return []

  const admin = createAdminClient()
  let query = admin
    .from("bookings")
    .select("*")
    .eq("booking_date", date)
    .neq("status", "cancelled")
    .order("booking_time", { ascending: true })

  // Staff can only see their own bookings
  if (isStaff && staffId) query = query.eq("staff_id", staffId)

  const { data: bookings } = await query
  return bookings ?? []
}

/** Scoped upcoming confirmed bookings (today → today+7 days). Avoids full getAllBookings scan. */
export async function getUpcomingConfirmed(today: string, weekLater: string): Promise<Booking[]> {
  const { isAdmin, isStaff, staffId } = await requireAdmin()
  if (!isAdmin) return []

  const admin = createAdminClient()
  let query = admin
    .from("bookings")
    .select("*")
    .gte("booking_date", today)
    .lte("booking_date", weekLater)
    .eq("status", "confirmed")
    .order("booking_date", { ascending: true })
    .order("booking_time", { ascending: true })

  if (isStaff && staffId) query = query.eq("staff_id", staffId)

  const { data } = await query
  return (data ?? []) as Booking[]
}

/** Scoped pending-deposit bookings. Avoids full getAllBookings scan. */
export async function getPendingDeposits(): Promise<Booking[]> {
  const { isAdmin, isStaff, staffId } = await requireAdmin()
  if (!isAdmin) return []

  const admin = createAdminClient()
  let query = admin
    .from("bookings")
    .select("*")
    .eq("deposit_paid", false)
    .neq("status", "cancelled")
    .order("booking_date", { ascending: true })
    .order("booking_time", { ascending: true })

  if (isStaff && staffId) query = query.eq("staff_id", staffId)

  const { data } = await query
  return (data ?? []) as Booking[]
}

/** Calendar grid projection — only the columns needed to render the month grid.
 *  Full booking details are fetched separately when a cell is clicked. */
export async function getCalendarBookings(
  startDate: string,
  endDate: string
): Promise<{ data: CalendarBooking[] }> {
  const { isAdmin, isStaff, staffId } = await requireAdmin()
  if (!isAdmin) return { data: [] }

  const admin = createAdminClient()
  let query = admin
    .from("bookings")
    .select("id, booking_date, booking_time, client_name, staff_id, status, deposit_paid, service_name, booking_source")
    .gte("booking_date", startDate)
    .lte("booking_date", endDate)
    .order("booking_date", { ascending: true })
    .order("booking_time", { ascending: true })

  if (isStaff && staffId) query = query.eq("staff_id", staffId)

  const { data, error } = await query
  if (error) return { data: [] }
  return { data: (data ?? []) as CalendarBooking[] }
}

// ──────────────────────────────────────────
// MANUAL BOOKING CREATION — super admin only
// ──────────────────────────────────────────

export interface CreateAdminBookingParams {
  staffId: string
  serviceName: string
  serviceCategory: string
  servicePrice: number   // cents
  serviceDuration: number // minutes
  bookingDate: string    // YYYY-MM-DD
  bookingTime: string    // HH:MM
  clientName: string
  clientPhone: string
  clientEmail?: string | null
  notes?: string | null
  force?: boolean        // bypass outside-availability warning (never bypasses double-booking)
}

export interface CreateAdminBookingResult {
  success?: boolean
  error?: string
  warning?: "outside_availability" | "override_unavailable"
}

export async function createAdminBooking(
  params: CreateAdminBookingParams,
): Promise<CreateAdminBookingResult> {
  const { isSuperAdmin } = await requireAdmin()
  if (!isSuperAdmin) return { error: "super_admin_required" }

  // Basic validation
  if (!params.staffId)        return { error: "staff_required" }
  if (!params.serviceName?.trim()) return { error: "service_name_required" }
  if (!params.bookingDate)    return { error: "date_required" }
  if (!params.bookingTime)    return { error: "time_required" }
  if (!params.clientName?.trim())  return { error: "client_name_required" }
  if (!params.clientPhone?.trim()) return { error: "client_phone_required" }
  if (params.serviceDuration <= 0) return { error: "duration_invalid" }

  const admin = createAdminClient()

  // Verify staff exists and is active
  const { data: staffRow } = await admin
    .from("staff")
    .select("id")
    .eq("id", params.staffId)
    .eq("is_active", true)
    .single()
  if (!staffRow) return { error: "staff_not_found" }

  // Availability check — reuse getAvailableTimeSlots which already handles
  // weekly hours + override table (step 1.5). Import it directly.
  const { getAvailableTimeSlots } = await import("@/app/actions/booking")
  const availableSlots = await getAvailableTimeSlots(params.bookingDate, params.staffId)

  // Duration check: the END of the service must also be within availability.
  // getAvailableTimeSlots already reserves multi-slot blocks so if the start
  // slot is available, all required consecutive slots are free. However, we
  // still need to confirm the service fits before closing time.
  // Minimum effective duration = 180 minutes (every booking blocks 3 h).
  const MIN_DURATION = 180
  const effectiveDuration = Math.max(params.serviceDuration || 0, MIN_DURATION)
  const slotsNeeded = Math.ceil(effectiveDuration / 30)
  const toMins = (t: string) => {
    const [h, m] = t.split(":").map(Number)
    return h * 60 + m
  }
  const startMins = toMins(params.bookingTime)
  let allSlotsPresent = availableSlots.includes(params.bookingTime)
  if (allSlotsPresent && slotsNeeded > 1) {
    for (let i = 1; i < slotsNeeded; i++) {
      const slotMins = startMins + i * 30
      const hh = String(Math.floor(slotMins / 60)).padStart(2, "0")
      const mm = String(slotMins % 60).padStart(2, "0")
      if (!availableSlots.includes(`${hh}:${mm}`)) {
        allSlotsPresent = false
        break
      }
    }
  }

  if (!allSlotsPresent && !params.force) {
    // Check if due to an unavailable override (give a stronger warning)
    const { data: override } = await admin
      .from("staff_availability_overrides")
      .select("type")
      .eq("staff_id", params.staffId)
      .lte("start_date", params.bookingDate)
      .gte("end_date", params.bookingDate)
      .eq("type", "unavailable")
      .limit(1)
      .single()

    return {
      warning: override ? "override_unavailable" : "outside_availability",
    }
  }

  // Insert — let the DB exclusion constraint catch double-bookings (23P01).
  // force=true bypasses the availability warning only, never double-bookings.
  const { error: insertError } = await admin.from("bookings").insert({
    user_id:           null,
    staff_id:          params.staffId,
    service_name:      params.serviceName.trim(),
    service_category:  params.serviceCategory || null,
    service_price:     params.servicePrice,
    service_duration:  params.serviceDuration,
    add_ons:           [],
    booking_date:      params.bookingDate,
    booking_time:      params.bookingTime,
    client_name:       params.clientName.trim(),
    client_email:      params.clientEmail?.trim() || null,
    client_phone:      params.clientPhone.trim(),
    notes:             params.notes?.trim() || null,
    status:            "confirmed",
    deposit_amount:    0,
    deposit_paid:      true,
    seen:              true,
    staff_seen_at:     null,
    booking_source:    "admin_manual",
  })

  if (insertError) {
    if (insertError.code === "23P01") return { error: "slot_taken" }
    return { error: insertError.message }
  }

  revalidatePath("/admin")
  revalidatePath("/admin/calendar")
  revalidatePath("/staff")
  return { success: true }
}

// ──────────────────────────────────────────
// RESCHEDULING — super admin only
// ──────────────────────────────────────────

export interface RescheduleBookingParams {
  bookingId: string
  newDate: string    // YYYY-MM-DD
  newTime: string    // HH:MM
  newStaffId: string
  force?: boolean    // bypass outside-availability warning (never bypasses double-booking)
}

export interface RescheduleBookingResult {
  success?: boolean
  error?: string
  warning?: "outside_availability" | "override_unavailable"
}

export async function rescheduleBooking(
  params: RescheduleBookingParams,
): Promise<RescheduleBookingResult> {
  const { isSuperAdmin } = await requireAdmin()
  if (!isSuperAdmin) return { error: "super_admin_required" }

  if (!params.bookingId) return { error: "booking_id_required" }
  if (!params.newDate)   return { error: "date_required" }
  if (!params.newTime)   return { error: "time_required" }
  if (!params.newStaffId) return { error: "staff_required" }

  const admin = createAdminClient()

  // Read the existing booking for duration + current staff (for staff_seen_at reset)
  const { data: existing } = await admin
    .from("bookings")
    .select("id, staff_id, service_duration")
    .eq("id", params.bookingId)
    .single()

  if (!existing) return { error: "booking_not_found" }

  // Verify new staff exists and is active
  const { data: staffRow } = await admin
    .from("staff")
    .select("id")
    .eq("id", params.newStaffId)
    .eq("is_active", true)
    .single()
  if (!staffRow) return { error: "staff_not_found" }

  // Availability check using the existing booking's service_duration
  const { getAvailableTimeSlots } = await import("@/app/actions/booking")
  const availableSlots = await getAvailableTimeSlots(params.newDate, params.newStaffId)

  // Temporarily un-block this booking's own slots from the available list:
  // getAvailableTimeSlots excludes existing bookings, so if we reschedule to
  // the same slot it would appear taken. We re-add the booking's own slots.
  // We do this by checking: if this booking is on the new date with the new
  // staff we need to look at slots excluding this booking.
  // Simpler approach: call getAvailableTimeSlots and also check if the ONLY
  // conflict is this booking itself by checking if the slot is free when we
  // exclude this bookingId.
  // Minimum effective duration = 180 minutes (every booking blocks 3 h).
  const MIN_DURATION_RESCHEDULE = 180
  const effectiveDurationReschedule = Math.max(existing.service_duration ?? 0, MIN_DURATION_RESCHEDULE)
  const slotsNeeded = Math.ceil(effectiveDurationReschedule / 30)
  const toMins = (t: string) => {
    const [h, m] = t.split(":").map(Number)
    return h * 60 + m
  }
  const startMins = toMins(params.newTime)

  // Check availability considering duration
  let allSlotsPresent = availableSlots.includes(params.newTime)
  if (allSlotsPresent && slotsNeeded > 1) {
    for (let i = 1; i < slotsNeeded; i++) {
      const slotMins = startMins + i * 30
      const hh = String(Math.floor(slotMins / 60)).padStart(2, "0")
      const mm = String(slotMins % 60).padStart(2, "0")
      if (!availableSlots.includes(`${hh}:${mm}`)) {
        allSlotsPresent = false
        break
      }
    }
  }

  // If not all slots are free, check if the conflict is only this booking itself
  // (same staff, same date, same time range → rescheduling to same slot is allowed)
  if (!allSlotsPresent) {
    const isSameSlot =
      existing.staff_id === params.newStaffId &&
      params.newTime === params.newTime // always true — check DB

    if (isSameSlot) {
      // Check if DB has a conflict excluding this booking
      const { data: conflicts } = await admin
        .from("bookings")
        .select("id")
        .eq("staff_id", params.newStaffId)
        .eq("booking_date", params.newDate)
        .neq("status", "cancelled")
        .neq("id", params.bookingId)

      if (!conflicts || conflicts.length === 0) {
        allSlotsPresent = true // only conflict was this booking itself
      }
    }
  }

  if (!allSlotsPresent && !params.force) {
    const { data: override } = await admin
      .from("staff_availability_overrides")
      .select("type")
      .eq("staff_id", params.newStaffId)
      .lte("start_date", params.newDate)
      .gte("end_date", params.newDate)
      .eq("type", "unavailable")
      .limit(1)
      .single()

    return {
      warning: override ? "override_unavailable" : "outside_availability",
    }
  }

  // Reset staff_seen_at if the staff member changed
  const staffChanged = existing.staff_id !== params.newStaffId
  const updatePayload: Record<string, unknown> = {
    booking_date: params.newDate,
    booking_time: params.newTime,
    staff_id:     params.newStaffId,
    ...(staffChanged ? { staff_seen_at: null } : {}),
  }

  const { error: updateError } = await admin
    .from("bookings")
    .update(updatePayload)
    .eq("id", params.bookingId)

  if (updateError) {
    if (updateError.code === "23P01") return { error: "slot_taken" }
    return { error: updateError.message }
  }

  revalidatePath("/admin")
  revalidatePath("/admin/calendar")
  revalidatePath("/staff")
  return { success: true }
}

export async function updateBookingStatus(bookingId: string, status: string) {
  const { isAdmin, isStaff, staffId } = await requireAdmin()
  if (!isAdmin) return { error: "Unauthorized" }

  const admin = createAdminClient()

  // Staff may only update their own bookings
  if (isStaff) {
    const { data: booking } = await admin
      .from("bookings")
      .select("staff_id")
      .eq("id", bookingId)
      .single()

    if (!booking || booking.staff_id !== staffId) {
      return { error: "Unauthorized: booking does not belong to you" }
    }
  }

  // Read first to compute loyalty if completing
  const { data: booking } = await admin
    .from("bookings")
    .select("id, user_id, service_price, status, loyalty_points_earned")
    .eq("id", bookingId)
    .single()

  const { error } = await admin
    .from("bookings")
    .update({ status })
    .eq("id", bookingId)

  if (error) return { error: error.message }

  // Award loyalty when booking is completed (1 point per dollar)
  if (
    status === "completed" &&
    booking?.user_id &&
    booking.status !== "completed"
  ) {
    const previouslyEarned = booking.loyalty_points_earned ?? 0
    const totalDeserved = Math.floor((booking.service_price ?? 0) / 100)
    const delta = Math.max(0, totalDeserved - previouslyEarned)
    if (delta > 0) {
      await admin.rpc("award_loyalty_points", {
        p_profile_id: booking.user_id,
        p_points: delta,
        p_reason: "booking_completed",
        p_appointment_id: bookingId,
      })
      await admin
        .from("bookings")
        .update({ loyalty_points_earned: totalDeserved })
        .eq("id", bookingId)
    }
  }

  revalidatePath("/admin")
  revalidatePath("/admin/calendar")
  return { success: true }
}

/** Super admin only — staff cannot delete bookings. */
export async function deleteBooking(bookingId: string) {
  const { isAdmin, isSuperAdmin } = await requireAdmin()
  if (!isAdmin) return { error: "Unauthorized" }
  if (!isSuperAdmin) return { error: "Unauthorized: super admin only" }

  const admin = createAdminClient()
  const { error } = await admin.from("bookings").delete().eq("id", bookingId)
  if (error) return { error: error.message }
  revalidatePath("/admin")
  revalidatePath("/admin/calendar")
  return { success: true }
}

export async function toggleDepositPaid(bookingId: string, paid: boolean) {
  const { isAdmin, isStaff, staffId } = await requireAdmin()
  if (!isAdmin) return { error: "Unauthorized" }

  const admin = createAdminClient()

  // Staff may only update their own bookings
  if (isStaff) {
    const { data: booking } = await admin
      .from("bookings")
      .select("staff_id")
      .eq("id", bookingId)
      .single()

    if (!booking || booking.staff_id !== staffId) {
      return { error: "Unauthorized: booking does not belong to you" }
    }
  }

  const { error } = await admin
    .from("bookings")
    .update({ deposit_paid: paid, status: paid ? "confirmed" : "pending" })
    .eq("id", bookingId)

  if (error) return { error: error.message }
  revalidatePath("/admin")
  revalidatePath("/admin/calendar")
  return { success: true }
}

export async function createClientAccount(input: {
  email: string
  password: string
  firstName: string
  lastName: string
  phone?: string
}) {
  const admin = createAdminClient()

  const { data: authData, error: authError } = await admin.auth.admin.createUser({
    email: input.email,
    password: input.password,
    email_confirm: true,
    user_metadata: {
      full_name: `${input.firstName} ${input.lastName}`.trim(),
      first_name: input.firstName,
      last_name: input.lastName,
      phone: input.phone ?? null,
    },
  })

  if (authError) return { error: authError.message }

  // Upsert profile in case the trigger didn't fire
  await admin.from("profiles").upsert({
    id: authData.user.id,
    email: input.email,
    first_name: input.firstName,
    last_name: input.lastName,
    full_name: `${input.firstName} ${input.lastName}`.trim(),
    phone: input.phone ?? null,
    loyalty_points: 100,
    is_admin: false,
    is_vip: false,
  }, { onConflict: "id" })

  revalidatePath("/admin/clients")
  return { success: true }
}

export async function deleteClient(clientId: string) {
  const { isAdmin, isSuperAdmin } = await requireAdmin()
  if (!isAdmin) return { error: "Unauthorized" }
  if (!isSuperAdmin) return { error: "Unauthorized: super admin only" }

  const admin = createAdminClient()

  // Don't allow deleting an admin/staff account from the client list.
  const { data: target } = await admin
    .from("profiles")
    .select("is_admin, staff_id")
    .eq("id", clientId)
    .maybeSingle()
  if (target?.is_admin || target?.staff_id) {
    return { error: "cannot_delete_staff" }
  }

  // Clean up dependent rows first so nothing is orphaned. Bookings are kept for
  // historical records but detached from the deleted account (user_id -> null).
  await admin.from("client_notes").delete().eq("client_id", clientId)
  await admin.from("loyalty_transactions").delete().eq("profile_id", clientId)
  await admin.from("bookings").update({ user_id: null }).eq("user_id", clientId)

  const { error: profileError } = await admin.from("profiles").delete().eq("id", clientId)
  if (profileError) return { error: profileError.message }

  // Remove the underlying auth user so the email can be reused. Ignore a
  // "user not found" error (guest profiles may have no auth user).
  const { error: authError } = await admin.auth.admin.deleteUser(clientId)
  if (authError && !/not found/i.test(authError.message)) {
    return { error: authError.message }
  }

  revalidatePath("/admin/clients")
  return { success: true }
}

// ──────────────────────────────────────────
// CLIENTS / PROFILES
// Staff sees only clients who have a booking assigned to their staff_id.
// Super admin sees all clients.
// ──────────────────────────────────────────
export async function getAllClients() {
  const { isAdmin, isStaff, staffId } = await requireAdmin()
  if (!isAdmin) return { error: "Unauthorized", data: [] as any[] }

  const admin = createAdminClient()

  if (isStaff && staffId) {
    // Fetch only profiles linked to this staff member via bookings
    const { data: bookings } = await admin
      .from("bookings")
      .select("user_id, client_email")
      .eq("staff_id", staffId)
      .neq("status", "cancelled")

    if (!bookings || bookings.length === 0) {
      return { data: [] }
    }

    // Collect unique user_ids and emails
    const userIds = [...new Set(bookings.map((b) => b.user_id).filter(Boolean))] as string[]
    const emails = [...new Set(bookings.map((b) => b.client_email).filter(Boolean))] as string[]

    let query = admin.from("profiles").select("*").order("created_at", { ascending: false })

    if (userIds.length > 0 && emails.length > 0) {
      query = query.or(`id.in.(${userIds.join(",")}),email.in.(${emails.join(",")})`)
    } else if (userIds.length > 0) {
      query = query.in("id", userIds)
    } else if (emails.length > 0) {
      query = query.in("email", emails)
    }

    const { data: profiles, error } = await query
    if (error) return { error: error.message, data: [] as any[] }
    return { data: profiles ?? [] }
  }

  // Super admin: all profiles
  const { data: profiles, error } = await admin
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: false })

  if (error) return { error: error.message, data: [] as any[] }
  return { data: profiles ?? [] }
}

export async function getClientBookings(clientId: string) {
  const { isAdmin, isStaff, staffId } = await requireAdmin()
  if (!isAdmin) return { data: [] as any[] }

  const admin = createAdminClient()

  // Match by user_id OR email (so guest bookings still link)
  const { data: profile } = await admin
    .from("profiles")
    .select("email")
    .eq("id", clientId)
    .single()

  let query = admin
    .from("bookings")
    .select("*")
    .order("booking_date", { ascending: false })

  if (profile?.email) {
    query = query.or(`user_id.eq.${clientId},client_email.eq.${profile.email}`)
  } else {
    query = query.eq("user_id", clientId)
  }

  // Staff can only see their own bookings for this client
  if (isStaff && staffId) query = query.eq("staff_id", staffId)

  const { data: bookings } = await query
  return { data: bookings ?? [] }
}

export async function getClientNotes(clientId: string) {
  const { isAdmin } = await requireAdmin()
  if (!isAdmin) return { data: [] as any[] }

  const admin = createAdminClient()
  const { data: notes } = await admin
    .from("client_notes")
    .select("*")
    .eq("client_id", clientId)
    .order("created_at", { ascending: false })
  return { data: notes ?? [] }
}

export async function addClientNote(clientId: string, note: string) {
  const { isAdmin } = await requireAdmin()
  if (!isAdmin) return { error: "Unauthorized", data: null }

  const admin = createAdminClient()
  const { data, error } = await admin
    .from("client_notes")
    .insert({ client_id: clientId, admin_id: null, note })
    .select()
    .single()

  if (error) return { error: error.message, data: null }
  revalidatePath("/admin/clients")
  return { success: true, data }
}

/** Super admin only — staff cannot delete notes. */
export async function deleteClientNote(noteId: string) {
  const { isAdmin, isSuperAdmin } = await requireAdmin()
  if (!isAdmin) return { error: "Unauthorized" }
  if (!isSuperAdmin) return { error: "Unauthorized: super admin only" }

  const admin = createAdminClient()
  const { error } = await admin
    .from("client_notes")
    .delete()
    .eq("id", noteId)

  if (error) return { error: error.message }
  revalidatePath("/admin/clients")
  return { success: true }
}

/** Super admin only — staff cannot toggle VIP status. */
export async function toggleVipStatus(clientId: string, isVip: boolean) {
  const { isAdmin, isSuperAdmin } = await requireAdmin()
  if (!isAdmin) return { error: "Unauthorized" }
  if (!isSuperAdmin) return { error: "Unauthorized: super admin only" }

  const admin = createAdminClient()
  const { error } = await admin
    .from("profiles")
    .update({
      is_vip: isVip,
      vip_since: isVip ? new Date().toISOString() : null,
      vip_tier: isVip ? "gold" : "standard",
    })
    .eq("id", clientId)

  if (error) return { error: error.message }
  revalidatePath("/admin/clients")
  return { success: true }
}

/** Super admin only — waive deposit requirement for a specific user. */
export async function toggleNoDeposit(clientId: string, noDeposit: boolean) {
  const { isAdmin, isSuperAdmin } = await requireAdmin()
  if (!isAdmin) return { error: "Unauthorized" }
  if (!isSuperAdmin) return { error: "Unauthorized: super admin only" }

  const admin = createAdminClient()
  const { error } = await admin
    .from("profiles")
    .update({ no_deposit: noDeposit })
    .eq("id", clientId)

  if (error) return { error: error.message }
  revalidatePath("/admin/clients")
  return { success: true }
}

/** Super admin only — staff cannot manually adjust loyalty points. */
export async function adjustLoyaltyPoints(
  clientId: string,
  delta: number,
  reason: string,
) {
  const { isAdmin, isSuperAdmin } = await requireAdmin()
  if (!isAdmin) return { error: "Unauthorized" }
  if (!isSuperAdmin) return { error: "Unauthorized: super admin only" }

  const admin = createAdminClient()
  const { data, error } = await admin.rpc("award_loyalty_points", {
    p_profile_id: clientId,
    p_points: delta,
    p_reason: reason || (delta >= 0 ? "manual_credit" : "manual_debit"),
    p_appointment_id: null,
  })
  if (error) return { error: error.message }
  revalidatePath("/admin/clients")
  return { success: true, balance: data as number }
}

export async function getLoyaltyTransactions(clientId: string) {
  const { isAdmin } = await requireAdmin()
  if (!isAdmin) return { data: [] as any[] }

  const admin = createAdminClient()
  const { data } = await admin
    .from("loyalty_transactions")
    .select("*")
    .eq("profile_id", clientId)
    .order("created_at", { ascending: false })
    .limit(50)
  return { data: data ?? [] }
}

// ��─────────────────────────────────────────
// STATS
// Staff sees stats scoped to their own bookings.
// Super admin sees all.
// ──────────────────────────────────────────
export async function getAdminStats() {
  const { isAdmin, isStaff, staffId } = await requireAdmin()
  if (!isAdmin) {
    return { todayCount: 0, pendingDeposits: 0, vipCount: 0, upcomingCount: 0, totalClients: 0 }
  }

  const admin = createAdminClient()
  const today = localDateStr()

  if (isStaff && staffId) {
    // Staff stats: only their own bookings, no VIP/total clients
    const [
      { data: todayBookings },
      { data: pendingDeposits },
      { data: upcomingBookings },
    ] = await Promise.all([
      admin
        .from("bookings")
        .select("id")
        .eq("booking_date", today)
        .eq("staff_id", staffId)
        .neq("status", "cancelled"),
      admin
        .from("bookings")
        .select("id")
        .eq("deposit_paid", false)
        .eq("staff_id", staffId)
        .neq("status", "cancelled"),
      admin
        .from("bookings")
        .select("id")
        .eq("staff_id", staffId)
        .gte("booking_date", today)
        .lte("booking_date", localDateStrOffset(7))
        .eq("status", "confirmed"),
    ])

    return {
      todayCount: todayBookings?.length ?? 0,
      pendingDeposits: pendingDeposits?.length ?? 0,
      vipCount: 0,
      upcomingCount: upcomingBookings?.length ?? 0,
      totalClients: 0,
    }
  }

  // Super admin: full stats
  const [
    { data: todayBookings },
    { data: pendingDeposits },
    { count: vipCount },
    { data: upcomingBookings },
    { count: totalClients },
  ] = await Promise.all([
    admin
      .from("bookings")
      .select("id")
      .eq("booking_date", today)
      .neq("status", "cancelled"),
    admin
      .from("bookings")
      .select("id")
      .eq("deposit_paid", false)
      .neq("status", "cancelled"),
    admin.from("profiles").select("id", { count: "exact", head: true }).eq("is_vip", true),
    admin
      .from("bookings")
      .select("id")
      .gte("booking_date", today)
      .lte("booking_date", localDateStrOffset(7))
      .eq("status", "confirmed"),
    admin.from("profiles").select("id", { count: "exact", head: true }),
  ])

  return {
    todayCount: todayBookings?.length ?? 0,
    pendingDeposits: pendingDeposits?.length ?? 0,
    vipCount: vipCount ?? 0,
    upcomingCount: upcomingBookings?.length ?? 0,
    totalClients: totalClients ?? 0,
  }
}

// ─────────────────────────���────────────────
// NEW BOOKING NOTIFICATIONS
// Staff sees only their own unseen bookings.
// ──────────────────────────────────────────
export async function getUnseenBookingsCount() {
  const { isAdmin, isStaff, staffId } = await requireAdmin()
  if (!isAdmin) return 0

  const admin = createAdminClient()
  let query = admin.from("bookings").select("id").eq("seen", false)
  if (isStaff && staffId) query = query.eq("staff_id", staffId)

  const { data } = await query
  return data?.length ?? 0
}

export async function getUnseenBookings() {
  const { isAdmin, isStaff, staffId } = await requireAdmin()
  if (!isAdmin) return []

  const admin = createAdminClient()
  let query = admin
    .from("bookings")
    .select("*")
    .eq("seen", false)
    .order("created_at", { ascending: false })

  if (isStaff && staffId) query = query.eq("staff_id", staffId)

  const { data } = await query
  return data ?? []
}

export async function markBookingsAsSeen(bookingIds?: string[]) {
  const { isAdmin } = await requireAdmin()
  if (!isAdmin) return { error: "Unauthorized" }

  const admin = createAdminClient()
  let query = admin.from("bookings").update({ seen: true })
  if (bookingIds && bookingIds.length > 0) {
    query = query.in("id", bookingIds)
  } else {
    query = query.eq("seen", false)
  }
  const { error } = await query
  if (error) return { error: error.message }
  revalidatePath("/admin")
  return { success: true }
}

export async function markBookingAsSeen(bookingId: string) {
  const { isAdmin } = await requireAdmin()
  if (!isAdmin) return { error: "Unauthorized" }

  const admin = createAdminClient()
  const { error } = await admin
    .from("bookings")
    .update({ seen: true })
    .eq("id", bookingId)
  if (error) return { error: error.message }
  return { success: true }
}

// ──────────────────────────────────────────
// PROGRAM REGISTRATIONS — super admin only
// ──────────────────────────────────────────
export async function getRegistrations(status?: string) {
  const admin = createAdminClient()
  let query = admin
    .from("program_registrations")
    .select("*")
    .order("created_at", { ascending: false })
  if (status) query = query.eq("status", status)
  const { data } = await query
  return { data: data ?? [] }
}

/** Super admin only — staff cannot update registration status. */
export async function updateRegistrationStatus(
  registrationId: string,
  status: string,
) {
  const { isAdmin, isSuperAdmin } = await requireAdmin()
  if (!isAdmin) return { error: "Unauthorized" }
  if (!isSuperAdmin) return { error: "Unauthorized: super admin only" }

  const admin = createAdminClient()
  const { error } = await admin
    .from("program_registrations")
    .update({ status })
    .eq("id", registrationId)

  if (error) return { error: error.message }
  revalidatePath("/admin/registrations")
  return { success: true }
}

// ──────────────────────────────────────────
// ACADEMY COURSES — super admin only
// ──────────────────────────────────────────
export async function getCourses() {
  const admin = createAdminClient()
  const { data } = await admin
    .from("academy_courses")
    .select("*")
    .order("created_at", { ascending: false })
  return { data: data ?? [] }
}

/** Super admin only. */
export async function createCourse(input: {
  name_fr: string
  name_en: string
  description_fr?: string
  description_en?: string
  price: number
  duration_hours: number
  max_participants?: number
  skill_level?: string
  is_active?: boolean
}) {
  const { isAdmin, isSuperAdmin } = await requireAdmin()
  if (!isAdmin) return { error: "Unauthorized" }
  if (!isSuperAdmin) return { error: "Unauthorized: super admin only" }

  const admin = createAdminClient()
  const { data, error } = await admin
    .from("academy_courses")
    .insert({
      name_fr: input.name_fr,
      name_en: input.name_en,
      description_fr: input.description_fr ?? null,
      description_en: input.description_en ?? null,
      price: input.price,
      duration_hours: input.duration_hours,
      max_participants: input.max_participants ?? 6,
      skill_level: input.skill_level ?? null,
      is_active: input.is_active ?? true,
    })
    .select()
    .single()

  if (error) return { error: error.message }
  revalidatePath("/admin/courses")
  return { data }
}

/** Super admin only. */
export async function updateCourse(
  id: string,
  input: Partial<{
    name_fr: string
    name_en: string
    description_fr: string | null
    description_en: string | null
    price: number
    duration_hours: number
    max_participants: number | null
    skill_level: string | null
    is_active: boolean
  }>,
) {
  const { isAdmin, isSuperAdmin } = await requireAdmin()
  if (!isAdmin) return { error: "Unauthorized" }
  if (!isSuperAdmin) return { error: "Unauthorized: super admin only" }

  const admin = createAdminClient()
  const { error } = await admin
    .from("academy_courses")
    .update(input)
    .eq("id", id)

  if (error) return { error: error.message }
  revalidatePath("/admin/courses")
  return { success: true }
}

/** Super admin only. */
export async function deleteCourse(id: string) {
  const { isAdmin, isSuperAdmin } = await requireAdmin()
  if (!isAdmin) return { error: "Unauthorized" }
  if (!isSuperAdmin) return { error: "Unauthorized: super admin only" }

  const admin = createAdminClient()
  const { error } = await admin
    .from("academy_courses")
    .delete()
    .eq("id", id)

  if (error) return { error: error.message }
  revalidatePath("/admin/courses")
  return { success: true }
}
