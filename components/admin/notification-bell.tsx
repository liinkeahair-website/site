"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { useRouter } from "next/navigation"
import { Bell, ChevronRight, Mail, Phone, X } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  getUnseenBookingsCount,
  getUnseenBookings,
  markBookingsAsSeen,
} from "@/app/actions/admin"
import type { Booking } from "@/lib/types/database"

const POLL_INTERVAL_MS = 30_000

interface NotificationBellProps {
  /** "sidebar" = icon + text row in sidebar nav; "mobile" = icon-only button for top bar */
  variant?: "sidebar" | "mobile"
}

export function NotificationBell({ variant = "sidebar" }: NotificationBellProps) {
  const router = useRouter()
  const [count, setCount] = useState(0)
  const [bookings, setBookings] = useState<Booking[]>([])
  const [open, setOpen] = useState(false)
  const prevCountRef = useRef(0)

  // ── Fetch unseen count (lightweight — runs every 30 s) ─────────
  const pollCount = useCallback(async () => {
    const n = await getUnseenBookingsCount()
    setCount(n)
    // If count increased while dialog is closed, auto-open it
    if (n > prevCountRef.current && !open) {
      setOpen(true)
    }
    prevCountRef.current = n
  }, [open])

  // ── Fetch full booking details (only when dialog opens) ────────
  const loadBookings = useCallback(async () => {
    const data = await getUnseenBookings()
    setBookings(data as Booking[])
  }, [])

  // Initial load
  useEffect(() => {
    pollCount()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Poll every 30 s
  useEffect(() => {
    const id = setInterval(pollCount, POLL_INTERVAL_MS)
    return () => clearInterval(id)
  }, [pollCount])

  // Load details whenever dialog opens
  useEffect(() => {
    if (open) loadBookings()
  }, [open, loadBookings])

  const handleDismiss = async () => {
    const ids = bookings.map((b) => b.id)
    await markBookingsAsSeen(ids)
    setCount(0)
    prevCountRef.current = 0
    setBookings([])
    setOpen(false)
    router.refresh()
  }

  const handleOpen = () => setOpen(true)

  // ── Sidebar variant ─────────────────────────────────────────────
  if (variant === "sidebar") {
    return (
      <>
        <button
          onClick={handleOpen}
          className={`
            w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors
            ${count > 0
              ? "bg-red-600/20 text-red-300 hover:bg-red-600/30"
              : "text-ivory/70 hover:bg-ivory/10 hover:text-ivory"
            }
          `}
        >
          <span className="relative shrink-0">
            <Bell className="w-5 h-5" />
            {count > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center leading-none">
                {count > 9 ? "9+" : count}
              </span>
            )}
          </span>
          <span className="flex-1 text-left">
            {count > 0
              ? `${count} nouvelle${count > 1 ? "s" : ""}`
              : "Notifications"}
          </span>
          {count > 0 && <span className="w-2 h-2 rounded-full bg-red-400 animate-pulse shrink-0" />}
        </button>

        <NotificationDialog
          open={open}
          bookings={bookings}
          onDismiss={handleDismiss}
          onOpenChange={(v) => { if (!v) handleDismiss() }}
        />
      </>
    )
  }

  // ── Mobile top-bar variant ──────────────────────────────────────
  return (
    <>
      <button
        onClick={handleOpen}
        className="relative p-2 text-ivory hover:bg-ivory/10 rounded-lg transition-colors"
        aria-label={`${count} new bookings`}
      >
        <Bell className="w-6 h-6" />
        {count > 0 && (
          <span className="absolute top-0.5 right-0.5 bg-red-500 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center leading-none">
            {count > 9 ? "9+" : count}
          </span>
        )}
      </button>

      <NotificationDialog
        open={open}
        bookings={bookings}
        onDismiss={handleDismiss}
        onOpenChange={(v) => { if (!v) handleDismiss() }}
      />
    </>
  )
}

// ── Shared dialog ──────────────────────────────────────────────────
function NotificationDialog({
  open,
  bookings,
  onDismiss,
  onOpenChange,
}: {
  open: boolean
  bookings: Booking[]
  onDismiss: () => void
  onOpenChange: (v: boolean) => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl flex items-center gap-2">
            <Bell className="w-5 h-5 text-red-600" />
            Nouvelles réservations
          </DialogTitle>
        </DialogHeader>

        {bookings.length === 0 ? (
          <div className="py-8 text-center text-muted-foreground text-sm">
            Aucune nouvelle réservation
          </div>
        ) : (
          <div className="space-y-3 pt-2">
            {bookings.map((booking) => (
              <div
                key={booking.id}
                className="border border-red-200 bg-red-50/50 rounded-lg p-4 space-y-2"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <Badge className="bg-red-100 text-red-800 text-xs border-0">NOUVEAU</Badge>
                  <span className="font-medium text-sm">
                    {booking.booking_date} — {booking.booking_time}
                  </span>
                </div>
                <p className="font-semibold">{booking.client_name}</p>
                <p className="text-sm text-muted-foreground">{booking.service_name}</p>
                <div className="flex flex-col gap-0.5 pt-1">
                  {booking.client_email && (
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Mail className="w-3 h-3" />
                      {booking.client_email}
                    </span>
                  )}
                  {booking.client_phone && (
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Phone className="w-3 h-3" />
                      {booking.client_phone}
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  {((booking.service_price ?? 0) / 100).toFixed(2)} $ CAD
                  {!booking.deposit_paid && (
                    <span className="text-yellow-600 ml-2">(Dépôt non payé)</span>
                  )}
                </p>
              </div>
            ))}
          </div>
        )}

        <div className="pt-2 flex justify-end">
          <Button onClick={onDismiss} className="bg-gold text-charcoal hover:bg-gold/90">
            Marquer comme lues
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
