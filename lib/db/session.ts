import { auth } from "@/lib/auth"
import { headers } from "next/headers"
import { createAdminClient } from "./queries"
export function createClient() {
  return {
    ...createAdminClient(),
    auth: {
      async getUser() {
        const session = await auth.api.getSession({ headers: await headers() })
        return { data: { user: session?.user ?? null } }
      },
      async signOut() {
        await auth.api.signOut({ headers: await headers() })
      },
    },
  }
}
