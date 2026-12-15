"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { useLanguage } from "@/lib/i18n"
import { getProfile, signOut } from "@/app/actions/auth"
import { getUserBookings, cancelBooking } from "@/app/actions/booking"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { LoyaltyCard } from "@/components/loyalty-card"
import { 
  Calendar, 
  Clock, 
  Star, 
  Crown, 
  LogOut, 
  Plus,
  Loader2,
  X
} from "lucide-react"
import type { Profile, Booking } from "@/lib/types/database"

export default function DashboardPage() {
  const { t, language } = useLanguage()
  const router = useRouter()
  
  const [profile, setProfile] = useState<Profile | null>(null)
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [cancellingId, setCancellingId] = useState<string | null>(null)

  useEffect(() => {
    async function loadData() {
      try {
        const profileData = await getProfile()
        if (profileData) {
          setProfile(profileData)
        }
        
        const bookingsData = await getUserBookings()
        if (Array.isArray(bookingsData)) {
          setBookings(bookingsData)
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load dashboard")
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  const handleSignOut = async () => {
    await signOut()
    router.push("/")
    router.refresh()
  }

  const handleCancelBooking = async (bookingId: string) => {
    if (!confirm(language === "fr" 
      ? "Êtes-vous sûr de vouloir annuler ce rendez-vous?" 
      : "Are you sure you want to cancel this appointment?")) {
      return
    }
    
    setCancellingId(bookingId)
    const result = await cancelBooking(bookingId)
    
    if (result.success) {
      setBookings(prev => prev.map(b => 
        b.id === bookingId ? { ...b, status: "cancelled" } : b
      ))
    }
    
    setCancellingId(null)
  }

  const upcomingBookings = (bookings || []).filter(
    b => b && b.booking_date && new Date(b.booking_date) >= new Date() && b.status !== "cancelled"
  )
  const pastBookings = (bookings || []).filter(
    b => b && (new Date(b.booking_date) < new Date() || b.status === "cancelled")
  )

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmed":
        return "bg-green-100 text-green-800"
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      case "completed":
        return "bg-blue-100 text-blue-800"
      case "cancelled":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString(language === "fr" ? "fr-CA" : "en-CA", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center pt-20">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <p className="text-red-600 mb-4">{error}</p>
            <Button onClick={() => window.location.reload()}>
              {language === "fr" ? "Recharger" : "Reload"}
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center pt-20">
        <Loader2 className="w-8 h-8 animate-spin text-gold" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background pt-20 pb-12">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Avatar className="w-16 h-16">
              <AvatarFallback className="bg-gold text-charcoal text-xl">
                {profile?.first_name?.[0] || "U"}{profile?.last_name?.[0] || ""}
              </AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-2xl font-serif font-bold text-charcoal">
                {t("dashboard.welcome")}, {profile?.first_name || "User"}!
              </h1>
              {profile && <details className="text-sm text-muted-foreground"><summary className="cursor-pointer">{language==='fr'?'Identifiant du compte':'Account ID'}</summary><span className="break-all">{profile.id}</span></details>}
              <div className="flex items-center gap-2 mt-1">
                {profile?.is_vip && (
                  <Badge className="bg-gold text-charcoal">
                    <Crown className="w-3 h-3 mr-1" />
                    VIP
                  </Badge>
                )}
                <span className="text-sm text-muted-foreground flex items-center gap-1">
                  <Star className="w-4 h-4" />
                  {profile?.loyalty_points || 0} points
                </span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Button asChild className="bg-charcoal hover:bg-charcoal/90 text-ivory">
              <Link href="/booking">
                <Plus className="w-4 h-4 mr-2" />
                {t("nav.booking")}
              </Link>
            </Button>
            <Button variant="outline" onClick={handleSignOut}>
              <LogOut className="w-4 h-4 mr-2" />
              {t("auth.logout")}
            </Button>
          </div>
        </div>

        {/* Bookings */}
        <Card>
          <CardHeader>
            <CardTitle className="font-serif">{t("dashboard.appointments")}</CardTitle>
            <CardDescription>
              {language === "fr" 
                ? "Gérez vos rendez-vous passés et à venir" 
                : "Manage your past and upcoming appointments"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="upcoming">
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="upcoming">
                  {t("dashboard.upcoming")} ({upcomingBookings.length})
                </TabsTrigger>
                <TabsTrigger value="past">
                  {t("dashboard.past")} ({pastBookings.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="upcoming" className="space-y-4">
                {upcomingBookings.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Calendar className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>
                      {language === "fr" 
                        ? "Aucun rendez-vous à venir" 
                        : "No upcoming appointments"}
                    </p>
                    <Button asChild className="mt-4">
                      <Link href="/booking">
                        {language === "fr" ? "Réserver maintenant" : "Book now"}
                      </Link>
                    </Button>
                  </div>
                ) : (
                  upcomingBookings.map(booking => (
                    <Card key={booking.id}>
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <h3 className="font-medium">{booking.service_name}</h3>
                              <Badge className={getStatusColor(booking.status)}>
                                {booking.status}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Calendar className="w-4 h-4" />
                                {formatDate(booking.booking_date)}
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock className="w-4 h-4" />
                                {booking.booking_time}
                              </span>
                            </div>
                            {booking.deposit_paid && (
                              <p className="text-sm text-green-600">
                                {language === "fr" ? "Dépôt payé" : "Deposit paid"}: ${((booking.deposit_amount ?? 2500) / 100).toFixed(2)}
                              </p>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold">
                              ${(booking.service_price / 100).toFixed(2)}
                            </span>
                            {booking.status === "pending" && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleCancelBooking(booking.id)}
                                disabled={cancellingId === booking.id}
                              >
                                {cancellingId === booking.id ? (
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                  <X className="w-4 h-4" />
                                )}
                              </Button>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </TabsContent>

              <TabsContent value="past" className="space-y-4">
                {pastBookings.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Clock className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>
                      {language === "fr" 
                        ? "Aucun rendez-vous passé" 
                        : "No past appointments"}
                    </p>
                  </div>
                ) : (
                  pastBookings.map(booking => (
                    <Card key={booking.id} className="opacity-75">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <h3 className="font-medium">{booking.service_name}</h3>
                              <Badge className={getStatusColor(booking.status)}>
                                {booking.status}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Calendar className="w-4 h-4" />
                                {formatDate(booking.booking_date)}
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock className="w-4 h-4" />
                                {booking.booking_time}
                              </span>
                            </div>
                          </div>
                          <span className="font-semibold">
                            ${(booking.service_price / 100).toFixed(2)}
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Loyalty Program */}
        <LoyaltyCard points={profile?.loyalty_points ?? 0} />

        {/* VIP Section */}
        {!profile?.is_vip && (
          <Card className="mt-6 bg-gradient-to-r from-charcoal to-charcoal/90 text-ivory">
            <CardContent className="p-6 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-gold/20 flex items-center justify-center">
                  <Crown className="w-6 h-6 text-gold" />
                </div>
                <div>
                  <h3 className="font-serif font-semibold text-lg">{t("vip.join")}</h3>
                  <p className="text-ivory/70 text-sm">
                    {language === "fr" 
                      ? "Accédez à des avantages exclusifs" 
                      : "Access exclusive benefits"}
                  </p>
                </div>
              </div>
              <Button asChild className="bg-gold text-charcoal hover:bg-gold/90">
                <Link href="/vip">
                  {language === "fr" ? "En savoir plus" : "Learn more"}
                </Link>
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
