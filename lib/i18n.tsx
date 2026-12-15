"use client"

import { createContext, useContext, useState, ReactNode } from "react"

type Language = "fr" | "en"

interface Translations {
  [key: string]: {
    fr: string
    en: string
  }
}

export const translations: Translations = {
  // Navigation
  "nav.home": { fr: "Accueil", en: "Home" },
  "nav.services": { fr: "Services", en: "Services" },
  "nav.gallery": { fr: "Galerie", en: "Gallery" },
  "nav.booking": { fr: "Réserver", en: "Book" },
  "nav.about": { fr: "À Propos", en: "About" },
  "nav.contact": { fr: "Contact", en: "Contact" },
  "nav.vip": { fr: "VIP", en: "VIP" },
  "nav.academy": { fr: "Académie", en: "Academy" },
  "nav.login": { fr: "Connexion", en: "Login" },
  "nav.dashboard": { fr: "Mon Compte", en: "My Account" },
  "nav.admin": { fr: "Admin", en: "Admin" },

  // Hero
  "hero.tagline": { fr: "L'Art de la Coiffure Premium", en: "The Art of Premium Hair" },
  "hero.title": { fr: "Votre Style,\nNotre Expertise", en: "Your Style,\nOur Expertise" },
  "hero.subtitle": { 
    fr: "Spécialistes en tresses, locs, twists et soins capillaires de luxe à Montréal", 
    en: "Specialists in braids, locs, twists and luxury hair treatments in Montreal" 
  },
  "hero.cta.book": { fr: "Réserver Maintenant", en: "Book Now" },
  "hero.cta.services": { fr: "Voir les Services", en: "View Services" },

  // Services
  "services.title": { fr: "Nos Services", en: "Our Services" },
  "services.subtitle": { 
    fr: "Des services premium pour sublimer votre beauté naturelle", 
    en: "Premium services to enhance your natural beauty" 
  },
  "services.book": { fr: "Réserver", en: "Book" },
  "services.from": { fr: "À partir de", en: "Starting at" },
  "services.duration": { fr: "Durée", en: "Duration" },
  "services.deposit": { fr: "Dépôt requis", en: "Deposit required" },

  // Categories
  "category.dreads": { fr: "Dreads & Retwist", en: "Dreads & Retwist" },
  "category.start-dreads": { fr: "Débuter tes Dreads", en: "Start Your Dreads" },
  "category.natural": { fr: "Cheveux Naturel", en: "Natural Hair" },
  "category.color": { fr: "Coloration", en: "Color" },
  "category.extensions-braids": { fr: "Extensions (Boho, Fulani, Knotless)", en: "Extensions (Boho, Fulani, Knotless)" },
  "category.extensions-leaveout": { fr: "Extensions (Leave-out)", en: "Extensions (Leave-out)" },
  "category.lavage": { fr: "Lavage", en: "Wash" },
  "category.all": { fr: "Tous", en: "All" },

  // Why Choose Us
  "why.title": { fr: "Pourquoi Liinkea Hair", en: "Why Liinkea Hair" },
  "why.expertise.title": { fr: "Expertise Premium", en: "Premium Expertise" },
  "why.expertise.desc": { 
    fr: "Plus de 10 ans d'expérience en coiffure texturée", 
    en: "Over 10 years of experience in textured hair styling" 
  },
  "why.products.title": { fr: "Produits de Qualité", en: "Quality Products" },
  "why.products.desc": { 
    fr: "Nous utilisons uniquement des produits professionnels haut de gamme", 
    en: "We only use high-end professional products" 
  },
  "why.care.title": { fr: "Soin Personnalisé", en: "Personalized Care" },
  "why.care.desc": { 
    fr: "Chaque client reçoit une attention individualisée", 
    en: "Every client receives individualized attention" 
  },
  "why.vip.title": { fr: "Programme VIP", en: "VIP Program" },
  "why.vip.desc": { 
    fr: "Avantages exclusifs pour nos clients fidèles", 
    en: "Exclusive benefits for our loyal clients" 
  },

  // Loyalty
  "loyalty.title": { fr: "Programme Fidélité", en: "Loyalty Program" },
  "loyalty.subtitle": { 
    fr: "Gagnez des récompenses à chaque visite", 
    en: "Earn rewards with every visit" 
  },
  "loyalty.visits": { fr: "visites", en: "visits" },
  "loyalty.reward": { fr: "Récompense débloquée", en: "Reward unlocked" },
  "loyalty.progress": { fr: "de", en: "of" },

  // VIP
  "vip.title": { fr: "Membre VIP", en: "VIP Member" },
  "vip.subtitle": { 
    fr: "Accédez à des avantages exclusifs", 
    en: "Access exclusive benefits" 
  },
  "vip.join": { fr: "Devenir VIP", en: "Become VIP" },
  "vip.benefits": { fr: "Avantages", en: "Benefits" },
  "vip.priority": { fr: "Réservation prioritaire", en: "Priority booking" },
  "vip.discount": { fr: "Tarifs préférentiels", en: "Preferred rates" },
  "vip.exclusive": { fr: "Offres exclusives", en: "Exclusive offers" },

  // Booking
  "booking.title": { fr: "Réserver un Rendez-vous", en: "Book an Appointment" },
  "booking.step1": { fr: "Service", en: "Service" },
  "booking.step1b": { fr: "Styliste", en: "Stylist" },
  "booking.step2": { fr: "Options", en: "Options" },
  "booking.step3": { fr: "Date & Heure", en: "Date & Time" },
  "booking.step4": { fr: "Informations", en: "Information" },
  "booking.step5": { fr: "Paiement", en: "Payment" },
  "booking.step6": { fr: "Confirmation", en: "Confirmation" },
  "booking.selectStylist": { fr: "Choisir un(e) styliste", en: "Choose a stylist" },
  "booking.slotTaken": {
    fr: "Ce créneau vient d'être pris. Veuillez choisir un autre horaire.",
    en: "This slot was just taken. Please choose another time.",
  },
  "booking.staffRequired": {
    fr: "Veuillez sélectionner un(e) styliste.",
    en: "Please select a stylist.",
  },
  "booking.deposit": { fr: "Dépôt", en: "Deposit" },
  "booking.total": { fr: "Total estimé", en: "Estimated total" },
  "booking.next": { fr: "Suivant", en: "Next" },
  "booking.back": { fr: "Retour", en: "Back" },
  "booking.confirm": { fr: "Confirmer", en: "Confirm" },
  "booking.payment.card": { fr: "Carte de crédit", en: "Credit card" },
  "booking.payment.etransfer": { fr: "Virement Interac", en: "Interac e-Transfer" },
  "booking.policy": { 
    fr: "Un dépôt est requis pour confirmer votre rendez-vous (le montant varie selon la catégorie de service). Ce montant sera déduit du prix final du service.", 
    en: "A deposit is required to confirm your appointment (amount varies by service category). This amount will be deducted from the final service price." 
  },

  // Dashboard
  "dashboard.welcome": { fr: "Bienvenue", en: "Welcome" },
  "dashboard.appointments": { fr: "Mes Rendez-vous", en: "My Appointments" },
  "dashboard.upcoming": { fr: "À venir", en: "Upcoming" },
  "dashboard.past": { fr: "Passés", en: "Past" },
  "dashboard.loyalty": { fr: "Fidélité", en: "Loyalty" },
  "dashboard.vip": { fr: "Statut VIP", en: "VIP Status" },
  "dashboard.reschedule": { fr: "Reporter", en: "Reschedule" },
  "dashboard.cancel": { fr: "Annuler", en: "Cancel" },

  // Admin
  "admin.title": { fr: "Tableau de Bord", en: "Dashboard" },
  "admin.today": { fr: "Aujourd'hui", en: "Today" },
  "admin.upcoming": { fr: "À venir", en: "Upcoming" },
  "admin.deposits": { fr: "Dépôts", en: "Deposits" },
  "admin.pending": { fr: "En attente", en: "Pending" },
  "admin.vipMembers": { fr: "Membres VIP", en: "VIP Members" },
  "admin.calendar": { fr: "Calendrier", en: "Calendar" },
  "admin.clients": { fr: "Clients", en: "Clients" },
  "admin.courses": { fr: "Formations", en: "Courses" },
  "admin.services": { fr: "Services", en: "Services" },
  "admin.settings": { fr: "Paramètres", en: "Settings" },

  // Gallery
  "gallery.title": { fr: "Galerie", en: "Gallery" },
  "gallery.subtitle": { 
    fr: "Découvrez nos réalisations", 
    en: "Discover our work" 
  },

  // Testimonials
  "testimonials.title": { fr: "Ce Que Disent Nos Clients", en: "What Our Clients Say" },

  // Academy
  "academy.title": { fr: "Liinkea Académie", en: "Liinkea Academy" },
  "academy.subtitle": { 
    fr: "Formez-vous aux techniques professionnelles", 
    en: "Train in professional techniques" 
  },
  "academy.coming": { fr: "Bientôt disponible", en: "Coming soon" },

  // Footer
  "footer.hours": { fr: "Heures d'ouverture", en: "Opening Hours" },
  "footer.location": { fr: "Localisation", en: "Location" },
  "footer.follow": { fr: "Suivez-nous", en: "Follow Us" },
  "footer.rights": { fr: "Tous droits réservés", en: "All rights reserved" },

  // Common
  "common.loading": { fr: "Chargement...", en: "Loading..." },
  "common.error": { fr: "Erreur", en: "Error" },
  "common.success": { fr: "Succès", en: "Success" },
  "common.save": { fr: "Enregistrer", en: "Save" },
  "common.cancel": { fr: "Annuler", en: "Cancel" },
  "common.close": { fr: "Fermer", en: "Close" },
  "common.view": { fr: "Voir", en: "View" },
  "common.edit": { fr: "Modifier", en: "Edit" },
  "common.delete": { fr: "Supprimer", en: "Delete" },
  "common.search": { fr: "Rechercher", en: "Search" },
  "common.filter": { fr: "Filtrer", en: "Filter" },
  "common.all": { fr: "Tous", en: "All" },
  "common.min": { fr: "min", en: "min" },
  "common.hour": { fr: "h", en: "h" },
  "common.hours": { fr: "heures", en: "hours" },

  // Auth
  "auth.login": { fr: "Connexion", en: "Login" },
  "auth.signup": { fr: "Inscription", en: "Sign Up" },
  "auth.logout": { fr: "Déconnexion", en: "Logout" },
  "auth.email": { fr: "Courriel", en: "Email" },
  "auth.password": { fr: "Mot de passe", en: "Password" },
  "auth.confirmPassword": { fr: "Confirmer le mot de passe", en: "Confirm Password" },
  "auth.firstName": { fr: "Prénom", en: "First Name" },
  "auth.lastName": { fr: "Nom de famille", en: "Last Name" },
  "auth.phone": { fr: "Téléphone", en: "Phone" },
  "auth.noAccount": { fr: "Pas de compte?", en: "Don't have an account?" },
  "auth.hasAccount": { fr: "Déjà un compte?", en: "Already have an account?" },
  "auth.loginSuccess": { fr: "Connexion réussie!", en: "Login successful!" },
  "auth.signupSuccess": { fr: "Inscription réussie! Vérifiez votre courriel.", en: "Sign up successful! Check your email." },
  "auth.error.invalid": { fr: "Courriel ou mot de passe incorrect", en: "Incorrect email or password" },
  "auth.error.email": { fr: "Courriel invalide", en: "Invalid email" },
  "auth.error.password": { fr: "Mot de passe trop court (min 8 caractères)", en: "Password too short (min 8 characters)" },
  "auth.error.passwordMatch": { fr: "Les mots de passe ne correspondent pas", en: "Passwords don't match" },
  "auth.error.unconfirmed": {
    fr: "Votre courriel n'est pas encore confirmé. Vérifiez votre boîte de réception (et vos indésirables).",
    en: "Your email is not confirmed yet. Please check your inbox (and spam folder).",
  },
  "auth.error.rateLimit": {
    fr: "Trop de tentatives. Veuillez réessayer dans quelques minutes.",
    en: "Too many attempts. Please try again in a few minutes.",
  },
  "auth.error.notConfigured": { fr: "Authentification non configurée.", en: "Authentication is not configured." },
  "auth.error.generic": { fr: "Une erreur est survenue. Veuillez réessayer.", en: "Something went wrong. Please try again." },
  "auth.resendConfirmation": { fr: "Renvoyer le courriel de confirmation", en: "Resend confirmation email" },
  "auth.confirmationSent": {
    fr: "Courriel de confirmation envoyé! Vérifiez votre boîte de réception.",
    en: "Confirmation email sent! Check your inbox.",
  },
  "auth.forgotPassword": { fr: "Mot de passe oublié?", en: "Forgot password?" },
  "portal.title": { fr: "Où souhaitez-vous aller?", en: "Where would you like to go?" },
  "portal.subtitle": {
    fr: "Vous avez accès à deux tableaux de bord. Choisissez lequel ouvrir.",
    en: "You have access to two dashboards. Choose which one to open.",
  },
  "portal.admin": { fr: "Tableau de bord Admin", en: "Admin Dashboard" },
  "portal.adminDesc": {
    fr: "Gérer les réservations, les services, le personnel et les paramètres.",
    en: "Manage bookings, services, staff and settings.",
  },
  "portal.staff": { fr: "Mon tableau de bord Styliste", en: "My Staff Dashboard" },
  "portal.staffDesc": {
    fr: "Voir mon horaire, mes rendez-vous et mes disponibilités.",
    en: "View my schedule, appointments and availability.",
  },
}

interface LanguageContextType {
  language: Language
  setLanguage: (lang: Language) => void
  t: (key: string) => string
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>("fr")

  const t = (key: string): string => {
    const translation = translations[key]
    if (!translation) return key
    return translation[language]
  }

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider")
  }
  return context
}
