"use server"
import {auth} from '@/lib/auth'
import {getCheckoutSession} from './stripe'
import {db} from '@/lib/db'
import {staff,categories,bookings} from '@/lib/db/schema'
import {eq,and,isNull} from 'drizzle-orm'
import { createClient } from "@/lib/db/session"
import { createAdminClient } from "@/lib/db/queries"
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
  if(typeof serviceCategory!=='string')return []
  const rows=await db.select({stylist:staff}).from(staff).innerJoin(categories,eq(categories.staff_id,staff.id)).where(and(eq(categories.category,serviceCategory),eq(staff.is_active,true),eq(staff.online,true))).orderBy(staff.name)
  return rows.map(r=>r.stylist as Staff)
}

/** Returns available time slots for the given date and staff member. */
export async function getAvailableTimeSlots(date: string, staffId: string, duration = 180): Promise<string[]> {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !staffId) return []
  const day = new Date(`${date}T12:00:00Z`)
  if (!Number.isFinite(day.getTime()) || day.toISOString().slice(0,10) !== date) return []
  const salon = await createClient()
  const { data: weekly, error } = await salon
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
    if (!override.start_time || !override.end_time) return []
    avail = { ...override, day_of_week: day.getUTCDay(), open_time: override.start_time, close_time: override.end_time }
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
  const salon = await createClient()
  const {
    data: { user },
  } = await salon.auth.getUser()

  if(!data || ![data.clientName,data.clientPhone,data.clientEmail].every(v=>typeof v==='string' && v.trim() && v.length<=254) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.clientEmail) || (data.notes!=null && (typeof data.notes!=='string'||data.notes.length>2000))) return {error:'invalid_contact'}
  if(user)data.clientEmail=user.email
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
    const { data: profile } = await salon
      .from("profiles")
      .select("no_deposit")
      .eq("id", user.id)
      .single()
    skipDeposit = !!profile?.no_deposit
  }

  if (!skipDeposit && (!process.env.STRIPE_SECRET_KEY || !process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || !process.env.STRIPE_WEBHOOK_SECRET)) return {error:'Checkout unavailable'}
  const admin = createAdminClient()

  // Clear pending holds that would otherwise trip the exclusion constraint.
  // The exclusion constraint blocks any OVERLAPPING time range for this staff
  // member, not just the exact start time — so we clear across the whole day.
  const staleThreshold = new Date(Date.now() - PENDING_HOLD_MS).toISOString()

  // 1) Abandoned pending holds (older than the hold window) anywhere that day.
  await admin
    .from("bookings")
    .update({status:"cancelled"})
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
  return { booking:booking && {id:booking.id}, skipDeposit }
}

/** Returns true if the logged-in user has the no_deposit privilege. */
export async function getUserNoDepositStatus(): Promise<boolean> {
  try {
    const salon = await createClient()
    const { data: { user } } = await salon.auth.getUser()
    if (!user) return false
    const { data } = await salon
      .from("profiles")
      .select("no_deposit")
      .eq("id", user.id)
      .single()
    return !!data?.no_deposit
  } catch {
    return false
  }
}

export async function getUserBookings() {
  try {
    const salon = await createClient()
    const {
      data: { user },
    } = await salon.auth.getUser()

    if (!user) return []

    const { data: bookings } = await salon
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
  const salon = await createClient()
  const {
    data: { user },
  } = await salon.auth.getUser()

  if (!user) {
    return { error: "Not authenticated" }
  }

  const { error } = await salon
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

export async function createAccountFromBooking(params:{bookingId:string;password:string;sessionId:string}){
 const {bookingId,password,sessionId}=params
 if(!sessionId || typeof password!=='string'||password.length<8)return {error:'Invalid details'}
 const payment=await getCheckoutSession(sessionId,bookingId)
 if(!payment.success||payment.linked)return {error:'Booking unavailable'}
 const [booking]=await db.select().from(bookings).where(and(eq(bookings.id,bookingId),eq(bookings.checkout_id,sessionId),eq(bookings.deposit_paid,true),isNull(bookings.user_id)))
 if(!booking?.client_email)return {error:'Booking unavailable'}
 try{
 const result=await auth.api.signUpEmail({body:{email:booking.client_email,name:booking.client_name||'Client',password}})
 const linked=await db.update(bookings).set({user_id:result.user.id}).where(and(eq(bookings.id,bookingId),isNull(bookings.user_id),eq(bookings.status,'confirmed'))).returning()
 if(linked.length)return {success:true,signedIn:true}
 }catch{}
 return {error:'Unable to link account. Please contact the salon.'}
}
