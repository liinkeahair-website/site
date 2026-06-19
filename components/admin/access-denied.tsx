"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { useLanguage } from "@/lib/i18n"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ShieldAlert } from "lucide-react"

export function AccessDenied() {
  const { language } = useLanguage()
  const router = useRouter()

  const handleSignOut = async () => {
    const supabase = createClient()
    if (supabase) {
      await supabase.auth.signOut()
    }
    router.push("/auth/login?redirect=/admin")
    router.refresh()
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 w-12 h-12 bg-destructive/10 rounded-full flex items-center justify-center">
            <ShieldAlert className="w-6 h-6 text-destructive" />
          </div>
          <CardTitle className="font-serif">
            {language === "fr" ? "Accès refusé" : "Access denied"}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-center">
          <p className="text-sm text-muted-foreground">
            {language === "fr"
              ? "Vous n'avez pas les autorisations nécessaires pour accéder à cette section."
              : "You don't have permission to access this section."}
          </p>
          <div className="flex flex-col gap-2">
            <Button
              onClick={handleSignOut}
              className="w-full bg-charcoal hover:bg-charcoal/90 text-ivory"
            >
              {language === "fr" ? "Se connecter avec un autre compte" : "Sign in with another account"}
            </Button>
            <Button asChild variant="ghost" className="w-full">
              <Link href="/">{language === "fr" ? "Retour à l'accueil" : "Back to home"}</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
