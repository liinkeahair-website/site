import "server-only"
import { Pool } from "pg"
import { drizzle } from "drizzle-orm/node-postgres"
const runtime = globalThis as typeof globalThis & { salonPool?: Pool }
export const pool = (runtime.salonPool ??= new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 5,
  connectionTimeoutMillis: 10000,
}))
export const db = drizzle(pool)
