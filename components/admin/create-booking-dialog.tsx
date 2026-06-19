"use client"

import { useState, useEffect, useCallback } from "react"
import { useLanguage } from "@/lib/i18n"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, AlertTriangle, XCircle } from "lucide-react"
import { createAdminBooking } from "@/app/actions/admin"
import { getStaff } from "@/app/actions/admin"
import { getAvailableTimeSlots } from "@/app/actions/booking"
import { services, categories } from "@/lib/services"
import type { Staff } from "@/lib/types/database"
import type { ServiceCategory } from "@/lib/services"
import { localDateStr } from "@/lib/date"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  defaultDate?: string
  onSuccess?: () => void
}

interface FormState {
  staffId: string
  serviceCategory: ServiceCategory | ""
  serviceId: string
  serviceName: string
  servicePrice: string   // display as dollars, store cents
  serviceDuration: string
  bookingDate: string
  bookingTime: string
  clientName: string
  clientPhone: string
  clientEmail: string
  notes: string
}

const EMPTY_FORM: FormState = {
  staffId: "",
  serviceCategory: "",
  serviceId: "",
  serviceName: "",
  servicePrice: "",
  serviceDuration: "",
  bookingDate: "",
  bookingTime: "",
  clientName: "",
  clientPhone: "",
  clientEmail: "",
  notes: "",
}

// Parse a duration string like "2-3h", "30-45min", "1.5-2h" into minutes (lower bound)
function parseDurationToMinutes(duration: string): number {
  if (!duration) return 60
  const lower = duration.split("-")[0].trim().toLowerCase()
  if (lower.includes("h")) {
    return Math.round(parseFloat(lower) * 60)
  }
  if (lower.includes("min")) {
    return parseInt(lower)
  }
  // plain number = hours
  const num = parseFloat(lower)
  if (!isNaN(num)) return Math.round(num * 60)
  return 60
}

export default function CreateBookingDialog({ open, onOpenChange, defaultDate, onSuccess }: Props) {
  const { language } = useLanguage()
  const fr = language === "fr"

  const [form, setForm] = useState<FormState>({ ...EMPTY_FORM, bookingDate: defaultDate ?? localDateStr() })
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof FormState, string>>>({})
  const [staffList, setStaffList] = useState<Staff[]>([])
  const [staffLoading, setStaffLoading] = useState(false)
  const [slots, setSlots] = useState<string[]>([])
  const [slotsLoading, setSlotsLoading] = useState(false)

  // Warning / error state
  const [warning, setWarning] = useState<"outside_availability" | "override_unavailable" | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  // Load staff once on open
  useEffect(() => {
    if (!open) return
    setStaffLoading(true)
    getStaff().then((list) => {
      setStaffList(list)
      setStaffLoading(false)
    })
  }, [open])

  // Load slots whenever staffId or bookingDate change
  const loadSlots = useCallback(async (staffId: string, date: string) => {
    if (!staffId || !date) { setSlots([]); return }
    setSlotsLoading(true)
    const available = await getAvailableTimeSlots(date, staffId)
    setSlots(available)
    setSlotsLoading(false)
  }, [])

  useEffect(() => {
    loadSlots(form.staffId, form.bookingDate)
  }, [form.staffId, form.bookingDate, loadSlots])

  // Reset on close
  useEffect(() => {
    if (!open) {
      setForm({ ...EMPTY_FORM, bookingDate: defaultDate ?? localDateStr() })
      setFieldErrors({})
      setWarning(null)
      setSubmitError(null)
    }
  }, [open, defaultDate])

  // Sync defaultDate if it changes while dialog is open
  useEffect(() => {
    if (open && defaultDate) {
      setForm((prev) => ({ ...prev, bookingDate: defaultDate }))
    }
  }, [defaultDate, open])

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
    setFieldErrors((prev) => { const next = { ...prev }; delete next[key]; return next })
    setWarning(null)
    setSubmitError(null)
  }

  function handleCategoryChange(cat: ServiceCategory) {
    set("serviceCategory", cat)
    set("serviceId", "")
    set("serviceName", "")
    set("servicePrice", "")
    set("serviceDuration", "")
  }

  function handleServiceChange(serviceId: string) {
    const svc = services.find((s) => s.id === serviceId)
    if (!svc) return
    set("serviceId", serviceId)
    set("serviceName", fr ? svc.name.fr : svc.name.en)
    set("servicePrice", String(svc.priceFrom))
    set("serviceDuration", String(parseDurationToMinutes(svc.duration)))
  }

  function validate(): boolean {
    const errors: Partial<Record<keyof FormState, string>> = {}
    if (!form.staffId) errors.staffId = fr ? "Choisissez une styliste" : "Choose a staff member"
    if (!form.serviceName.trim()) errors.serviceName = fr ? "Nom du service requis" : "Service name required"
    if (!form.servicePrice || Number(form.servicePrice) < 0) errors.servicePrice = fr ? "Prix invalide" : "Invalid price"
    if (!form.serviceDuration || Number(form.serviceDuration) <= 0) errors.serviceDuration = fr ? "Durée invalide" : "Invalid duration"
    if (!form.bookingDate) errors.bookingDate = fr ? "Date requise" : "Date required"
    if (!form.bookingTime) errors.bookingTime = fr ? "Heure requise" : "Time required"
    if (!form.clientName.trim()) errors.clientName = fr ? "Nom requis" : "Name required"
    if (!form.clientPhone.trim()) errors.clientPhone = fr ? "Téléphone requis" : "Phone required"
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  async function handleSubmit(force = false) {
    if (!validate()) return
    setSubmitting(true)
    setWarning(null)
    setSubmitError(null)

    const result = await createAdminBooking({
      staffId: form.staffId,
      serviceName: form.serviceName,
      serviceCategory: form.serviceCategory || "",
      servicePrice: Math.round(Number(form.servicePrice) * 100),
      serviceDuration: Number(form.serviceDuration),
      bookingDate: form.bookingDate,
      bookingTime: form.bookingTime,
      clientName: form.clientName,
      clientPhone: form.clientPhone,
      clientEmail: form.clientEmail || null,
      notes: form.notes || null,
      force,
    })

    setSubmitting(false)

    if (result.warning) {
      setWarning(result.warning)
      return
    }
    if (result.error) {
      setSubmitError(result.error)
      return
    }
    onOpenChange(false)
    onSuccess?.()
  }

  const servicesForCategory = form.serviceCategory
    ? services.filter((s) => s.category === form.serviceCategory)
    : []

  const catNames: Record<string, { fr: string; en: string }> = {
    "dreads": { fr: "Dreads", en: "Dreads" },
    "start-dreads": { fr: "Débuter Dreads", en: "Start Dreads" },
    "natural": { fr: "Cheveux Naturels", en: "Natural Hair" },
    "color": { fr: "Coloration", en: "Color" },
    "extensions-braids": { fr: "Extensions (Tresses)", en: "Extensions (Braids)" },
    "extensions-leaveout": { fr: "Extensions (Leave-out)", en: "Extensions (Leave-out)" },
    "lavage": { fr: "Lavage", en: "Wash" },
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl">
            {fr ? "Créer un rendez-vous" : "Create booking"}
          </DialogTitle>
          <DialogDescription>
            {fr
              ? "Rendez-vous manuel — aucun paiement requis."
              : "Manual booking — no payment required."}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-2">
          {/* Staff */}
          <div className="space-y-1.5">
            <Label>{fr ? "Styliste" : "Staff member"} *</Label>
            {staffLoading ? (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="w-4 h-4 animate-spin" />
                {fr ? "Chargement..." : "Loading..."}
              </div>
            ) : (
              <Select value={form.staffId} onValueChange={(v) => set("staffId", v)}>
                <SelectTrigger className={fieldErrors.staffId ? "border-destructive" : ""}>
                  <SelectValue placeholder={fr ? "Choisir une styliste" : "Choose staff"} />
                </SelectTrigger>
                <SelectContent>
                  {staffList.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      <span className="flex items-center gap-2">
                        <span
                          className="inline-block w-2.5 h-2.5 rounded-full flex-shrink-0"
                          style={{ backgroundColor: s.color }}
                        />
                        {s.display_name}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            {fieldErrors.staffId && <p className="text-xs text-destructive">{fieldErrors.staffId}</p>}
          </div>

          {/* Service category */}
          <div className="space-y-1.5">
            <Label>{fr ? "Catégorie" : "Category"}</Label>
            <Select
              value={form.serviceCategory}
              onValueChange={(v) => handleCategoryChange(v as ServiceCategory)}
            >
              <SelectTrigger>
                <SelectValue placeholder={fr ? "Choisir une catégorie" : "Choose category"} />
              </SelectTrigger>
              <SelectContent>
                {categories.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {fr ? catNames[c.id]?.fr : catNames[c.id]?.en}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Service within category (or free-form) */}
          {form.serviceCategory && servicesForCategory.length > 0 && (
            <div className="space-y-1.5">
              <Label>{fr ? "Service" : "Service"}</Label>
              <Select value={form.serviceId} onValueChange={handleServiceChange}>
                <SelectTrigger>
                  <SelectValue placeholder={fr ? "Choisir un service" : "Choose service"} />
                </SelectTrigger>
                <SelectContent>
                  {servicesForCategory.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {fr ? s.name.fr : s.name.en} — {fr ? "à partir de" : "from"} ${s.priceFrom}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Service name (always editable) */}
          <div className="space-y-1.5">
            <Label>{fr ? "Nom du service" : "Service name"} *</Label>
            <Input
              value={form.serviceName}
              onChange={(e) => set("serviceName", e.target.value)}
              placeholder={fr ? "Ex: Retwist x Coiffure Simple" : "e.g. Retwist + Simple Style"}
              className={fieldErrors.serviceName ? "border-destructive" : ""}
            />
            {fieldErrors.serviceName && <p className="text-xs text-destructive">{fieldErrors.serviceName}</p>}
          </div>

          {/* Price + Duration side by side */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>{fr ? "Prix ($)" : "Price ($)"} *</Label>
              <Input
                type="number"
                min="0"
                step="0.01"
                value={form.servicePrice}
                onChange={(e) => set("servicePrice", e.target.value)}
                placeholder="0.00"
                className={fieldErrors.servicePrice ? "border-destructive" : ""}
              />
              {fieldErrors.servicePrice && <p className="text-xs text-destructive">{fieldErrors.servicePrice}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>{fr ? "Durée (min)" : "Duration (min)"} *</Label>
              <Input
                type="number"
                min="1"
                step="15"
                value={form.serviceDuration}
                onChange={(e) => set("serviceDuration", e.target.value)}
                placeholder="60"
                className={fieldErrors.serviceDuration ? "border-destructive" : ""}
              />
              {fieldErrors.serviceDuration && <p className="text-xs text-destructive">{fieldErrors.serviceDuration}</p>}
            </div>
          </div>

          {/* Date */}
          <div className="space-y-1.5">
            <Label>{fr ? "Date" : "Date"} *</Label>
            <Input
              type="date"
              value={form.bookingDate}
              onChange={(e) => set("bookingDate", e.target.value)}
              className={fieldErrors.bookingDate ? "border-destructive" : ""}
            />
            {fieldErrors.bookingDate && <p className="text-xs text-destructive">{fieldErrors.bookingDate}</p>}
          </div>

          {/* Time */}
          <div className="space-y-1.5">
            <Label>{fr ? "Heure" : "Time"} *</Label>
            {slotsLoading ? (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="w-4 h-4 animate-spin" />
                {fr ? "Chargement des créneaux..." : "Loading slots..."}
              </div>
            ) : form.staffId && form.bookingDate ? (
              <>
                {slots.length > 0 ? (
                  <Select value={form.bookingTime} onValueChange={(v) => set("bookingTime", v)}>
                    <SelectTrigger className={fieldErrors.bookingTime ? "border-destructive" : ""}>
                      <SelectValue placeholder={fr ? "Choisir un créneau" : "Choose a slot"} />
                    </SelectTrigger>
                    <SelectContent>
                      {slots.map((slot) => (
                        <SelectItem key={slot} value={slot}>{slot}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <p className="text-sm text-amber-600">
                    {fr
                      ? "Aucun créneau disponible — vous pouvez saisir l'heure manuellement."
                      : "No available slots — you can enter the time manually."}
                  </p>
                )}
                {/* Free-form time input always shown as fallback / override */}
                <Input
                  type="time"
                  value={form.bookingTime}
                  onChange={(e) => set("bookingTime", e.target.value)}
                  className={`mt-1 ${fieldErrors.bookingTime ? "border-destructive" : ""}`}
                  step="900"
                />
              </>
            ) : (
              <Input
                type="time"
                value={form.bookingTime}
                onChange={(e) => set("bookingTime", e.target.value)}
                placeholder="10:00"
                className={fieldErrors.bookingTime ? "border-destructive" : ""}
                step="900"
              />
            )}
            {fieldErrors.bookingTime && <p className="text-xs text-destructive">{fieldErrors.bookingTime}</p>}
          </div>

          {/* Client info */}
          <div className="space-y-1.5">
            <Label>{fr ? "Nom du client" : "Client name"} *</Label>
            <Input
              value={form.clientName}
              onChange={(e) => set("clientName", e.target.value)}
              placeholder={fr ? "Prénom Nom" : "First Last"}
              className={fieldErrors.clientName ? "border-destructive" : ""}
            />
            {fieldErrors.clientName && <p className="text-xs text-destructive">{fieldErrors.clientName}</p>}
          </div>

          <div className="space-y-1.5">
            <Label>{fr ? "Téléphone" : "Phone"} *</Label>
            <Input
              type="tel"
              value={form.clientPhone}
              onChange={(e) => set("clientPhone", e.target.value)}
              placeholder="514-555-0000"
              className={fieldErrors.clientPhone ? "border-destructive" : ""}
            />
            {fieldErrors.clientPhone && <p className="text-xs text-destructive">{fieldErrors.clientPhone}</p>}
          </div>

          <div className="space-y-1.5">
            <Label>{fr ? "Courriel (optionnel)" : "Email (optional)"}</Label>
            <Input
              type="email"
              value={form.clientEmail}
              onChange={(e) => set("clientEmail", e.target.value)}
              placeholder="client@example.com"
            />
          </div>

          <div className="space-y-1.5">
            <Label>{fr ? "Notes (optionnel)" : "Notes (optional)"}</Label>
            <Input
              value={form.notes}
              onChange={(e) => set("notes", e.target.value)}
              placeholder={fr ? "Instructions spéciales..." : "Special instructions..."}
            />
          </div>

          {/* Availability warning — requires confirmation */}
          {warning && (
            <div className={`rounded-lg border p-3 space-y-2 ${
              warning === "override_unavailable"
                ? "bg-red-50 border-red-200 text-red-800"
                : "bg-amber-50 border-amber-200 text-amber-800"
            }`}>
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                <p className="text-sm font-medium">
                  {warning === "override_unavailable"
                    ? (fr
                      ? "Cette styliste a marqué cette journée comme congé."
                      : "This staff member has marked this day as time off.")
                    : (fr
                      ? "Ce créneau est en dehors des heures habituelles (ou la durée dépasse la fermeture)."
                      : "This slot is outside usual working hours (or the duration exceeds closing time).")}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setWarning(null)}
                  disabled={submitting}
                  className="flex-1"
                >
                  {fr ? "Annuler" : "Cancel"}
                </Button>
                <Button
                  size="sm"
                  variant={warning === "override_unavailable" ? "destructive" : "default"}
                  onClick={() => handleSubmit(true)}
                  disabled={submitting}
                  className="flex-1"
                >
                  {submitting
                    ? <Loader2 className="w-4 h-4 animate-spin" />
                    : (fr ? "Créer quand même" : "Create anyway")}
                </Button>
              </div>
            </div>
          )}

          {/* Slot taken / other errors */}
          {submitError && (
            <div className="rounded-lg border border-destructive bg-destructive/10 p-3 flex items-start gap-2">
              <XCircle className="w-4 h-4 text-destructive mt-0.5 shrink-0" />
              <p className="text-sm text-destructive">
                {submitError === "slot_taken"
                  ? (fr
                    ? "Ce créneau est déjà pris. Impossible de créer un double rendez-vous."
                    : "This slot is already taken. Cannot create a double booking.")
                  : submitError}
              </p>
            </div>
          )}

          {/* Submit */}
          {!warning && (
            <div className="flex gap-2 pt-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => onOpenChange(false)}
                disabled={submitting}
              >
                {fr ? "Annuler" : "Cancel"}
              </Button>
              <Button
                className="flex-1 bg-gold hover:bg-gold/90 text-charcoal font-medium"
                onClick={() => handleSubmit(false)}
                disabled={submitting}
              >
                {submitting
                  ? <Loader2 className="w-4 h-4 animate-spin" />
                  : (fr ? "Créer le rendez-vous" : "Create booking")}
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
