"use client"

import { useEffect, useState, useCallback } from "react"
import { useSearchParams } from "next/navigation"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  AlertCircle,
  Check,
  Loader2,
  Trash2,
  CalendarX,
  Clock,
  ChevronDown,
  ChevronUp,
} from "lucide-react"
import {
  getStaffAvailability,
  updateStaffAvailability,
  getStaffOverrides,
  createStaffOverride,
  deleteStaffOverride,
} from "@/app/actions/staff"
import type { StaffAvailability, StaffAvailabilityOverride } from "@/lib/types/database"
import type { OverrideConflict } from "@/app/actions/staff"

// ─────────────────────────────────────────────────────────────
// CONSTANTS
// ─────────────────────────────────────────────────────────────

const DAYS = [
  { label: "Monday",    dayOfWeek: 1 },
  { label: "Tuesday",   dayOfWeek: 2 },
  { label: "Wednesday", dayOfWeek: 3 },
  { label: "Thursday",  dayOfWeek: 4 },
  { label: "Friday",    dayOfWeek: 5 },
  { label: "Saturday",  dayOfWeek: 6 },
  { label: "Sunday",    dayOfWeek: 0 },
]

const TIME_OPTIONS = [
  "07:00","07:30","08:00","08:30","09:00","09:30","10:00","10:30",
  "11:00","11:30","12:00","12:30","13:00","13:30","14:00","14:30",
  "15:00","15:30","16:00","16:30","17:00","17:30","18:00","18:30",
  "19:00","19:30","20:00",
]

function fmt12(t: string) {
  const [h, m] = t.split(":").map(Number)
  const ampm = h >= 12 ? "PM" : "AM"
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${ampm}`
}

function fmtDate(d: string) {
  const [y, mo, day] = d.split("-").map(Number)
  return new Date(y, mo - 1, day).toLocaleDateString("en-CA", {
    weekday: "short", month: "short", day: "numeric", year: "numeric",
  })
}

// ─────────────────────────────────────────────────────────────
// WEEKLY AVAILABILITY TYPES
// ─────────────────────────────────────────────────────────────

type DayState = {
  enabled: boolean
  openTime: string
  closeTime: string
  saving: boolean
  saved: boolean
  error: string | null
  conflictWarning: string | null
}

function defaultDayState(): DayState {
  return {
    enabled: false,
    openTime: "09:00",
    closeTime: "17:00",
    saving: false,
    saved: false,
    error: null,
    conflictWarning: null,
  }
}

// ─────────────────────────────────────────────────────────────
// OVERRIDE FORM STATE
// ─────────────────────────────────────────────────────────────

type OverrideFormState = {
  type: "unavailable" | "custom_hours"
  startDate: string
  endDate: string
  startTime: string
  endTime: string
  reason: string
  saving: boolean
  error: string | null
  conflicts: OverrideConflict[]
  showConflictConfirm: boolean
}

function defaultOverrideForm(): OverrideFormState {
  const today = new Date().toISOString().split("T")[0]
  return {
    type: "unavailable",
    startDate: today,
    endDate: today,
    startTime: "09:00",
    endTime: "17:00",
    reason: "",
    saving: false,
    error: null,
    conflicts: [],
    showConflictConfirm: false,
  }
}

// ─────────────────────────────────────────────────────────────
// PAGE
// ─────────────────────────────────────────────────────────────

export default function StaffAvailabilityPage() {
  const searchParams = useSearchParams()
  const staffParam = searchParams.get("staff")

  // ── Weekly schedule
  const [days, setDays] = useState<Record<number, DayState>>(
    Object.fromEntries(DAYS.map((d) => [d.dayOfWeek, defaultDayState()]))
  )
  const [loading, setLoading] = useState(true)

  // ── Overrides
  const [overrides, setOverrides] = useState<StaffAvailabilityOverride[]>([])
  const [overridesLoading, setOverridesLoading] = useState(true)
  const [form, setForm] = useState<OverrideFormState>(defaultOverrideForm())
  const [showForm, setShowForm] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  // ── Load weekly availability
  useEffect(() => {
    getStaffAvailability(staffParam).then((rows: StaffAvailability[]) => {
      setDays((prev) => {
        const next = { ...prev }
        for (const d of DAYS) next[d.dayOfWeek] = { ...defaultDayState() }
        for (const row of rows) {
          next[row.day_of_week] = {
            enabled: true,
            openTime: row.open_time.slice(0, 5),
            closeTime: row.close_time.slice(0, 5),
            saving: false,
            saved: false,
            error: null,
            conflictWarning: null,
          }
        }
        return next
      })
      setLoading(false)
    })
  }, [staffParam])

  // ── Load overrides
  const loadOverrides = useCallback(() => {
    setOverridesLoading(true)
    getStaffOverrides(staffParam).then((rows) => {
      setOverrides(rows)
      setOverridesLoading(false)
    })
  }, [staffParam])

  useEffect(() => { loadOverrides() }, [loadOverrides])

  // ─────────────────────────────────────────────────────────────
  // WEEKLY HANDLERS
  // ─────────────────────────────────────────────────────────────

  function setDay(dayOfWeek: number, update: Partial<DayState>) {
    setDays((prev) => ({ ...prev, [dayOfWeek]: { ...prev[dayOfWeek], ...update } }))
  }

  async function saveDay(dayOfWeek: number) {
    const state = days[dayOfWeek]
    setDay(dayOfWeek, { saving: true, error: null, conflictWarning: null, saved: false })

    const result = await updateStaffAvailability(
      dayOfWeek,
      state.enabled ? state.openTime : null,
      state.enabled ? state.closeTime : null,
      staffParam
    )

    if (result.success) {
      setDay(dayOfWeek, {
        saving: false,
        saved: true,
        conflictWarning: result.conflictWarning ?? null,
      })
      setTimeout(() => setDay(dayOfWeek, { saved: false }), 3000)
    } else {
      setDay(dayOfWeek, { saving: false, error: result.error ?? "Save failed" })
    }
  }

  // ─────────────────────────────────────────────────────────────
  // OVERRIDE HANDLERS
  // ─────────────────────────────────────────────────────────────

  function setF(update: Partial<OverrideFormState>) {
    setForm((prev) => ({ ...prev, ...update }))
  }

  async function handleSaveOverride(force = false) {
    setF({ saving: true, error: null, conflicts: [], showConflictConfirm: false })

    const result = await createStaffOverride({
      startDate: form.startDate,
      endDate: form.endDate,
      type: form.type,
      startTime: form.type === "custom_hours" ? form.startTime : null,
      endTime: form.type === "custom_hours" ? form.endTime : null,
      reason: form.reason || null,
      force,
      requestedStaffId: staffParam,
    })

    if (result.success) {
      setForm(defaultOverrideForm())
      setShowForm(false)
      loadOverrides()
    } else if (result.conflicts && result.conflicts.length > 0) {
      setF({ saving: false, conflicts: result.conflicts, showConflictConfirm: true })
    } else {
      setF({ saving: false, error: result.error ?? "Save failed" })
    }
  }

  async function handleDeleteOverride(id: string) {
    setDeletingId(id)
    const result = await deleteStaffOverride(id, staffParam)
    setDeletingId(null)
    if (result.success) {
      loadOverrides()
    }
  }

  // ─────────────────────────────────────────────────────────────
  // LOADING SKELETON
  // ─────────────────────────────────────────────────────────────

  if (loading) {
    return (
      <div className="px-4 pt-5 space-y-3">
        <div className="h-8 w-40 bg-muted animate-pulse rounded" />
        {DAYS.map((d) => (
          <div key={d.dayOfWeek} className="h-20 bg-muted animate-pulse rounded-xl" />
        ))}
      </div>
    )
  }

  // ─────────────────────────────────────────────────────────────
  // RENDER
  // ─────────────────────────────────────────────────────────────

  return (
    <div className="px-4 pt-5 pb-10 space-y-8">

      {/* ── SECTION 1: WEEKLY SCHEDULE (unchanged) ── */}
      <section className="space-y-4">
        <div>
          <h1 className="text-2xl font-serif font-bold text-foreground">Availability</h1>
          <p className="text-sm text-muted-foreground">Set your regular working hours for each day</p>
        </div>

        <div className="space-y-3">
          {DAYS.map(({ label, dayOfWeek }) => {
            const state = days[dayOfWeek]
            return (
              <div
                key={dayOfWeek}
                className={`border rounded-xl p-4 space-y-3 transition-colors ${
                  state.enabled ? "bg-card" : "bg-muted/30"
                }`}
              >
                <div className="flex items-center justify-between">
                  <Label
                    htmlFor={`toggle-${dayOfWeek}`}
                    className={`text-base font-semibold ${state.enabled ? "text-foreground" : "text-muted-foreground"}`}
                  >
                    {label}
                  </Label>
                  <Switch
                    id={`toggle-${dayOfWeek}`}
                    checked={state.enabled}
                    onCheckedChange={(v) => setDay(dayOfWeek, { enabled: v })}
                  />
                </div>

                {state.enabled && (
                  <div className="flex items-center gap-2">
                    <div className="flex-1">
                      <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest mb-1">Open</p>
                      <Select value={state.openTime} onValueChange={(v) => setDay(dayOfWeek, { openTime: v })}>
                        <SelectTrigger className="h-9 text-sm">
                          <SelectValue>{fmt12(state.openTime)}</SelectValue>
                        </SelectTrigger>
                        <SelectContent className="max-h-52">
                          {TIME_OPTIONS.filter((t) => t < state.closeTime).map((t) => (
                            <SelectItem key={t} value={t}>{fmt12(t)}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <span className="text-muted-foreground text-sm mt-4">—</span>
                    <div className="flex-1">
                      <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest mb-1">Close</p>
                      <Select value={state.closeTime} onValueChange={(v) => setDay(dayOfWeek, { closeTime: v })}>
                        <SelectTrigger className="h-9 text-sm">
                          <SelectValue>{fmt12(state.closeTime)}</SelectValue>
                        </SelectTrigger>
                        <SelectContent className="max-h-52">
                          {TIME_OPTIONS.filter((t) => t > state.openTime).map((t) => (
                            <SelectItem key={t} value={t}>{fmt12(t)}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                )}

                {state.conflictWarning && (
                  <div className="flex items-start gap-2 bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                    <AlertCircle className="w-4 h-4 text-yellow-600 flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-yellow-800">{state.conflictWarning}</p>
                  </div>
                )}

                {state.error && (
                  <p className="text-xs text-red-600 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" /> {state.error}
                  </p>
                )}

                <Button
                  size="sm"
                  variant="outline"
                  className="w-full"
                  onClick={() => saveDay(dayOfWeek)}
                  disabled={state.saving}
                >
                  {state.saving ? (
                    <><Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />Saving…</>
                  ) : state.saved ? (
                    <><Check className="w-3.5 h-3.5 mr-1.5 text-green-600" />Saved</>
                  ) : "Save"}
                </Button>
              </div>
            )
          })}
        </div>
      </section>

      {/* ── SECTION 2: TIME OFF / SPECIAL DAYS ── */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-serif font-bold text-foreground">Time Off &amp; Special Hours</h2>
            <p className="text-sm text-muted-foreground">
              Block dates or set custom hours — overrides your weekly schedule
            </p>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setShowForm((v) => !v)}
            className="flex items-center gap-1.5"
          >
            {showForm ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            {showForm ? "Cancel" : "Add"}
          </Button>
        </div>

        {/* ── Override form ── */}
        {showForm && (
          <div className="border rounded-xl p-4 space-y-4 bg-card">

            {/* Type selector */}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setF({ type: "unavailable" })}
                className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg border text-sm font-medium transition-colors ${
                  form.type === "unavailable"
                    ? "bg-foreground text-background border-foreground"
                    : "bg-transparent text-muted-foreground border-border"
                }`}
              >
                <CalendarX className="w-4 h-4" />
                Time Off
              </button>
              <button
                type="button"
                onClick={() => setF({ type: "custom_hours" })}
                className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg border text-sm font-medium transition-colors ${
                  form.type === "custom_hours"
                    ? "bg-foreground text-background border-foreground"
                    : "bg-transparent text-muted-foreground border-border"
                }`}
              >
                <Clock className="w-4 h-4" />
                Special Hours
              </button>
            </div>

            {/* Date range */}
            <div className="flex items-center gap-2">
              <div className="flex-1">
                <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest mb-1">From</p>
                <Input
                  type="date"
                  value={form.startDate}
                  min={new Date().toISOString().split("T")[0]}
                  onChange={(e) => setF({ startDate: e.target.value, endDate: e.target.value > form.endDate ? e.target.value : form.endDate })}
                  className="h-9 text-sm"
                />
              </div>
              <span className="text-muted-foreground text-sm mt-4">—</span>
              <div className="flex-1">
                <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest mb-1">To</p>
                <Input
                  type="date"
                  value={form.endDate}
                  min={form.startDate}
                  onChange={(e) => setF({ endDate: e.target.value })}
                  className="h-9 text-sm"
                />
              </div>
            </div>

            {/* Custom hours time pickers */}
            {form.type === "custom_hours" && (
              <div className="flex items-center gap-2">
                <div className="flex-1">
                  <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest mb-1">Open</p>
                  <Select value={form.startTime} onValueChange={(v) => setF({ startTime: v })}>
                    <SelectTrigger className="h-9 text-sm">
                      <SelectValue>{fmt12(form.startTime)}</SelectValue>
                    </SelectTrigger>
                    <SelectContent className="max-h-52">
                      {TIME_OPTIONS.filter((t) => t < form.endTime).map((t) => (
                        <SelectItem key={t} value={t}>{fmt12(t)}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <span className="text-muted-foreground text-sm mt-4">—</span>
                <div className="flex-1">
                  <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest mb-1">Close</p>
                  <Select value={form.endTime} onValueChange={(v) => setF({ endTime: v })}>
                    <SelectTrigger className="h-9 text-sm">
                      <SelectValue>{fmt12(form.endTime)}</SelectValue>
                    </SelectTrigger>
                    <SelectContent className="max-h-52">
                      {TIME_OPTIONS.filter((t) => t > form.startTime).map((t) => (
                        <SelectItem key={t} value={t}>{fmt12(t)}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}

            {/* Optional reason */}
            <div>
              <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest mb-1">
                Reason <span className="normal-case">(optional)</span>
              </p>
              <Input
                placeholder={form.type === "unavailable" ? "e.g. Vacation, Sick day…" : "e.g. Holiday hours…"}
                value={form.reason}
                onChange={(e) => setF({ reason: e.target.value })}
                className="h-9 text-sm"
              />
            </div>

            {/* Error */}
            {form.error && (
              <div className="flex items-center gap-2 text-red-600 text-sm">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                {form.error}
              </div>
            )}

            {/* Conflict confirmation */}
            {form.showConflictConfirm && form.conflicts.length > 0 && (
              <div className="rounded-xl border border-yellow-300 bg-yellow-50 p-4 space-y-3">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-yellow-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm font-semibold text-yellow-900">
                    {form.conflicts.length} existing booking{form.conflicts.length > 1 ? "s" : ""} conflict{form.conflicts.length === 1 ? "s" : ""} with this period
                  </p>
                </div>
                <ul className="space-y-1 pl-6">
                  {form.conflicts.slice(0, 5).map((c) => (
                    <li key={c.bookingId} className="text-xs text-yellow-800">
                      {fmtDate(c.bookingDate)} at {fmt12(c.bookingTime)} — {c.clientName} ({c.serviceName})
                    </li>
                  ))}
                  {form.conflicts.length > 5 && (
                    <li className="text-xs text-yellow-700 italic">
                      +{form.conflicts.length - 5} more…
                    </li>
                  )}
                </ul>
                <p className="text-xs text-yellow-800">
                  These bookings will <strong>not</strong> be cancelled automatically. You must contact the clients manually.
                </p>
                <div className="flex gap-2 pt-1">
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1 border-yellow-400 text-yellow-800 hover:bg-yellow-100"
                    onClick={() => setF({ showConflictConfirm: false, conflicts: [] })}
                  >
                    Go back
                  </Button>
                  <Button
                    size="sm"
                    className="flex-1 bg-foreground text-background hover:bg-foreground/90"
                    disabled={form.saving}
                    onClick={() => handleSaveOverride(true)}
                  >
                    {form.saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Save anyway"}
                  </Button>
                </div>
              </div>
            )}

            {/* Save button (hidden when showing conflict confirm) */}
            {!form.showConflictConfirm && (
              <Button
                className="w-full bg-foreground text-background hover:bg-foreground/90"
                disabled={form.saving}
                onClick={() => handleSaveOverride(false)}
              >
                {form.saving ? (
                  <><Loader2 className="w-4 h-4 animate-spin mr-2" />Saving…</>
                ) : (
                  form.type === "unavailable" ? "Block time off" : "Save special hours"
                )}
              </Button>
            )}
          </div>
        )}

        {/* ── Upcoming overrides list ── */}
        {overridesLoading ? (
          <div className="space-y-2">
            {[1, 2].map((i) => (
              <div key={i} className="h-16 bg-muted animate-pulse rounded-xl" />
            ))}
          </div>
        ) : overrides.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground text-sm border border-dashed rounded-xl">
            No upcoming time off or special hours
          </div>
        ) : (
          <div className="space-y-2">
            {overrides.map((ov) => (
              <div
                key={ov.id}
                className="flex items-center justify-between gap-3 border rounded-xl p-4 bg-card"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className={`mt-0.5 w-2 h-2 rounded-full flex-shrink-0 ${
                    ov.type === "unavailable" ? "bg-red-500" : "bg-blue-500"
                  }`} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-semibold text-foreground">
                        {ov.start_date === ov.end_date
                          ? fmtDate(ov.start_date)
                          : `${fmtDate(ov.start_date)} — ${fmtDate(ov.end_date)}`}
                      </span>
                      <Badge
                        variant="secondary"
                        className={`text-[10px] px-2 py-0 ${
                          ov.type === "unavailable"
                            ? "bg-red-100 text-red-700"
                            : "bg-blue-100 text-blue-700"
                        }`}
                      >
                        {ov.type === "unavailable" ? "Time off" : "Special hours"}
                      </Badge>
                    </div>
                    {ov.type === "custom_hours" && ov.start_time && ov.end_time && (
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {fmt12(ov.start_time.slice(0, 5))} — {fmt12(ov.end_time.slice(0, 5))}
                      </p>
                    )}
                    {ov.reason && (
                      <p className="text-xs text-muted-foreground truncate mt-0.5">{ov.reason}</p>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  aria-label="Delete override"
                  disabled={deletingId === ov.id}
                  onClick={() => handleDeleteOverride(ov.id)}
                  className="flex-shrink-0 p-1.5 rounded-lg text-muted-foreground hover:text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
                >
                  {deletingId === ov.id
                    ? <Loader2 className="w-4 h-4 animate-spin" />
                    : <Trash2 className="w-4 h-4" />
                  }
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
