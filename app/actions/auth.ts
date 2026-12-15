"use server"

import { createClient } from "@/lib/db/session"
import { revalidatePath } from "next/cache"

export async function signOut() {
  const salon = await createClient()
  await salon.auth.signOut()
  revalidatePath("/", "layout")
}

export async function getUser() {
  const salon = await createClient()
  const { data: { user } } = await salon.auth.getUser()
  return user
}

export async function getProfile() {
  try {
    const salon = await createClient()
    const { data: { user } } = await salon.auth.getUser()
    
    if (!user) return null
    
    const { data: profile } = await salon
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single()
    
    return profile
  } catch (error) {
    return null
  }
}

export async function isAdmin() {
  const salon = await createClient()
  const { data: { user } } = await salon.auth.getUser()
  
  if (!user) return false
  
  const { data: profile } = await salon
    .from("profiles")
    .select("is_admin")
    .eq("id", user.id)
    .single()
  
  return profile?.is_admin ?? false
}

export async function updateProfile(formData: FormData) {
  const salon = await createClient()
  const { data: { user } } = await salon.auth.getUser()
  
  if (!user) {
    return { error: "Not authenticated" }
  }
  
  const firstName = formData.get("firstName") as string
  const lastName = formData.get("lastName") as string
  const phone = formData.get("phone") as string
  
  const { error } = await salon
    .from("profiles")
    .update({
      first_name: firstName,
      last_name: lastName,
      phone: phone,
    })
    .eq("id", user.id)
  
  if (error) {
    return { error: error.message }
  }
  
  revalidatePath("/dashboard")
  return { success: true }
}
