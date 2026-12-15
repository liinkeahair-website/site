"use client"

import { useState } from "react"
import { useLanguage } from "@/lib/i18n"
import { createInaugurationCheckoutSession } from "@/app/actions/stripe"
import { getAvailableTimeSlots } from "@/app/actions/booking"
import {
  Flame, Sparkles, ArrowRight, Loader2, X, ChevronLeft, ChevronRight, Clock, User, Mail, Phone, Calendar,
} from "lucide-react"
import { localDateStr } from "@/lib/date"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"

type Step = "info" | "datetime" | "confirm"

interface FormData {
  firstName: string
  lastName: string
  email: string
  phone: string
  service: string
}

const SERVICES_FR = [
  "Locks / Dreadlocks",
  "Retwist",
  "Début de Dreads",
  "Soin capillaire",
  "Autre / Not sure yet",
]

// Generate dates starting from tomorrow, next 30 days
function getAvailableDates() {
  const dates: Date[] = []
  const start = new Date("2026-06-10")
  for (let i = 0; i <= 60; i++) {
    const d = new Date(start)
    d.setDate(start.getDate() + i)
    const day = d.getDay()
    if (day !== 0 && day !== 1) dates.push(d) // skip Sunday (0) and Monday (1)
  }
  return dates
}

function formatDate(d: Date, lang: string) {
  return d.toLocaleDateString(lang === "fr" ? "fr-CA" : "en-CA", {
    weekday: "short", month: "short", day: "numeric",
  })
}

// localDateStr keeps the selected day in Montreal local time.
// toISOString().split("T")[0] would convert to UTC and risk booking the wrong day.
function toISO(d: Date) {
  return localDateStr(d)
}

export function InaugurationBanner() {
  const { language } = useLanguage()
  const [modalOpen, setModalOpen] = useState(false)
  const [step, setStep] = useState<Step>("info")

  // Form state
  const [form, setForm] = useState<FormData>({ firstName: "", lastName: "", email: "", phone: "", service: "" })
  const [formError, setFormError] = useState<string | null>(null)

  // Date/time state
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [selectedTime, setSelectedTime] = useState<string | null>(null)
  const [timeSlots, setTimeSlots] = useState<string[]>([])
  const [loadingSlots, setLoadingSlots] = useState(false)
  const [weekOffset, setWeekOffset] = useState(0)

  // Checkout state
  const [submitting, setSubmitting] = useState(false)
  const [checkoutError, setCheckoutError] = useState<string | null>(null)

  const availableDates = getAvailableDates()

  // Show 7 dates at a time, paginated by weekOffset
  const visibleDates = availableDates.slice(weekOffset * 7, weekOffset * 7 + 7)
  const canPrevWeek = weekOffset > 0
  const canNextWeek = (weekOffset + 1) * 7 < availableDates.length

  async function handleDateSelect(date: Date) {
    setSelectedDate(date)
    setSelectedTime(null)
    setLoadingSlots(true)
    // Use Waka's seeded UUID — the inauguration banner is a promo for her services
    const slots = await getAvailableTimeSlots(toISO(date), "00000000-0000-0000-0000-000000000001").catch(() => {
      setFormError(language === 'fr' ? 'Disponibilités inaccessibles. Appelez le 514 909-1658.' : 'Schedule unavailable. Call 514 909-1658.')
      return []
    })
    setTimeSlots(slots)
    setLoadingSlots(false)
  }

  function validateInfo() {
    if (!form.firstName.trim()) return language === "fr" ? "Le prénom est requis." : "First name is required."
    if (!form.email.trim() || !form.email.includes("@")) return language === "fr" ? "Courriel invalide." : "Invalid email."
    if (!form.phone.trim()) return language === "fr" ? "Le téléphone est requis." : "Phone is required."
    if (!form.service) return language === "fr" ? "Choisissez un service." : "Choose a service."
    return null
  }

  function handleNextFromInfo() {
    const err = validateInfo()
    if (err) { setFormError(err); return }
    setFormError(null)
    setStep("datetime")
  }

  function handleNextFromDatetime() {
    if (!selectedDate || !selectedTime) {
      setFormError(language === "fr" ? "Choisissez une date et une heure." : "Choose a date and time.")
      return
    }
    setFormError(null)
    setStep("confirm")
  }

  async function handleCheckout() {
    if (!selectedDate || !selectedTime) return
    setSubmitting(true)
    setCheckoutError(null)
    const result = await createInaugurationCheckoutSession({
      returnUrl: window.location.origin,
      email: form.email,
      firstName: form.firstName,
      lastName: form.lastName,
      phone: form.phone,
      service: form.service,
      bookingDate: toISO(selectedDate),
      bookingTime: selectedTime,
    })
    if ("url" in result && result.url) {
      window.location.href = result.url
    } else {
      setCheckoutError(language === "fr" ? "Erreur lors de la redirection. Réessayez." : "Redirect error. Please try again.")
      setSubmitting(false)
    }
  }

  function openModal() {
    setStep("info")
    setFormError(null)
    setCheckoutError(null)
    setSelectedDate(null)
    setSelectedTime(null)
    setWeekOffset(0)
    setModalOpen(true)
  }

  return (
    <>
      {/* ── Banner section ── */}
      <section id="inauguration" className="bg-[#0a0a0a] overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">

            {/* Flyer */}
            <div className="relative flex justify-center lg:justify-end order-2 lg:order-1">
              <div className="relative w-64 sm:w-72 lg:w-80 xl:w-96">
                <div className="absolute -inset-4 bg-[#c9a84c]/20 blur-2xl rounded-full" />
                <img
                  src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/original-72DF44ED-9723-4611-AEFB-BCC0F578ACC8-Ji567m56rJQirH1kP5I5qXPGp23aoG.jpeg"
                  alt="Inauguration Officielle Liinkea Hair — 24 et 25 mai 2026"
                  className="relative w-full shadow-2xl shadow-[#c9a84c]/30 rounded-sm"
                />
              </div>
            </div>

            {/* Copy */}
            <div className="order-1 lg:order-2 space-y-7">
              <div className="inline-flex items-center gap-2 bg-[#c9a84c]/15 border border-[#c9a84c]/40 px-4 py-1.5">
                <Flame className="h-4 w-4 text-[#c9a84c]" />
                <span className="text-[#c9a84c] text-xs tracking-[0.25em] uppercase font-medium">
                  {language === "fr" ? "Offre d'inauguration — 24 et 25 mai" : "Inauguration offer — May 24 & 25"}
                </span>
                <Flame className="h-4 w-4 text-[#c9a84c]" />
              </div>

              <div>
                <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-light text-white leading-[1.1] text-balance">
                  {language === "fr"
                    ? <>{`Plan annuel `}<span className="italic text-[#c9a84c]">exclusif</span></>
                    : <>{`Exclusive `}<span className="italic text-[#c9a84c]">annual plan</span></>}
                </h2>
                <p className="text-white/60 mt-4 text-base lg:text-lg leading-relaxed max-w-md">
                  {language === "fr"
                    ? "Pour célébrer notre inauguration officielle, profitez d'un tarif exceptionnel sur notre plan annuel dreads. Offre valide les 24 et 25 mai uniquement."
                    : "To celebrate our official inauguration, enjoy a special rate on our annual locs plan. Offer valid May 24 & 25 only."}
                </p>
              </div>

              {/* Pricing */}
              <div className="flex items-end gap-6 py-6 border-t border-b border-white/10">
                <div className="space-y-1">
                  <p className="text-white/40 text-xs tracking-widest uppercase">
                    {language === "fr" ? "Aujourd'hui seulement" : "Today only"}
                  </p>
                  <div className="flex items-baseline gap-1">
                    <span className="text-[#c9a84c] font-serif text-6xl font-light">40</span>
                    <span className="text-[#c9a84c] text-2xl">$</span>
                    <span className="text-white/50 text-sm ml-1">
                      {language === "fr" ? "/ 1er mois" : "/ 1st month"}
                    </span>
                  </div>
                </div>
                <div className="space-y-1 pb-1">
                  <p className="text-white/40 text-xs tracking-widest uppercase">
                    {language === "fr" ? "Ensuite" : "Then"}
                  </p>
                  <div className="flex items-baseline gap-1">
                    <span className="text-white/70 font-serif text-3xl font-light line-through">75</span>
                    <span className="text-white/50 text-lg">$</span>
                    <span className="text-white/40 text-sm ml-1">
                      {language === "fr" ? "/ mois" : "/ month"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Perks */}
              <ul className="space-y-2">
                {(language === "fr" ? [
                  "Priorité absolue pour les prises de rendez-vous",
                  "Remises exclusives membres tout au long de l'année",
                  "Accès VIP aux offres spéciales du salon",
                  "Des dreads en santé tout l'année",
                ] : [
                  "Absolute priority for appointment booking",
                  "Exclusive member discounts all year long",
                  "VIP access to special salon offers",
                  "Healthy locs all year round",
                ]).map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-white/70 text-sm">
                    <Sparkles className="h-3.5 w-3.5 text-[#c9a84c] shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>

              <Button
                onClick={openModal}
                className="bg-[#c9a84c] hover:bg-[#b8953f] text-black font-medium text-sm tracking-widest uppercase h-14 px-10 rounded-none w-full sm:w-auto"
              >
                {language === "fr" ? "Souscrire pour 40$ aujourd'hui" : "Subscribe for $40 today"}
                <ArrowRight className="h-4 w-4 ml-3" />
              </Button>

              <p className="text-white/30 text-xs leading-relaxed max-w-sm">
                {language === "fr"
                  ? "Paiement sécurisé via Stripe. 40$ le 1er mois, puis 75$/mois automatiquement."
                  : "Secure payment via Stripe. $40 first month, then $75/month automatically."}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Multi-step modal ── */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="bg-[#111] border-white/10 text-white max-w-xl w-full p-0 overflow-hidden rounded-none">
          <DialogTitle className="sr-only">
            {language === "fr" ? "Souscrire au Plan Annuel" : "Subscribe to Annual Plan"}
          </DialogTitle>

          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
            <div className="flex items-center gap-3">
              {step !== "info" && (
                <button
                  onClick={() => { setFormError(null); setStep(step === "confirm" ? "datetime" : "info") }}
                  className="text-white/50 hover:text-white transition-colors"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
              )}
              <div>
                <p className="text-[#c9a84c] text-xs tracking-widest uppercase">
                  {step === "info" && (language === "fr" ? "Étape 1 / 3 — Vos infos" : "Step 1 / 3 — Your info")}
                  {step === "datetime" && (language === "fr" ? "Étape 2 / 3 — Date & heure" : "Step 2 / 3 — Date & time")}
                  {step === "confirm" && (language === "fr" ? "Étape 3 / 3 — Confirmation" : "Step 3 / 3 — Confirm")}
                </p>
                <p className="text-white font-serif text-lg">
                  {language === "fr" ? "Plan Annuel Liinkea Hair" : "Liinkea Hair Annual Plan"}
                </p>
              </div>
            </div>
            <button onClick={() => setModalOpen(false)} className="text-white/40 hover:text-white transition-colors">
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Step progress bar */}
          <div className="flex h-0.5">
            <div className={`bg-[#c9a84c] transition-all duration-500 ${step === "info" ? "w-1/3" : step === "datetime" ? "w-2/3" : "w-full"}`} />
            <div className="flex-1 bg-white/10" />
          </div>

          <div className="px-6 py-6 space-y-5">

            {/* ── Step 1: Info ── */}
            {step === "info" && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-white/70 text-xs uppercase tracking-widest">
                      {language === "fr" ? "Prénom *" : "First name *"}
                    </Label>
                    <Input
                      value={form.firstName}
                      onChange={e => setForm({ ...form, firstName: e.target.value })}
                      className="bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-none h-11"
                      placeholder="Marie"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-white/70 text-xs uppercase tracking-widest">
                      {language === "fr" ? "Nom" : "Last name"}
                    </Label>
                    <Input
                      value={form.lastName}
                      onChange={e => setForm({ ...form, lastName: e.target.value })}
                      className="bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-none h-11"
                      placeholder="Dupont"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-white/70 text-xs uppercase tracking-widest">
                    {language === "fr" ? "Courriel *" : "Email *"}
                  </Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30" />
                    <Input
                      type="email"
                      value={form.email}
                      onChange={e => setForm({ ...form, email: e.target.value })}
                      className="bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-none h-11 pl-9"
                      placeholder="marie@exemple.com"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-white/70 text-xs uppercase tracking-widest">
                    {language === "fr" ? "Téléphone *" : "Phone *"}
                  </Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30" />
                    <Input
                      type="tel"
                      value={form.phone}
                      onChange={e => setForm({ ...form, phone: e.target.value })}
                      className="bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-none h-11 pl-9"
                      placeholder="514-000-0000"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-white/70 text-xs uppercase tracking-widest">
                    {language === "fr" ? "Service souhaité *" : "Desired service *"}
                  </Label>
                  <div className="grid grid-cols-2 gap-2">
                    {SERVICES_FR.map(s => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setForm({ ...form, service: s })}
                        className={`text-left px-3 py-2.5 text-sm border transition-all rounded-none ${
                          form.service === s
                            ? "border-[#c9a84c] bg-[#c9a84c]/10 text-[#c9a84c]"
                            : "border-white/10 bg-white/5 text-white/60 hover:border-white/30"
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                {formError && <p className="text-red-400 text-sm">{formError}</p>}

                <Button
                  onClick={handleNextFromInfo}
                  className="w-full bg-[#c9a84c] hover:bg-[#b8953f] text-black font-medium uppercase tracking-widest text-xs h-12 rounded-none"
                >
                  {language === "fr" ? "Continuer" : "Continue"}
                  <ChevronRight className="h-4 w-4 ml-2" />
                </Button>
              </>
            )}

            {/* ── Step 2: Date & Time ── */}
            {step === "datetime" && (
              <>
                {/* Date picker */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-white/70 text-xs uppercase tracking-widest flex items-center gap-2">
                      <Calendar className="h-3.5 w-3.5" />
                      {language === "fr" ? "Choisir une date" : "Choose a date"}
                    </p>
                    <div className="flex gap-1">
                      <button
                        onClick={() => setWeekOffset(o => o - 1)}
                        disabled={!canPrevWeek}
                        className="p-1.5 border border-white/10 text-white/50 hover:text-white hover:border-white/30 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => setWeekOffset(o => o + 1)}
                        disabled={!canNextWeek}
                        className="p-1.5 border border-white/10 text-white/50 hover:text-white hover:border-white/30 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                      >
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-7 gap-1">
                    {visibleDates.map(d => {
                      const iso = toISO(d)
                      const isSelected = selectedDate && toISO(selectedDate) === iso
                      return (
                        <button
                          key={iso}
                          onClick={() => handleDateSelect(d)}
                          className={`flex flex-col items-center py-2 px-1 border text-xs transition-all rounded-none ${
                            isSelected
                              ? "border-[#c9a84c] bg-[#c9a84c]/10 text-[#c9a84c]"
                              : "border-white/10 bg-white/5 text-white/60 hover:border-white/30"
                          }`}
                        >
                          <span className="uppercase text-[10px]">
                            {d.toLocaleDateString(language === "fr" ? "fr-CA" : "en-CA", { weekday: "short" })}
                          </span>
                          <span className="font-medium text-sm mt-0.5">{d.getDate()}</span>
                          <span className="text-[10px] opacity-60">
                            {d.toLocaleDateString(language === "fr" ? "fr-CA" : "en-CA", { month: "short" })}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Time picker */}
                {selectedDate && (
                  <div className="space-y-3">
                    <p className="text-white/70 text-xs uppercase tracking-widest flex items-center gap-2">
                      <Clock className="h-3.5 w-3.5" />
                      {language === "fr" ? "Choisir une heure" : "Choose a time"}
                    </p>
                    {loadingSlots ? (
                      <div className="flex justify-center py-4">
                        <Loader2 className="h-5 w-5 animate-spin text-[#c9a84c]" />
                      </div>
                    ) : (
                      <div className="grid grid-cols-4 gap-1.5">
                        {timeSlots.map(slot => (
                          <button
                            key={slot}
                            onClick={() => setSelectedTime(slot)}
                            className={`py-2 text-sm border transition-all rounded-none ${
                              selectedTime === slot
                                ? "border-[#c9a84c] bg-[#c9a84c]/10 text-[#c9a84c]"
                                : "border-white/10 bg-white/5 text-white/60 hover:border-white/30"
                            }`}
                          >
                            {slot}
                          </button>
                        ))}
                        {timeSlots.length === 0 && (
                          <p className="col-span-4 text-white/40 text-sm text-center py-4">
                            {language === "fr" ? "Aucune disponibilité ce jour." : "No availability this day."}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {formError && <p className="text-red-400 text-sm">{formError}</p>}

                <Button
                  onClick={handleNextFromDatetime}
                  disabled={!selectedDate || !selectedTime}
                  className="w-full bg-[#c9a84c] hover:bg-[#b8953f] text-black font-medium uppercase tracking-widest text-xs h-12 rounded-none disabled:opacity-40"
                >
                  {language === "fr" ? "Continuer" : "Continue"}
                  <ChevronRight className="h-4 w-4 ml-2" />
                </Button>
              </>
            )}

            {/* ── Step 3: Confirm & Pay ── */}
            {step === "confirm" && (
              <>
                <div className="space-y-3">
                  <p className="text-white/50 text-xs uppercase tracking-widest">
                    {language === "fr" ? "Récapitulatif" : "Summary"}
                  </p>

                  <div className="bg-white/5 border border-white/10 p-4 space-y-3 text-sm">
                    <div className="flex items-center gap-3 text-white/80">
                      <User className="h-4 w-4 text-[#c9a84c] shrink-0" />
                      <span>{form.firstName} {form.lastName}</span>
                    </div>
                    <div className="flex items-center gap-3 text-white/80">
                      <Mail className="h-4 w-4 text-[#c9a84c] shrink-0" />
                      <span>{form.email}</span>
                    </div>
                    <div className="flex items-center gap-3 text-white/80">
                      <Phone className="h-4 w-4 text-[#c9a84c] shrink-0" />
                      <span>{form.phone}</span>
                    </div>
                    <div className="flex items-center gap-3 text-white/80">
                      <Sparkles className="h-4 w-4 text-[#c9a84c] shrink-0" />
                      <span>{form.service}</span>
                    </div>
                    {selectedDate && selectedTime && (
                      <div className="flex items-center gap-3 text-white/80">
                        <Calendar className="h-4 w-4 text-[#c9a84c] shrink-0" />
                        <span>{formatDate(selectedDate, language)} à {selectedTime}</span>
                      </div>
                    )}
                  </div>

                  {/* Pricing recap */}
                  <div className="bg-[#c9a84c]/10 border border-[#c9a84c]/30 p-4 space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="text-white/60">
                        {language === "fr" ? "1er mois (inaugurale)" : "1st month (inaugural)"}
                      </span>
                      <span className="text-[#c9a84c] font-medium">40,00 $</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-white/60">
                        {language === "fr" ? "Mois suivants (auto)" : "Following months (auto)"}
                      </span>
                      <span className="text-white/60">75,00 $/mois</span>
                    </div>
                    <div className="flex justify-between text-sm border-t border-[#c9a84c]/20 pt-2 mt-2">
                      <span className="text-white font-medium">
                        {language === "fr" ? "Dû aujourd'hui" : "Due today"}
                      </span>
                      <span className="text-[#c9a84c] font-bold text-base">40,00 $</span>
                    </div>
                  </div>

                  <p className="text-white/30 text-xs">
                    {language === "fr"
                      ? "Après le paiement, vous créerez votre mot de passe pour accéder à votre espace client et voir votre rendez-vous."
                      : "After payment, you'll create your password to access your client space and view your appointment."}
                  </p>
                </div>

                {checkoutError && <p className="text-red-400 text-sm">{checkoutError}</p>}

                <Button
                  onClick={handleCheckout}
                  disabled={submitting}
                  className="w-full bg-[#c9a84c] hover:bg-[#b8953f] text-black font-medium uppercase tracking-widest text-xs h-12 rounded-none"
                >
                  {submitting
                    ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />{language === "fr" ? "Redirection..." : "Redirecting..."}</>
                    : <>{language === "fr" ? "Payer 40$ maintenant" : "Pay $40 now"}<ArrowRight className="h-4 w-4 ml-2" /></>
                  }
                </Button>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
