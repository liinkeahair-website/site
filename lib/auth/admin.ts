import { createClient } from "@/lib/supabase/server"

export type AdminRole = "super_admin" | "staff" | null

/**
 * Server-side admin verification.
 * Returns the authenticated user and their role details.
 * Use in admin server components / layouts to gate access.
 */
export async function getAdminStatus() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return {
      user: null,
      isAdmin: false,
      isSuperAdmin: false,
      isStaff: false,
      role: null as AdminRole,
      staffId: null as string | null,
    }
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("is_admin, role, staff_id")
    .eq("id", user.id)
    .single()

  const isAdmin = profile?.is_admin === true
  const role = (profile?.role ?? null) as AdminRole
  const isSuperAdmin = role === "super_admin"
  const isStaff = role === "staff"
  const staffId = (profile?.staff_id ?? null) as string | null

  return { user, isAdmin, isSuperAdmin, isStaff, role, staffId }
}
