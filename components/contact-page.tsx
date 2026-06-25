"use client"

import { useState } from "react"
import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import { LanguageProvider, useLanguage } from "@/lib/i18n"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { 
  MapPin, 
  Phone, 
  Mail, 
  Clock,
  Instagram,
  Facebook,
  Send
} from "lucide-react"

function ContactContent() {
  const { language, t } = useLanguage()
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: ""
  })
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
    setTimeout(() => setSubmitted(false), 3000)
  }

  const contactInfo = [
    {
      icon: MapPin,
      title: { en: "Visit Us", fr: "Visitez-nous" },
      content: "123 Boulevard Saint-Laurent\nMontreal, QC H2X 2T5",
      link: "https://maps.google.com"
    },
    {
      icon: Phone,
      title: { en: "Call Us", fr: "Appelez-nous" },
      content: "(514) 555-HAIR\n(514) 555-4247",
      link: "tel:+15145554247"
    },
    {
      icon: Mail,
      title: { en: "Email Us", fr: "Écrivez-nous" },
      content: "info@liinkeahair.com\nbooking@liinkeahair.com",
      link: "mailto:info@liinkeahair.com"
    },
    {
      icon: Clock,
      title: { en: "Opening Hours", fr: "Heures d'Ouverture" },
      content: language === "en" 
        ? "Mon-Fri: 9AM - 7PM\nSat: 9AM - 5PM\nSun: Closed"
        : "Lun-Ven: 9h - 19h\nSam: 9h - 17h\nDim: Fermé",
      link: null
    }
  ]

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <main className="pt-24 pb-20">
        {/* Header */}
        <section className="relative py-20 bg-charcoal text-ivory overflow-hidden">
          <div className="absolute inset-0 opacity-15">
            <img
              src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/processed-c349adf8-cfd5-46e7-b752-4bf9fe01a9c3_EOvAmrjk-XcjSUEwpSXVt231WfEXwTUIxT9h9R3.jpeg"
              alt="Liinkea Hair"
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
          </div>
          <div className="container mx-auto px-4 relative z-10 text-center">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif font-light mb-4">
              {t("contact")}
            </h1>
            <p className="text-lg text-ivory/70 max-w-xl mx-auto">
              {language === "en"
                ? "We'd love to hear from you. Get in touch with us today."
                : "Nous aimerions avoir de vos nouvelles. Contactez-nous dès aujourd'hui."}
            </p>
          </div>
        </section>

        {/* Contact Info Cards */}
        <section className="py-12 -mt-8">
          <div className="container mx-auto px-4">
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {contactInfo.map((info, index) => (
                <Card key={index} className="bg-card border-border hover:shadow-md transition-shadow">
                  <CardContent className="pt-6 text-center">
                    <div className="w-12 h-12 rounded-full bg-champagne flex items-center justify-center mx-auto mb-4">
                      <info.icon className="w-5 h-5 text-gold-dark" />
                    </div>
                    <h3 className="font-serif text-lg font-medium text-charcoal mb-2">
                      {info.title[language]}
                    </h3>
                    {info.link ? (
                      <a 
                        href={info.link}
                        className="text-sm text-muted-foreground whitespace-pre-line hover:text-gold-dark transition-colors"
                      >
                        {info.content}
                      </a>
                    ) : (
                      <p className="text-sm text-muted-foreground whitespace-pre-line">
                        {info.content}
                      </p>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Contact Form & Map */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="grid lg:grid-cols-2 gap-12">
              {/* Form */}
              <div>
                <h2 className="text-2xl md:text-3xl font-serif font-light text-charcoal mb-6">
                  {language === "en" ? "Send Us a Message" : "Envoyez-nous un Message"}
                </h2>
                
                {submitted ? (
                  <Card className="bg-green-50 border-green-200">
                    <CardContent className="pt-6 text-center py-12">
                      <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                        <Send className="w-8 h-8 text-green-600" />
                      </div>
                      <h3 className="text-xl font-serif text-green-800 mb-2">
                        {language === "en" ? "Message Sent!" : "Message Envoyé!"}
                      </h3>
                      <p className="text-green-600">
                        {language === "en" 
                          ? "We'll get back to you within 24 hours."
                          : "Nous vous répondrons dans les 24 heures."}
                      </p>
                    </CardContent>
                  </Card>
                ) : (
                  <Card>
                    <CardContent className="pt-6">
                      <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid sm:grid-cols-2 gap-4">
                          <div>
                            <label className="text-sm font-medium text-foreground mb-1 block">
                              {language === "en" ? "Name" : "Nom"} *
                            </label>
                            <Input 
                              required
                              value={formData.name}
                              onChange={(e) => setFormData({...formData, name: e.target.value})}
                              placeholder={language === "en" ? "Your name" : "Votre nom"}
                            />
                          </div>
                          <div>
                            <label className="text-sm font-medium text-foreground mb-1 block">
                              {language === "en" ? "Email" : "Courriel"} *
                            </label>
                            <Input 
                              type="email"
                              required
                              value={formData.email}
                              onChange={(e) => setFormData({...formData, email: e.target.value})}
                              placeholder="email@example.com"
                            />
                          </div>
                        </div>
                        <div className="grid sm:grid-cols-2 gap-4">
                          <div>
                            <label className="text-sm font-medium text-foreground mb-1 block">
                              {language === "en" ? "Phone" : "Téléphone"}
                            </label>
                            <Input 
                              value={formData.phone}
                              onChange={(e) => setFormData({...formData, phone: e.target.value})}
                              placeholder="(514) 555-0000"
                            />
                          </div>
                          <div>
                            <label className="text-sm font-medium text-foreground mb-1 block">
                              {language === "en" ? "Subject" : "Sujet"} *
                            </label>
                            <select 
                              required
                              className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                              value={formData.subject}
                              onChange={(e) => setFormData({...formData, subject: e.target.value})}
                            >
                              <option value="">{language === "en" ? "Select a subject" : "Choisir un sujet"}</option>
                              <option value="booking">{language === "en" ? "Booking Inquiry" : "Demande de réservation"}</option>
                              <option value="services">{language === "en" ? "Services Question" : "Question sur les services"}</option>
                              <option value="academy">{language === "en" ? "Academy Information" : "Information Académie"}</option>
                              <option value="feedback">{language === "en" ? "Feedback" : "Commentaires"}</option>
                              <option value="other">{language === "en" ? "Other" : "Autre"}</option>
                            </select>
                          </div>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-foreground mb-1 block">
                            {language === "en" ? "Message" : "Message"} *
                          </label>
                          <Textarea 
                            required
                            value={formData.message}
                            onChange={(e) => setFormData({...formData, message: e.target.value})}
                            placeholder={language === "en" ? "How can we help you?" : "Comment pouvons-nous vous aider?"}
                            rows={5}
                          />
                        </div>
                        <Button type="submit" className="w-full bg-charcoal text-ivory hover:bg-charcoal/90">
                          {language === "en" ? "Send Message" : "Envoyer le Message"}
                        </Button>
                      </form>
                    </CardContent>
                  </Card>
                )}

                {/* Social Links */}
                <div className="mt-8">
                  <h3 className="text-lg font-serif text-charcoal mb-4">
                    {language === "en" ? "Follow Us" : "Suivez-nous"}
                  </h3>
                  <div className="flex gap-4">
                    <a 
                      href="https://instagram.com/liinkeahair" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="w-12 h-12 rounded-full bg-charcoal text-ivory flex items-center justify-center hover:bg-gold-dark transition-colors"
                    >
                      <Instagram className="w-5 h-5" />
                    </a>
                    <a 
                      href="https://facebook.com/liinkeahair" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="w-12 h-12 rounded-full bg-charcoal text-ivory flex items-center justify-center hover:bg-gold-dark transition-colors"
                    >
                      <Facebook className="w-5 h-5" />
                    </a>
                  </div>
                </div>
              </div>

              {/* Map */}
              <div>
                <h2 className="text-2xl md:text-3xl font-serif font-light text-charcoal mb-6">
                  {language === "en" ? "Find Us" : "Nous Trouver"}
                </h2>
                <div className="relative h-[400px] lg:h-full min-h-[400px] rounded-lg overflow-hidden bg-muted">
                  <iframe
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2796.1234567890123!2d-73.5673!3d45.5017!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zNDXCsDMwJzA2LjEiTiA3M8KwMzQnMDIuMyJX!5e0!3m2!1sen!2sca!4v1234567890123"
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="absolute inset-0"
                  />
                </div>
                
                <div className="mt-6 p-4 bg-champagne rounded-lg">
                  <h3 className="font-serif text-charcoal mb-2">
                    {language === "en" ? "Getting Here" : "Comment Venir"}
                  </h3>
                  <p className="text-sm text-charcoal/70">
                    {language === "en"
                      ? "We're located in the heart of Montreal's Plateau neighborhood. Street parking available. Metro: Mont-Royal (5 min walk)"
                      : "Nous sommes situés au cœur du quartier Plateau de Montréal. Stationnement de rue disponible. Métro: Mont-Royal (5 min à pied)"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}

export default function ContactPage() {
  return (
    <LanguageProvider>
      <ContactContent />
    </LanguageProvider>
  )
}
