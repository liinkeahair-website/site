"use client"

import { useState, useEffect } from "react"
import { useLanguage } from "@/lib/i18n"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from "@/components/ui/tabs"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import {
  Search,
  User,
  Phone,
  Mail,
  Calendar,
  Star,
  Crown,
  Plus,
  Trash2,
  Minus,
  Loader2,
  Sparkles,
  UserPlus,
} from "lucide-react"
import {
  getAllClients,
  toggleVipStatus,
  toggleNoDeposit,
  addClientNote,
  deleteClientNote,
  getClientNotes,
  getClientBookings,
  adjustLoyaltyPoints,
  getLoyaltyTransactions,
  createClientAccount,
  deleteClient,
} from "@/app/actions/admin"
import type {
  Profile,
  ClientNote,
  Booking,
  LoyaltyTransaction,
} from "@/lib/types/database"

export default function AdminClientsPage({ isSuperAdmin }: { isSuperAdmin: boolean }) {
  const { language } = useLanguage()
  const [clients, setClients] = useState<Profile[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedClient, setSelectedClient] = useState<Profile | null>(null)
  const [clientNotes, setClientNotes] = useState<ClientNote[]>([])
  const [clientBookings, setClientBookings] = useState<Booking[]>([])
  const [transactions, setTransactions] = useState<LoyaltyTransaction[]>([])
  const [newNote, setNewNote] = useState("")
  const [pointsDelta, setPointsDelta] = useState<number>(50)
  const [pointsReason, setPointsReason] = useState("")
  const [adjustingPoints, setAdjustingPoints] = useState(false)
  const [loading, setLoading] = useState(true)
  const [addingNote, setAddingNote] = useState(false)

  // Create account dialog
  const [createOpen, setCreateOpen] = useState(false)
  const [createForm, setCreateForm] = useState({ email: "", password: "", firstName: "", lastName: "", phone: "" })
  const [createError, setCreateError] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)

  // Delete client confirmation
  const [confirmDelete, setConfirmDelete] = useState<Profile | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  useEffect(() => {
    loadClients()
  }, [])

  async function loadClients() {
    setLoading(true)
    const res = await getAllClients()
    if (res.data) setClients(res.data as Profile[])
    setLoading(false)
  }

  async function openClientDetails(client: Profile) {
    setSelectedClient(client)
    const [notesRes, bookingsRes, txRes] = await Promise.all([
      getClientNotes(client.id),
      getClientBookings(client.id),
      getLoyaltyTransactions(client.id),
    ])
    setClientNotes((notesRes.data ?? []) as ClientNote[])
    setClientBookings((bookingsRes.data ?? []) as Booking[])
    setTransactions((txRes.data ?? []) as LoyaltyTransaction[])
  }

  async function handleVIPToggle(clientId: string, isVIP: boolean) {
    await toggleVipStatus(clientId, isVIP)
    setClients((prev) =>
      prev.map((c) => (c.id === clientId ? { ...c, is_vip: isVIP } : c)),
    )
    if (selectedClient?.id === clientId)
      setSelectedClient({ ...selectedClient, is_vip: isVIP })
  }

  async function handleNoDepositToggle(clientId: string, noDeposit: boolean) {
    await toggleNoDeposit(clientId, noDeposit)
    setClients((prev) =>
      prev.map((c) => (c.id === clientId ? { ...c, no_deposit: noDeposit } : c)),
    )
    if (selectedClient?.id === clientId)
      setSelectedClient({ ...selectedClient, no_deposit: noDeposit })
  }

  async function handleAddNote() {
    if (!selectedClient || !newNote.trim()) return
    setAddingNote(true)
    const res = await addClientNote(selectedClient.id, newNote.trim())
    if (res.data) {
      setClientNotes([res.data as ClientNote, ...clientNotes])
      setNewNote("")
    }
    setAddingNote(false)
  }

  async function handleDeleteNote(noteId: string) {
    await deleteClientNote(noteId)
    setClientNotes((prev) => prev.filter((n) => n.id !== noteId))
  }

  async function handleAdjustPoints(direction: 1 | -1) {
    if (!selectedClient) return
    const delta = direction * Math.abs(pointsDelta || 0)
    if (!delta) return
    setAdjustingPoints(true)
    const res = await adjustLoyaltyPoints(
      selectedClient.id,
      delta,
      pointsReason || (direction > 0 ? "manual_credit" : "manual_debit"),
    )
    setAdjustingPoints(false)
    const errorMsg = (res as { error?: string }).error
    if (errorMsg) {
      alert(errorMsg)
      return
    }
    const newBalance = (res as { balance?: number }).balance
    if (typeof newBalance === "number") {
      setSelectedClient({ ...selectedClient, loyalty_points: newBalance })
      setClients((prev) =>
        prev.map((c) =>
          c.id === selectedClient.id ? { ...c, loyalty_points: newBalance } : c,
        ),
      )
      const txRes = await getLoyaltyTransactions(selectedClient.id)
      setTransactions((txRes.data ?? []) as LoyaltyTransaction[])
    }
    setPointsReason("")
  }

  async function handleCreateAccount() {
    if (!createForm.email || !createForm.password || !createForm.firstName) {
      setCreateError(language === "fr" ? "Courriel, prénom et mot de passe sont requis." : "Email, first name and password are required.")
      return
    }
    setCreating(true)
    setCreateError(null)
    const res = await createClientAccount({
      email: createForm.email,
      password: createForm.password,
      firstName: createForm.firstName,
      lastName: createForm.lastName,
      phone: createForm.phone,
    })
    setCreating(false)
    if ("error" in res && res.error) {
      setCreateError(res.error)
      return
    }
    setCreateOpen(false)
    setCreateForm({ email: "", password: "", firstName: "", lastName: "", phone: "" })
    await loadClients()
  }

  async function handleDeleteClient() {
    if (!confirmDelete) return
    setDeleting(true)
    setDeleteError(null)
    const res = await deleteClient(confirmDelete.id)
    setDeleting(false)
    const err = (res as { error?: string }).error
    if (err) {
      setDeleteError(
        err === "cannot_delete_staff"
          ? language === "fr"
            ? "Impossible de supprimer un compte administrateur ou styliste."
            : "Cannot delete an admin or stylist account."
          : err,
      )
      return
    }
    const deletedId = confirmDelete.id
    setClients((prev) => prev.filter((c) => c.id !== deletedId))
    setConfirmDelete(null)
    // Close the detail dialog if the deleted client was open
    if (selectedClient?.id === deletedId) setSelectedClient(null)
  }

  const filteredClients = clients.filter((client) => {
    const fullName = `${client.first_name ?? ""} ${client.last_name ?? ""}`
      .toLowerCase()
      .trim()
    const q = searchQuery.toLowerCase()
    return (
      fullName.includes(q) ||
      (client.phone ?? "").toLowerCase().includes(q) ||
      (client.email ?? "").toLowerCase().includes(q)
    )
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold">
            {language === "fr" ? "Base de clients" : "Clients database"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {language === "fr"
              ? `${clients.length} clients enregistrés`
              : `${clients.length} clients registered`}
          </p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={
                language === "fr"
                  ? "Rechercher (nom, courriel, tél)..."
                  : "Search (name, email, phone)..."
              }
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <Button
            onClick={() => setCreateOpen(true)}
            className="bg-charcoal text-ivory hover:bg-charcoal/90 gap-2 shrink-0"
          >
            <UserPlus className="h-4 w-4" />
            {language === "fr" ? "Créer un compte" : "Create account"}
          </Button>
        </div>
      </div>

      <div className="grid gap-3">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-6 h-6 animate-spin text-gold" />
          </div>
        ) : filteredClients.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            {language === "fr" ? "Aucun client trouvé" : "No clients found"}
          </div>
        ) : (
          filteredClients.map((client) => (
            <Card
              key={client.id}
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => openClientDetails(client)}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-full bg-charcoal/10 flex items-center justify-center shrink-0">
                      <User className="h-6 w-6 text-charcoal" />
                    </div>
                    <div>
                      <div className="font-medium flex items-center gap-2">
                        {client.first_name ?? ""} {client.last_name ?? ""}
                        {client.is_vip && (
                          <Crown className="h-4 w-4 text-gold" />
                        )}
                      </div>
                      <div className="text-sm text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-1 mt-0.5">
                        {client.email && (
                          <span className="flex items-center gap-1">
                            <Mail className="h-3 w-3" />
                            {client.email}
                          </span>
                        )}
                        {client.phone && (
                          <span className="flex items-center gap-1">
                            <Phone className="h-3 w-3" />
                            {client.phone}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant="secondary" className="gap-1">
                      <Star className="h-3.5 w-3.5 text-gold" />
                      {client.loyalty_points} pts
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <Dialog
        open={!!selectedClient}
        onOpenChange={() => setSelectedClient(null)}
      >
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 font-serif">
              {selectedClient?.first_name} {selectedClient?.last_name}
              {selectedClient?.is_vip && (
                <Crown className="h-5 w-5 text-gold" />
              )}
            </DialogTitle>
            <DialogDescription>
              {selectedClient?.email ?? ""}
            </DialogDescription>
          </DialogHeader>

          {selectedClient && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="p-3 rounded-lg bg-muted/50">
                  <div className="text-xs text-muted-foreground">
                    {language === "fr" ? "Points" : "Points"}
                  </div>
                  <div className="text-xl font-semibold flex items-center gap-1">
                    <Star className="h-4 w-4 text-gold" />
                    {selectedClient.loyalty_points}
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <div className="text-xs text-muted-foreground">
                    {language === "fr" ? "Total dépensé" : "Total spent"}
                  </div>
                  <div className="text-xl font-semibold">
                    ${Number(selectedClient.total_spent ?? 0).toFixed(0)}
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <div className="text-xs text-muted-foreground">
                    {language === "fr" ? "Téléphone" : "Phone"}
                  </div>
                  <div className="text-sm font-medium">
                    {selectedClient.phone ?? "-"}
                  </div>
                </div>
              </div>

              {/* VIP toggle — super admin only */}
              {isSuperAdmin && (
              <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                <div>
                  <Label className="font-medium">
                    {language === "fr" ? "Statut VIP" : "VIP Status"}
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    {language === "fr"
                      ? "Avantages exclusifs et tarifs préférentiels"
                      : "Exclusive benefits and preferred rates"}
                  </p>
                </div>
                <Switch
                  checked={selectedClient.is_vip}
                  onCheckedChange={(checked) =>
                    handleVIPToggle(selectedClient.id, checked)
                  }
                />
              </div>
              )}

              {/* No deposit toggle — super admin only */}
              {isSuperAdmin && (
              <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                <div>
                  <Label className="font-medium">
                    {language === "fr" ? "Dépôt requis" : "Waive Deposit"}
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    {language === "fr"
                      ? "Cette personne peut réserver sans payer de dépôt"
                      : "This person can book without paying a deposit"}
                  </p>
                </div>
                <Switch
                  checked={!!selectedClient.no_deposit}
                  onCheckedChange={(checked) =>
                    handleNoDepositToggle(selectedClient.id, checked)
                  }
                />
              </div>
              )}

              <Tabs defaultValue={isSuperAdmin ? "points" : "bookings"}>
                <TabsList className={`grid w-full ${isSuperAdmin ? "grid-cols-3" : "grid-cols-2"}`}>
                  {isSuperAdmin && (
                  <TabsTrigger value="points">
                    {language === "fr" ? "Points" : "Points"}
                  </TabsTrigger>
                  )}
                  <TabsTrigger value="bookings">
                    {language === "fr" ? "RDV" : "Bookings"}
                  </TabsTrigger>
                  <TabsTrigger value="notes">
                    {language === "fr" ? "Notes" : "Notes"}
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="points" className="space-y-4 pt-4">
                  <Card>
                    <CardContent className="p-4 space-y-3">
                      <Label className="font-medium flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-gold" />
                        {language === "fr"
                          ? "Ajuster les points"
                          : "Adjust points"}
                      </Label>
                      <div className="flex flex-wrap gap-2 items-end">
                        <div className="space-y-1">
                          <Label className="text-xs">
                            {language === "fr" ? "Montant" : "Amount"}
                          </Label>
                          <Input
                            type="number"
                            value={pointsDelta}
                            onChange={(e) =>
                              setPointsDelta(Number(e.target.value))
                            }
                            className="w-24"
                          />
                        </div>
                        <div className="space-y-1 flex-1 min-w-[180px]">
                          <Label className="text-xs">
                            {language === "fr" ? "Raison" : "Reason"}
                          </Label>
                          <Input
                            value={pointsReason}
                            onChange={(e) => setPointsReason(e.target.value)}
                            placeholder={
                              language === "fr"
                                ? "ex: bonus anniversaire"
                                : "e.g. birthday bonus"
                            }
                          />
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => handleAdjustPoints(1)}
                            disabled={adjustingPoints || !pointsDelta}
                            className="bg-charcoal text-ivory hover:bg-charcoal/90"
                          >
                            <Plus className="w-4 h-4 mr-1" />
                            {language === "fr" ? "Créditer" : "Credit"}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleAdjustPoints(-1)}
                            disabled={adjustingPoints || !pointsDelta}
                          >
                            <Minus className="w-4 h-4 mr-1" />
                            {language === "fr" ? "Débiter" : "Debit"}
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <div>
                    <h4 className="font-medium mb-2 text-sm">
                      {language === "fr" ? "Historique" : "History"}
                    </h4>
                    {transactions.length === 0 ? (
                      <p className="text-sm text-muted-foreground">
                        {language === "fr"
                          ? "Aucune transaction"
                          : "No transactions"}
                      </p>
                    ) : (
                      <div className="space-y-1 max-h-64 overflow-y-auto">
                        {transactions.map((tx) => (
                          <div
                            key={tx.id}
                            className="flex items-center justify-between text-sm p-2 rounded bg-muted/30"
                          >
                            <div>
                              <div className="font-medium">{tx.reason}</div>
                              <div className="text-xs text-muted-foreground">
                                {new Date(tx.created_at).toLocaleString(
                                  language === "fr" ? "fr-CA" : "en-CA",
                                )}
                              </div>
                            </div>
                            <div
                              className={`font-semibold ${
                                tx.points >= 0
                                  ? "text-green-600"
                                  : "text-red-600"
                              }`}
                            >
                              {tx.points >= 0 ? "+" : ""}
                              {tx.points}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="bookings" className="pt-4">
                  {clientBookings.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-6">
                      {language === "fr"
                        ? "Aucun rendez-vous"
                        : "No appointments"}
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {clientBookings.map((booking) => (
                        <div
                          key={booking.id}
                          className="flex items-center justify-between p-3 bg-muted/30 rounded"
                        >
                          <div>
                            <div className="text-sm font-medium">
                              {booking.service_name}
                            </div>
                            <div className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                              <Calendar className="w-3 h-3" />
                              {booking.booking_date} - {booking.booking_time}
                            </div>
                          </div>
                          <Badge
                            variant={
                              booking.status === "completed"
                                ? "default"
                                : booking.status === "confirmed"
                                  ? "secondary"
                                  : booking.status === "cancelled"
                                    ? "destructive"
                                    : "outline"
                            }
                          >
                            {booking.status}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="notes" className="space-y-3 pt-4">
                  <div className="flex gap-2">
                    <Textarea
                      placeholder={
                        language === "fr"
                          ? "Ajouter une note..."
                          : "Add a note..."
                      }
                      value={newNote}
                      onChange={(e) => setNewNote(e.target.value)}
                      className="min-h-[80px]"
                    />
                    <Button
                      onClick={handleAddNote}
                      disabled={!newNote.trim() || addingNote}
                      className="self-end bg-charcoal text-ivory hover:bg-charcoal/90"
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>

                  {clientNotes.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      {language === "fr" ? "Aucune note" : "No notes"}
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {clientNotes.map((note) => (
                        <div
                          key={note.id}
                          className="p-3 bg-muted/30 rounded-lg"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-sm whitespace-pre-wrap flex-1">
                              {note.note}
                            </p>
                            {isSuperAdmin && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 text-muted-foreground hover:text-destructive shrink-0"
                              onClick={() => handleDeleteNote(note.id)}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">
                            {new Date(note.created_at).toLocaleString(
                              language === "fr" ? "fr-CA" : "en-CA",
                            )}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </TabsContent>
              </Tabs>

              {/* Danger zone — super admin only */}
              {isSuperAdmin && (
                <div className="pt-4 border-t">
                  <Button
                    variant="outline"
                    className="w-full text-destructive border-destructive/30 hover:bg-destructive/10 hover:text-destructive gap-2"
                    onClick={() => {
                      setDeleteError(null)
                      setConfirmDelete(selectedClient)
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                    {language === "fr" ? "Supprimer ce client" : "Delete this client"}
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete confirmation dialog */}
      <Dialog
        open={!!confirmDelete}
        onOpenChange={(o) => { if (!o && !deleting) { setConfirmDelete(null); setDeleteError(null) } }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif flex items-center gap-2 text-destructive">
              <Trash2 className="h-5 w-5" />
              {language === "fr" ? "Supprimer le client" : "Delete client"}
            </DialogTitle>
            <DialogDescription>
              {language === "fr"
                ? `Cette action est irréversible. Le compte de ${confirmDelete?.first_name ?? ""} ${confirmDelete?.last_name ?? ""} sera supprimé définitivement, avec ses points et ses notes. L'historique des rendez-vous est conservé mais anonymisé.`
                : `This action cannot be undone. ${confirmDelete?.first_name ?? ""} ${confirmDelete?.last_name ?? ""}'s account will be permanently deleted, along with their points and notes. Appointment history is kept but anonymized.`}
            </DialogDescription>
          </DialogHeader>

          {deleteError && (
            <p className="text-sm text-destructive">{deleteError}</p>
          )}

          <div className="flex gap-2 pt-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => { setConfirmDelete(null); setDeleteError(null) }}
              disabled={deleting}
            >
              {language === "fr" ? "Annuler" : "Cancel"}
            </Button>
            <Button
              className="flex-1 bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={handleDeleteClient}
              disabled={deleting}
            >
              {deleting
                ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />{language === "fr" ? "Suppression..." : "Deleting..."}</>
                : <><Trash2 className="h-4 w-4 mr-2" />{language === "fr" ? "Supprimer" : "Delete"}</>
              }
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Create Account Dialog */}
      <Dialog open={createOpen} onOpenChange={(o) => { setCreateOpen(o); setCreateError(null) }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif">
              {language === "fr" ? "Créer un compte client" : "Create client account"}
            </DialogTitle>
            <DialogDescription>
              {language === "fr"
                ? "Le compte sera immédiatement actif. Le client reçoit 100 points de bienvenue."
                : "The account will be immediately active. The client receives 100 welcome points."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>{language === "fr" ? "Prénom *" : "First name *"}</Label>
                <Input
                  value={createForm.firstName}
                  onChange={(e) => setCreateForm({ ...createForm, firstName: e.target.value })}
                  placeholder="Marie"
                />
              </div>
              <div className="space-y-1.5">
                <Label>{language === "fr" ? "Nom" : "Last name"}</Label>
                <Input
                  value={createForm.lastName}
                  onChange={(e) => setCreateForm({ ...createForm, lastName: e.target.value })}
                  placeholder="Dupont"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>{language === "fr" ? "Courriel *" : "Email *"}</Label>
              <Input
                type="email"
                value={createForm.email}
                onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                placeholder="marie@exemple.com"
              />
            </div>

            <div className="space-y-1.5">
              <Label>{language === "fr" ? "Téléphone" : "Phone"}</Label>
              <Input
                type="tel"
                value={createForm.phone}
                onChange={(e) => setCreateForm({ ...createForm, phone: e.target.value })}
                placeholder="514-000-0000"
              />
            </div>

            <div className="space-y-1.5">
              <Label>{language === "fr" ? "Mot de passe *" : "Password *"}</Label>
              <Input
                type="password"
                value={createForm.password}
                onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                placeholder={language === "fr" ? "Min. 6 caractères" : "Min. 6 characters"}
              />
            </div>

            {createError && (
              <p className="text-sm text-destructive">{createError}</p>
            )}

            <div className="flex gap-2 pt-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setCreateOpen(false)}
                disabled={creating}
              >
                {language === "fr" ? "Annuler" : "Cancel"}
              </Button>
              <Button
                className="flex-1 bg-charcoal text-ivory hover:bg-charcoal/90"
                onClick={handleCreateAccount}
                disabled={creating}
              >
                {creating
                  ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />{language === "fr" ? "Création..." : "Creating..."}</>
                  : <><UserPlus className="h-4 w-4 mr-2" />{language === "fr" ? "Créer le compte" : "Create account"}</>
                }
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
