import { getAdminStatus } from "@/lib/auth/admin"
import AdminDashboardPage from "@/components/admin/admin-dashboard-client"

export default async function Page() {
  const { isSuperAdmin } = await getAdminStatus()
  return <AdminDashboardPage isSuperAdmin={isSuperAdmin} />
}
