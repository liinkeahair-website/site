"use client"

import { useEffect, useState, useCallback } from "react"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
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
import { ChevronLeft, ChevronRight, Clock, Phone, Mail, Loader2 } from "lucide-react"
import { getStaffBookingsByDate, updateStaffBookingStatus } from "@/app/actions/staff"
import type { Booking } from "@/lib/types/database"

const STATUS_COLORS: Record<string, string> = {
  pending:   "bg-yellow-100 text-yellow-800",
  confirmed: "bg-blue-100   text-blue-800",
  completed: "bg-green-100  text-green-800",
  cancelled: "bg-red-100    text-red-800",
}

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

function toLocalDateStr(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
}

function addDays(d: Date, n: number) {
  const r = new Date(d)
  r.setDate(r.getDate() + n)
  return r
}

function getWeekStart(d: Date) {
  const day = d.getDay() // 0=Sun
  const diff = (day + 6) % 7  // 0=Mon
  const start = new Date(d)
  start.setDate(d.getDate() - diff)
  start.setHours(0, 0, 0, 0)
  return start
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

export default function StaffCalendarPage() {
  const searchParams = useSearchParams()
  const staffParam = searchParams.get("staff")

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const [weekStart, setWeekStart] = useState<Date>(() => getWeekStart(new Date()))
  const [selectedDate, setSelectedDate] = useState<Date>(today)
  const [bookingsByDate, setBookingsByDate] = useState<Record<string, Booking[]>>({})
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<Booking | null>(null)
  const [updating, setUpdating] = useState(false)

  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))

  const loadDate = useCallback(async (date: Date) => {
    const key = toLocalDateStr(date)
    if (bookingsByDate[key] !== undefined) return // already cached
    const data = await getStaffBookingsByDate(key, staffParam)
    setBookingsByDate((prev) => ({ ...prev, [key]: data }))
  }, [bookingsByDate, staffParam])

  // Load the selected date + pre-load adjacent days
  useEffect(() => {
    setLoading(true)
    const key = toLocalDateStr(selectedDate)
    loadDate(selectedDate).then(() => setLoading(false))
    // Pre-load surrounding days silently
    for (let i = 1; i <= 3; i++) {
      loadDate(addDays(selectedDate, i))
      loadDate(addDays(selectedDate, -i))
    }
  }, [selectedDate, staffParam]) // intentionally not including loadDate to avoid loop

  // When week changes, pre-load the whole week
  useEffect(() => {
    for (let i = 0; i < 7; i++) loadDate(addDays(weekStart, i))
  }, [weekStart, staffParam])

  function prevWeek() {
    setWeekStart((w) => addDays(w, -7))
  }
  function nextWeek() {
    setWeekStart((w) => addDays(w, 7))
  }

  const selectedKey = toLocalDateStr(selectedDate)
  const dayBookings = bookingsByDate[selectedKey] ?? []
  const active = dayBookings.filter((b) => b.status !== "cancelled")
  const cancelled = dayBookings.filter((b) => b.status === "cancelled")

  async function handleStatusChange(newStatus: Booking["status"]) {
    if (!selected) return
    setUpdating(true)
    const result = await updateStaffBookingStatus(selected.id, newStatus, staffParam)
    if (result.success) {
      setBookingsByDate((prev) => ({
        ...prev,
        [selectedKey]: (prev[selectedKey] ?? []).map((b) =>
          b.id === selected.id ? { ...b, status: newStatus } : b
        ),
      }))
      setSelected((prev) => prev ? { ...prev, status: newStatus } : null)
    }
    setUpdating(false)
  }

  // Month label for the header
  const monthYear = weekStart.toLocaleDateString("en-CA", { month: "long", year: "numeric" })

  // Dot count helper (bookings on a given date for strip indicator)
  function dotCount(date: Date) {
    const k = toLocalDateStr(date)
    return (bookingsByDate[k] ?? []).filter((b) => b.status !== "cancelled").length
  }

  return (
    <div className="flex flex-col h-full">
      {/* Week navigation */}
      <div className="px-4 pt-4 pb-2 bg-background sticky top-0 z-10">
        <div className="flex items-center justify-between mb-3">
          <Button variant="ghost" size="icon" onClick={prevWeek}>
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <p className="text-sm font-medium text-muted-foreground capitalize">
            {monthYear}
          </p>
          <Button variant="ghost" size="icon" onClick={nextWeek}>
            <ChevronRight className="w-5 h-5" />
          </Button>
        </div>

        {/* Day strip */}
        <div className="grid grid-cols-7 gap-1">
          {weekDays.map((day, i) => {
            const key = toLocalDateStr(day)
            const isSelected = key === selectedKey
            const isToday = key === toLocalDateStr(today)
            const dots = dotCount(day)
            return (
              <button
                key={key}
                onClick={() => setSelectedDate(day)}
                className={`flex flex-col items-center py-2 rounded-xl transition-colors ${
                  isSelected
                    ? "bg-charcoal text-ivory"
                    : isToday
                    ? "bg-gold/10 text-charcoal"
                    : "hover:bg-muted"
                }`}
              >
                <span className="text-[10px] font-medium uppercase tracking-wide opacity-70">
                  {DAYS[i]}
                </span>
                <span className={`text-sm font-bold mt-0.5 ${isSelected ? "text-ivory" : "text-foreground"}`}>
                  {day.getDate()}
                </span>
                {/* Booking dots */}
                <div className="flex gap-0.5 mt-1 h-1">
                  {Array.from({ length: Math.min(dots, 3) }).map((_, j) => (
                    <span
                      key={j}
                      className={`w-1 h-1 rounded-full ${isSelected ? "bg-gold" : "bg-charcoal/40"}`}
                    />
                  ))}
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Booking list for selected day */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {/* Date heading */}
        <p className="text-base font-semibold text-foreground">
          {selectedDate.toLocaleDateString("en-CA", { weekday: "long", month: "long", day: "numeric" })}
        </p>

        {loading && (
          <div className="space-y-3">
            {[1, 2].map((i) => (
              <div key={i} className="h-20 bg-muted animate-pulse rounded-xl" />
            ))}
          </div>
        )}

        {!loading && active.length === 0 && (
          <div className="py-10 text-center text-muted-foreground text-sm">
            No appointments this day
          </div>
        )}

        {!loading && active.length > 0 && (
          <div className="space-y-3">
            {active.map((b) => (
              <button
                key={b.id}
                className="w-full text-left bg-card border rounded-xl p-4 shadow-sm active:scale-[0.98] transition-transform"
                onClick={() => setSelected(b)}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-gold flex-shrink-0" />
                      <span className="text-sm font-bold">{fmt12(b.booking_time)}</span>
                      {b.service_duration && (
                        <span className="text-xs text-muted-foreground">
                          {fmtDuration(b.service_duration)}
                        </span>
                      )}
                    </div>
                    <p className="font-semibold truncate">{b.client_name}</p>
                    <p className="text-sm text-muted-foreground truncate">{b.service_name}</p>
                  </div>
                  <Badge className={`text-xs flex-shrink-0 ${STATUS_COLORS[b.status] ?? "bg-muted"}`}>
                    {b.status}
                  </Badge>
                </div>
              </button>
            ))}
          </div>
        )}

        {!loading && cancelled.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-widest">Cancelled</p>
            {cancelled.map((b) => (
              <div key={b.id} className="bg-muted/40 border rounded-xl p-3 opacity-60">
                <p className="text-sm font-medium">{fmt12(b.booking_time)} — {b.client_name}</p>
                <p className="text-xs text-muted-foreground">{b.service_name}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Detail dialog */}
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
                    <Phone className="w-4 h-4" /> {selected.client_phone}
                  </a>
                )}
                {selected.client_email && (
                  <a href={`mailto:${selected.client_email}`} className="flex items-center gap-2 text-blue-600 break-all">
                    <Mail className="w-4 h-4 flex-shrink-0" /> {selected.client_email}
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
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-widest mb-2">Update Status</p>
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
                    ) : <SelectValue />}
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
