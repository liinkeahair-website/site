import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { getAdminStatus } from "@/lib/auth/admin"
import { PortalChooser } from "@/components/auth/portal-chooser"

// Internal routing page — never index.
export const metadata: Metadata = {
  title: "Liinkea Portal",
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false },
  },
}

interface PortalPageProps {
  searchParams?: Promise<{ redirect?: string }>
}

export default async function PortalPage({ searchParams }: PortalPageProps) {
  const { user, isSuperAdmin, isStaff } = await getAdminStatus()

  // Not logged in -> back to login, return here afterwards.
  if (!user) {
    redirect("/auth/login?redirect=/portal")
  }

  // Super admins can access BOTH dashboards -> let them choose every time.
  if (isSuperAdmin) {
    return <PortalChooser />
  }

  // Staff (non-super-admin) only have the staff portal.
  if (isStaff) {
    redirect("/staff")
  }

  // Regular users -> honour their original destination if it was a safe
  // internal path, otherwise their customer dashboard.
  const params = searchParams ? await searchParams : {}
  const target = params.redirect
  if (target && target.startsWith("/") && !target.startsWith("//") && target !== "/portal") {
    redirect(target)
  }
  redirect("/dashboard")
}
