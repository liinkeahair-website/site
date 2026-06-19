"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { Bell, Clock, Phone, Mail, CreditCard } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import {
  getStaffUnseenCount,
  getStaffUnseenBookings,
  markStaffBookingsSeen,
} from "@/app/actions/staff"
import type { Booking } from "@/lib/types/database"

const POLL_MS = 30_000

function fmt12(time: string) {
  const [h, m] = time.split(":").map(Number)
  const ampm = h >= 12 ? "PM" : "AM"
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${ampm}`
}

interface StaffNotificationBellProps {
  /** "header" = icon-only for the sticky header */
  variant?: "header"
  staffParam?: string | null
}

export function StaffNotificationBell({
  variant = "header",
  staffParam,
}: StaffNotificationBellProps) {
  const [count, setCount] = useState(0)
  const [bookings, setBookings] = useState<Booking[]>([])
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const prevCountRef = useRef(0)

  const pollCount = useCallback(async () => {
    const n = await getStaffUnseenCount(staffParam)
    setCount(n)
    // Auto-open dialog when new bookings arrive
    if (n > prevCountRef.current && n > 0 && !open) {
      setOpen(true)
    }
    prevCountRef.current = n
  }, [open, staffParam])

  const loadBookings = useCallback(async () => {
    setLoading(true)
    const data = await getStaffUnseenBookings(staffParam)
    setBookings(data)
    setLoading(false)
  }, [staffParam])

  // Initial poll
  useEffect(() => { pollCount() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Poll every 30 s
  useEffect(() => {
    const id = setInterval(pollCount, POLL_MS)
    return () => clearInterval(id)
  }, [pollCount])

  // Load details when dialog opens
  useEffect(() => {
    if (open) loadBookings()
  }, [open, loadBookings])

  const handleDismiss = async () => {
    const ids = bookings.map((b) => b.id)
    await markStaffBookingsSeen(ids, staffParam)
    setCount(0)
    prevCountRef.current = 0
    setBookings([])
    setOpen(false)
  }

  return (
    <>
      {/* Bell button */}
      <button
        onClick={() => setOpen(true)}
        className="relative p-2 text-ivory hover:bg-ivory/10 rounded-lg transition-colors"
        aria-label={count > 0 ? `${count} new bookings` : "Notifications"}
      >
        <Bell className="w-5 h-5" />
        {count > 0 && (
          <>
            {/* Badge */}
            <span className="absolute top-0.5 right-0.5 bg-red-500 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center leading-none">
              {count > 9 ? "9+" : count}
            </span>
            {/* Pulse ring */}
            <span className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-red-400 animate-ping opacity-50" />
          </>
        )}
      </button>

      {/* Dialog */}
      <Dialog open={open} onOpenChange={(v) => { if (!v) handleDismiss() }}>
        <DialogContent className="max-w-sm max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-serif text-lg flex items-center gap-2">
              <Bell className="w-4 h-4 text-gold" />
              New Bookings
              {count > 0 && (
                <Badge className="bg-red-500 text-white text-xs ml-1 border-0">{count}</Badge>
              )}
            </DialogTitle>
          </DialogHeader>

          {loading ? (
            <div className="space-y-3 py-4">
              {[1, 2].map((i) => (
                <div key={i} className="h-20 bg-muted animate-pulse rounded-xl" />
              ))}
            </div>
          ) : bookings.length === 0 ? (
            <div className="py-10 text-center text-muted-foreground text-sm">
              No new bookings
            </div>
          ) : (
            <div className="space-y-3 pt-1">
              {bookings.map((b) => (
                <div
                  key={b.id}
                  className="border border-border bg-card rounded-xl p-4 space-y-3"
                >
                  {/* Time + date */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                      <Clock className="w-3.5 h-3.5 text-gold" />
                      {fmt12(b.booking_time)}
                      <span className="text-muted-foreground font-normal">
                        · {b.booking_date}
                      </span>
                    </div>
                    <Badge className="bg-blue-50 text-blue-700 text-xs border-0">NEW</Badge>
                  </div>

                  <Separator />

                  {/* Client */}
                  <div className="space-y-0.5">
                    <p className="font-bold text-base">{b.client_name}</p>
                    <p className="text-sm text-muted-foreground">{b.service_name}</p>
                  </div>

                  {/* Contact */}
                  <div className="space-y-1">
                    {b.client_phone && (
                      <a
                        href={`tel:${b.client_phone}`}
                        className="flex items-center gap-2 text-sm text-blue-600"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        {b.client_phone}
                      </a>
                    )}
                    {b.client_email && (
                      <a
                        href={`mailto:${b.client_email}`}
                        className="flex items-center gap-2 text-sm text-blue-600 break-all"
                      >
                        <Mail className="w-3.5 h-3.5 flex-shrink-0" />
                        {b.client_email}
                      </a>
                    )}
                  </div>

                  {/* Deposit status */}
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <CreditCard className="w-3.5 h-3.5" />
                    {b.deposit_paid
                      ? <span className="text-green-600 font-medium">Deposit paid</span>
                      : <span className="text-yellow-600 font-medium">Deposit pending</span>
                    }
                    <span>· ${((b.service_price ?? 0) / 100).toFixed(2)} CAD</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="pt-2 flex justify-end">
            <Button
              onClick={handleDismiss}
              className="bg-charcoal text-ivory hover:bg-charcoal/90"
              size="sm"
            >
              Mark as seen
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
