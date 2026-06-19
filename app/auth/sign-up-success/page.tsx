"use client"

import Link from "next/link"
import { useLanguage } from "@/lib/i18n"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Scissors, CheckCircle, Mail } from "lucide-react"

export default function SignUpSuccessPage() {
  const { language } = useLanguage()

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <Card className="w-full max-w-md text-center">
        <CardHeader>
          <div className="flex justify-center mb-4">
            <div className="flex items-center gap-2">
              <Scissors className="h-8 w-8 text-gold" />
              <span className="text-2xl font-serif font-bold text-charcoal">Liinkea Hair</span>
            </div>
          </div>
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
              <CheckCircle className="w-10 h-10 text-green-600" />
            </div>
          </div>
          <CardTitle className="text-2xl font-serif">
            {language === "fr" ? "Inscription Réussie!" : "Sign Up Successful!"}
          </CardTitle>
          <CardDescription className="text-base">
            {language === "fr" 
              ? "Vérifiez votre boîte de réception pour confirmer votre compte." 
              : "Check your inbox to confirm your account."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-center gap-2 text-muted-foreground">
            <Mail className="w-5 h-5" />
            <span className="text-sm">
              {language === "fr" 
                ? "Un courriel de confirmation vous a été envoyé" 
                : "A confirmation email has been sent to you"}
            </span>
          </div>
          
          <Button asChild className="w-full bg-charcoal hover:bg-charcoal/90 text-ivory">
            <Link href="/auth/login">
              {language === "fr" ? "Retour à la connexion" : "Back to login"}
            </Link>
          </Button>
          
          <Button asChild variant="outline" className="w-full">
            <Link href="/">
              {language === "fr" ? "Retour à l'accueil" : "Back to home"}
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
