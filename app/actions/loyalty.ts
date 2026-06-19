"use server"

import { createClient } from "@/lib/supabase/server"

export async function getMyLoyaltyTransactions() {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return []
    const { data } = await supabase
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
