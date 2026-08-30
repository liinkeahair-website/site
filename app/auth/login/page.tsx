"use client"

import { useState, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"
import { useLanguage } from "@/lib/i18n"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Scissors, Loader2 } from "lucide-react"

function LoginForm() {
  const { t, language } = useLanguage()
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirect = searchParams.get("redirect") || "/dashboard"
  
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [needsConfirmation, setNeedsConfirmation] = useState(false)
  const [info, setInfo] = useState<string | null>(null)
  const [resending, setResending] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setInfo(null)
    setNeedsConfirmation(false)

    const supabase = createClient()
    if (!supabase) {
      setError(t("auth.error.notConfigured"))
      setLoading(false)
      return
    }

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      })

      if (error) {
        // Surface the specific cause instead of collapsing everything into
        // "invalid credentials" — this is what makes per-user login issues
        // (e.g. unconfirmed email) diagnosable.
        const msg = (error.message || "").toLowerCase()
        const code = (error as { code?: string }).code || ""

        if (msg.includes("email not confirmed") || code === "email_not_confirmed") {
          setNeedsConfirmation(true)
          setError(t("auth.error.unconfirmed"))
        } else if (error.status === 429 || code === "over_request_rate_limit") {
          setError(t("auth.error.rateLimit"))
        } else if (
          msg.includes("invalid login credentials") ||
          msg.includes("invalid email or password") ||
          code === "invalid_credentials"
        ) {
          setError(t("auth.error.invalid"))
        } else {
          // Unknown Supabase error shape — show the raw message on screen
          // (not just the console) so it's diagnosable without DevTools access.
          console.log("[v0] Login error:", error.status, code, error.message)
          setError(`${t("auth.error.generic")} (${error.status ?? "?"}: ${error.message || code || "unknown"})`)
        }
        setLoading(false)
        return
      }

      // Route through /portal so super admins (who can access both the admin
      // and staff dashboards) are asked which one to open. Staff and regular
      // users are auto-forwarded by /portal to their correct destination.
      router.push(`/portal?redirect=${encodeURIComponent(redirect)}`)
      router.refresh()
    } catch (err) {
      // A thrown exception here (not a returned {error}) almost always means
      // the request never reached Supabase — e.g. wrong/misconfigured
      // NEXT_PUBLIC_SUPABASE_URL, an expired anon key, or a network/CORS
      // failure. Surface the raw message so it's diagnosable without DevTools.
      const msg = err instanceof Error ? err.message : String(err)
      console.log("[v0] Login exception:", msg)
      setError(`${t("auth.error.generic")} — ${msg}`)
      setLoading(false)
    }
  }

  const handleResendConfirmation = async () => {
    setResending(true)
    setInfo(null)
    setError(null)

    const supabase = createClient()
    if (!supabase) {
      setError(t("auth.error.notConfigured"))
      setResending(false)
      return
    }

    const { error } = await supabase.auth.resend({
      type: "signup",
      email: email.trim().toLowerCase(),
    })

    if (error) {
      if (error.status === 429) {
        setError(t("auth.error.rateLimit"))
      } else {
        console.log("[v0] Resend confirmation error:", error.status, error.message)
        setError(t("auth.error.generic"))
      }
    } else {
      setNeedsConfirmation(false)
      setInfo(t("auth.confirmationSent"))
    }
    setResending(false)
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="text-center">
        <div className="flex justify-center mb-4">
          <div className="flex items-center gap-2">
            <Scissors className="h-8 w-8 text-gold" />
            <span className="text-2xl font-serif font-bold text-charcoal">Liinkea Hair</span>
          </div>
        </div>
        <CardTitle className="text-2xl font-serif">{t("auth.login")}</CardTitle>
        <CardDescription>
          {language === "fr" 
            ? "Connectez-vous à votre compte" 
            : "Sign in to your account"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleLogin} className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>
                {error}
                {needsConfirmation && (
                  <Button
                    type="button"
                    variant="link"
                    className="h-auto p-0 mt-2 block text-left underline"
                    onClick={handleResendConfirmation}
                    disabled={resending}
                  >
                    {resending ? (
                      <span className="flex items-center">
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        {t("common.loading")}
                      </span>
                    ) : (
                      t("auth.resendConfirmation")
                    )}
                  </Button>
                )}
              </AlertDescription>
            </Alert>
          )}

          {info && (
            <Alert>
              <AlertDescription>{info}</AlertDescription>
            </Alert>
          )}
          
          <div className="space-y-2">
            <Label htmlFor="email">{t("auth.email")}</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="email@example.com"
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="password">{t("auth.password")}</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          
          <Button 
            type="submit" 
            className="w-full bg-charcoal hover:bg-charcoal/90 text-ivory"
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {t("common.loading")}
              </>
            ) : (
              t("auth.login")
            )}
          </Button>
        </form>
        
        <div className="mt-6 text-center text-sm">
          <span className="text-muted-foreground">{t("auth.noAccount")} </span>
          <Link href="/auth/sign-up" className="text-gold hover:underline font-medium">
            {t("auth.signup")}
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}

function LoginFallback() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader className="text-center">
        <div className="flex justify-center mb-4">
          <div className="flex items-center gap-2">
            <Scissors className="h-8 w-8 text-gold" />
            <span className="text-2xl font-serif font-bold text-charcoal">Liinkea Hair</span>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      </CardContent>
    </Card>
  )
}

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <Suspense fallback={<LoginFallback />}>
        <LoginForm />
      </Suspense>
    </div>
  )
}
