import { getAdminStatus } from "@/lib/auth/admin"
import AdminClientsPage from "@/components/admin/admin-clients-client"

export default async function Page() {
  const { isSuperAdmin } = await getAdminStatus()
  return <AdminClientsPage isSuperAdmin={isSuperAdmin} />
}
