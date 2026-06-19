"use client"

import { useEffect, useState, useCallback } from "react"
import { useSearchParams } from "next/navigation"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import { Users, Search, Phone, Mail, Calendar, DollarSign, Clock } from "lucide-react"
import {
  getStaffClients,
  getStaffClientBookings,
} from "@/app/actions/staff"
import type { Booking } from "@/lib/types/database"

type StaffClient = {
  id: string
  name: string
  email: string
  phone: string | null
  bookingCount: number
  lastVisit: string | null
  totalSpent: number
}

const STATUS_COLORS: Record<string, string> = {
  pending:   "bg-yellow-100 text-yellow-800",
  confirmed: "bg-blue-100   text-blue-800",
  completed: "bg-green-100  text-green-800",
  cancelled: "bg-red-100    text-red-800",
}

function fmt12(time: string) {
  const [h, m] = time.split(":").map(Number)
  const ampm = h >= 12 ? "PM" : "AM"
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${ampm}`
}

function fmtDate(dateStr: string) {
  const d = new Date(dateStr + "T12:00:00")
  return d.toLocaleDateString("en-CA", { month: "short", day: "numeric", year: "numeric" })
}

function initials(name: string) {
  return name.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase()
}

export default function StaffClientsPage() {
  const searchParams = useSearchParams()
  const staffParam = searchParams.get("staff")

  const [clients, setClients] = useState<StaffClient[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [selected, setSelected] = useState<StaffClient | null>(null)
  const [history, setHistory] = useState<Booking[]>([])
  const [historyLoading, setHistoryLoading] = useState(false)

  useEffect(() => {
    getStaffClients(staffParam).then((data) => {
      setClients(data)
      setLoading(false)
    })
  }, [staffParam])

  const openClient = useCallback(async (client: StaffClient) => {
    setSelected(client)
    setHistoryLoading(true)
    const bookings = await getStaffClientBookings(client.id, staffParam)
    setHistory(bookings)
    setHistoryLoading(false)
  }, [staffParam])

  const filtered = clients.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.email.toLowerCase().includes(search.toLowerCase()) ||
    (c.phone ?? "").includes(search)
  )

  return (
    <div className="px-4 pt-5 pb-4 space-y-4">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-serif font-bold text-foreground">Clients</h1>
        <p className="text-sm text-muted-foreground">
          {loading ? "Loading…" : `${clients.length} client${clients.length !== 1 ? "s" : ""}`}
        </p>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          className="pl-9"
          placeholder="Search by name, email, or phone"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Loading */}
      {loading && (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-16 bg-muted animate-pulse rounded-xl" />
          ))}
        </div>
      )}

      {/* Empty state */}
      {!loading && filtered.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <Users className="w-12 h-12 text-muted-foreground/30 mb-3" />
          <p className="font-medium text-muted-foreground">
            {search ? "No clients found" : "No clients yet"}
          </p>
        </div>
      )}

      {/* Client list */}
      {!loading && filtered.length > 0 && (
        <div className="space-y-2">
          {filtered.map((client) => (
            <button
              key={client.id}
              className="w-full text-left bg-card border rounded-xl p-4 shadow-sm active:scale-[0.98] transition-transform"
              onClick={() => openClient(client)}
            >
              <div className="flex items-center gap-3">
                {/* Avatar */}
                <div className="w-10 h-10 rounded-full bg-charcoal text-ivory flex items-center justify-center text-sm font-bold flex-shrink-0">
                  {initials(client.name)}
                </div>

                <div className="min-w-0 flex-1 space-y-0.5">
                  <p className="font-semibold truncate">{client.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{client.email}</p>
                </div>

                <div className="flex flex-col items-end gap-1 flex-shrink-0">
                  <span className="text-xs font-medium bg-charcoal/5 text-charcoal px-2 py-0.5 rounded-full">
                    {client.bookingCount} {client.bookingCount === 1 ? "visit" : "visits"}
                  </span>
                  {client.lastVisit && (
                    <span className="text-[10px] text-muted-foreground">
                      Last: {fmtDate(client.lastVisit)}
                    </span>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Client detail dialog */}
      <Dialog open={!!selected} onOpenChange={(o) => { if (!o) { setSelected(null); setHistory([]) } }}>
        <DialogContent className="max-w-sm max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-serif text-lg">Client Details</DialogTitle>
          </DialogHeader>

          {selected && (
            <div className="space-y-4">
              {/* Identity */}
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-charcoal text-ivory flex items-center justify-center text-base font-bold flex-shrink-0">
                  {initials(selected.name)}
                </div>
                <div>
                  <p className="text-lg font-bold">{selected.name}</p>
                  <p className="text-sm text-muted-foreground">{selected.email}</p>
                </div>
              </div>

              {/* Contact */}
              <div className="space-y-2 text-sm">
                {selected.phone && (
                  <a href={`tel:${selected.phone}`} className="flex items-center gap-2 text-blue-600">
                    <Phone className="w-4 h-4" /> {selected.phone}
                  </a>
                )}
                <a href={`mailto:${selected.email}`} className="flex items-center gap-2 text-blue-600 break-all">
                  <Mail className="w-4 h-4 flex-shrink-0" /> {selected.email}
                </a>
              </div>

              <Separator />

              {/* Stats */}
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="bg-muted/50 rounded-xl p-3">
                  <Calendar className="w-4 h-4 text-muted-foreground mx-auto mb-1" />
                  <p className="text-lg font-bold">{selected.bookingCount}</p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Visits</p>
                </div>
                <div className="bg-muted/50 rounded-xl p-3">
                  <DollarSign className="w-4 h-4 text-muted-foreground mx-auto mb-1" />
                  <p className="text-lg font-bold">
                    ${((selected.totalSpent) / 100).toFixed(0)}
                  </p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Spent</p>
                </div>
                <div className="bg-muted/50 rounded-xl p-3">
                  <Clock className="w-4 h-4 text-muted-foreground mx-auto mb-1" />
                  <p className="text-base font-bold truncate">
                    {selected.lastVisit ? fmtDate(selected.lastVisit) : "—"}
                  </p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Last visit</p>
                </div>
              </div>

              <Separator />

              {/* Booking history */}
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-widest mb-2">
                  Booking History
                </p>
                {historyLoading && (
                  <div className="space-y-2">
                    {[1, 2].map((i) => <div key={i} className="h-12 bg-muted animate-pulse rounded-lg" />)}
                  </div>
                )}
                {!historyLoading && history.length === 0 && (
                  <p className="text-sm text-muted-foreground">No bookings found</p>
                )}
                {!historyLoading && history.length > 0 && (
                  <div className="space-y-2">
                    {history.map((b) => (
                      <div key={b.id} className="border rounded-lg p-3 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-medium">
                            {fmtDate(b.booking_date)} {fmt12(b.booking_time)}
                          </span>
                          <Badge className={`text-[10px] ${STATUS_COLORS[b.status] ?? "bg-muted"}`}>
                            {b.status}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">{b.service_name}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
