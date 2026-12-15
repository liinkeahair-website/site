import { getAdminStatus } from "@/lib/auth/admin"
import AdminDashboardPage from "@/components/admin/admin-dashboard-client"

export default async function Page() {
  const { isSuperAdmin } = await getAdminStatus()
  if (!isSuperAdmin) return null
  const { db } = await import("@/lib/db")
  const { staff } = await import("@/lib/db/schema")
  const calendars = await db.select().from(staff)
  const paymentsReady = Boolean(process.env.STRIPE_SECRET_KEY && process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY && process.env.STRIPE_WEBHOOK_SECRET)
  return (
    <>
      {calendars
        .filter((c) => c.is_active)
        .map((calendar) => (
          <form
            key={calendar.id}
            className="rounded-lg border p-4"
            action={async () => {
              "use server"
              if ((!calendar.online && !paymentsReady) || !(await getAdminStatus()).isSuperAdmin)
                throw Error("Unauthorized")
              const { db } = await import("@/lib/db")
              const { staff } = await import("@/lib/db/schema")
              const { eq } = await import("drizzle-orm")
              const { revalidatePath } = await import("next/cache")
              await db
                .update(staff)
                .set({ online: !calendar.online })
                .where(eq(staff.id, calendar.id))
              revalidatePath("/admin")
              revalidatePath("/booking")
            }}
          >
            <strong>{calendar.display_name}</strong>
            {!calendar.online && (
              <p>
                Vérifiez les horaires et ajoutez les rendez-vous existants avant
                la réouverture.
              </p>
            )}
            {!paymentsReady && <p>Configuration Stripe incomplète dans cet environnement.</p>}
            <button disabled={!calendar.online && !paymentsReady} className="underline py-2 disabled:opacity-50" type="submit">
              {calendar.online
                ? "Suspendre les réservations en ligne"
                : "Ouvrir les réservations en ligne"}
            </button>
          </form>
        ))}
      <AdminDashboardPage isSuperAdmin={isSuperAdmin} />
    </>
  )
}
