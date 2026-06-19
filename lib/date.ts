/**
 * Safe local-date helpers for Liinkea Hair.
 *
 * WHY NOT toISOString().split("T")[0]:
 *   Date.toISOString() always returns UTC time. In Montreal (UTC-5 in winter,
 *   UTC-4 in summer), a date picked at e.g. 8pm local time would be stored as
 *   the *next* calendar day. For appointment dates this silently books the
 *   wrong day in the database, displays the wrong date to clients, and
 *   causes the admin calendar to show bookings on incorrect days.
 *
 * These helpers format a Date using Montreal local time ("America/Toronto"),
 * which observes the same Eastern Time zone rules as Quebec.
 */

const TZ = "America/Toronto"

/**
 * Returns a YYYY-MM-DD string in Montreal local time for the given Date.
 * If no date is provided, uses the current moment.
 *
 * Usage:
 *   localDateStr(selectedDate)   // user-picked appointment date
 *   localDateStr()               // today in Montreal
 */
export function localDateStr(date?: Date): string {
  const d = date ?? new Date()
  // Intl.DateTimeFormat with numeric parts gives us the local year/month/day
  // without any UTC conversion.
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(d)

  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "00"
  return `${get("year")}-${get("month")}-${get("day")}`
}

/**
 * Returns a YYYY-MM-DD string in Montreal local time offset by `offsetDays`
 * calendar days from today.
 *
 * Usage:
 *   localDateStrOffset(7)   // one week from today (Montreal)
 *   localDateStrOffset(0)   // today (Montreal) — same as localDateStr()
 */
export function localDateStrOffset(offsetDays: number): string {
  const d = new Date()
  d.setDate(d.getDate() + offsetDays)
  return localDateStr(d)
}
