"use client"

import { useState, useEffect } from "react"
import { useLanguage } from "@/lib/i18n"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { localDateStr } from "@/lib/date"
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  User,
  Phone,
  Mail,
  Trash2,
  CheckCircle,
  XCircle,
  CreditCard,
  AlertCircle,
  Loader2,
  Plus,
  CalendarDays,
  AlertTriangle,
} from "lucide-react"
import {
  getCalendarBookings,
  getBookingsByDate,
  updateBookingStatus,
  deleteBooking,
  toggleDepositPaid,
  getStaff,
  rescheduleBooking,
} from "@/app/actions/admin"
import { getAvailableTimeSlots } from "@/app/actions/booking"
import type { CalendarBooking } from "@/app/actions/admin"
import type { Booking, Staff } from "@/lib/types/database"
import CreateBookingDialog from "@/components/admin/create-booking-dialog"

export default function AdminCalendarPage() {
  const { t, language } = useLanguage()
  const fr = language === "fr"

  const [currentDate, setCurrentDate] = useState(new Date())
  // "week" shows the 7-day week grid; "day" shows a single day's full schedule.
  const [view, setView] = useState<"week" | "day">("week")
  const [selectedDay, setSelectedDay] = useState<Date | null>(null)
  const [bookings, setBookings] = useState<CalendarBooking[]>([])
  const [staffMap, setStaffMap] = useState<Record<string, Staff>>({})
  const [staffList, setStaffList] = useState<Staff[]>([])
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null)
  const [selectedBookingLoading, setSelectedBookingLoading] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [togglingDeposit, setTogglingDeposit] = useState(false)
  const [loading, setLoading] = useState(true)

  // Create booking dialog
  const [createOpen, setCreateOpen] = useState(false)
  const [createDefaultDate, setCreateDefaultDate] = useState<string | undefined>(undefined)

  // Reschedule state
  const [rescheduleOpen, setRescheduleOpen] = useState(false)
  const [rsStaffId, setRsStaffId] = useState("")
  const [rsDate, setRsDate] = useState("")
  const [rsTime, setRsTime] = useState("")
  const [rsSlots, setRsSlots] = useState<string[]>([])
  const [rsSlotsLoading, setRsSlotsLoading] = useState(false)
  const [rsSubmitting, setRsSubmitting] = useState(false)
  const [rsWarning, setRsWarning] = useState<"outside_availability" | "override_unavailable" | null>(null)
  const [rsError, setRsError] = useState<string | null>(null)

  // Returns the Monday that starts the week containing `d`.
  function startOfWeek(d: Date) {
    const s = new Date(d.getFullYear(), d.getMonth(), d.getDate())
    // getDay(): 0=Sun..6=Sat. Shift so Monday is the first day of the week.
    const diff = (s.getDay() + 6) % 7
    s.setDate(s.getDate() - diff)
    return s
  }

  // The 7 Date objects for the currently displayed week.
  function getWeekDays() {
    const start = startOfWeek(currentDate)
    return Array.from({ length: 7 }, (_, i) => {
      const day = new Date(start)
      day.setDate(start.getDate() + i)
      return day
    })
  }

  // Merge both data fetches into one effect — staff is stable, bookings depend on the visible week
  const staffLoaded = useState(false)
  useEffect(() => {
    const week = getWeekDays()
    const start = week[0]
    const end = week[6]

    setLoading(true)

    const bookingsPromise = getCalendarBookings(localDateStr(start), localDateStr(end))

    const staffPromise = staffLoaded[0] ? Promise.resolve(null) : getStaff()

    Promise.all([bookingsPromise, staffPromise]).then(([bookingsResult, staffResult]) => {
      if (bookingsResult.data) setBookings(bookingsResult.data)
      if (staffResult) {
        const map: Record<string, Staff> = {}
        staffResult.forEach((s) => { map[s.id] = s })
        setStaffMap(map)
        setStaffList(staffResult)
        staffLoaded[1](true)
      }
      setLoading(false)
    })
  }, [currentDate]) // eslint-disable-line react-hooks/exhaustive-deps

  async function refreshGrid() {
    const week = getWeekDays()
    const result = await getCalendarBookings(localDateStr(week[0]), localDateStr(week[6]))
    if (result.data) setBookings(result.data)
  }

  /** Fetch full Booking row when a calendar cell is clicked */
  async function handleCellClick(bookingId: string, bookingDate: string) {
    setSelectedBookingLoading(true)
    setSelectedBooking(null)
    setRescheduleOpen(false)
    setRsWarning(null)
    setRsError(null)
    const rows = await getBookingsByDate(bookingDate)
    const full = (rows as Booking[]).find((b) => b.id === bookingId) ?? null
    setSelectedBooking(full)
    if (full) {
      setRsStaffId(full.staff_id ?? "")
      setRsDate(full.booking_date)
      setRsTime(full.booking_time)
    }
    setSelectedBookingLoading(false)
  }

  // Load reschedule slots when staffId or date changes inside the reschedule form
  useEffect(() => {
    if (!rescheduleOpen || !rsStaffId || !rsDate) return
    setRsSlotsLoading(true)
    setRsWarning(null)
    setRsError(null)
    getAvailableTimeSlots(rsDate, rsStaffId).then((slots) => {
      setRsSlots(slots)
      setRsSlotsLoading(false)
    })
  }, [rsStaffId, rsDate, rescheduleOpen])

  // All bookings for a given Date, sorted by start time.
  function getBookingsForDate(date: Date) {
    const dateStr = localDateStr(date)
    return bookings
      .filter((b) => b.booking_date === dateStr)
      .sort((a, b) => a.booking_time.localeCompare(b.booking_time))
  }

  function navigateWeek(direction: number) {
    const next = new Date(currentDate)
    next.setDate(next.getDate() + direction * 7)
    setCurrentDate(next)
  }

  function navigateDay(direction: number) {
    if (!selectedDay) return
    const next = new Date(selectedDay)
    next.setDate(next.getDate() + direction)
    setSelectedDay(next)
    setCurrentDate(next)
  }

  function openDayView(date: Date) {
    setSelectedDay(date)
    setView("day")
  }

  function isSameDay(a: Date, b: Date) {
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
  }

  async function handleStatusChange(bookingId: string, status: string) {
    await updateBookingStatus(bookingId, status as Booking["status"])
    await refreshGrid()
    setSelectedBooking(null)
  }

  async function handleDelete() {
    if (!selectedBooking) return
    setDeleting(true)
    await deleteBooking(selectedBooking.id)
    setDeleting(false)
    setConfirmDelete(false)
    setSelectedBooking(null)
    await refreshGrid()
  }

  async function handleToggleDeposit() {
    if (!selectedBooking) return
    setTogglingDeposit(true)
    const newPaid = !selectedBooking.deposit_paid
    await toggleDepositPaid(selectedBooking.id, newPaid)
    setSelectedBooking({ ...selectedBooking, deposit_paid: newPaid, status: newPaid ? "confirmed" : "pending" })
    setTogglingDeposit(false)
    await refreshGrid()
  }

  async function handleReschedule(force = false) {
    if (!selectedBooking) return
    if (!rsStaffId || !rsDate || !rsTime) {
      setRsError(fr ? "Tous les champs sont requis." : "All fields are required.")
      return
    }
    setRsSubmitting(true)
    setRsWarning(null)
    setRsError(null)

    const result = await rescheduleBooking({
      bookingId: selectedBooking.id,
      newDate: rsDate,
      newTime: rsTime,
      newStaffId: rsStaffId,
      force,
    })

    setRsSubmitting(false)

    if (result.warning) {
      setRsWarning(result.warning)
      return
    }
    if (result.error) {
      setRsError(result.error === "slot_taken"
        ? (fr ? "Ce créneau est déjà pris. Impossible de déplacer le rendez-vous." : "This slot is already taken. Cannot reschedule.")
        : result.error)
      return
    }

    // Success — refresh booking detail and grid
    await refreshGrid()
    const rows = await getBookingsByDate(rsDate)
    const updated = (rows as Booking[]).find((b) => b.id === selectedBooking.id) ?? null
    setSelectedBooking(updated)
    setRescheduleOpen(false)
    setRsWarning(null)
    setRsError(null)
  }

  const monthNames = fr
    ? ["Janvier","Février","Mars","Avril","Mai","Juin","Juillet","Août","Septembre","Octobre","Novembre","Décembre"]
    : ["January","February","March","April","May","June","July","August","September","October","November","December"]

  const dayNames = fr
    ? ["Dim","Lun","Mar","Mer","Jeu","Ven","Sam"]
    : ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"]

  const dayNamesLong = fr
    ? ["Dimanche","Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi"]
    : ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"]

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          {view === "day" && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setView("week")}
              className="gap-1.5"
            >
              <ChevronLeft className="h-4 w-4" />
              {fr ? "Semaine" : "Week"}
            </Button>
          )}
          <h1 className="text-2xl font-serif font-bold">
            {fr ? "Calendrier" : "Calendar"}
          </h1>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button
            onClick={() => {
              setCreateDefaultDate(view === "day" && selectedDay ? localDateStr(selectedDay) : undefined)
              setCreateOpen(true)
            }}
            className="bg-gold hover:bg-gold/90 text-charcoal font-medium"
            size="sm"
          >
            <Plus className="h-4 w-4 mr-1.5" />
            {fr ? "Créer un rendez-vous" : "Create booking"}
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={() => (view === "day" ? navigateDay(-1) : navigateWeek(-1))}
            aria-label={fr ? "Précédent" : "Previous"}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-base font-medium min-w-[220px] text-center">
            {view === "day" && selectedDay
              ? `${dayNamesLong[selectedDay.getDay()]} ${selectedDay.getDate()} ${monthNames[selectedDay.getMonth()]}`
              : (() => {
                  const wk = getWeekDays()
                  const a = wk[0]
                  const b = wk[6]
                  const sameMonth = a.getMonth() === b.getMonth()
                  return sameMonth
                    ? `${a.getDate()} – ${b.getDate()} ${monthNames[a.getMonth()]} ${a.getFullYear()}`
                    : `${a.getDate()} ${monthNames[a.getMonth()].slice(0, 3)} – ${b.getDate()} ${monthNames[b.getMonth()].slice(0, 3)} ${b.getFullYear()}`
                })()}
          </span>
          <Button
            variant="outline"
            size="icon"
            onClick={() => (view === "day" ? navigateDay(1) : navigateWeek(1))}
            aria-label={fr ? "Suivant" : "Next"}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {loading ? (
        <Card>
          <CardContent className="flex justify-center py-16">
            <Loader2 className="w-6 h-6 animate-spin text-gold" />
          </CardContent>
        </Card>
      ) : view === "week" ? (
        /* ─── Weekly view ─── */
        <Card>
          <CardContent className="p-2 sm:p-4">
            <div className="grid grid-cols-1 sm:grid-cols-7 gap-2">
              {getWeekDays().map((date) => {
                const dayBookings = getBookingsForDate(date)
                const isToday = isSameDay(date, new Date())
                return (
                  <div
                    key={date.toISOString()}
                    className={`flex flex-col rounded-lg border ${isToday ? "ring-2 ring-gold" : ""} bg-background`}
                  >
                    {/* Clickable day header opens the daily view */}
                    <button
                      onClick={() => openDayView(date)}
                      className="flex items-center justify-between px-2 py-2 border-b hover:bg-muted/50 transition-colors rounded-t-lg"
                      title={fr ? "Voir la journée" : "View day"}
                    >
                      <span className="text-sm font-medium">
                        <span className="text-muted-foreground">{dayNames[date.getDay()]}</span>{" "}
                        <span className={isToday ? "text-gold" : ""}>{date.getDate()}</span>
                      </span>
                      {dayBookings.length > 0 && (
                        <Badge variant="secondary" className="text-[10px] h-5 px-1.5">
                          {dayBookings.length}
                        </Badge>
                      )}
                    </button>

                    <div className="flex-1 min-h-[120px] p-1.5 space-y-1">
                      {dayBookings.map((booking) => {
                        const staffMember = booking.staff_id ? staffMap[booking.staff_id] : null
                        const isManual = booking.booking_source === "admin_manual"
                        return (
                          <button
                            key={booking.id}
                            onClick={() => handleCellClick(booking.id, booking.booking_date)}
                            className="w-full text-left text-xs p-1.5 rounded text-white flex items-center gap-1"
                            style={{ backgroundColor: staffMember?.color ?? "#6B7280" }}
                          >
                            <span className="truncate flex-1">
                              {booking.booking_time} - {booking.client_name.split(" ")[0]}
                            </span>
                            {isManual && (
                              <span
                                className="shrink-0 text-[9px] font-bold bg-white/20 rounded px-0.5 leading-none"
                                title={fr ? "Réservation manuelle" : "Manual booking"}
                              >
                                M
                              </span>
                            )}
                          </button>
                        )
                      })}
                      {dayBookings.length === 0 && (
                        <p className="text-[11px] text-muted-foreground text-center py-2">
                          {fr ? "Aucun" : "None"}
                        </p>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      ) : (
        /* ─── Daily view ─── */
        selectedDay && (() => {
          const dayBookings = getBookingsForDate(selectedDay)
          return (
            <Card>
              <CardContent className="p-4 space-y-3">
                {dayBookings.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <CalendarDays className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p>{fr ? "Aucun rendez-vous ce jour." : "No appointments this day."}</p>
                  </div>
                ) : (
                  <>
                    <p className="text-sm text-muted-foreground">
                      {dayBookings.length}{" "}
                      {fr
                        ? `rendez-vous${dayBookings.length > 1 ? "" : ""}`
                        : `appointment${dayBookings.length > 1 ? "s" : ""}`}
                    </p>
                    {dayBookings.map((booking) => {
                      const staffMember = booking.staff_id ? staffMap[booking.staff_id] : null
                      const isManual = booking.booking_source === "admin_manual"
                      return (
                        <button
                          key={booking.id}
                          onClick={() => handleCellClick(booking.id, booking.booking_date)}
                          className="w-full flex items-stretch gap-3 rounded-lg border p-3 text-left hover:bg-muted/50 transition-colors"
                        >
                          <span
                            className="w-1.5 rounded-full shrink-0"
                            style={{ backgroundColor: staffMember?.color ?? "#6B7280" }}
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <Clock className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                              <span className="font-medium">{booking.booking_time}</span>
                              {isManual && (
                                <Badge variant="outline" className="text-[10px] h-4 px-1 text-muted-foreground">
                                  {fr ? "Manuel" : "Manual"}
                                </Badge>
                              )}
                            </div>
                            <div className="mt-1 flex items-center gap-2 text-sm">
                              <User className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                              <span className="truncate">{booking.client_name}</span>
                            </div>
                            <div className="mt-0.5 text-sm text-muted-foreground truncate">
                              {booking.service_name}
                            </div>
                            {staffMember && (
                              <div className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                                <span
                                  className="inline-block w-2.5 h-2.5 rounded-full shrink-0"
                                  style={{ backgroundColor: staffMember.color }}
                                />
                                {staffMember.display_name}
                              </div>
                            )}
                          </div>
                        </button>
                      )
                    })}
                  </>
                )}
              </CardContent>
            </Card>
          )
        })()
      )}

      {/* Booking Detail Dialog */}
      <Dialog
        open={!!selectedBooking || selectedBookingLoading}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedBooking(null)
            setConfirmDelete(false)
            setSelectedBookingLoading(false)
            setRescheduleOpen(false)
            setRsWarning(null)
            setRsError(null)
          }
        }}
      >
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {fr ? "Détails du rendez-vous" : "Appointment Details"}
              {selectedBooking?.booking_source === "admin_manual" && (
                <Badge variant="outline" className="text-xs font-normal text-muted-foreground">
                  {fr ? "Manuel" : "Manual"}
                </Badge>
              )}
            </DialogTitle>
            <DialogDescription>
              {selectedBooking?.booking_date} - {selectedBooking?.booking_time}
            </DialogDescription>
          </DialogHeader>

          {selectedBookingLoading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="w-6 h-6 animate-spin text-gold" />
            </div>
          ) : selectedBooking && (
            <div className="space-y-4">
              {/* Client info */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span>{selectedBooking.client_name}</span>
                </div>
                {selectedBooking.staff_id && staffMap[selectedBooking.staff_id] && (
                  <div className="flex items-center gap-2">
                    <span
                      className="inline-block w-3 h-3 rounded-full flex-shrink-0"
                      style={{ backgroundColor: staffMap[selectedBooking.staff_id].color }}
                    />
                    <span className="text-sm">{staffMap[selectedBooking.staff_id].display_name}</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span>{selectedBooking.client_email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span>{selectedBooking.client_phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span>{selectedBooking.service_duration} min</span>
                </div>
              </div>

              {/* Service */}
              <div>
                <div className="font-medium mb-1">{fr ? "Service" : "Service"}</div>
                <div>{selectedBooking.service_name}</div>
                <div className="text-sm text-muted-foreground">
                  ${(selectedBooking.service_price / 100).toFixed(2)}
                </div>
              </div>

              {selectedBooking.notes && (
                <div>
                  <div className="font-medium mb-1">{fr ? "Notes" : "Notes"}</div>
                  <div className="text-sm text-muted-foreground">{selectedBooking.notes}</div>
                </div>
              )}

              {/* Status */}
              <div>
                <div className="font-medium mb-2">{fr ? "Statut" : "Status"}</div>
                <Select
                  value={selectedBooking.status}
                  onValueChange={(value) => handleStatusChange(selectedBooking.id, value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">{fr ? "En attente" : "Pending"}</SelectItem>
                    <SelectItem value="confirmed">{fr ? "Confirmé" : "Confirmed"}</SelectItem>
                    <SelectItem value="completed">{fr ? "Terminé" : "Completed"}</SelectItem>
                    <SelectItem value="cancelled">{fr ? "Annulé" : "Cancelled"}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Deposit */}
              <div>
                <div className="font-medium mb-2">{fr ? "Dépôt" : "Deposit"}</div>
                <div className="flex items-center gap-2 mb-3">
                  {selectedBooking.deposit_paid ? (
                    <Badge className="bg-green-100 text-green-800 border-green-200 gap-1">
                      <CreditCard className="h-3 w-3" />
                      {fr ? "Dépôt payé" : "Deposit paid"}
                    </Badge>
                  ) : selectedBooking.stripe_payment_intent_id ? (
                    <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200 gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {fr ? "Paiement en attente" : "Deposit pending"}
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="gap-1 text-muted-foreground">
                      <AlertCircle className="h-3 w-3" />
                      {fr ? "Paiement inconnu" : "Payment unknown"}
                    </Badge>
                  )}
                  {selectedBooking.deposit_amount > 0 && (
                    <span className="text-sm text-muted-foreground">
                      ${(selectedBooking.deposit_amount / 100).toFixed(2)}
                    </span>
                  )}
                </div>
                <Button
                  variant={selectedBooking.deposit_paid ? "default" : "outline"}
                  size="sm"
                  className="w-full gap-2"
                  onClick={handleToggleDeposit}
                  disabled={togglingDeposit}
                >
                  {selectedBooking.deposit_paid
                    ? <><CheckCircle className="h-4 w-4 text-green-500" /> {fr ? "Dépôt payé — Marquer non payé" : "Deposit paid — Mark unpaid"}</>
                    : <><XCircle className="h-4 w-4 text-destructive" /> {fr ? "Dépôt non payé — Marquer payé" : "Deposit not paid — Mark paid"}</>
                  }
                </Button>
              </div>

              {/* ─── Reschedule section ─── */}
              <div className="border-t border-border pt-4">
                <button
                  className="flex items-center gap-2 text-sm font-medium text-foreground w-full text-left"
                  onClick={() => {
                    setRescheduleOpen((v) => !v)
                    setRsWarning(null)
                    setRsError(null)
                    if (!rescheduleOpen && selectedBooking) {
                      setRsStaffId(selectedBooking.staff_id ?? "")
                      setRsDate(selectedBooking.booking_date)
                      setRsTime(selectedBooking.booking_time)
                    }
                  }}
                >
                  <CalendarDays className="h-4 w-4 text-muted-foreground" />
                  {fr ? "Modifier / Reprogrammer" : "Reschedule"}
                  <span className="ml-auto text-muted-foreground text-xs">{rescheduleOpen ? "▲" : "▼"}</span>
                </button>

                {rescheduleOpen && (
                  <div className="mt-3 space-y-3">
                    {/* Staff */}
                    <div className="space-y-1.5">
                      <Label className="text-xs">{fr ? "Styliste" : "Staff member"}</Label>
                      <Select value={rsStaffId} onValueChange={(v) => { setRsStaffId(v); setRsWarning(null); setRsError(null) }}>
                        <SelectTrigger className="h-8 text-sm">
                          <SelectValue placeholder={fr ? "Choisir" : "Choose"} />
                        </SelectTrigger>
                        <SelectContent>
                          {staffList.map((s) => (
                            <SelectItem key={s.id} value={s.id}>
                              <span className="flex items-center gap-2">
                                <span className="inline-block w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
                                {s.display_name}
                              </span>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Date */}
                    <div className="space-y-1.5">
                      <Label className="text-xs">{fr ? "Date" : "Date"}</Label>
                      <Input
                        type="date"
                        value={rsDate}
                        onChange={(e) => { setRsDate(e.target.value); setRsWarning(null); setRsError(null) }}
                        className="h-8 text-sm"
                      />
                    </div>

                    {/* Time */}
                    <div className="space-y-1.5">
                      <Label className="text-xs">{fr ? "Heure" : "Time"}</Label>
                      {rsSlotsLoading ? (
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Loader2 className="w-3 h-3 animate-spin" />
                          {fr ? "Chargement des créneaux..." : "Loading slots..."}
                        </div>
                      ) : (
                        <>
                          {rsSlots.length > 0 && (
                            <Select value={rsTime} onValueChange={(v) => { setRsTime(v); setRsWarning(null); setRsError(null) }}>
                              <SelectTrigger className="h-8 text-sm">
                                <SelectValue placeholder={fr ? "Choisir" : "Choose"} />
                              </SelectTrigger>
                              <SelectContent>
                                {rsSlots.map((slot) => (
                                  <SelectItem key={slot} value={slot}>{slot}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          )}
                          <Input
                            type="time"
                            value={rsTime}
                            onChange={(e) => { setRsTime(e.target.value); setRsWarning(null); setRsError(null) }}
                            className="h-8 text-sm mt-1"
                            step="900"
                          />
                        </>
                      )}
                    </div>

                    {/* Availability warning */}
                    {rsWarning && (
                      <div className={`rounded-lg border p-3 space-y-2 text-sm ${
                        rsWarning === "override_unavailable"
                          ? "bg-red-50 border-red-200 text-red-800"
                          : "bg-amber-50 border-amber-200 text-amber-800"
                      }`}>
                        <div className="flex items-start gap-2">
                          <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                          <p className="font-medium">
                            {rsWarning === "override_unavailable"
                              ? (fr
                                ? "Cette styliste a marqué cette journée comme congé."
                                : "This staff member has this day marked as time off.")
                              : (fr
                                ? "Ce créneau est en dehors des heures habituelles (ou la durée dépasse la fermeture)."
                                : "This slot is outside usual working hours (or duration exceeds closing time).")}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setRsWarning(null)}
                            disabled={rsSubmitting}
                            className="flex-1 h-7 text-xs"
                          >
                            {fr ? "Annuler" : "Cancel"}
                          </Button>
                          <Button
                            size="sm"
                            variant={rsWarning === "override_unavailable" ? "destructive" : "default"}
                            onClick={() => handleReschedule(true)}
                            disabled={rsSubmitting}
                            className="flex-1 h-7 text-xs"
                          >
                            {rsSubmitting ? <Loader2 className="w-3 h-3 animate-spin" /> : (fr ? "Reprogrammer quand même" : "Reschedule anyway")}
                          </Button>
                        </div>
                      </div>
                    )}

                    {/* Error */}
                    {rsError && (
                      <p className="text-xs text-destructive flex items-start gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                        {rsError}
                      </p>
                    )}

                    {/* Save button */}
                    {!rsWarning && (
                      <Button
                        size="sm"
                        className="w-full bg-gold hover:bg-gold/90 text-charcoal font-medium"
                        onClick={() => handleReschedule(false)}
                        disabled={rsSubmitting}
                      >
                        {rsSubmitting
                          ? <Loader2 className="w-4 h-4 animate-spin" />
                          : (fr ? "Sauvegarder les modifications" : "Save changes")}
                      </Button>
                    )}
                  </div>
                )}
              </div>

              {/* Delete */}
              <div className="pt-2 border-t border-border">
                {!confirmDelete ? (
                  <Button
                    variant="destructive"
                    size="sm"
                    className="w-full"
                    onClick={() => setConfirmDelete(true)}
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    {fr ? "Supprimer ce rendez-vous" : "Delete this appointment"}
                  </Button>
                ) : (
                  <div className="space-y-2">
                    <p className="text-sm text-destructive font-medium text-center">
                      {fr ? "Confirmer la suppression ?" : "Confirm deletion?"}
                    </p>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => setConfirmDelete(false)}
                        disabled={deleting}
                      >
                        {fr ? "Annuler" : "Cancel"}
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        className="flex-1"
                        onClick={handleDelete}
                        disabled={deleting}
                      >
                        {deleting
                          ? (fr ? "Suppression..." : "Deleting...")
                          : (fr ? "Supprimer" : "Delete")}
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Manual booking creation dialog */}
      <CreateBookingDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        defaultDate={createDefaultDate}
        onSuccess={async () => { await refreshGrid() }}
      />
    </div>
  )
}
