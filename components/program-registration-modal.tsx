"use client"

import { useState } from "react"
import { useLanguage } from "@/lib/i18n"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { GraduationCap, CheckCircle } from "lucide-react"
import { createProgramRegistration } from "@/app/actions/registration"

interface Program {
  id: string
  name: { en: string; fr: string }
  duration: { en: string; fr: string }
  price: number
  features: { en: string[]; fr: string[] }
}

interface ProgramRegistrationModalProps {
  program: Program
  open: boolean
  onClose: () => void
}

export function ProgramRegistrationModal({ program, open, onClose }: ProgramRegistrationModalProps) {
  const { language } = useLanguage()
  const [step, setStep] = useState<"form" | "success">("form")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    experienceLevel: "",
    message: "",
  })

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const result = await createProgramRegistration({
      programId: program.id,
      programName: program.name[language],
      firstName: formData.firstName,
      lastName: formData.lastName,
      email: formData.email,
      phone: formData.phone,
      experienceLevel: formData.experienceLevel,
      message: formData.message || undefined,
    })

    setLoading(false)

    if (result.error) {
      setError(result.error)
    } else {
      setStep("success")
    }
  }

  function handleClose() {
    setStep("form")
    setFormData({
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      experienceLevel: "",
      message: "",
    })
    setError(null)
    onClose()
  }

  const experienceLevels = [
    { value: "beginner", label: { en: "Beginner - No experience", fr: "Débutant - Aucune expérience" } },
    { value: "some", label: { en: "Some experience", fr: "Un peu d'expérience" } },
    { value: "intermediate", label: { en: "Intermediate", fr: "Intermédiaire" } },
    { value: "advanced", label: { en: "Advanced/Professional", fr: "Avancé/Professionnel" } },
  ]

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        {step === "form" ? (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 font-serif">
                <GraduationCap className="h-5 w-5 text-gold" />
                {language === "fr" ? "Inscription" : "Registration"}
              </DialogTitle>
              <DialogDescription>
                {program.name[language]} - {program.duration[language]}
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">
                    {language === "fr" ? "Prénom" : "First Name"} *
                  </Label>
                  <Input
                    id="firstName"
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">
                    {language === "fr" ? "Nom" : "Last Name"} *
                  </Label>
                  <Input
                    id="lastName"
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">
                  {language === "fr" ? "Courriel" : "Email"} *
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">
                  {language === "fr" ? "Téléphone" : "Phone"} *
                </Label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="experienceLevel">
                  {language === "fr" ? "Niveau d'expérience" : "Experience Level"} *
                </Label>
                <Select
                  value={formData.experienceLevel}
                  onValueChange={(value) => setFormData({ ...formData, experienceLevel: value })}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder={language === "fr" ? "Sélectionner..." : "Select..."} />
                  </SelectTrigger>
                  <SelectContent>
                    {experienceLevels.map((level) => (
                      <SelectItem key={level.value} value={level.value}>
                        {level.label[language]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="message">
                  {language === "fr" ? "Message (optionnel)" : "Message (optional)"}
                </Label>
                <Textarea
                  id="message"
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder={language === "fr" 
                    ? "Parlez-nous de vos objectifs..." 
                    : "Tell us about your goals..."}
                  rows={3}
                />
              </div>

              {error && (
                <div className="p-3 bg-destructive/10 text-destructive rounded-lg text-sm">
                  {error}
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <Button type="button" variant="outline" onClick={handleClose} className="flex-1">
                  {language === "fr" ? "Annuler" : "Cancel"}
                </Button>
                <Button 
                  type="submit" 
                  disabled={loading || !formData.experienceLevel}
                  className="flex-1 bg-charcoal text-ivory"
                >
                  {loading 
                    ? (language === "fr" ? "Envoi..." : "Sending...")
                    : (language === "fr" ? "Envoyer" : "Submit")
                  }
                </Button>
              </div>
            </form>
          </>
        ) : (
          <div className="text-center py-8">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
            <h3 className="text-xl font-serif font-bold mb-2">
              {language === "fr" ? "Inscription envoyée!" : "Registration Submitted!"}
            </h3>
            <p className="text-muted-foreground mb-6">
              {language === "fr" 
                ? "Nous vous contacterons bientôt pour confirmer votre inscription."
                : "We will contact you soon to confirm your registration."}
            </p>
            <Button onClick={handleClose} className="bg-charcoal text-ivory">
              {language === "fr" ? "Fermer" : "Close"}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
