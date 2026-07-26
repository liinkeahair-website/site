import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { getAdminStatus } from "@/lib/auth/admin"
import { getStaffProfile } from "@/app/actions/staff"
import { StaffShell } from "@/components/staff/staff-shell"

/**
 * PWA / home-screen meta tags scoped to /staff only.
 * These do NOT appear on the public Liinkea Hair website —
 * they live here, not in app/layout.tsx.
 */
export const metadata: Metadata = {
  title: "Liinkea Staff",
  description: "Staff portal for Liinkea Hair stylists",
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false },
  },
  other: {
    "mobile-web-app-capable": "yes",
    "apple-mobile-web-app-capable": "yes",
    "apple-mobile-web-app-status-bar-style": "black-translucent",
    "apple-mobile-web-app-title": "Liinkea Staff",
  },
}

interface StaffLayoutProps {
  children: React.ReactNode
  searchParams?: Promise<{ staff?: string }>
}

export default async function StaffLayout({ children, searchParams }: StaffLayoutProps) {
  const { isSuperAdmin, isStaff, isAdmin } = await getAdminStatus()

  // Must be either staff or super_admin to access /staff portal
  if (!isAdmin || (!isSuperAdmin && !isStaff)) {
    redirect("/auth/login?redirect=/staff")
  }

  // Resolve ?staff= param (super admin switcher only)
  const params = searchParams ? await searchParams : {}
  const requestedStaffId = isSuperAdmin ? (params.staff ?? null) : null

  const { staffRecord, allStaff, ownStaffId } = await getStaffProfile(requestedStaffId)

  // The activeStaffId is what we pass down to the shell for the switcher UI
  const activeStaffId = requestedStaffId

  return (
    <StaffShell
      isSuperAdmin={isSuperAdmin}
      staffRecord={staffRecord}
      allStaff={allStaff}
      activeStaffId={activeStaffId}
    >
      {children}
    </StaffShell>
  )
}
