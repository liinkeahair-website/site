import { getUser } from "@/app/actions/auth"
import { redirect } from "next/navigation"
export default async function Layout({
  children,
}: {
  children: React.ReactNode
}) {
  if (!(await getUser())) redirect("/auth/login?redirect=/dashboard")
  return children
}
