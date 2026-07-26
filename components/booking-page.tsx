"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useLanguage } from "@/lib/i18n"
import { services, categories, type Service, type ServiceCategory } from "@/lib/services"
import {
  createBooking,
  getAvailableTimeSlots,
  getEligibleStaff,
  type BookingFormData,
} from "@/app/actions/booking"
import { createDepositCheckoutSession } from "@/app/actions/stripe"
import { getDepositAmount, getDepositAmountInCents } from "@/lib/deposits"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Calendar } from "@/components/ui/calendar"
import { Separator } from "@/components/ui/separator"
import { localDateStr } from "@/lib/date"
import { loadStripe } from "@stripe/stripe-js"
import { EmbeddedCheckoutProvider, EmbeddedCheckout } from "@stripe/react-stripe-js"
import {
  ChevronLeft,
  ChevronRight,
  Check,
  Loader2,
  User,
} from "lucide-react"
import type { AddOn, Staff } from "@/lib/types/database"
import { createClient } from "@/lib/supabase/client"

const stripePromise = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
  ? loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY)
  : null

// Steps: 1=Service, 2=Stylist, 3=Options, 4=Date&Time, 5=Contact, 6=Payment, 7=Done
type Step = 1 | 2 | 3 | 4 | 5 | 6 | 7

const steps = [
  { id: 1, key: "booking.step1" },
  { id: 2, key: "booking.step1b" },
  { id: 3, key: "booking.step2" },
  { id: 4, key: "booking.step3" },
  { id: 5, key: "booking.step4" },
  { id: 6, key: "booking.step5" },
  { id: 7, key: "booking.step6" },
]

export default function BookingPage() {
  const { t, language } = useLanguage()
  const router = useRouter()

  const [currentStep, setCurrentStep] = useState<Step>(1)
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategory | null>(null)
  const [selectedService, setSelectedService] = useState<Service | null>(null)
  const [eligibleStaff, setEligibleStaff] = useState<Staff[]>([])
  const [loadingStaff, setLoadingStaff] = useState(false)
  const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null)
  const [selectedAddOns, setSelectedAddOns] = useState<AddOn[]>([])
  const [selectedDate, setSelectedDate] = useState<Date | undefined>()
  const [selectedTime, setSelectedTime] = useState<string | null>(null)
  const [availableSlots, setAvailableSlots] = useState<string[]>([])
  const [loadingSlots, setLoadingSlots] = useState(false)
  const [contactInfo, setContactInfo] = useState({
    name: "",
    email: "",
    phone: "",
    notes: "",
  })
  const [clientSecret, setClientSecret] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [userEmailLocked, setUserEmailLocked] = useState(false)

  // Pre-fill contact info from logged-in session
  useEffect(() => {
    const supabase = createClient()
    if (!supabase) return
    supabase.auth.getUser().then(({ data }) => {
      const user = data?.user
      if (!user) return
      const meta = user.user_metadata ?? {}
      const name = meta.full_name || meta.name || `${meta.first_name ?? ""} ${meta.last_name ?? ""}`.trim() || ""
      setContactInfo((prev) => ({
        ...prev,
        email: user.email ?? prev.email,
        name: name || prev.name,
      }))
      if (user.email) setUserEmailLocked(true)
    })
  }, [])

  // Load eligible staff whenever a service is selected
  useEffect(() => {
    if (!selectedService) return
    setLoadingStaff(true)
    getEligibleStaff(selectedService.category).then((staff) => {
      setEligibleStaff(staff)
      // Auto-select if only one stylist
      if (staff.length === 1) setSelectedStaff(staff[0])
      setLoadingStaff(false)
    })
  }, [selectedService])

  // Load available time slots when date or staff changes
  useEffect(() => {
    if (!selectedDate || !selectedStaff) return
    setLoadingSlots(true)
    setSelectedTime(null)
    const dateStr = localDateStr(selectedDate)
    getAvailableTimeSlots(dateStr, selectedStaff.id).then((slots) => {
      setAvailableSlots(slots)
      setLoadingSlots(false)
    })
  }, [selectedDate, selectedStaff])

  // Calculate total price
  const calculateTotal = () => {
    if (!selectedService) return 0
    let total = selectedService.priceFrom
    selectedAddOns.forEach((addon) => {
      total += addon.price
    })
    return total
  }

  const handleServiceSelect = (service: Service) => {
    setSelectedService(service)
    setSelectedStaff(null)
    setSelectedAddOns([])
    setSelectedDate(undefined)
    setSelectedTime(null)
    setCurrentStep(2)
  }

  const handleAddOnToggle = (option: {
    id: string
    name: { fr: string; en: string }
    priceModifier: number
  }) => {
    const addon: AddOn = {
      id: option.id,
      name: option.name[language],
      price: option.priceModifier,
    }
    setSelectedAddOns((prev) => {
      const exists = prev.find((a) => a.id === addon.id)
      if (exists) return prev.filter((a) => a.id !== addon.id)
      return [...prev, addon]
    })
  }

  const handleDateSelect = (date: Date | undefined) => {
    setSelectedDate(date)
    setSelectedTime(null)
  }

  const handleSubmitBooking = async () => {
    if (!selectedService || !selectedDate || !selectedTime || !selectedStaff) return

    setIsSubmitting(true)

    const parseDuration = (d: string): number => {
      const lower = d.toLowerCase()
      const firstNumMatch = lower.match(/(\d+(?:\.\d+)?)/)
      if (!firstNumMatch) return 60
      const num = parseFloat(firstNumMatch[1])
      if (lower.includes("min")) return Math.round(num)
      return Math.round(num * 60)
    }

    const bookingData: BookingFormData = {
      staffId: selectedStaff.id,
      serviceName: selectedService.name[language],
      serviceCategory: selectedService.category,
      servicePrice: calculateTotal() * 100,
      serviceDuration: parseDuration(selectedService.duration),
      addOns: selectedAddOns,
      bookingDate: localDateStr(selectedDate),
      bookingTime: selectedTime,
      clientName: contactInfo.name,
      clientEmail: contactInfo.email,
      clientPhone: contactInfo.phone,
      notes: contactInfo.notes || undefined,
      depositAmount: selectedService.depositRequired
        ? getDepositAmountInCents(selectedService.category, selectedService.depositAmount)
        : 0,
    }

    const result = await createBooking(bookingData)

    if (result.error) {
      if (result.error === "slot_taken") {
        alert(t("booking.slotTaken"))
        // Refresh slots so the user sees the updated availability
        const dateStr = localDateStr(selectedDate)
        const slots = await getAvailableTimeSlots(dateStr, selectedStaff.id)
        setAvailableSlots(slots)
        setSelectedTime(null)
        setCurrentStep(4)
      } else {
        alert(result.error)
      }
      setIsSubmitting(false)
      return
    }

    if (result.booking) {
      if (selectedService.depositRequired && !result.skipDeposit) {
        const depositCents = getDepositAmountInCents(
          selectedService.category,
          selectedService.depositAmount,
        )
        const checkoutResult = await createDepositCheckoutSession({
          bookingId: result.booking.id,
          returnUrl: `${window.location.origin}/booking/success`,
          depositAmount: depositCents,
          serviceName: selectedService.name[language],
          serviceCategory: selectedService.category,
        })
        if (checkoutResult.clientSecret) {
          setClientSecret(checkoutResult.clientSecret)
          setCurrentStep(6)
        } else {
          alert("Failed to create payment session")
        }
      } else {
        router.push(`/booking/success?booking_id=${result.booking.id}`)
      }
    }

    setIsSubmitting(false)
  }

  const canProceed = (): boolean => {
    switch (currentStep) {
      case 1: return selectedService !== null
      case 2: return selectedStaff !== null
      case 3: return true
      case 4: return selectedDate !== null && selectedTime !== null
      case 5: return !!(contactInfo.name && contactInfo.email && contactInfo.phone)
      default: return true
    }
  }

  const handleNext = () => {
    if (currentStep === 5) {
      handleSubmitBooking()
    } else if (currentStep < 7) {
      setCurrentStep((currentStep + 1) as Step)
    }
  }

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((currentStep - 1) as Step)
    }
  }

  // Disable dates before opening (July 10 2026), Sundays, Mondays,
  // and any date where every slot would be within the 16-hour advance booking window.
  const disabledDays = (date: Date) => {
    const openingDate = new Date("2026-07-10")
    openingDate.setHours(0, 0, 0, 0)
    const day = date.getDay()
    if (date < openingDate || day === 0 || day === 1) return true
    // Disable dates whose last possible slot (23:30) is still within 16h from now.
    // Use end-of-day (23:59) as a conservative proxy so partial days are not
    // blocked — the server will silently drop individual slots that are too close.
    const endOfDay = new Date(date)
    endOfDay.setHours(23, 59, 59, 999)
    const cutoff = Date.now() + 16 * 60 * 60 * 1000
    return endOfDay.getTime() < cutoff
  }

  return (
    <div className="min-h-screen bg-background pt-20 pb-12">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-serif font-bold text-charcoal mb-2">
            {t("booking.title")}
          </h1>
          <p className="text-muted-foreground">
            {language === "fr"
              ? "Réservez votre rendez-vous en quelques étapes"
              : "Book your appointment in a few steps"}
          </p>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center justify-center mb-8 overflow-x-auto pb-2">
          {steps.map((step, index) => (
            <div key={step.id} className="flex items-center">
              <div
                className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium transition-colors ${
                  currentStep >= step.id
                    ? "bg-gold text-charcoal"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {currentStep > step.id ? <Check className="w-4 h-4" /> : step.id}
              </div>
              <span
                className={`hidden sm:block mx-2 text-sm ${
                  currentStep >= step.id ? "text-foreground" : "text-muted-foreground"
                }`}
              >
                {t(step.key)}
              </span>
              {index < steps.length - 1 && (
                <div
                  className={`w-8 h-0.5 mx-1 ${
                    currentStep > step.id ? "bg-gold" : "bg-muted"
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        {/* Step Content */}
        <Card>
          <CardContent className="p-6">

            {/* ── Step 1: Service Selection ── */}
            {currentStep === 1 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-serif font-semibold mb-4">
                    {language === "fr" ? "Choisir une catégorie" : "Choose a category"}
                  </h2>
                  <div className="flex flex-wrap gap-2 mb-6">
                    <Button
                      variant={selectedCategory === null ? "default" : "outline"}
                      onClick={() => setSelectedCategory(null)}
                      className={selectedCategory === null ? "bg-charcoal text-ivory" : ""}
                    >
                      {t("common.all")}
                    </Button>
                    {categories.map((cat) => (
                      <Button
                        key={cat.id}
                        variant={selectedCategory === cat.id ? "default" : "outline"}
                        onClick={() => setSelectedCategory(cat.id)}
                        className={selectedCategory === cat.id ? "bg-charcoal text-ivory" : ""}
                      >
                        {t(`category.${cat.id}`)}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="grid gap-4">
                  {services
                    .filter((s) => !selectedCategory || s.category === selectedCategory)
                    .map((service) => (
                      <Card
                        key={service.id}
                        className={`cursor-pointer transition-all hover:border-gold ${
                          selectedService?.id === service.id ? "border-gold border-2" : ""
                        }`}
                        onClick={() => handleServiceSelect(service)}
                      >
                        <CardContent className="p-4 flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-medium">{service.name[language]}</h3>
                              {service.featured && (
                                <Badge className="bg-gold/20 text-gold-foreground text-xs">
                                  {language === "fr" ? "Populaire" : "Popular"}
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground line-clamp-1">
                              {service.description[language]}
                            </p>
                            {service.depositRequired && (
                              <div className="flex items-center gap-4 mt-2">
                                <Badge variant="outline" className="text-xs">
                                  {t("services.deposit")}
                                </Badge>
                              </div>
                            )}
                          </div>
                          <div className="text-right ml-4 flex flex-col items-end gap-1.5">
                            <span className="text-sm font-semibold text-foreground whitespace-nowrap">
                              {service.priceOnRequest
                                ? (language === "fr" ? "Prix sur demande" : "Price on request")
                                : service.priceTo
                                  ? `${service.priceFrom}$ – ${service.priceTo}$`
                                  : service.priceExact
                                    ? `${service.priceFrom}$`
                                    : `À partir de ${service.priceFrom}$`}
                            </span>
                            {service.depositRequired && (
                              <Badge className="bg-gold/20 text-gold-foreground">
                                {language === "fr" ? "Dépôt" : "Deposit"} $
                                {getDepositAmount(service.category, service.depositAmount).toFixed(0)}
                              </Badge>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                </div>
              </div>
            )}

            {/* ── Step 2: Stylist Selection ── */}
            {currentStep === 2 && selectedService && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-serif font-semibold mb-2">
                    {t("booking.selectStylist")}
                  </h2>
                  <p className="text-muted-foreground text-sm">
                    {selectedService.name[language]}
                  </p>
                </div>

                {loadingStaff ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-6 h-6 animate-spin" />
                  </div>
                ) : eligibleStaff.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">
                    {language === "fr"
                      ? "Aucun styliste disponible pour ce service."
                      : "No stylist available for this service."}
                  </p>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {eligibleStaff.map((staff) => (
                      <button
                        key={staff.id}
                        type="button"
                        onClick={() => setSelectedStaff(staff)}
                        className={`flex items-center gap-4 p-4 rounded-xl border-2 text-left transition-all hover:border-gold ${
                          selectedStaff?.id === staff.id
                            ? "border-gold bg-gold/5"
                            : "border-border bg-background"
                        }`}
                      >
                        {/* Avatar circle with staff colour */}
                        <div
                          className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0"
                          style={{ backgroundColor: staff.color + "33" }}
                        >
                          <User
                            className="w-6 h-6"
                            style={{ color: staff.color }}
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-foreground truncate">
                            {staff.display_name}
                          </p>
                          {selectedStaff?.id === staff.id && (
                            <p className="text-xs text-gold mt-0.5">
                              {language === "fr" ? "Sélectionné(e)" : "Selected"}
                            </p>
                          )}
                        </div>
                        {selectedStaff?.id === staff.id && (
                          <Check className="w-5 h-5 text-gold flex-shrink-0" />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ── Step 3: Options ── */}
            {currentStep === 3 && selectedService && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-serif font-semibold mb-2">
                    {selectedService.name[language]}
                  </h2>
                  <p className="text-muted-foreground">
                    {selectedService.description[language]}
                  </p>
                </div>

                {selectedService.options && selectedService.options.length > 0 ? (
                  <div>
                    <h3 className="font-medium mb-3">
                      {language === "fr" ? "Options supplémentaires" : "Additional options"}
                    </h3>
                    <div className="space-y-3">
                      {selectedService.options.map((option) => (
                        <div
                          key={option.id}
                          className="flex items-center justify-between p-3 border rounded-lg"
                        >
                          <div className="flex items-center gap-3">
                            <Checkbox
                              id={option.id}
                              checked={selectedAddOns.some((a) => a.id === option.id)}
                              onCheckedChange={() => handleAddOnToggle(option)}
                            />
                            <Label htmlFor={option.id} className="cursor-pointer">
                              {option.name[language]}
                            </Label>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="text-muted-foreground text-center py-8">
                    {language === "fr"
                      ? "Aucune option supplémentaire disponible pour ce service"
                      : "No additional options available for this service"}
                  </p>
                )}

                <Separator />

                {selectedService.depositRequired && (
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">{t("booking.deposit")}</span>
                    <span className="text-2xl font-bold text-gold">
                      ${getDepositAmount(selectedService.category, selectedService.depositAmount).toFixed(0)}
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* ── Step 4: Date & Time ── */}
            {currentStep === 4 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-serif font-semibold mb-1">
                    {t("booking.step3")}
                  </h2>
                  {selectedStaff && (
                    <p className="text-sm text-muted-foreground flex items-center gap-1.5">
                      <span
                        className="inline-block w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: selectedStaff.color }}
                      />
                      {selectedStaff.display_name}
                    </p>
                  )}
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <Label className="mb-2 block">
                      {language === "fr" ? "Sélectionner une date" : "Select a date"}
                    </Label>
                    <Calendar
                      mode="single"
                      selected={selectedDate}
                      onSelect={handleDateSelect}
                      disabled={disabledDays}
                      className="rounded-md border"
                    />
                  </div>

                  <div>
                    <Label className="mb-2 block">
                      {language === "fr" ? "Sélectionner une heure" : "Select a time"}
                    </Label>
                    {selectedDate ? (
                      loadingSlots ? (
                        <div className="flex items-center justify-center py-8">
                          <Loader2 className="w-6 h-6 animate-spin" />
                        </div>
                      ) : availableSlots.length > 0 ? (
                        <div className="grid grid-cols-3 gap-2">
                          {availableSlots.map((slot) => (
                            <Button
                              key={slot}
                              variant={selectedTime === slot ? "default" : "outline"}
                              onClick={() => setSelectedTime(slot)}
                              className={selectedTime === slot ? "bg-charcoal text-ivory" : ""}
                            >
                              {slot}
                            </Button>
                          ))}
                        </div>
                      ) : (
                        <p className="text-muted-foreground text-center py-8">
                          {language === "fr"
                            ? "Aucun créneau disponible pour cette date"
                            : "No slots available for this date"}
                        </p>
                      )
                    ) : (
                      <p className="text-muted-foreground text-center py-8">
                        {language === "fr" ? "Sélectionnez d'abord une date" : "Select a date first"}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ── Step 5: Contact Info ── */}
            {currentStep === 5 && (
              <div className="space-y-6">
                <h2 className="text-xl font-serif font-semibold">
                  {t("booking.step4")}
                </h2>

                <div className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">
                        {t("auth.firstName")} &amp; {t("auth.lastName")}
                      </Label>
                      <Input
                        id="name"
                        value={contactInfo.name}
                        onChange={(e) =>
                          setContactInfo((prev) => ({ ...prev, name: e.target.value }))
                        }
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">{t("auth.phone")}</Label>
                      <Input
                        id="phone"
                        type="tel"
                        value={contactInfo.phone}
                        onChange={(e) =>
                          setContactInfo((prev) => ({ ...prev, phone: e.target.value }))
                        }
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">{t("auth.email")}</Label>
                    <Input
                      id="email"
                      type="email"
                      value={contactInfo.email}
                      onChange={(e) =>
                        !userEmailLocked &&
                        setContactInfo((prev) => ({ ...prev, email: e.target.value }))
                      }
                      readOnly={userEmailLocked}
                      className={userEmailLocked ? "bg-muted cursor-default" : ""}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="notes">
                      {language === "fr" ? "Notes (optionnel)" : "Notes (optional)"}
                    </Label>
                    <Textarea
                      id="notes"
                      value={contactInfo.notes}
                      onChange={(e) =>
                        setContactInfo((prev) => ({ ...prev, notes: e.target.value }))
                      }
                      placeholder={
                        language === "fr"
                          ? "Instructions spéciales, références photos, etc."
                          : "Special instructions, photo references, etc."
                      }
                      rows={3}
                    />
                  </div>
                </div>

                {selectedService?.depositRequired && (
                  <div className="bg-muted/50 p-4 rounded-lg">
                    <p className="text-sm text-muted-foreground">{t("booking.policy")}</p>
                  </div>
                )}

                <Separator />

                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>{selectedService?.name[language]}</span>
                  </div>
                  {selectedAddOns.map((addon) => (
                    <div
                      key={addon.id}
                      className="flex justify-between text-sm text-muted-foreground"
                    >
                      <span>{addon.name}</span>
                    </div>
                  ))}
                  {selectedService?.depositRequired && (
                    <>
                      <Separator />
                      <div className="flex justify-between font-semibold text-gold">
                        <span>{t("booking.deposit")}</span>
                        <span>
                          ${getDepositAmount(
                            selectedService.category,
                            selectedService.depositAmount,
                          ).toFixed(2)}
                        </span>
                      </div>
                    </>
                  )}
                  {selectedStaff && (
                    <div className="flex justify-between text-sm text-muted-foreground pt-1">
                      <span>{language === "fr" ? "Styliste" : "Stylist"}</span>
                      <span>{selectedStaff.display_name}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ── Step 6: Payment ── */}
            {currentStep === 6 && clientSecret && (
              <div className="space-y-6">
                <h2 className="text-xl font-serif font-semibold">
                  {t("booking.step5")}
                </h2>

                <div className="bg-muted/50 p-4 rounded-lg mb-4">
                  <p className="text-sm text-muted-foreground">{t("booking.policy")}</p>
                </div>

                <EmbeddedCheckoutProvider
                  stripe={stripePromise}
                  options={{ clientSecret }}
                >
                  <EmbeddedCheckout />
                </EmbeddedCheckoutProvider>
              </div>
            )}

            {/* Navigation Buttons */}
            {currentStep < 6 && (
              <div className="flex justify-between mt-8">
                <Button
                  variant="outline"
                  onClick={handleBack}
                  disabled={currentStep === 1}
                >
                  <ChevronLeft className="w-4 h-4 mr-2" />
                  {t("booking.back")}
                </Button>

                <Button
                  onClick={handleNext}
                  disabled={!canProceed() || isSubmitting}
                  className="bg-charcoal hover:bg-charcoal/90 text-ivory"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      {t("common.loading")}
                    </>
                  ) : currentStep === 5 ? (
                    selectedService?.depositRequired ? (
                      <>
                        {language === "fr" ? "Procéder au paiement" : "Proceed to payment"}
                        <ChevronRight className="w-4 h-4 ml-2" />
                      </>
                    ) : (
                      <>
                        {t("booking.confirm")}
                        <Check className="w-4 h-4 ml-2" />
                      </>
                    )
                  ) : (
                    <>
                      {t("booking.next")}
                      <ChevronRight className="w-4 h-4 ml-2" />
                    </>
                  )}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
