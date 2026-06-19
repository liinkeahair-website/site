"use client"

import { useState } from "react"
import { Phone, Mail, Clock, CreditCard, MessageSquare, Loader2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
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
import { updateStaffBookingStatus } from "@/app/actions/staff"
import type { Booking } from "@/lib/types/database"

export const STATUS_COLORS: Record<string, string> = {
  pending:   "bg-yellow-100 text-yellow-800 border-yellow-200",
  confirmed: "bg-blue-100 text-blue-800 border-blue-200",
  completed: "bg-green-100 text-green-800 border-green-200",
  cancelled: "bg-red-100 text-red-800 border-red-200",
}

export const STATUS_LABELS: Record<string, string> = {
  pending:   "Pending",
  confirmed: "Confirmed",
  completed: "Completed",
  cancelled: "Cancelled",
}

export function fmt12(time: string) {
  const [h, m] = time.split(":").map(Number)
  const ampm = h >= 12 ? "PM" : "AM"
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${ampm}`
}

export function fmtDuration(minutes: number) {
  if (minutes < 60) return `${minutes}m`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m ? `${h}h ${m}m` : `${h}h`
}

interface BookingDetailSheetProps {
  booking: Booking | null
  open: boolean
  onOpenChange: (open: boolean) => void
  staffParam?: string | null
  onStatusChange?: (bookingId: string, newStatus: Booking["status"]) => void
  /** Show date line (for calendar, where multiple days are shown) */
  showDate?: boolean
}

export function BookingDetailSheet({
  booking,
  open,
  onOpenChange,
  staffParam,
  onStatusChange,
  showDate = false,
}: BookingDetailSheetProps) {
  const [updating, setUpdating] = useState(false)

  const handleStatusChange = async (newStatus: Booking["status"]) => {
    if (!booking) return
    setUpdating(true)
    const result = await updateStaffBookingStatus(booking.id, newStatus, staffParam)
    if (result.success) {
      onStatusChange?.(booking.id, newStatus)
    }
    setUpdating(false)
  }

  if (!booking) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="font-serif text-lg">Appointment</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Client name + service */}
          <div className="space-y-1">
            <p className="text-xl font-bold text-foreground">{booking.client_name}</p>
            <p className="text-muted-foreground text-sm">{booking.service_name}</p>
          </div>

          {/* Status badge */}
          <Badge className={`text-xs border ${STATUS_COLORS[booking.status] ?? "bg-muted"}`}>
            {STATUS_LABELS[booking.status] ?? booking.status}
          </Badge>

          <Separator />

          {/* Time + date + duration */}
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2 text-foreground">
              <Clock className="w-4 h-4 text-gold flex-shrink-0" />
              <span className="font-medium">{fmt12(booking.booking_time)}</span>
              {booking.service_duration && (
                <span className="text-muted-foreground">
                  · {fmtDuration(booking.service_duration)}
                </span>
              )}
            </div>
            {showDate && (
              <p className="text-xs text-muted-foreground pl-6">{booking.booking_date}</p>
            )}
          </div>

          <Separator />

          {/* Contact — tap-to-call, tap-to-text, tap-to-email */}
          <div className="space-y-2">
            {booking.client_phone && (
              <div className="flex items-center gap-2">
                <a
                  href={`tel:${booking.client_phone}`}
                  className="flex items-center gap-2 flex-1 px-3 py-2.5 bg-charcoal text-ivory rounded-xl text-sm font-medium hover:bg-charcoal/90 transition-colors"
                >
                  <Phone className="w-4 h-4 text-gold" />
                  Call
                </a>
                <a
                  href={`sms:${booking.client_phone}`}
                  className="flex items-center gap-2 flex-1 px-3 py-2.5 bg-muted text-foreground rounded-xl text-sm font-medium hover:bg-muted/70 transition-colors"
                >
                  <MessageSquare className="w-4 h-4 text-muted-foreground" />
                  Text
                </a>
              </div>
            )}
            {booking.client_email && (
              <a
                href={`mailto:${booking.client_email}`}
                className="flex items-center gap-2 px-3 py-2.5 bg-muted text-foreground rounded-xl text-sm font-medium hover:bg-muted/70 transition-colors w-full break-all"
              >
                <Mail className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                <span className="truncate">{booking.client_email}</span>
              </a>
            )}
          </div>

          {/* Deposit */}
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted/50 text-sm">
            <CreditCard className="w-4 h-4 text-muted-foreground flex-shrink-0" />
            {booking.deposit_paid ? (
              <span className="text-green-700 font-medium">Deposit paid</span>
            ) : (
              <span className="text-yellow-700 font-medium">Deposit pending</span>
            )}
            <span className="text-muted-foreground ml-auto">
              ${((booking.service_price ?? 0) / 100).toFixed(2)}
            </span>
          </div>

          {/* Notes */}
          {booking.notes && (
            <>
              <Separator />
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-widest mb-1.5">
                  Notes
                </p>
                <p className="text-sm leading-relaxed">{booking.notes}</p>
              </div>
            </>
          )}

          <Separator />

          {/* Status update */}
          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-widest mb-2">
              Update Status
            </p>
            <Select
              value={booking.status}
              onValueChange={(v) => handleStatusChange(v as Booking["status"])}
              disabled={updating}
            >
              <SelectTrigger className="w-full">
                {updating ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Saving...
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

          <Button
            variant="ghost"
            className="w-full text-muted-foreground"
            onClick={() => onOpenChange(false)}
          >
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
