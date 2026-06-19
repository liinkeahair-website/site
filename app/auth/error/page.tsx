"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { useLanguage } from "@/lib/i18n"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Scissors, AlertCircle } from "lucide-react"
import { Suspense } from "react"

function AuthErrorContent() {
  const { language } = useLanguage()
  const searchParams = useSearchParams()
  const error = searchParams.get("error") || "unknown_error"

  const getErrorMessage = () => {
    switch (error) {
      case "access_denied":
        return language === "fr" ? "Accès refusé" : "Access denied"
      case "invalid_request":
        return language === "fr" ? "Requête invalide" : "Invalid request"
      case "email_not_confirmed":
        return language === "fr" ? "Veuillez confirmer votre courriel" : "Please confirm your email"
      default:
        return language === "fr" ? "Une erreur est survenue" : "An error occurred"
    }
  }

  return (
    <Card className="w-full max-w-md text-center">
      <CardHeader>
        <div className="flex justify-center mb-4">
          <div className="flex items-center gap-2">
            <Scissors className="h-8 w-8 text-gold" />
            <span className="text-2xl font-serif font-bold text-charcoal">Liinkea Hair</span>
          </div>
        </div>
        <div className="flex justify-center mb-4">
          <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center">
            <AlertCircle className="w-10 h-10 text-red-600" />
          </div>
        </div>
        <CardTitle className="text-2xl font-serif">
          {language === "fr" ? "Erreur d'Authentification" : "Authentication Error"}
        </CardTitle>
        <CardDescription className="text-base">
          {getErrorMessage()}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button asChild className="w-full bg-charcoal hover:bg-charcoal/90 text-ivory">
          <Link href="/auth/login">
            {language === "fr" ? "Réessayer" : "Try again"}
          </Link>
        </Button>
        
        <Button asChild variant="outline" className="w-full">
          <Link href="/">
            {language === "fr" ? "Retour à l'accueil" : "Back to home"}
          </Link>
        </Button>
      </CardContent>
    </Card>
  )
}

export default function AuthErrorPage() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <Suspense fallback={
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <div className="flex justify-center mb-4">
              <div className="flex items-center gap-2">
                <Scissors className="h-8 w-8 text-gold" />
                <span className="text-2xl font-serif font-bold text-charcoal">Liinkea Hair</span>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="animate-pulse">Loading...</div>
          </CardContent>
        </Card>
      }>
        <AuthErrorContent />
      </Suspense>
    </div>
  )
}
