"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useLanguage } from "@/lib/i18n"
import {
  getAdminStats,
  getBookingsByDate,
  getUpcomingConfirmed,
  getPendingDeposits,
  updateBookingStatus,
  deleteBooking,
} from "@/app/actions/admin"
import { localDateStr, localDateStrOffset } from "@/lib/date"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Calendar,
  Clock,
  DollarSign,
  Crown,
  Users,
  ChevronRight,
  Check,
  CalendarDays,
  Phone,
  Mail,
  Loader2,
  Trash2,
  X,
  Plus,
} from "lucide-react"
import type { Booking } from "@/lib/types/database"
import CreateBookingDialog from "@/components/admin/create-booking-dialog"

type StatCard = "today" | "upcoming" | "pending" | "vip" | null

export default function AdminDashboardPage({ isSuperAdmin: _isSuperAdmin }: { isSuperAdmin: boolean }) {
  const { t, language } = useLanguage()

  const [stats, setStats] = useState({
    todayCount: 0,
    pendingDeposits: 0,
    vipCount: 0,
    upcomingCount: 0,
  })
  const [todayBookings, setTodayBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  // New bookings notification — now handled by NotificationBell in AdminShell

  // Modal state
  const [activeCard, setActiveCard] = useState<StatCard>(null)
  const [modalBookings, setModalBookings] = useState<Booking[]>([])
  const [modalLoading, setModalLoading] = useState(false)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [createOpen, setCreateOpen] = useState(false)

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    const today = localDateStr()
    const [statsData, bookingsData] = await Promise.all([
      getAdminStats(),
      getBookingsByDate(today),
    ])
    setStats(statsData)
    setTodayBookings(bookingsData)
    setLoading(false)
  }

  async function openCard(card: StatCard) {
    setActiveCard(card)
    setModalLoading(true)
    setConfirmDeleteId(null)

    const today = localDateStr()
    const weekLater = localDateStrOffset(7)

    let bookings: Booking[] = []

    if (card === "today") {
      bookings = await getBookingsByDate(today)
    } else if (card === "upcoming") {
      bookings = await getUpcomingConfirmed(today, weekLater)
    } else if (card === "pending") {
      bookings = await getPendingDeposits()
    }

    setModalBookings(bookings)
    setModalLoading(false)
  }

  async function handleDelete(bookingId: string) {
    setDeletingId(bookingId)
    await deleteBooking(bookingId)
    setModalBookings((prev) => prev.filter((b) => b.id !== bookingId))
    setTodayBookings((prev) => prev.filter((b) => b.id !== bookingId))
    setConfirmDeleteId(null)
    setDeletingId(null)
    await loadData()
  }

  const handleStatusUpdate = async (bookingId: string, status: string) => {
    setUpdatingId(bookingId)
    const result = await updateBookingStatus(bookingId, status)
    if (result.success) {
      setTodayBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, status: status as Booking["status"] } : b)),
      )
    }
    setUpdatingId(null)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmed": return "bg-green-100 text-green-800"
      case "pending":   return "bg-yellow-100 text-yellow-800"
      case "completed": return "bg-blue-100 text-blue-800"
      case "cancelled": return "bg-red-100 text-red-800"
      default:          return "bg-gray-100 text-gray-800"
    }
  }

  const modalTitle = () => {
    if (language === "fr") {
      if (activeCard === "today")    return "Rendez-vous aujourd'hui"
      if (activeCard === "upcoming") return "À venir cette semaine"
      if (activeCard === "pending")  return "Dépôts en attente"
      if (activeCard === "vip")      return "Membres VIP"
    } else {
      if (activeCard === "today")    return "Today's Appointments"
      if (activeCard === "upcoming") return "Upcoming This Week"
      if (activeCard === "pending")  return "Pending Deposits"
      if (activeCard === "vip")      return "VIP Members"
    }
    return ""
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-gold" />
      </div>
    )
  }

  return (
    <>
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-charcoal">{t("admin.title")}</h1>
          <p className="text-muted-foreground">
            {language === "fr" ? "Vue d'ensemble de votre salon" : "Overview of your salon"}
          </p>
        </div>
        {_isSuperAdmin && (
          <Button
            onClick={() => setCreateOpen(true)}
            className="bg-gold hover:bg-gold/90 text-charcoal font-medium shrink-0"
          >
            <Plus className="w-4 h-4 mr-2" />
            {language === "fr" ? "Créer un rendez-vous" : "Create booking"}
          </Button>
        )}
      </div>

      {/* Tab Navigation — single tab, no toggle needed */}
      <div className="flex gap-2 border-b">
        <button
          className="px-4 py-2 font-medium text-sm border-b-2 border-gold text-gold"
        >
          {language === "fr" ? "Réservations" : "Bookings"}
        </button>
      </div>

      {/* CONTENT TAB removed */}

      {/* Stats Cards — clickable */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Today */}
        <Card
          className="cursor-pointer hover:border-gold hover:shadow-md transition-all"
          onClick={() => openCard("today")}
        >
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t("admin.today")}</CardTitle>
            <Calendar className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.todayCount}</div>
            <p className="text-xs text-muted-foreground">
              {language === "fr" ? "rendez-vous" : "appointments"}
            </p>
          </CardContent>
        </Card>

        {/* Upcoming */}
        <Card
          className="cursor-pointer hover:border-gold hover:shadow-md transition-all"
          onClick={() => openCard("upcoming")}
        >
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t("admin.upcoming")}</CardTitle>
            <Clock className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.upcomingCount}</div>
            <p className="text-xs text-muted-foreground">
              {language === "fr" ? "cette semaine" : "this week"}
            </p>
          </CardContent>
        </Card>

        {/* Pending deposits */}
        <Card
          className="cursor-pointer hover:border-gold hover:shadow-md transition-all"
          onClick={() => openCard("pending")}
        >
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t("admin.pending")}</CardTitle>
            <DollarSign className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pendingDeposits}</div>
            <p className="text-xs text-muted-foreground">
              {language === "fr" ? "dépôts en attente" : "pending deposits"}
            </p>
          </CardContent>
        </Card>

        {/* VIP — links to clients page */}
        <Card
          className="cursor-pointer hover:border-gold hover:shadow-md transition-all"
          onClick={() => openCard("vip")}
        >
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t("admin.vipMembers")}</CardTitle>
            <Crown className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.vipCount}</div>
            <p className="text-xs text-muted-foreground">
              {language === "fr" ? "membres actifs" : "active members"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Stat card modal */}
      <Dialog open={!!activeCard} onOpenChange={(open) => { if (!open) { setActiveCard(null); setConfirmDeleteId(null) } }}>
        <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-serif text-xl">{modalTitle()}</DialogTitle>
          </DialogHeader>

          {activeCard === "vip" ? (
            <div className="py-4 text-center space-y-3">
              <Crown className="w-10 h-10 text-gold mx-auto" />
              <p className="text-muted-foreground text-sm">
                {language === "fr"
                  ? "Gérez vos membres VIP depuis la page Clients."
                  : "Manage your VIP members from the Clients page."}
              </p>
              <Button asChild variant="outline" onClick={() => setActiveCard(null)}>
                <Link href="/admin/clients">
                  {language === "fr" ? "Voir les clients" : "View clients"}
                  <ChevronRight className="w-4 h-4 ml-2" />
                </Link>
              </Button>
            </div>
          ) : modalLoading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="w-6 h-6 animate-spin text-gold" />
            </div>
          ) : modalBookings.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground">
              <Calendar className="w-10 h-10 mx-auto mb-3 opacity-40" />
              <p className="text-sm">
                {language === "fr" ? "Aucun rendez-vous trouvé." : "No appointments found."}
              </p>
            </div>
          ) : (
            <div className="space-y-3 pt-2">
              {modalBookings.map((booking) => (
                <div key={booking.id} className="border rounded-lg p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium text-sm">
                          {booking.booking_date} — {booking.booking_time}
                        </span>
                        <Badge className={`text-xs ${getStatusColor(booking.status)}`}>
                          {booking.status}
                        </Badge>
                        {!booking.deposit_paid && (
                          <Badge variant="outline" className="text-xs text-yellow-600 border-yellow-500">
                            {language === "fr" ? "Dépôt non payé" : "Unpaid deposit"}
                          </Badge>
                        )}
                      </div>
                      <p className="font-semibold text-sm truncate">{booking.client_name}</p>
                      <p className="text-xs text-muted-foreground truncate">{booking.service_name}</p>
                      <div className="flex flex-col gap-0.5 pt-1">
                        {booking.client_email && (
                          <span className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Mail className="w-3 h-3" /> {booking.client_email}
                          </span>
                        )}
                        {booking.client_phone && (
                          <span className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Phone className="w-3 h-3" /> {booking.client_phone}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Delete */}
                    <div className="shrink-0">
                      {confirmDeleteId === booking.id ? (
                        <div className="flex flex-col gap-1 items-end">
                          <p className="text-xs text-destructive font-medium">
                            {language === "fr" ? "Confirmer ?" : "Confirm?"}
                          </p>
                          <div className="flex gap-1">
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 text-xs px-2"
                              onClick={() => setConfirmDeleteId(null)}
                              disabled={deletingId === booking.id}
                            >
                              {language === "fr" ? "Non" : "No"}
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              className="h-7 text-xs px-2"
                              onClick={() => handleDelete(booking.id)}
                              disabled={deletingId === booking.id}
                            >
                              {deletingId === booking.id ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                language === "fr" ? "Oui" : "Yes"
                              )}
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                          onClick={() => setConfirmDeleteId(booking.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Today's Bookings */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="font-serif">
              {language === "fr" ? "Rendez-vous d'aujourd'hui" : "Today's Appointments"}
            </CardTitle>
            <CardDescription>
              {new Date().toLocaleDateString(language === "fr" ? "fr-CA" : "en-CA", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </CardDescription>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/admin/calendar">
              {t("admin.calendar")}
              <ChevronRight className="w-4 h-4 ml-2" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {todayBookings.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Calendar className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>
                {language === "fr"
                  ? "Aucun rendez-vous prévu aujourd'hui"
                  : "No appointments scheduled for today"}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {todayBookings.map((booking) => (
                <div
                  key={booking.id}
                  className="flex items-center justify-between p-4 border rounded-lg"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{booking.booking_time}</span>
                      <Badge className={getStatusColor(booking.status)}>{booking.status}</Badge>
                      {!booking.deposit_paid && (
                        <Badge variant="outline" className="text-yellow-600 border-yellow-600">
                          {language === "fr" ? "Dépôt non payé" : "Unpaid deposit"}
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm">{booking.client_name}</p>
                    <p className="text-sm text-muted-foreground">{booking.service_name}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {booking.status === "confirmed" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleStatusUpdate(booking.id, "completed")}
                        disabled={updatingId === booking.id}
                      >
                        {updatingId === booking.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Check className="w-4 h-4" />
                        )}
                      </Button>
                    )}
                    {booking.status === "pending" && (
                      <>
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-green-600"
                          onClick={() => handleStatusUpdate(booking.id, "confirmed")}
                          disabled={updatingId === booking.id}
                        >
                          {updatingId === booking.id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Check className="w-4 h-4" />
                          )}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-red-600"
                          onClick={() => handleStatusUpdate(booking.id, "cancelled")}
                          disabled={updatingId === booking.id}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Links */}
      <div className="grid gap-4 md:grid-cols-3">
        <Link href="/admin/calendar">
          <Card className="hover:border-gold transition-colors cursor-pointer h-full">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-gold/20 flex items-center justify-center">
                <Calendar className="w-6 h-6 text-gold" />
              </div>
              <div>
                <h3 className="font-medium">{t("admin.calendar")}</h3>
                <p className="text-sm text-muted-foreground">
                  {language === "fr" ? "Voir tous les rendez-vous" : "View all appointments"}
                </p>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/admin/clients">
          <Card className="hover:border-gold transition-colors cursor-pointer h-full">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-gold/20 flex items-center justify-center">
                <Users className="w-6 h-6 text-gold" />
              </div>
              <div>
                <h3 className="font-medium">{t("admin.clients")}</h3>
                <p className="text-sm text-muted-foreground">
                  {language === "fr" ? "Gérer les clients" : "Manage clients"}
                </p>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/admin/registrations">
          <Card className="hover:border-gold transition-colors cursor-pointer h-full">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-gold/20 flex items-center justify-center">
                <Crown className="w-6 h-6 text-gold" />
              </div>
              <div>
                <h3 className="font-medium">{t("academy.title")}</h3>
                <p className="text-sm text-muted-foreground">
                  {language === "fr" ? "Inscriptions aux formations" : "Training registrations"}
                </p>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>
    </div>

    {/* Manual booking creation dialog */}
    {_isSuperAdmin && (
      <CreateBookingDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onSuccess={loadData}
      />
    )}
    </>
  )
}
