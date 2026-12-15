import { db } from "./index"
import { profiles, points, bookings, tables, users } from "./schema"
import { eq, and, isNull, sql } from "drizzle-orm"
import { auth } from "@/lib/auth"

export async function createCustomer(input: {
  email: string
  password: string
  firstName: string
  lastName: string
  phone?: string
}) {
  try {
    // Do not propagate customer cookies to the administrator's browser.
    const { betterAuth } = await import('better-auth')
    const provisioning = betterAuth({ ...auth.options, plugins: [], emailAndPassword: { enabled: true, autoSignIn: false } })
    const response = await provisioning.api.signUpEmail({
      body: {
        email: input.email,
        password: input.password,
        name: `${input.firstName} ${input.lastName}`.trim(),
      },
      asResponse: true,
    })
    if (!response.ok) return false
    const { user } = await response.json()
    await db
      .update(profiles)
      .set({ phone: input.phone, loyalty_points: 100 })
      .where(eq(profiles.id, user.id))
    return true
  } catch {
    return false
  }
}
export async function removeCustomer(id: string) {
  return db.transaction(async (tx) => {
    const [client] = await tx
      .select()
      .from(profiles)
      .where(
        and(
          eq(profiles.id, id),
          eq(profiles.role, "client"),
          eq(profiles.is_admin, false),
          isNull(profiles.staff_id),
        ),
      )
      .for("update")
    if (!client) return false
    await tx
      .delete(tables.client_notes)
      .where(eq(tables.client_notes.client_id, id))
    await tx.delete(points).where(eq(points.profile_id, id))
    await tx
      .update(bookings)
      .set({ user_id: null })
      .where(eq(bookings.user_id, id))
    await tx.delete(profiles).where(eq(profiles.id, id))
    await tx.delete(users).where(eq(users.id, id))
    return true
  })
}
export async function adjustPoints(id: string, delta: number, reason: string) {
  if (
    !Number.isSafeInteger(delta) ||
    Math.abs(delta) > 100000 ||
    typeof reason !== "string" ||
    reason.length > 300
  )
    return null
  return db.transaction(async (tx) => {
    const [row] = await tx
      .update(profiles)
      .set({ loyalty_points: sql`${profiles.loyalty_points}+${delta}` })
      .where(eq(profiles.id, id))
      .returning()
    if (!row) return null
    await tx
      .insert(points)
      .values({
        profile_id: id,
        points: delta,
        balance_after: row.loyalty_points,
        reason: reason || "manual",
      })
    return row.loyalty_points
  })
}
