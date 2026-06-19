import { getAdminStatus } from "@/lib/auth/admin"
import { AccessDenied } from "@/components/admin/access-denied"
import AdminRegistrationsPage from "@/components/admin/admin-registrations-client"

export default async function Page() {
  const { isSuperAdmin } = await getAdminStatus()
  if (!isSuperAdmin) return <AccessDenied />
  return <AdminRegistrationsPage />
}
