"use server"

import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { revalidatePath } from "next/cache"
import { localDateStr, localDateStrOffset } from "@/lib/date"
import type { Booking, Staff, StaffAvailability, StaffAvailabilityOverride } from "@/lib/types/database"

// ─────────────────────────────────────────────────────────────
// INTERNAL: resolve the effective staff context for the caller.
//
// Rules enforced server-side:
//   - super_admin + requestedStaffId  → use requestedStaffId (switcher)
//   - super_admin + no requestedStaffId → effectiveStaffId = null (see all)
//   - staff role (regardless of any param) → ALWAYS their own staff_id
//   - anyone else → Forbidden
// ─────────────────────────────────────────────────────────────
async function requireStaffAccess(requestedStaffId?: string | null) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: "Unauthorized" as const, supabase, user: null, effectiveStaffId: null, isSuperAdmin: false, ownStaffId: null }
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, staff_id, is_admin")
    .eq("id", user.id)
    .single()

  const role = profile?.role ?? null
  const isSuperAdmin = role === "super_admin"
  const isStaffRole = role === "staff"
  const ownStaffId = (profile?.staff_id ?? null) as string | null

  if (!isSuperAdmin && !isStaffRole) {
    return { error: "Forbidden" as const, supabase, user, effectiveStaffId: null, isSuperAdmin: false, ownStaffId: null }
  }

  // Staff always sees only their own data — requestedStaffId is ignored
  let effectiveStaffId: string | null
  if (isStaffRole) {
    effectiveStaffId = ownStaffId
  } else {
    // super_admin: honour the switcher param, or null for "all staff"
    effectiveStaffId = requestedStaffId ?? null
  }

  return { error: null, supabase, user, effectiveStaffId, isSuperAdmin, ownStaffId }
}

// ─────────────────────────────────────────────────────────────
// PROFILE / IDENTITY
// ─────────────────────────────────────────────────────────────

/** Returns the staff record linked to the current user (or the requested staff for super admin). */
export async function getStaffProfile(requestedStaffId?: string | null): Promise<{
  staffRecord: Staff | null
  displayName: string
  isSuperAdmin: boolean
  ownStaffId: string | null
  allStaff: Staff[]
}> {
  const ctx = await requireStaffAccess(requestedStaffId)
  if (ctx.error) return { staffRecord: null, displayName: "Staff", isSuperAdmin: false, ownStaffId: null, allStaff: [] }

  const admin = createAdminClient()

  // All active staff — super admin needs this for the switcher
  const { data: allStaff } = await admin
    .from("staff")
    .select("*")
    .eq("is_active", true)
    .order("name")

  const staff = allStaff ?? []

  let staffRecord: Staff | null = null
  if (ctx.effectiveStaffId) {
    staffRecord = staff.find((s) => s.id === ctx.effectiveStaffId) ?? null
  } else if (ctx.isSuperAdmin && staff.length > 0) {
    staffRecord = null // "All staff" mode
  }

  const displayName = staffRecord?.display_name ?? staffRecord?.name ?? "Staff"

  return { staffRecord, displayName, isSuperAdmin: ctx.isSuperAdmin, ownStaffId: ctx.ownStaffId, allStaff: staff }
}

// ─────────────────────────────────────────────────────────────
// BOOKINGS
// ─────────────────────────────────────────────────────────────

export async function getStaffTodayBookings(requestedStaffId?: string | null): Promise<Booking[]> {
  const ctx = await requireStaffAccess(requestedStaffId)
  if (ctx.error) return []

  const today = localDateStr()
  const admin = createAdminClient()
  let query = admin
    .from("bookings")
    .select("*")
    .eq("booking_date", today)
    .order("booking_time", { ascending: true })

  if (ctx.effectiveStaffId) {
    query = query.eq("staff_id", ctx.effectiveStaffId)
  }

  const { data } = await query
  return (data ?? []) as Booking[]
}

export async function getStaffBookingsByDate(date: string, requestedStaffId?: string | null): Promise<Booking[]> {
  const ctx = await requireStaffAccess(requestedStaffId)
  if (ctx.error) return []

  const admin = createAdminClient()
  let query = admin
    .from("bookings")
    .select("*")
    .eq("booking_date", date)
    .order("booking_time", { ascending: true })

  if (ctx.effectiveStaffId) {
    query = query.eq("staff_id", ctx.effectiveStaffId)
  }

  const { data } = await query
  return (data ?? []) as Booking[]
}

export async function getStaffBookingsByRange(
  startDate: string,
  endDate: string,
  requestedStaffId?: string | null
): Promise<Booking[]> {
  const ctx = await requireStaffAccess(requestedStaffId)
  if (ctx.error) return []

  const admin = createAdminClient()
  let query = admin
    .from("bookings")
    .select("*")
    .gte("booking_date", startDate)
    .lte("booking_date", endDate)
    .order("booking_date", { ascending: true })
    .order("booking_time", { ascending: true })

  if (ctx.effectiveStaffId) {
    query = query.eq("staff_id", ctx.effectiveStaffId)
  }

  const { data } = await query
  return (data ?? []) as Booking[]
}

export async function updateStaffBookingStatus(
  bookingId: string,
  status: Booking["status"],
  requestedStaffId?: string | null
): Promise<{ success: boolean; error?: string }> {
  const ctx = await requireStaffAccess(requestedStaffId)
  if (ctx.error) return { success: false, error: ctx.error }

  const admin = createAdminClient()

  // If staff (not super admin), verify this booking belongs to their staff_id
  if (!ctx.isSuperAdmin && ctx.effectiveStaffId) {
    const { data: booking } = await admin
      .from("bookings")
      .select("staff_id")
      .eq("id", bookingId)
      .single()
    if (booking?.staff_id !== ctx.effectiveStaffId) {
      return { success: false, error: "Forbidden" }
    }
  }

  const { error } = await admin
    .from("bookings")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", bookingId)

  if (error) return { success: false, error: error.message }
  revalidatePath("/staff")
  return { success: true }
}

// ─────────────────────────────────────────────────────────────
// CLIENTS
// Returns distinct clients who have at least one booking with this staff.
// ────────────────────────────────────────────────��────────��───

export async function getStaffClients(requestedStaffId?: string | null): Promise<{
  id: string
  name: string
  email: string
  phone: string | null
  bookingCount: number
  lastVisit: string | null
  totalSpent: number
}[]> {
  const ctx = await requireStaffAccess(requestedStaffId)
  if (ctx.error) return []

  const admin = createAdminClient()
  let query = admin
    .from("bookings")
    .select("user_id, client_name, client_email, client_phone, booking_date, service_price, status")
    .not("user_id", "is", null)
    .order("booking_date", { ascending: false })

  if (ctx.effectiveStaffId) {
    query = query.eq("staff_id", ctx.effectiveStaffId)
  }

  const { data: bookings } = await query
  if (!bookings) return []

  // Aggregate per user_id
  const map = new Map<string, {
    id: string; name: string; email: string; phone: string | null
    bookingCount: number; lastVisit: string | null; totalSpent: number
  }>()

  for (const b of bookings) {
    if (!b.user_id) continue
    const existing = map.get(b.user_id)
    if (!existing) {
      map.set(b.user_id, {
        id: b.user_id,
        name: b.client_name,
        email: b.client_email,
        phone: b.client_phone,
        bookingCount: 1,
        lastVisit: b.booking_date,
        totalSpent: b.status === "completed" ? (b.service_price ?? 0) : 0,
      })
    } else {
      existing.bookingCount += 1
      if (!existing.lastVisit || b.booking_date > existing.lastVisit) {
        existing.lastVisit = b.booking_date
      }
      if (b.status === "completed") {
        existing.totalSpent += b.service_price ?? 0
      }
    }
  }

  return Array.from(map.values()).sort((a, b) => {
    if (!a.lastVisit) return 1
    if (!b.lastVisit) return -1
    return b.lastVisit.localeCompare(a.lastVisit)
  })
}

export async function getStaffClientBookings(
  clientId: string,
  requestedStaffId?: string | null
): Promise<Booking[]> {
  const ctx = await requireStaffAccess(requestedStaffId)
  if (ctx.error) return []

  const admin = createAdminClient()
  let query = admin
    .from("bookings")
    .select("*")
    .eq("user_id", clientId)
    .order("booking_date", { ascending: false })

  if (ctx.effectiveStaffId) {
    query = query.eq("staff_id", ctx.effectiveStaffId)
  }

  const { data } = await query
  return (data ?? []) as Booking[]
}

// ─────────────────────────────────────────────────────────────
// AVAILABILITY
// ─────────────────────────────────────────────────────────────

export async function getStaffAvailability(requestedStaffId?: string | null): Promise<StaffAvailability[]> {
  const ctx = await requireStaffAccess(requestedStaffId)
  if (ctx.error) return []

  // Availability is always scoped to the resolved effectiveStaffId (or ownStaffId for super admin editing their own)
  const staffIdToUse = ctx.effectiveStaffId ?? ctx.ownStaffId
  if (!staffIdToUse) return []

  const admin = createAdminClient()
  const { data } = await admin
    .from("staff_availability")
    .select("*")
    .eq("staff_id", staffIdToUse)
    .order("day_of_week", { ascending: true })

  return (data ?? []) as StaffAvailability[]
}

export async function updateStaffAvailability(
  dayOfWeek: number,
  openTime: string | null,
  closeTime: string | null,
  requestedStaffId?: string | null
): Promise<{ success: boolean; error?: string; conflictWarning?: string }> {
  const ctx = await requireStaffAccess(requestedStaffId)
  if (ctx.error) return { success: false, error: ctx.error }

  const staffIdToUse = ctx.effectiveStaffId ?? ctx.ownStaffId
  if (!staffIdToUse) return { success: false, error: "No staff ID resolved" }

  const admin = createAdminClient()

  // Check if closing/shrinking would conflict with existing future bookings
  let conflictWarning: string | undefined
  if (openTime && closeTime) {
    const today = localDateStr()
    const dayBookings = await admin
      .from("bookings")
      .select("booking_date, booking_time, client_name, service_name")
      .eq("staff_id", staffIdToUse)
      .gte("booking_date", today)
      .not("status", "in", '("cancelled","completed")')

    const todayDayOfWeek = new Date().getDay()
    const futureSameDayBookings = (dayBookings.data ?? []).filter((b) => {
      const d = new Date(b.booking_date + "T12:00:00")
      return d.getDay() === dayOfWeek && b.booking_date >= today
    })

    const conflicts = futureSameDayBookings.filter((b) => {
      const bTime = b.booking_time
      return bTime < openTime || bTime >= closeTime
    })

    if (conflicts.length > 0) {
      conflictWarning = `${conflicts.length} upcoming booking${conflicts.length > 1 ? "s" : ""} (e.g. ${conflicts[0].client_name} on ${conflicts[0].booking_date}) fall${conflicts.length === 1 ? "s" : ""} outside these new hours. They have NOT been cancelled — please contact the client${conflicts.length > 1 ? "s" : ""} manually.`
    }
  }

  // Upsert via delete + insert to avoid needing a unique constraint
  await admin
    .from("staff_availability")
    .delete()
    .eq("staff_id", staffIdToUse)
    .eq("day_of_week", dayOfWeek)

  if (openTime && closeTime) {
    const { error } = await admin.from("staff_availability").insert({
      staff_id: staffIdToUse,
      day_of_week: dayOfWeek,
      open_time: openTime,
      close_time: closeTime,
    })
    if (error) return { success: false, error: error.message }
  }

  revalidatePath("/staff/availability")
  return { success: true, conflictWarning }
}

// ─────────────────────────────────────────────────────────────
// AVAILABILITY OVERRIDES
// ─────────────────────────────────────────────────────────────

export interface OverrideConflict {
  bookingId: string
  clientName: string
  bookingDate: string
  bookingTime: string
  serviceName: string
}

/** Fetch all future overrides for the resolved staff member, ordered soonest first. */
export async function getStaffOverrides(
  requestedStaffId?: string | null
): Promise<StaffAvailabilityOverride[]> {
  const ctx = await requireStaffAccess(requestedStaffId)
  if (ctx.error) return []

  const staffIdToUse = ctx.effectiveStaffId ?? ctx.ownStaffId
  if (!staffIdToUse) return []

  const today = localDateStr()
  const admin = createAdminClient()
  const { data } = await admin
    .from("staff_availability_overrides")
    .select("*")
    .eq("staff_id", staffIdToUse)
    .gte("end_date", today) // only upcoming / active overrides
    .order("start_date", { ascending: true })

  return (data ?? []) as StaffAvailabilityOverride[]
}

/** Create an override. Returns conflicts if any exist, and saves only when force=true. */
export async function createStaffOverride(params: {
  startDate: string
  endDate: string
  type: "unavailable" | "custom_hours"
  startTime?: string | null
  endTime?: string | null
  reason?: string | null
  force?: boolean
  requestedStaffId?: string | null
}): Promise<{ success: boolean; error?: string; conflicts?: OverrideConflict[] }> {
  const ctx = await requireStaffAccess(params.requestedStaffId)
  if (ctx.error) return { success: false, error: ctx.error }

  const staffIdToUse = ctx.effectiveStaffId ?? ctx.ownStaffId
  if (!staffIdToUse) return { success: false, error: "No staff ID resolved" }

  if (params.type === "custom_hours" && (!params.startTime || !params.endTime)) {
    return { success: false, error: "Custom hours require both start and end times" }
  }

  const admin = createAdminClient()

  // Conflict check: find non-cancelled future bookings in the date range
  const { data: conflictingBookings } = await admin
    .from("bookings")
    .select("id, client_name, booking_date, booking_time, service_name, service_duration")
    .eq("staff_id", staffIdToUse)
    .gte("booking_date", params.startDate)
    .lte("booking_date", params.endDate)
    .not("status", "in", '("cancelled")')
    .order("booking_date", { ascending: true })
    .order("booking_time", { ascending: true })

  const rawConflicts = conflictingBookings ?? []

  const toMins = (t: string) => {
    const [h, m] = t.split(":").map(Number)
    return h * 60 + m
  }
  const minsToTime = (mins: number) => {
    const hh = String(Math.floor(mins / 60)).padStart(2, "0")
    const mm = String(mins % 60).padStart(2, "0")
    return `${hh}:${mm}`
  }
  const MIN_DURATION = 180 // every booking blocks at least 3 hours

  // For custom_hours, flag bookings whose *effective time range* overlaps the
  // new window — not just their start time. A booking starting at 14:30 with
  // 180 min effective duration ends at 17:30, so it conflicts with endTime=16:00.
  const conflicts: OverrideConflict[] = rawConflicts
    .filter((b) => {
      if (params.type === "unavailable") return true
      // custom_hours: conflict if booking's effective range overlaps [startTime, endTime)
      const effectiveDuration = Math.max(b.service_duration ?? 0, MIN_DURATION)
      const bookingStartMins = toMins(b.booking_time)
      const bookingEndMins   = bookingStartMins + effectiveDuration
      const windowStartMins  = toMins(params.startTime!)
      const windowEndMins    = toMins(params.endTime!)
      // Overlap if booking starts before window ends AND booking ends after window starts
      return bookingStartMins < windowEndMins && bookingEndMins > windowStartMins
        // Also flag if booking starts before the window (early conflict)
        || bookingStartMins < windowStartMins
        // Also flag if booking's effective end exceeds the window's end
        || bookingEndMins > windowEndMins
    })
    .map((b) => {
      const effectiveDuration = Math.max(b.service_duration ?? 0, MIN_DURATION)
      const bookingEndMins = toMins(b.booking_time) + effectiveDuration
      return {
        bookingId: b.id,
        clientName: b.client_name,
        bookingDate: b.booking_date,
        bookingTime: b.booking_time,
        serviceName: `${b.service_name} (ends ~${minsToTime(bookingEndMins)})`,
      }
    })

  // If conflicts exist and caller hasn't confirmed, return them without saving
  if (conflicts.length > 0 && !params.force) {
    return { success: false, conflicts }
  }

  // Save — existing bookings are NOT cancelled (requirement 12)
  const { error } = await admin.from("staff_availability_overrides").insert({
    staff_id: staffIdToUse,
    start_date: params.startDate,
    end_date: params.endDate,
    type: params.type,
    start_time: params.type === "custom_hours" ? params.startTime : null,
    end_time: params.type === "custom_hours" ? params.endTime : null,
    reason: params.reason ?? null,
    created_by: ctx.user?.id ?? null,
  })

  if (error) return { success: false, error: error.message }

  revalidatePath("/staff/availability")
  revalidatePath("/booking") // clears any cached slot queries
  return { success: true }
}

/** Delete an override. Staff can only delete their own; super admin can delete any. */
export async function deleteStaffOverride(
  overrideId: string,
  requestedStaffId?: string | null
): Promise<{ success: boolean; error?: string }> {
  const ctx = await requireStaffAccess(requestedStaffId)
  if (ctx.error) return { success: false, error: ctx.error }

  const staffIdToUse = ctx.effectiveStaffId ?? ctx.ownStaffId
  if (!staffIdToUse) return { success: false, error: "No staff ID resolved" }

  const admin = createAdminClient()

  // Verify the override belongs to the resolved staff member (prevents cross-staff deletion)
  const { data: existing } = await admin
    .from("staff_availability_overrides")
    .select("staff_id")
    .eq("id", overrideId)
    .single()

  if (!existing) return { success: false, error: "Override not found" }
  if (!ctx.isSuperAdmin && existing.staff_id !== staffIdToUse) {
    return { success: false, error: "Forbidden" }
  }

  const { error } = await admin
    .from("staff_availability_overrides")
    .delete()
    .eq("id", overrideId)

  if (error) return { success: false, error: error.message }

  revalidatePath("/staff/availability")
  revalidatePath("/booking")
  return { success: true }
}

// ─────────────────────────────────────────────────────────────
// STAFF NOTIFICATIONS — uses staff_seen_at (independent of admin `seen`)
// ─────────────────────────────────────────────────────────────

/** Count of bookings where staff_seen_at IS NULL, scoped to this staff member. */
export async function getStaffUnseenCount(requestedStaffId?: string | null): Promise<number> {
  const ctx = await requireStaffAccess(requestedStaffId)
  if (ctx.error) return 0

  const admin = createAdminClient()
  let query = admin
    .from("bookings")
    .select("id", { count: "exact", head: true })
    .is("staff_seen_at", null)

  if (ctx.effectiveStaffId) {
    query = query.eq("staff_id", ctx.effectiveStaffId)
  }

  const { count } = await query
  return count ?? 0
}

/** Full booking records where staff_seen_at IS NULL, scoped to this staff member. */
export async function getStaffUnseenBookings(requestedStaffId?: string | null): Promise<Booking[]> {
  const ctx = await requireStaffAccess(requestedStaffId)
  if (ctx.error) return []

  const admin = createAdminClient()
  let query = admin
    .from("bookings")
    .select("*")
    .is("staff_seen_at", null)
    .order("created_at", { ascending: false })

  if (ctx.effectiveStaffId) {
    query = query.eq("staff_id", ctx.effectiveStaffId)
  }

  const { data } = await query
  return (data ?? []) as Booking[]
}

/** Mark bookings as seen by staff — only writes staff_seen_at, never touches `seen`. */
export async function markStaffBookingsSeen(
  bookingIds: string[],
  requestedStaffId?: string | null
): Promise<{ success: boolean }> {
  if (bookingIds.length === 0) return { success: true }

  const ctx = await requireStaffAccess(requestedStaffId)
  if (ctx.error) return { success: false }

  const admin = createAdminClient()

  let query = admin
    .from("bookings")
    .update({ staff_seen_at: new Date().toISOString() })
    .in("id", bookingIds)

  if (!ctx.isSuperAdmin && ctx.effectiveStaffId) {
    query = query.eq("staff_id", ctx.effectiveStaffId)
  }

  const { error } = await query
  if (error) return { success: false }

  revalidatePath("/staff")
  return { success: true }
}

// ─────────────────────────────────────────────────────────────
// HOURS SUMMARY
// ─────────────────────────────────────────────────────────────

export async function getStaffHours(
  period: "today" | "week" | "month",
  requestedStaffId?: string | null
): Promise<{
  completedCount: number
  cancelledCount: number
  pendingCount: number
  confirmedCount: number
  estimatedMinutes: number
  totalRevenue: number
  bookings: Booking[]
}> {
  const ctx = await requireStaffAccess(requestedStaffId)
  if (ctx.error) return { completedCount: 0, cancelledCount: 0, pendingCount: 0, confirmedCount: 0, estimatedMinutes: 0, totalRevenue: 0, bookings: [] }

  const today = localDateStr()
  let startDate: string
  let endDate: string

  if (period === "today") {
    startDate = today
    endDate = today
  } else if (period === "week") {
    // Monday to Sunday of the current week
    const d = new Date()
    const day = d.getDay() // 0=Sun
    const monday = new Date(d)
    monday.setDate(d.getDate() - ((day + 6) % 7))
    startDate = localDateStr(monday)
    endDate = localDateStrOffset(6 - ((d.getDay() + 6) % 7))
  } else {
    // Current calendar month
    const d = new Date()
    startDate = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`
    endDate = localDateStr(new Date(d.getFullYear(), d.getMonth() + 1, 0))
  }

  const admin = createAdminClient()
  let query = admin
    .from("bookings")
    .select("*")
    .gte("booking_date", startDate)
    .lte("booking_date", endDate)
    .order("booking_date", { ascending: true })
    .order("booking_time", { ascending: true })

  if (ctx.effectiveStaffId) {
    query = query.eq("staff_id", ctx.effectiveStaffId)
  }

  const { data } = await query
  const bookings = (data ?? []) as Booking[]

  const completedCount = bookings.filter((b) => b.status === "completed").length
  const cancelledCount = bookings.filter((b) => b.status === "cancelled").length
  const pendingCount = bookings.filter((b) => b.status === "pending").length
  const confirmedCount = bookings.filter((b) => b.status === "confirmed").length

  const estimatedMinutes = bookings
    .filter((b) => b.status === "completed" || b.status === "confirmed")
    .reduce((sum, b) => sum + (b.service_duration ?? 0), 0)

  const totalRevenue = bookings
    .filter((b) => b.status === "completed")
    .reduce((sum, b) => sum + (b.service_price ?? 0), 0)

  return { completedCount, cancelledCount, pendingCount, confirmedCount, estimatedMinutes, totalRevenue, bookings }
}
