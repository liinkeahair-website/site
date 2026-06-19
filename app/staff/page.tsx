"use client"

import { useEffect, useState, useCallback } from "react"
import { useSearchParams } from "next/navigation"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import {
  CalendarCheck,
  Clock,
  Phone,
  Mail,
  ChevronRight,
  RefreshCw,
  Loader2,
} from "lucide-react"
import { getStaffTodayBookings, updateStaffBookingStatus } from "@/app/actions/staff"
import type { Booking } from "@/lib/types/database"

const STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  completed: "Completed",
  cancelled: "Cancelled",
}

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-blue-100 text-blue-800",
  completed: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
}

function fmt12(time: string) {
  const [h, m] = time.split(":").map(Number)
  const ampm = h >= 12 ? "PM" : "AM"
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${ampm}`
}

function fmtDuration(minutes: number) {
  if (minutes < 60) return `${minutes}m`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m ? `${h}h ${m}m` : `${h}h`
}

export default function StaffTodayPage() {
  const searchParams = useSearchParams()
  const staffParam = searchParams.get("staff")

  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [selected, setSelected] = useState<Booking | null>(null)
  const [updating, setUpdating] = useState(false)

  const today = new Date()
  const dayName = today.toLocaleDateString("en-CA", { weekday: "long" })
  const dateStr = today.toLocaleDateString("en-CA", { month: "long", day: "numeric" })

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true)
    else setRefreshing(true)
    const data = await getStaffTodayBookings(staffParam)
    setBookings(data)
    setLoading(false)
    setRefreshing(false)
  }, [staffParam])

  useEffect(() => { load() }, [load])

  // Auto-refresh every 60s
  useEffect(() => {
    const id = setInterval(() => load(true), 60_000)
    return () => clearInterval(id)
  }, [load])

  async function handleStatusChange(newStatus: Booking["status"]) {
    if (!selected) return
    setUpdating(true)
    const result = await updateStaffBookingStatus(selected.id, newStatus, staffParam)
    if (result.success) {
      setBookings((prev) =>
        prev.map((b) => (b.id === selected.id ? { ...b, status: newStatus } : b))
      )
      setSelected((prev) => prev ? { ...prev, status: newStatus } : null)
    }
    setUpdating(false)
  }

  const upcoming = bookings.filter((b) => b.status !== "cancelled")
  const cancelled = bookings.filter((b) => b.status === "cancelled")

  return (
    <div className="px-4 pt-5 pb-4 space-y-5">
      {/* Header */}
      <div>
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-widest">
          {dayName}
        </p>
        <h1 className="text-2xl font-serif font-bold text-foreground">{dateStr}</h1>
      </div>

      {/* Summary chips */}
      {!loading && (
        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5 bg-charcoal text-ivory px-3 py-1.5 rounded-full text-sm font-medium">
            <CalendarCheck className="w-3.5 h-3.5" />
            {upcoming.length} {upcoming.length === 1 ? "appointment" : "appointments"}
          </span>
          {upcoming.filter((b) => b.status === "confirmed").length > 0 && (
            <span className="inline-flex items-center gap-1.5 bg-blue-50 text-blue-700 px-3 py-1.5 rounded-full text-sm font-medium">
              {upcoming.filter((b) => b.status === "confirmed").length} confirmed
            </span>
          )}
          {upcoming.filter((b) => b.status === "pending").length > 0 && (
            <span className="inline-flex items-center gap-1.5 bg-yellow-50 text-yellow-700 px-3 py-1.5 rounded-full text-sm font-medium">
              {upcoming.filter((b) => b.status === "pending").length} pending
            </span>
          )}
          <button
            onClick={() => load(true)}
            className="ml-auto text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
          </button>
        </div>
      )}

      {/* Loading skeleton */}
      {loading && (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-muted animate-pulse rounded-xl" />
          ))}
        </div>
      )}

      {/* Empty state */}
      {!loading && upcoming.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <CalendarCheck className="w-12 h-12 text-muted-foreground/30 mb-3" />
          <p className="font-medium text-muted-foreground">No appointments today</p>
          <p className="text-sm text-muted-foreground/60 mt-1">Enjoy your day off</p>
        </div>
      )}

      {/* Booking cards */}
      {!loading && upcoming.length > 0 && (
        <div className="space-y-3">
          {upcoming.map((b) => (
            <button
              key={b.id}
              className="w-full text-left bg-card border rounded-xl p-4 shadow-sm active:scale-[0.98] transition-transform"
              onClick={() => setSelected(b)}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="flex items-center gap-1 text-sm font-bold text-foreground">
                      <Clock className="w-3.5 h-3.5 text-gold" />
                      {fmt12(b.booking_time)}
                    </span>
                    {b.service_duration && (
                      <span className="text-xs text-muted-foreground">
                        {fmtDuration(b.service_duration)}
                      </span>
                    )}
                  </div>
                  <p className="font-semibold text-foreground truncate">{b.client_name}</p>
                  <p className="text-sm text-muted-foreground truncate">{b.service_name}</p>
                </div>
                <div className="flex flex-col items-end gap-2 flex-shrink-0">
                  <Badge className={`text-xs ${STATUS_COLORS[b.status] ?? "bg-muted"}`}>
                    {STATUS_LABELS[b.status] ?? b.status}
                  </Badge>
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Cancelled section */}
      {!loading && cancelled.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-widest">Cancelled</p>
          {cancelled.map((b) => (
            <div key={b.id} className="bg-muted/40 border rounded-xl p-4 opacity-60">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">{fmt12(b.booking_time)}</span>
                <span className="text-muted-foreground">—</span>
                <span className="text-sm truncate">{b.client_name}</span>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">{b.service_name}</p>
            </div>
          ))}
        </div>
      )}

      {/* Booking detail dialog */}
      <Dialog open={!!selected} onOpenChange={(o) => { if (!o) setSelected(null) }}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-serif text-lg">Appointment Details</DialogTitle>
          </DialogHeader>

          {selected && (
            <div className="space-y-4">
              <div className="space-y-1">
                <p className="text-xl font-bold">{selected.client_name}</p>
                <p className="text-muted-foreground">{selected.service_name}</p>
              </div>

              <Separator />

              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-muted-foreground" />
                  <span>{fmt12(selected.booking_time)}</span>
                  {selected.service_duration && (
                    <span className="text-muted-foreground">({fmtDuration(selected.service_duration)})</span>
                  )}
                </div>
                {selected.client_phone && (
                  <a href={`tel:${selected.client_phone}`} className="flex items-center gap-2 text-blue-600">
                    <Phone className="w-4 h-4" />
                    {selected.client_phone}
                  </a>
                )}
                {selected.client_email && (
                  <a href={`mailto:${selected.client_email}`} className="flex items-center gap-2 text-blue-600 break-all">
                    <Mail className="w-4 h-4 flex-shrink-0" />
                    {selected.client_email}
                  </a>
                )}
              </div>

              {selected.notes && (
                <>
                  <Separator />
                  <div>
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-widest mb-1">Notes</p>
                    <p className="text-sm">{selected.notes}</p>
                  </div>
                </>
              )}

              <Separator />

              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-widest mb-2">
                  Update Status
                </p>
                <Select
                  value={selected.status}
                  onValueChange={(v) => handleStatusChange(v as Booking["status"])}
                  disabled={updating}
                >
                  <SelectTrigger className="w-full">
                    {updating ? (
                      <span className="flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin" /> Saving…
                      </span>
                    ) : (
                      <SelectValue />
                    )}
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="confirmed">Confirmed</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
