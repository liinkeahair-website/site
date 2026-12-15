import "server-only"
import {
  and,
  asc,
  count,
  desc,
  eq,
  getTableColumns,
  gte,
  inArray,
  isNotNull,
  isNull,
  lt,
  lte,
  ne,
  notInArray,
  or,
  type SQL,
} from "drizzle-orm"
import type { AnyPgColumn, PgTable } from "drizzle-orm/pg-core"
import { db } from "./index"
import { tables } from "./schema"

// Keep the existing action result shape while compiling filters to bound Drizzle expressions.
type Row = Record<string, any>
type Result<T> = {
  data: T
  error: null | { message: string; code?: string }
  count: number | null
}
import type {
  Staff,
  Booking,
  Profile,
  ProgramRegistration,
  AcademyCourse,
  StaffAvailability,
  StaffAvailabilityOverride,
  ClientNote,
  LoyaltyTransaction,
} from "@/lib/types/database"
type Domain = {
  staff: Staff
  bookings: Booking
  profiles: Profile
  program_registrations: ProgramRegistration
  academy_courses: AcademyCourse
  staff_availability: StaffAvailability
  staff_availability_overrides: StaffAvailabilityOverride
  client_notes: ClientNote
  loyalty_transactions: LoyaltyTransaction
}
class Query<T extends Row> implements PromiseLike<Result<T[]>> {
  private filters: SQL[] = []
  private sorts: SQL[] = []
  private max?: number
  private operation: "select" | "insert" | "update" | "delete" = "select"
  private values: Row = {}
  private fields = "*"
  private head = false
  constructor(private table: PgTable) {}
  private column(key: string): AnyPgColumn {
    const cols = getTableColumns(this.table)
    if (!Object.hasOwn(cols, key)) throw Error("Unknown column")
    return cols[key]
  }
  private where(condition: SQL) {
    this.filters.push(condition)
    return this
  }
  eq(k: string, v: unknown) {
    return this.where(eq(this.column(k), v))
  }
  neq(k: string, v: unknown) {
    return this.where(ne(this.column(k), v))
  }
  lte(k: string, v: unknown) {
    return this.where(lte(this.column(k), v))
  }
  gte(k: string, v: unknown) {
    return this.where(gte(this.column(k), v))
  }
  lt(k: string, v: unknown) {
    return this.where(lt(this.column(k), v))
  }
  is(k: string, v: null) {
    return this.where(isNull(this.column(k)))
  }
  not(k: string, op: "is" | "in", v: string | null) {
    return this.where(
      op === "is"
        ? isNotNull(this.column(k))
        : notInArray(this.column(k), JSON.parse("[" + v!.slice(1, -1) + "]")),
    )
  }
  in(k: string, v: unknown[]) {
    return this.where(inArray(this.column(k), v))
  }
  either(a: string, x: string[], b: string, y: string[]) {
    return this.where(
      or(inArray(this.column(a), x), inArray(this.column(b), y))!,
    )
  }
  order(k: string, options?: { ascending: boolean }) {
    this.sorts.push((options?.ascending === false ? desc : asc)(this.column(k)))
    return this
  }
  limit(n: number) {
    this.max = n
    return this
  }
  select(fields = "*", opts?: { head: boolean; count: string }) {
    this.fields = fields
    this.head = !!opts?.head
    return this
  }
  insert(row: Row) {
    this.operation = "insert"
    this.values = row
    return this
  }
  update(row: Row) {
    this.operation = "update"
    this.values = row
    return this
  }
  delete() {
    this.operation = "delete"
    return this
  }
  private async run(): Promise<Result<T[]>> {
    try {
      const t = this.table,
        condition = and(...this.filters)
      const fields =
        this.fields === "*"
          ? getTableColumns(t)
          : Object.fromEntries(
              this.fields
                .split(",")
                .map((s) => [s.trim(), this.column(s.trim())]),
            )
      if (this.head) {
        const [row] = await db
          .select({ total: count() })
          .from(t)
          .where(condition)
        return { data: [], error: null, count: row.total }
      }
      if (
        (this.operation === "update" || this.operation === "delete") &&
        !condition
      )
        throw Error("Missing filter")
      const data =
        this.operation === "insert"
          ? await db.insert(t).values(this.values).returning(fields)
          : this.operation === "update"
            ? await db
                .update(t)
                .set(this.values)
                .where(condition)
                .returning(fields)
            : this.operation === "delete"
              ? await db.delete(t).where(condition).returning(fields)
              : await db
                  .select(fields)
                  .from(t)
                  .where(condition)
                  .orderBy(...this.sorts)
                  .limit(this.max ?? 2147483647)
      return { data: data as T[], error: null, count: data.length }
    } catch (e: any) {
      const code = e.cause?.code
      console.error("Salon query failed", this.operation, code)
      return {
        data: null!,
        count: null,
        error: { code, message: "Database operation failed" },
      }
    }
  }
  async maybeSingle(): Promise<Result<T | null>> {
    const r = await this.run()
    return { ...r, data: r.data?.[0] ?? null }
  }
  single() {
    return this.maybeSingle()
  }
  then<A = Result<T[]>, B = never>(
    ok?: ((r: Result<T[]>) => A | PromiseLike<A>) | null,
    fail?: ((error: unknown) => B | PromiseLike<B>) | null,
  ) {
    return this.run().then(ok, fail)
  }
}
export function createAdminClient() {
  return {
    from: <K extends keyof Domain>(key: K) => new Query<Domain[K]>(tables[key]),
  }
}
