"use client"

import { useState, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import {authClient} from '@/lib/auth-client'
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


  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const {error}=await authClient.signIn.email({email:email.trim(),password})
      if(error){setError(t(error.status===429?'auth.error.rateLimit':'auth.error.invalid'));return}
    }catch{setError(t('auth.error.generic'));return}finally{setLoading(false)}
    // Route through /portal so super admins (who can access both the admin and
    // staff dashboards) are asked which one to open. Staff and regular users
    // are auto-forwarded by /portal to their correct destination.
    router.push(`/portal?redirect=${encodeURIComponent(redirect)}`)
    router.refresh()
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

              </AlertDescription>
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
        <Link href="/auth/setup" className="mt-4 block text-center text-sm underline underline-offset-4">
          {language === 'fr' ? 'Utiliser un code d’activation' : 'Use a setup code'}
        </Link>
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
