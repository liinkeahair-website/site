"use client"

import { useEffect, useState, Suspense } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import Link from "next/link"
import { useLanguage } from "@/lib/i18n"
import { createClient } from "@/lib/supabase/client"
import { getCheckoutSession } from "@/app/actions/stripe"
import {
  updateBookingDepositStatus,
  createAccountFromBooking,
} from "@/app/actions/booking"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  CheckCircle,
  Calendar,
  Clock,
  Scissors,
  Loader2,
  Sparkles,
} from "lucide-react"

function BookingSuccessContent() {
  const { language } = useLanguage()
  const router = useRouter()
  const searchParams = useSearchParams()
  const sessionId = searchParams.get("session_id")
  const bookingId = searchParams.get("booking_id")

  const [loading, setLoading] = useState(true)
  const [paymentSuccess, setPaymentSuccess] = useState(false)

  // Account creation state
  const [needsAccount, setNeedsAccount] = useState(false)
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [accountSubmitting, setAccountSubmitting] = useState(false)
  const [accountError, setAccountError] = useState<string | null>(null)
  const [accountCreated, setAccountCreated] = useState(false)

  useEffect(() => {
    async function verifyPayment() {
      if (!sessionId || !bookingId) {
        setLoading(false)
        return
      }

      const session = await getCheckoutSession(sessionId)

      if (
        "paymentStatus" in session &&
        session.paymentStatus === "paid" &&
        session.paymentIntentId
      ) {
        await updateBookingDepositStatus(bookingId, session.paymentIntentId)
        setPaymentSuccess(true)
      }

      // Decide whether to ask for a password: only if the user is not signed in.
      const supabase = createClient()
      if (supabase) {
        const {
          data: { user },
        } = await supabase.auth.getUser()
        setNeedsAccount(!user)
      }

      setLoading(false)
    }

    verifyPayment()
  }, [sessionId, bookingId])

  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault()
    setAccountError(null)

    if (password.length < 6) {
      setAccountError(
        language === "fr"
          ? "Mot de passe trop court (minimum 6 caractères)"
          : "Password too short (minimum 6 characters)",
      )
      return
    }
    if (password !== confirmPassword) {
      setAccountError(
        language === "fr"
          ? "Les mots de passe ne correspondent pas"
          : "Passwords don't match",
      )
      return
    }
    if (!bookingId) return

    setAccountSubmitting(true)
    const result = await createAccountFromBooking({ bookingId, password })
    setAccountSubmitting(false)

    if ("error" in result && result.error) {
      setAccountError(result.error)
      return
    }

    setAccountCreated(true)
    setNeedsAccount(false)
    // Refresh so the cookie-bound session is picked up everywhere
    router.refresh()
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-gold" />
      </div>
    )
  }

  // ---------- Step 6: Create your account ----------
  if (needsAccount) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4 pt-20 pb-12">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
                <CheckCircle className="w-10 h-10 text-green-600" />
              </div>
            </div>
            <CardTitle className="text-2xl font-serif">
              {language === "fr"
                ? "Dépôt reçu — créez votre compte"
                : "Deposit received — create your account"}
            </CardTitle>
            <CardDescription className="text-base">
              {language === "fr"
                ? "Choisissez un mot de passe pour suivre vos rendez-vous et accumuler des points fidélité."
                : "Choose a password to track your appointments and earn loyalty points."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="bg-gold/10 border border-gold/30 rounded-lg p-3 mb-4 flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-gold mt-0.5 shrink-0" />
              <p className="text-sm">
                {language === "fr"
                  ? "Bonus d'inscription : 100 points fidélité offerts."
                  : "Signup bonus: 100 loyalty points on us."}
              </p>
            </div>

            <form onSubmit={handleCreateAccount} className="space-y-4">
              {accountError && (
                <Alert variant="destructive">
                  <AlertDescription>{accountError}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <Label htmlFor="password">
                  {language === "fr" ? "Mot de passe" : "Password"}
                </Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  autoComplete="new-password"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">
                  {language === "fr"
                    ? "Confirmer le mot de passe"
                    : "Confirm password"}
                </Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  minLength={6}
                  autoComplete="new-password"
                />
              </div>

              <Button
                type="submit"
                className="w-full bg-charcoal hover:bg-charcoal/90 text-ivory"
                disabled={accountSubmitting}
              >
                {accountSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {language === "fr" ? "Création..." : "Creating..."}
                  </>
                ) : language === "fr" ? (
                  "Créer mon compte"
                ) : (
                  "Create my account"
                )}
              </Button>

              <button
                type="button"
                onClick={() => setNeedsAccount(false)}
                className="w-full text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                {language === "fr"
                  ? "Continuer sans créer de compte"
                  : "Continue without creating an account"}
              </button>
            </form>
          </CardContent>
        </Card>
      </div>
    )
  }

  // ---------- Confirmation screen ----------
  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 pt-20">
      <Card className="w-full max-w-md text-center">
        <CardHeader>
          <div className="flex justify-center mb-4">
            <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center">
              <CheckCircle className="w-12 h-12 text-green-600" />
            </div>
          </div>
          <CardTitle className="text-2xl font-serif">
            {language === "fr" ? "Réservation Confirmée!" : "Booking Confirmed!"}
          </CardTitle>
          <CardDescription className="text-base">
            {paymentSuccess
              ? language === "fr"
                ? "Votre dépôt a été reçu et votre rendez-vous est confirmé."
                : "Your deposit has been received and your appointment is confirmed."
              : language === "fr"
                ? "Votre demande de rendez-vous a été enregistrée."
                : "Your appointment request has been registered."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {accountCreated && (
            <div className="bg-gold/10 border border-gold/30 rounded-lg p-3 text-sm text-left flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-gold mt-0.5 shrink-0" />
              <p>
                {language === "fr"
                  ? "Compte créé avec succès. 100 points fidélité ajoutés à votre solde."
                  : "Account created. 100 loyalty points added to your balance."}
              </p>
            </div>
          )}

          <div className="bg-muted/50 p-4 rounded-lg space-y-3">
            <div className="flex items-center gap-3 text-sm">
              <Scissors className="w-5 h-5 text-gold" />
              <span>
                {language === "fr"
                  ? "Un courriel de confirmation vous a été envoyé"
                  : "A confirmation email has been sent to you"}
              </span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Calendar className="w-5 h-5 text-gold" />
              <span>
                {language === "fr"
                  ? "Vous recevrez un rappel 24h avant votre rendez-vous"
                  : "You will receive a reminder 24h before your appointment"}
              </span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Clock className="w-5 h-5 text-gold" />
              <span>
                {language === "fr"
                  ? "Veuillez arriver 10 minutes avant l'heure prévue"
                  : "Please arrive 10 minutes before the scheduled time"}
              </span>
            </div>
          </div>

          <div className="space-y-3">
            <Button
              asChild
              className="w-full bg-charcoal hover:bg-charcoal/90 text-ivory"
            >
              <Link href="/dashboard">
                {language === "fr"
                  ? "Voir mes rendez-vous"
                  : "View my appointments"}
              </Link>
            </Button>

            <Button asChild variant="outline" className="w-full">
              <Link href="/">
                {language === "fr" ? "Retour à l'accueil" : "Back to home"}
              </Link>
            </Button>
          </div>

          <p className="text-xs text-muted-foreground">
            {language === "fr"
              ? "Pour toute modification ou annulation, veuillez nous contacter au moins 24h à l'avance."
              : "For any modification or cancellation, please contact us at least 24h in advance."}
          </p>
        </CardContent>
      </Card>
    </div>
  )
}

export default function BookingSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-gold" />
        </div>
      }
    >
      <BookingSuccessContent />
    </Suspense>
  )
}
