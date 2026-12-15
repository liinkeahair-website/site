import { betterAuth } from "better-auth"
import { nextCookies } from "better-auth/next-js"
import { pool } from "@/lib/db"
const {
  BETTER_AUTH_URL,
  VERCEL_PROJECT_PRODUCTION_URL,
  VERCEL_URL,
  V0_RUNTIME_URL,
  V0_DEV_APP_URL,
  V0_BUILD_URL,
  V0_SANDBOX_URL,
} = process.env
const production =
  VERCEL_PROJECT_PRODUCTION_URL && `https://${VERCEL_PROJECT_PRODUCTION_URL}`
const deployment = VERCEL_URL && `https://${VERCEL_URL}`
export const trustedOrigins = (
  process.env.NODE_ENV === "development"
    ? [
        "http://localhost:3000",
        V0_RUNTIME_URL,
        V0_DEV_APP_URL,
        V0_BUILD_URL,
        V0_SANDBOX_URL,
      ]
    : [
        production,
        deployment,
        "https://liinkeahair.com",
        "https://www.liinkeahair.com",
      ]
).filter((s): s is string => !!s)
export const auth = betterAuth({
  database: pool,
  baseURL: BETTER_AUTH_URL ?? production ?? deployment ?? V0_RUNTIME_URL,
  emailAndPassword: { enabled: true, autoSignIn: true },
  trustedOrigins,
  session: { expiresIn: 60 * 60 * 24 * 7, updateAge: 60 * 60 * 24 },
  ...(process.env.NODE_ENV === "development"
    ? {
        advanced: {
          defaultCookieAttributes: { sameSite: "none" as const, secure: true },
        },
      }
    : {}),
  plugins: [nextCookies()],
})
