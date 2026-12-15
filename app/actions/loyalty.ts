"use server"

import { createClient } from "@/lib/db/session"

export async function getMyLoyaltyTransactions() {
  try {
    const salon = await createClient()
    const {
      data: { user },
    } = await salon.auth.getUser()
    if (!user) return []
    const { data } = await salon
      .from("loyalty_transactions")
      .select("*")
      .eq("profile_id", user.id)
      .order("created_at", { ascending: false })
      .limit(20)
    return data ?? []
  } catch (error) {
    return []
  }
}
