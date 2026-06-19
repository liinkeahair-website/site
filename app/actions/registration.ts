"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export async function createProgramRegistration(data: {
  programId: string
  programName: string
  firstName: string
  lastName: string
  email: string
  phone: string
  experienceLevel: string
  message?: string
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: registration, error } = await supabase
    .from("program_registrations")
    .insert({
      profile_id: user?.id ?? null,
      program_id: data.programId,
      program_name: data.programName,
      full_name: `${data.firstName} ${data.lastName}`.trim(),
      first_name: data.firstName,
      last_name: data.lastName,
      email: data.email,
      phone: data.phone,
      experience_level: data.experienceLevel,
      message: data.message ?? null,
      status: "pending",
    })
    .select()
    .single()

  if (error) {
    return { error: error.message }
  }

  revalidatePath("/admin/registrations")
  return { data: registration }
}
