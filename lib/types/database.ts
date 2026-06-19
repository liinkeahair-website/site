export interface Staff {
  id: string
  name: string
  display_name: string
  color: string
  is_active: boolean
  created_at: string
}

export interface StaffServiceCategory {
  id: string
  staff_id: string
  category: string
}

export interface StaffAvailability {
  id: string
  staff_id: string
  day_of_week: number
  open_time: string
  close_time: string
}

export interface Profile {
  id: string
  email: string | null
  first_name: string | null
  last_name: string | null
  phone: string | null
  avatar_url: string | null
  role: string | null
  preferred_language: string | null
  loyalty_points: number
  total_spent: number | null
  vip_tier: string | null
  vip_since: string | null
  referral_code: string | null
  referred_by: string | null
  preferred_stylist_id: string | null
  staff_id: string | null
  notes: string | null
  is_admin: boolean
  is_vip: boolean
  no_deposit: boolean
  created_at: string
  updated_at: string
}

export interface AddOn {
  id: string
  name: string
  price: number
}

export interface Booking {
  id: string
  user_id: string | null
  service_name: string
  service_category: string | null
  service_price: number
  service_duration: number
  add_ons: AddOn[]
  booking_date: string
  booking_time: string
  client_name: string
  client_email: string
  client_phone: string
  notes: string | null
  status: "pending" | "confirmed" | "completed" | "cancelled"
  deposit_amount: number
  deposit_paid: boolean
  stripe_payment_intent_id: string | null
  loyalty_points_earned: number
  staff_id: string | null
  booking_start_at: string | null
  booking_end_at: string | null
  seen: boolean
  staff_seen_at: string | null
  booking_source: "online" | "admin_manual"
  created_at: string
  updated_at: string
}

export interface ClientNote {
  id: string
  client_id: string
  admin_id: string | null
  note: string
  created_at: string
}

export interface ProgramRegistration {
  id: string
  program_id: string
  program_name: string
  first_name: string | null
  last_name: string | null
  full_name: string | null
  email: string
  phone: string | null
  experience_level: string | null
  message: string | null
  status: "pending" | "approved" | "rejected" | "pending_payment" | "confirmed"
  created_at: string
}

export interface LoyaltyTransaction {
  id: string
  profile_id: string
  points: number
  balance_after: number
  reason: string
  appointment_id: string | null
  created_at: string
}

export interface StaffAvailabilityOverride {
  id: string
  staff_id: string
  start_date: string
  end_date: string
  type: "unavailable" | "custom_hours"
  start_time: string | null
  end_time: string | null
  reason: string | null
  created_by: string | null
  created_at: string
  updated_at: string
}

export interface AcademyCourse {
  id: string
  name_fr: string
  name_en: string
  description_fr: string | null
  description_en: string | null
  price: number
  duration_hours: number
  max_participants: number | null
  skill_level: string | null
  is_active: boolean
  created_at: string
}
