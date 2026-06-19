"use client"

import { useState, useEffect } from "react"
import { useLanguage } from "@/lib/i18n"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { GraduationCap, User, Phone, Mail, Calendar, FileText } from "lucide-react"
import { getRegistrations, updateRegistrationStatus } from "@/app/actions/admin"
import type { ProgramRegistration } from "@/lib/types/database"

export default function AdminRegistrationsPage() {
  const { language } = useLanguage()
  const [registrations, setRegistrations] = useState<ProgramRegistration[]>([])
  const [selectedRegistration, setSelectedRegistration] = useState<ProgramRegistration | null>(null)
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadRegistrations()
  }, [])

  async function loadRegistrations() {
    setLoading(true)
    const result = await getRegistrations()
    if (result.data) {
      setRegistrations(result.data)
    }
    setLoading(false)
  }

  async function handleStatusChange(registrationId: string, status: string) {
    await updateRegistrationStatus(registrationId, status as ProgramRegistration['status'])
    setRegistrations(registrations.map(r => 
      r.id === registrationId ? { ...r, status: status as ProgramRegistration['status'] } : r
    ))
    if (selectedRegistration?.id === registrationId) {
      setSelectedRegistration({ ...selectedRegistration, status: status as ProgramRegistration['status'] })
    }
  }

  const filteredRegistrations = statusFilter === "all" 
    ? registrations 
    : registrations.filter(r => r.status === statusFilter)

  const statusColors: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
    pending: "outline",
    approved: "default",
    rejected: "destructive"
  }

  const statusLabels: Record<string, Record<string, string>> = {
    pending: { fr: "En attente", en: "Pending" },
    approved: { fr: "Approuvé", en: "Approved" },
    rejected: { fr: "Rejeté", en: "Rejected" }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-serif font-bold">
          {language === "fr" ? "Inscriptions Académie" : "Academy Registrations"}
        </h1>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{language === "fr" ? "Tous" : "All"}</SelectItem>
            <SelectItem value="pending">{language === "fr" ? "En attente" : "Pending"}</SelectItem>
            <SelectItem value="approved">{language === "fr" ? "Approuvé" : "Approved"}</SelectItem>
            <SelectItem value="rejected">{language === "fr" ? "Rejeté" : "Rejected"}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-4">
        {loading ? (
          <div className="text-center py-8 text-muted-foreground">
            {language === "fr" ? "Chargement..." : "Loading..."}
          </div>
        ) : filteredRegistrations.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            {language === "fr" ? "Aucune inscription trouvée" : "No registrations found"}
          </div>
        ) : (
          filteredRegistrations.map(registration => (
            <Card 
              key={registration.id}
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => setSelectedRegistration(registration)}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-full bg-gold/10 flex items-center justify-center">
                      <GraduationCap className="h-6 w-6 text-gold" />
                    </div>
                    <div>
                      <div className="font-medium">
                        {registration.first_name} {registration.last_name}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {registration.program_name}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <Badge variant={statusColors[registration.status]}>
                      {statusLabels[registration.status][language]}
                    </Badge>
                    <div className="text-sm text-muted-foreground">
                      {new Date(registration.created_at).toLocaleDateString(language === "fr" ? "fr-CA" : "en-CA")}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Registration Detail Dialog */}
      <Dialog open={!!selectedRegistration} onOpenChange={() => setSelectedRegistration(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {language === "fr" ? "Détails de l'inscription" : "Registration Details"}
            </DialogTitle>
            <DialogDescription>
              {selectedRegistration?.program_name}
            </DialogDescription>
          </DialogHeader>

          {selectedRegistration && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span>{selectedRegistration.first_name} {selectedRegistration.last_name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm truncate">{selectedRegistration.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span>{selectedRegistration.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">
                    {new Date(selectedRegistration.created_at).toLocaleDateString(language === "fr" ? "fr-CA" : "en-CA")}
                  </span>
                </div>
              </div>

              <div>
                <div className="font-medium mb-1 flex items-center gap-2">
                  <GraduationCap className="h-4 w-4" />
                  {language === "fr" ? "Niveau d'expérience" : "Experience Level"}
                </div>
                <Badge variant="secondary">{selectedRegistration.experience_level}</Badge>
              </div>

              {selectedRegistration.message && (
                <div>
                  <div className="font-medium mb-1 flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    {language === "fr" ? "Message" : "Message"}
                  </div>
                  <p className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-lg">
                    {selectedRegistration.message}
                  </p>
                </div>
              )}

              <div>
                <div className="font-medium mb-2">{language === "fr" ? "Statut" : "Status"}</div>
                <Select
                  value={selectedRegistration.status}
                  onValueChange={(value) => handleStatusChange(selectedRegistration.id, value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">{language === "fr" ? "En attente" : "Pending"}</SelectItem>
                    <SelectItem value="approved">{language === "fr" ? "Approuvé" : "Approved"}</SelectItem>
                    <SelectItem value="rejected">{language === "fr" ? "Rejeté" : "Rejected"}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
