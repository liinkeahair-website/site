"use client"

import { useState } from "react"
import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import { LanguageProvider, useLanguage } from "@/lib/i18n"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ProgramRegistrationModal } from "@/components/program-registration-modal"
import { 
  GraduationCap, 
  Users, 
  Award, 
  Clock, 
  CheckCircle,
  Star,
  Calendar,
  MapPin
} from "lucide-react"

const courses = [
  {
    id: "intro-braiding",
    title: { en: "Introduction to Braiding", fr: "Introduction au Tressage" },
    description: { 
      en: "Master the fundamentals of professional braiding techniques",
      fr: "Maîtrisez les fondamentaux des techniques de tressage professionnel"
    },
    duration: { en: "2 Days", fr: "2 Jours" },
    level: { en: "Beginner", fr: "Débutant" },
    price: 450,
    skills: [
      { en: "Basic parting techniques", fr: "Techniques de séparation de base" },
      { en: "3-strand braiding", fr: "Tresses à 3 brins" },
      { en: "Client consultation", fr: "Consultation client" },
      { en: "Product knowledge", fr: "Connaissance des produits" },
    ]
  },
  {
    id: "advanced-locs",
    title: { en: "Advanced Loc Techniques", fr: "Techniques Avancées de Locks" },
    description: { 
      en: "Elevate your loc skills with advanced styling and maintenance",
      fr: "Élevez vos compétences en locks avec des techniques avancées"
    },
    duration: { en: "3 Days", fr: "3 Jours" },
    level: { en: "Intermediate", fr: "Intermédiaire" },
    price: 650,
    skills: [
      { en: "Loc installation methods", fr: "Méthodes d'installation de locks" },
      { en: "Retwist techniques", fr: "Techniques de retwist" },
      { en: "Loc styling", fr: "Coiffure de locks" },
      { en: "Repair & maintenance", fr: "Réparation et entretien" },
    ]
  },
  {
    id: "master-class",
    title: { en: "Master Stylist Certification", fr: "Certification Styliste Maître" },
    description: { 
      en: "Comprehensive program covering all aspects of natural hair styling",
      fr: "Programme complet couvrant tous les aspects de la coiffure naturelle"
    },
    duration: { en: "5 Days", fr: "5 Jours" },
    level: { en: "Advanced", fr: "Avancé" },
    price: 1200,
    skills: [
      { en: "All braiding styles", fr: "Tous les styles de tresses" },
      { en: "Business development", fr: "Développement commercial" },
      { en: "Portfolio building", fr: "Création de portfolio" },
      { en: "Certification", fr: "Certification" },
    ]
  }
]

const testimonials = [
  {
    name: "Marie-Claire T.",
    role: { en: "Graduate 2024", fr: "Diplômée 2024" },
    quote: {
      en: "The academy transformed my skills. I now run my own successful salon thanks to the training I received here.",
      fr: "L'académie a transformé mes compétences. Je dirige maintenant mon propre salon grâce à la formation reçue ici."
    }
  },
  {
    name: "Fatou D.",
    role: { en: "Graduate 2023", fr: "Diplômée 2023" },
    quote: {
      en: "The hands-on approach and personalized attention made all the difference. Highly recommend!",
      fr: "L'approche pratique et l'attention personnalisée ont fait toute la différence. Je recommande vivement!"
    }
  }
]

function AcademyContent() {
  const { language } = useLanguage()
  const [selectedProgram, setSelectedProgram] = useState<typeof courses[0] | null>(null)
  const lang = language as "en" | "fr"

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      {selectedProgram && (
        <ProgramRegistrationModal
          program={{
            id: selectedProgram.id,
            name: selectedProgram.title,
            duration: selectedProgram.duration,
            price: selectedProgram.price,
            features: {
                en: selectedProgram.skills.map((s) => s.en),
                fr: selectedProgram.skills.map((s) => s.fr),
              },
          }}
          open={!!selectedProgram}
          onClose={() => setSelectedProgram(null)}
        />
      )}
      
      <main className="pt-24 pb-20">
        {/* Hero */}
        <section className="relative py-24 bg-charcoal text-ivory overflow-hidden">
          <div className="absolute inset-0 opacity-20">
            <img
              src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/processed-bfa27b9d-d06b-46e2-ba1f-248394e0115c_0bN835nK%20%281%29-sMwhmynVS3VytH1Zol3zMTXnKsQerl.jpeg"
              alt="Academy background"
              className="absolute inset-0 w-full h-full object-cover"
            />
          </div>
          <div className="container mx-auto px-4 relative z-10">
            <div className="max-w-3xl mx-auto text-center">
                  <Badge className="bg-gold text-charcoal mb-6">
                    <GraduationCap className="w-4 h-4 mr-2" />
                    {lang === "en" ? "Liinkea Academy" : "Académie Liinkea"}
                  </Badge>
                  <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif font-light mb-6">
                    {lang === "en" 
                      ? "Master the Art of Natural Hair" 
                      : "Maîtrisez l'Art des Cheveux Naturels"}
                  </h1>
                  <p className="text-lg text-ivory/70 mb-8 max-w-2xl mx-auto">
                    {lang === "en"
                      ? "Professional training programs designed to elevate your skills and launch your career in the beauty industry"
                      : "Des programmes de formation professionnelle conçus pour élever vos compétences et lancer votre carrière dans l'industrie de la beauté"}
                  </p>
                  <div className="flex flex-wrap justify-center gap-4">
                    <Button size="lg" className="bg-gold text-charcoal hover:bg-gold-light">
                      {lang === "en" ? "View Programs" : "Voir les Programmes"}
                    </Button>
                    <Button size="lg" variant="outline" className="border-ivory text-ivory hover:bg-ivory hover:text-charcoal">
                      {lang === "en" ? "Contact Us" : "Contactez-nous"}
                    </Button>
                  </div>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="py-12 bg-champagne">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {[
                { icon: Users, value: "500+", label: { en: "Graduates", fr: "Diplômés" } },
                { icon: Award, value: "15+", label: { en: "Years Experience", fr: "Années d'Expérience" } },
                { icon: Star, value: "4.9", label: { en: "Rating", fr: "Note" } },
                { icon: GraduationCap, value: "12", label: { en: "Programs", fr: "Programmes" } },
              ].map((stat, index) => (
                <div key={index} className="text-center">
                  <stat.icon className="w-8 h-8 mx-auto mb-3 text-gold-dark" />
                  <p className="text-3xl font-serif font-semibold text-charcoal">{stat.value}</p>
                  <p className="text-sm text-charcoal/60">{stat.label[lang]}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Courses */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-serif font-light text-charcoal mb-4">
                {lang === "en" ? "Our Programs" : "Nos Programmes"}
              </h2>
              <p className="text-foreground/60 max-w-2xl mx-auto">
                {lang === "en"
                  ? "Choose the program that fits your goals and experience level"
                  : "Choisissez le programme qui correspond à vos objectifs et votre niveau d'expérience"}
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {courses.map((course) => (
                <Card key={course.id} className="border-border hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-center justify-between mb-2">
                      <Badge variant="secondary">{course.level[lang]}</Badge>
                      <div className="flex items-center gap-1 text-muted-foreground text-sm">
                        <Clock className="w-4 h-4" />
                        {course.duration[lang]}
                      </div>
                    </div>
                    <CardTitle className="font-serif text-xl">{course.title[lang]}</CardTitle>
                    <CardDescription>{course.description[lang]}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 mb-6">
                      {course.skills.map((skill, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm">
                          <CheckCircle className="w-4 h-4 text-gold-dark shrink-0 mt-0.5" />
                          {skill[lang]}
                        </li>
                      ))}
                    </ul>
                    <div className="flex items-center justify-between pt-4 border-t border-border">
                      <span className="text-2xl font-serif font-semibold text-charcoal">
                        ${course.price}
                      </span>
                      <Button
                        onClick={() => setSelectedProgram(course)}
                        className="bg-charcoal text-ivory hover:bg-charcoal/90"
                      >
                        {lang === "en" ? "Enroll Now" : "S'inscrire"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="py-20 bg-charcoal text-ivory">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl md:text-4xl font-serif font-light text-center mb-12">
              {lang === "en" ? "Success Stories" : "Histoires de Succès"}
            </h2>
            <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              {testimonials.map((testimonial, index) => (
                <Card key={index} className="bg-charcoal/50 border-ivory/20">
                  <CardContent className="pt-6">
                    <div className="flex gap-1 mb-4">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-gold text-gold" />
                      ))}
                    </div>
                    <p className="text-ivory/80 mb-4 italic">
                      &quot;{testimonial.quote[lang]}&quot;
                    </p>
                    <div>
                      <p className="font-semibold text-ivory">{testimonial.name}</p>
                      <p className="text-sm text-ivory/60">{testimonial.role[lang]}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20 bg-champagne">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl md:text-4xl font-serif font-light text-charcoal mb-4">
              {lang === "en" ? "Ready to Start?" : "Prête à Commencer?"}
            </h2>
            <p className="text-foreground/60 max-w-xl mx-auto mb-8">
              {lang === "en"
                ? "Choose a program above and secure your spot today."
                : "Choisissez un programme ci-dessus et réservez votre place aujourd'hui."}
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center justify-center gap-2">
                <MapPin className="w-4 h-4" />
                Montreal, QC
              </div>
              <div className="flex items-center justify-center gap-2">
                <Calendar className="w-4 h-4" />
                {lang === "en" ? "Next session: May 2026" : "Prochaine session: Mai 2026"}
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}

export default function AcademyPage() {
  return (
    <LanguageProvider>
      <AcademyContent />
    </LanguageProvider>
  )
}
