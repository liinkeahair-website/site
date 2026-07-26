import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { getAdminStatus } from "@/lib/auth/admin"
import { AdminShell } from "@/components/admin/admin-shell"
import { AccessDenied } from "@/components/admin/access-denied"

// Admin dashboard must never be indexed.
export const metadata: Metadata = {
  title: "Liinkea Admin",
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false },
  },
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, isAdmin, isSuperAdmin, isStaff, role } = await getAdminStatus()

  // Not logged in -> send to login, return to admin afterwards
  if (!user) {
    redirect("/auth/login?redirect=/admin")
  }

  // Only super_admin accounts can access /admin (Marie-Love + Waka).
  // Staff-role users are directed to /staff instead.
  if (!isSuperAdmin) {
    return <AccessDenied />
  }

  return (
    <AdminShell isSuperAdmin={isSuperAdmin} isStaff={isStaff} role={role}>
      {children}
    </AdminShell>
  )
}
