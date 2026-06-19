import { getAdminStatus } from "@/lib/auth/admin"
import { AccessDenied } from "@/components/admin/access-denied"
import AdminCoursesPage from "@/components/admin/admin-courses-client"

export default async function Page() {
  const { isSuperAdmin } = await getAdminStatus()
  if (!isSuperAdmin) return <AccessDenied />
  return <AdminCoursesPage />
}
