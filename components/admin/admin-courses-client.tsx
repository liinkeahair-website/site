"use client"

import { useEffect, useState } from "react"
import { useLanguage } from "@/lib/i18n"
import {
  getCourses,
  createCourse,
  updateCourse,
  deleteCourse,
} from "@/app/actions/admin"
import type { AcademyCourse } from "@/lib/types/database"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { BookOpen, Plus, Pencil, Trash2, Clock, Users, DollarSign, Loader2 } from "lucide-react"

const emptyForm = {
  name_fr: "",
  name_en: "",
  description_fr: "",
  description_en: "",
  price: 0,
  duration_hours: 1,
  max_participants: 6,
  skill_level: "beginner",
  is_active: true,
}

export default function AdminCoursesPage() {
  const { language } = useLanguage()
  const [courses, setCourses] = useState<AcademyCourse[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<AcademyCourse | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    load()
  }, [])

  async function load() {
    setLoading(true)
    const res = await getCourses()
    setCourses((res.data ?? []) as AcademyCourse[])
    setLoading(false)
  }

  function openCreate() {
    setEditing(null)
    setForm(emptyForm)
    setError(null)
    setOpen(true)
  }

  function openEdit(course: AcademyCourse) {
    setEditing(course)
    setForm({
      name_fr: course.name_fr,
      name_en: course.name_en,
      description_fr: course.description_fr ?? "",
      description_en: course.description_en ?? "",
      price: Number(course.price),
      duration_hours: Number(course.duration_hours),
      max_participants: course.max_participants ?? 6,
      skill_level: course.skill_level ?? "beginner",
      is_active: course.is_active,
    })
    setError(null)
    setOpen(true)
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    const payload = {
      name_fr: form.name_fr,
      name_en: form.name_en,
      description_fr: form.description_fr || undefined,
      description_en: form.description_en || undefined,
      price: Number(form.price),
      duration_hours: Number(form.duration_hours),
      max_participants: Number(form.max_participants),
      skill_level: form.skill_level,
      is_active: form.is_active,
    }
    const res = editing
      ? await updateCourse(editing.id, payload)
      : await createCourse(payload)
    setSaving(false)
    if ((res as { error?: string }).error) {
      setError((res as { error?: string }).error ?? "Error")
      return
    }
    setOpen(false)
    await load()
  }

  async function handleDelete(course: AcademyCourse) {
    if (
      !confirm(
        language === "fr"
          ? `Supprimer la formation « ${course.name_fr} » ?`
          : `Delete course "${course.name_en}"?`,
      )
    )
      return
    const res = await deleteCourse(course.id)
    if ((res as { error?: string }).error) {
      alert((res as { error?: string }).error)
      return
    }
    await load()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif font-bold">
            {language === "fr" ? "Formations" : "Courses"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {language === "fr"
              ? "Gérez le catalogue de l'académie"
              : "Manage the academy catalogue"}
          </p>
        </div>
        <Button
          onClick={openCreate}
          className="bg-charcoal text-ivory hover:bg-charcoal/90"
        >
          <Plus className="w-4 h-4 mr-2" />
          {language === "fr" ? "Nouvelle formation" : "New course"}
        </Button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-gold" />
        </div>
      ) : courses.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <BookOpen className="w-10 h-10 mx-auto mb-3 opacity-50" />
            {language === "fr"
              ? "Aucune formation. Créez la première !"
              : "No courses yet. Create the first one!"}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {courses.map((course) => (
            <Card key={course.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="font-serif">
                      {language === "fr" ? course.name_fr : course.name_en}
                    </CardTitle>
                    <div className="flex items-center gap-2 mt-2">
                      {course.skill_level && (
                        <Badge variant="secondary">{course.skill_level}</Badge>
                      )}
                      {course.is_active ? (
                        <Badge className="bg-green-100 text-green-800">
                          {language === "fr" ? "Actif" : "Active"}
                        </Badge>
                      ) : (
                        <Badge variant="outline">
                          {language === "fr" ? "Inactif" : "Inactive"}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => openEdit(course)}
                    >
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-destructive"
                      onClick={() => handleDelete(course)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                  {(language === "fr"
                    ? course.description_fr
                    : course.description_en) ?? ""}
                </p>
                <div className="flex flex-wrap gap-4 text-sm">
                  <span className="flex items-center gap-1">
                    <DollarSign className="w-4 h-4 text-gold" />$
                    {Number(course.price).toFixed(0)}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-4 h-4 text-gold" />
                    {course.duration_hours}h
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="w-4 h-4 text-gold" />
                    {course.max_participants}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-serif">
              {editing
                ? language === "fr"
                  ? "Modifier la formation"
                  : "Edit course"
                : language === "fr"
                  ? "Nouvelle formation"
                  : "New course"}
            </DialogTitle>
            <DialogDescription>
              {language === "fr"
                ? "Renseignez les détails de la formation en français et en anglais."
                : "Fill in course details in French and English."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Nom (FR) *</Label>
                <Input
                  value={form.name_fr}
                  onChange={(e) =>
                    setForm({ ...form, name_fr: e.target.value })
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Name (EN) *</Label>
                <Input
                  value={form.name_en}
                  onChange={(e) =>
                    setForm({ ...form, name_en: e.target.value })
                  }
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Description (FR)</Label>
                <Textarea
                  rows={3}
                  value={form.description_fr}
                  onChange={(e) =>
                    setForm({ ...form, description_fr: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Description (EN)</Label>
                <Textarea
                  rows={3}
                  value={form.description_en}
                  onChange={(e) =>
                    setForm({ ...form, description_en: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>{language === "fr" ? "Prix ($)" : "Price ($)"}</Label>
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.price}
                  onChange={(e) =>
                    setForm({ ...form, price: Number(e.target.value) })
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>{language === "fr" ? "Durée (h)" : "Duration (h)"}</Label>
                <Input
                  type="number"
                  min="1"
                  value={form.duration_hours}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      duration_hours: Number(e.target.value),
                    })
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>
                  {language === "fr" ? "Max participants" : "Max participants"}
                </Label>
                <Input
                  type="number"
                  min="1"
                  value={form.max_participants}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      max_participants: Number(e.target.value),
                    })
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 items-end">
              <div className="space-y-2">
                <Label>{language === "fr" ? "Niveau" : "Skill level"}</Label>
                <Select
                  value={form.skill_level}
                  onValueChange={(v) => setForm({ ...form, skill_level: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="beginner">
                      {language === "fr" ? "Débutant" : "Beginner"}
                    </SelectItem>
                    <SelectItem value="intermediate">
                      {language === "fr" ? "Intermédiaire" : "Intermediate"}
                    </SelectItem>
                    <SelectItem value="advanced">
                      {language === "fr" ? "Avancé" : "Advanced"}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-3 pb-2">
                <Switch
                  checked={form.is_active}
                  onCheckedChange={(v) => setForm({ ...form, is_active: v })}
                />
                <Label>{language === "fr" ? "Actif" : "Active"}</Label>
              </div>
            </div>

            {error && (
              <div className="p-3 bg-destructive/10 text-destructive rounded-lg text-sm">
                {error}
              </div>
            )}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                {language === "fr" ? "Annuler" : "Cancel"}
              </Button>
              <Button
                type="submit"
                disabled={saving}
                className="bg-charcoal text-ivory hover:bg-charcoal/90"
              >
                {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                {language === "fr" ? "Enregistrer" : "Save"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
