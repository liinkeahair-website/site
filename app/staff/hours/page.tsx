"use client"

import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { Badge } from "@/components/ui/badge"
import { CalendarDays, Clock, TrendingUp, CheckCircle, XCircle, Loader2 } from "lucide-react"
import { getStaffHours } from "@/app/actions/staff"
import type { Booking } from "@/lib/types/database"

type Period = "today" | "week" | "month"
type HoursSummary = {
  completedCount: number
  cancelledCount: number
  pendingCount: number
  confirmedCount: number
  estimatedMinutes: number
  totalRevenue: number
  bookings: Booking[]
}

const PERIOD_LABELS: Record<Period, string> = {
  today: "Today",
  week:  "This Week",
  month: "This Month",
}

const STATUS_COLORS: Record<string, string> = {
  pending:   "bg-yellow-100 text-yellow-800",
  confirmed: "bg-blue-100   text-blue-800",
  completed: "bg-green-100  text-green-800",
  cancelled: "bg-red-100    text-red-800",
}

function fmtDuration(minutes: number) {
  if (minutes === 0) return "0m"
  if (minutes < 60) return `${minutes}m`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m ? `${h}h ${m}m` : `${h}h`
}

function fmt12(time: string) {
  const [h, m] = time.split(":").map(Number)
  const ampm = h >= 12 ? "PM" : "AM"
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${ampm}`
}

function fmtDate(dateStr: string) {
  const d = new Date(dateStr + "T12:00:00")
  return d.toLocaleDateString("en-CA", { weekday: "short", month: "short", day: "numeric" })
}

export default function StaffHoursPage() {
  const searchParams = useSearchParams()
  const staffParam = searchParams.get("staff")

  const [period, setPeriod] = useState<Period>("week")
  const [data, setData] = useState<HoursSummary | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    getStaffHours(period, staffParam).then((result) => {
      setData(result)
      setLoading(false)
    })
  }, [period, staffParam])

  return (
    <div className="px-4 pt-5 pb-6 space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-serif font-bold text-foreground">Hours</h1>
        <p className="text-sm text-muted-foreground">Your booking activity summary</p>
      </div>

      {/* Period selector */}
      <div className="flex gap-2">
        {(["today", "week", "month"] as Period[]).map((p) => (
          <button
            key={p}
            onClick={() => setPeriod(p)}
            className={`flex-1 py-2 text-sm font-medium rounded-xl transition-colors ${
              period === p
                ? "bg-charcoal text-ivory"
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
          >
            {PERIOD_LABELS[p]}
          </button>
        ))}
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      )}

      {/* Stats cards */}
      {!loading && data && (
        <>
          <div className="grid grid-cols-2 gap-3">
            {/* Estimated hours */}
            <div className="col-span-2 bg-charcoal text-ivory rounded-2xl p-5 flex items-center justify-between">
              <div>
                <p className="text-xs text-ivory/60 uppercase tracking-widest font-medium mb-1">
                  Estimated time
                </p>
                <p className="text-3xl font-bold font-serif">
                  {fmtDuration(data.estimatedMinutes)}
                </p>
                <p className="text-xs text-ivory/50 mt-1">confirmed + completed bookings</p>
              </div>
              <Clock className="w-10 h-10 text-gold opacity-80" />
            </div>

            {/* Completed */}
            <div className="bg-green-50 border border-green-100 rounded-xl p-4 space-y-1">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <p className="text-xs font-medium text-green-700 uppercase tracking-widest">Completed</p>
              </div>
              <p className="text-2xl font-bold text-green-800">{data.completedCount}</p>
            </div>

            {/* Confirmed */}
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 space-y-1">
              <div className="flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-blue-600" />
                <p className="text-xs font-medium text-blue-700 uppercase tracking-widest">Confirmed</p>
              </div>
              <p className="text-2xl font-bold text-blue-800">{data.confirmedCount}</p>
            </div>

            {/* Pending */}
            <div className="bg-yellow-50 border border-yellow-100 rounded-xl p-4 space-y-1">
              <div className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 text-yellow-600" />
                <p className="text-xs font-medium text-yellow-700 uppercase tracking-widest">Pending</p>
              </div>
              <p className="text-2xl font-bold text-yellow-800">{data.pendingCount}</p>
            </div>

            {/* Cancelled */}
            <div className="bg-red-50 border border-red-100 rounded-xl p-4 space-y-1">
              <div className="flex items-center gap-2">
                <XCircle className="w-4 h-4 text-red-500" />
                <p className="text-xs font-medium text-red-600 uppercase tracking-widest">Cancelled</p>
              </div>
              <p className="text-2xl font-bold text-red-700">{data.cancelledCount}</p>
            </div>

            {/* Revenue */}
            {data.totalRevenue > 0 && (
              <div className="col-span-2 bg-gold/10 border border-gold/20 rounded-xl p-4 flex items-center justify-between">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-gold" />
                    <p className="text-xs font-medium text-charcoal/70 uppercase tracking-widest">
                      Revenue (completed)
                    </p>
                  </div>
                  <p className="text-2xl font-bold text-charcoal">
                    ${(data.totalRevenue / 100).toFixed(2)}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Booking list */}
          {data.bookings.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-widest">
                Bookings — {PERIOD_LABELS[period]}
              </p>
              {data.bookings.map((b) => (
                <div key={b.id} className="bg-card border rounded-xl p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <p className="text-xs text-muted-foreground">
                        {fmtDate(b.booking_date)} · {fmt12(b.booking_time)}
                        {b.service_duration ? ` · ${fmtDuration(b.service_duration)}` : ""}
                      </p>
                      <p className="font-medium text-sm truncate">{b.client_name}</p>
                      <p className="text-xs text-muted-foreground truncate">{b.service_name}</p>
                    </div>
                    <Badge className={`text-[10px] flex-shrink-0 ${STATUS_COLORS[b.status] ?? "bg-muted"}`}>
                      {b.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}

          {data.bookings.length === 0 && (
            <div className="py-10 text-center text-muted-foreground text-sm">
              No bookings for {PERIOD_LABELS[period].toLowerCase()}
            </div>
          )}
        </>
      )}
    </div>
  )
}
