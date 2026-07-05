export type ServiceCategory =
  | "dreads"
  | "start-dreads"
  | "natural"
  | "color"
  | "extensions-braids"
  | "extensions-leaveout"
  | "lavage"

export interface ServiceOption {
  id: string
  name: { fr: string; en: string }
  priceModifier: number
  duration?: number
}

export interface Service {
  id: string
  category: ServiceCategory
  name: { fr: string; en: string }
  description: { fr: string; en: string }
  priceFrom: number
  priceTo?: number
  duration: string
  depositRequired: boolean
  depositAmount: number
  options?: ServiceOption[]
  bestFor?: { fr: string; en: string }
  featured?: boolean
  image?: string
}

export const services: Service[] = [
  // ─────────────────────────────────────────
  // DREADS — DÉPÔT 40$
  // Retouches Dreads: 2H  |  Detox: 1H30  (per price list images)
  // ─────────────────────────────────────────
  {
    id: "retwist-simple",
    category: "dreads",
    name: { fr: "Retwist x Coiffure Simple", en: "Retwist + Simple Style" },
    description: {
      fr: "Retouche de vos dreads avec coiffure simple. Lavage inclus.",
      en: "Loc retouch with a simple style. Wash included.",
    },
    priceFrom: 70,
    duration: "2h",
    depositRequired: true,
    depositAmount: 40,
    featured: true,
    image:
      "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/processed-5B26D1D0-A77E-4539-B52C-6D3AECCF759A-a7DMvLkGOl1qygDZ54wGcPxJIZ4VF0.jpeg",
  },
  {
    id: "retwist-2strand",
    category: "dreads",
    name: { fr: "Retwist x 2 Strand", en: "Retwist + 2 Strand" },
    description: {
      fr: "Retouche avec finition 2 strand twist. Lavage inclus.",
      en: "Loc retouch finished with 2 strand twists. Wash included.",
    },
    priceFrom: 80,
    duration: "2h",
    depositRequired: true,
    depositAmount: 40,
  },
  {
    id: "retwist-exclusive",
    category: "dreads",
    name: { fr: "Retwist x Coiffure Exclusive", en: "Retwist + Exclusive Style" },
    description: {
      fr: "Retouche avec coiffure exclusive et tendance. Lavage inclus.",
      en: "Loc retouch with an exclusive, trend-driven style. Wash included.",
    },
    priceFrom: 110,
    duration: "2h",
    depositRequired: true,
    depositAmount: 40,
  },
  {
    id: "interlock",
    category: "dreads",
    name: { fr: "Interlock", en: "Interlock" },
    description: {
      fr: "Technique interlock pour une tenue longue durée. Lavage inclus.",
      en: "Interlock technique for long-lasting hold. Wash included.",
    },
    priceFrom: 90,
    duration: "2h",
    depositRequired: true,
    depositAmount: 40,
    featured: true,
    image:
      "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/processed-F3C2F3AF-FBC1-47BB-B018-19E9728D42C3-OHAST8wp4SrpDy21Da0u2OPHJXG7ty.jpeg",
  },
  {
    id: "interlock-simple",
    category: "dreads",
    name: { fr: "Interlock x Coiffure Simple", en: "Interlock + Simple Style" },
    description: {
      fr: "Interlock avec coiffure simple. Lavage inclus.",
      en: "Interlock with a simple style. Wash included.",
    },
    priceFrom: 100,
    duration: "2h",
    depositRequired: true,
    depositAmount: 40,
  },
  {
    id: "interlock-2strand",
    category: "dreads",
    name: { fr: "Interlock x 2 Strand", en: "Interlock + 2 Strand" },
    description: {
      fr: "Interlock avec finition 2 strand twist. Lavage inclus.",
      en: "Interlock finished with 2 strand twists. Wash included.",
    },
    priceFrom: 110,
    duration: "2h",
    depositRequired: true,
    depositAmount: 40,
  },
  {
    id: "interlock-exclusive",
    category: "dreads",
    name: { fr: "Interlock x Coiffure Exclusive", en: "Interlock + Exclusive Style" },
    description: {
      fr: "Interlock avec coiffure exclusive et tendance. Lavage inclus.",
      en: "Interlock with an exclusive, trend-driven style. Wash included.",
    },
    priceFrom: 130,
    duration: "2h",
    depositRequired: true,
    depositAmount: 40,
  },
  {
    id: "barrel-or-braids-only",
    category: "dreads",
    name: { fr: "Barrel ou Tresses Seulement", en: "Barrel or Braids Only" },
    description: {
      fr: "Mise en forme de vos dreads en barrel ou tresses (sans retwist)",
      en: "Style your locs into barrels or braids (no retwist)",
    },
    priceFrom: 40,
    duration: "2h",
    depositRequired: true,
    depositAmount: 40,
  },
  {
    id: "loc-wash-only",
    category: "dreads",
    name: { fr: "Lavage Uniquement", en: "Wash Only" },
    description: {
      fr: "Lavage professionnel de vos dreads",
      en: "Professional wash for your locs",
    },
    priceFrom: 35,
    duration: "45min",
    depositRequired: true,
    depositAmount: 35,
  },
  {
    id: "loc-detox",
    category: "dreads",
    name: { fr: "Détox", en: "Detox" },
    description: {
      fr: "Détox profond (entre 70$ à 150$). Prix fixé selon la longueur et l'état des dreads.",
      en: "Deep detox ($70-$150). Price set based on length and condition of the locs.",
    },
    priceFrom: 70,
    priceTo: 120,
    duration: "1.5h",
    depositRequired: true,
    depositAmount: 40,
  },

  // ─────────────────────────────────────────
  // DÉBUTER TES DREADS — DÉPÔT 30$ (consultation obligatoire)
  // Débuter: 3H  (per price list images)
  // ─────────────────────────────────────────
  {
    id: "start-dreads-consultation",
    category: "start-dreads",
    name: { fr: "Débuter tes Dreads — Consultation", en: "Start Your Dreads — Consultation" },
    description: {
      fr: "Consultation obligatoire pour débuter vos dreads. Le dépôt de la consultation est déduit du prix final lorsque le client accepte et prend un rendez-vous pour débuter ses dreads.",
      en: "Mandatory consultation to start your locs. The consultation deposit is deducted from the final price when you accept and book your starter appointment.",
    },
    priceFrom: 30,
    duration: "3h",
    depositRequired: true,
    depositAmount: 30,
    bestFor: { fr: "Nouveaux dreads", en: "New locs" },
    featured: true,
    image:
      "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/processed-9ECF91F5-0294-4DD2-9DCC-C064A2024229-snBPG1DMHU2tM5hsxOmRG91c3E1rwk.jpeg",
  },

  // ─────────────────────────────────────────
  // CHEVEUX NATUREL — DÉPÔT 30$
  // Tresse simple: 1H30  |  Single/Twist: 2H  |  Lavage: 45min
  // Lavage x Blowdry: 1H30  |  Lavage x Silk press: 2H30
  // Detox LK: 3H  |  Couper pointes: 1H  (per price list images)
  // ─────────────────────────────────────────
  {
    id: "simple-braids-2-6",
    category: "natural",
    name: { fr: "Tresse Simple (2-6)", en: "Simple Braids (2-6)" },
    description: {
      fr: "De 2 à 6 tresses simples sur cheveux naturels. Prix peut varier selon la longueur.",
      en: "2 to 6 simple braids on natural hair. Price may vary based on length.",
    },
    priceFrom: 40,
    duration: "1.5h",
    depositRequired: true,
    depositAmount: 30,
  },
  {
    id: "simple-braids-8-10",
    category: "natural",
    name: { fr: "Tresse Simple (8-10)", en: "Simple Braids (8-10)" },
    description: {
      fr: "De 8 à 10 tresses simples sur cheveux naturels. Prix peut varier selon la longueur.",
      en: "8 to 10 simple braids on natural hair. Price may vary based on length.",
    },
    priceFrom: 75,
    duration: "1.5h",
    depositRequired: true,
    depositAmount: 30,
  },
  {
    id: "design-braids",
    category: "natural",
    name: { fr: "Design", en: "Braid Design" },
    description: {
      fr: "Tresses avec design personnalisé. Prix selon le design demandé.",
      en: "Braids with custom design. Price based on the requested design.",
    },
    priceFrom: 60,
    duration: "1.5h",
    depositRequired: true,
    depositAmount: 30,
    bestFor: { fr: "Design personnalisé", en: "Custom design" },
  },
  {
    id: "single-or-twist",
    category: "natural",
    name: { fr: "Single ou Twist", en: "Single or Twist" },
    description: {
      fr: "Singles ou twists sur cheveux naturels. Prix peut varier selon la longueur.",
      en: "Singles or twists on natural hair. Price may vary based on length.",
    },
    priceFrom: 100,
    duration: "2h",
    depositRequired: true,
    depositAmount: 30,
    featured: true,
    image:
      "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/twistimage-srHzfSWEFGh8udecFBRSAmkBOZszXl.jpg",
  },
  {
    id: "wash-only",
    category: "natural",
    name: { fr: "Lavage Uniquement", en: "Wash Only" },
    description: {
      fr: "Lavage professionnel des cheveux naturels",
      en: "Professional wash for natural hair",
    },
    priceFrom: 35,
    duration: "45min",
    depositRequired: true,
    depositAmount: 30,
  },
  {
    id: "wash-blowdry",
    category: "natural",
    name: { fr: "Lavage x Blowdry", en: "Wash + Blow Dry" },
    description: {
      fr: "Lavage avec séchage soufflé professionnel",
      en: "Wash with professional blow dry",
    },
    priceFrom: 50,
    duration: "1.5h",
    depositRequired: true,
    depositAmount: 30,
  },
  {
    id: "silk-press",
    category: "natural",
    name: { fr: "Lavage x Silk Press", en: "Wash + Silk Press" },
    description: {
      fr: "Lavage suivi d'un silk press soyeux et brillant",
      en: "Wash followed by a silky, shiny silk press",
    },
    priceFrom: 90,
    duration: "2.5h",
    depositRequired: true,
    depositAmount: 30,
    featured: true,
    image:
      "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/processed-38543FCE-D12E-4EC7-859F-0398EF563F09-VsfugZ72u5dBvt6TEsfxj8WGn0uDmg.jpeg",
  },
  {
    id: "wash-crown-refresh",
    category: "natural",
    name: { fr: "Lavage x Traitement Crown Refresh", en: "Wash + Crown Refresh Treatment" },
    description: {
      fr: "Lavage avec notre traitement signature Crown Refresh",
      en: "Wash with our signature Crown Refresh treatment",
    },
    priceFrom: 120,
    duration: "2h",
    depositRequired: true,
    depositAmount: 30,
  },
  {
    id: "wash-lk-signature",
    category: "natural",
    name: { fr: "Lavage x Traitement LK Signature", en: "Wash + LK Signature Treatment" },
    description: {
      fr: "Lavage avec le traitement exclusif LK Signature",
      en: "Wash with the exclusive LK Signature treatment",
    },
    priceFrom: 140,
    duration: "2h",
    depositRequired: true,
    depositAmount: 30,
    bestFor: { fr: "Soin premium", en: "Premium care" },
  },
  {
    id: "detox-natural",
    category: "natural",
    name: { fr: "Détox LK pour Cheveux Naturel", en: "LK Detox for Natural Hair" },
    description: {
      fr: "Détox profond pour cheveux naturels",
      en: "Deep detox for natural hair",
    },
    priceFrom: 80,
    duration: "3h",
    depositRequired: true,
    depositAmount: 30,
  },
  {
    id: "trim-ends",
    category: "natural",
    name: { fr: "Couper les Pointes", en: "Trim Ends" },
    description: {
      fr: "Coupe des pointes pour des cheveux sains",
      en: "Trim the ends for healthy hair",
    },
    priceFrom: 10,
    priceTo: 20,
    duration: "1h",
    depositRequired: true,
    depositAmount: 30,
  },
  {
    id: "haircut",
    category: "natural",
    name: { fr: "Coupe", en: "Haircut" },
    description: {
      fr: "Coupe de cheveux. Prix selon la coupe demandée.",
      en: "Haircut. Price based on the requested cut.",
    },
    priceFrom: 50,
    duration: "1h",
    depositRequired: true,
    depositAmount: 30,
  },

  // ─────────────────────────────────────────
  // COLORATION — DÉPÔT 50$
  // ─────────────────────────────────────────
  {
    id: "color-with-bleach",
    category: "color",
    name: { fr: "Coloration avec Décoloration", en: "Color with Bleaching" },
    description: {
      fr: "Coloration avec décoloration. À partir de 100$+. Prix sur demande.",
      en: "Color with bleaching. Starting at $100+. Price on request.",
    },
    priceFrom: 100,
    duration: "3h",
    depositRequired: true,
    depositAmount: 50,
    bestFor: { fr: "Couleurs vives", en: "Vibrant colors" },
  },
  {
    id: "color-natural",
    category: "color",
    name: { fr: "Coloration Cheveux Naturel", en: "Natural Hair Color" },
    description: {
      fr: "Couleur de base sur cheveux naturels. À partir de 80$. Prix sur demande.",
      en: "Base color on natural hair. Starting at $80. Price on request.",
    },
    priceFrom: 80,
    duration: "2h",
    depositRequired: true,
    depositAmount: 50,
  },

  // ─────────────────────────────────────────
  // EXTENSIONS (Boho, Fulani, Knotless) — DÉPÔT 40$
  // Entire category: 5H  (per price list images)
  // ─────────────────────────────────────────
  {
    id: "crochet",
    category: "extensions-braids",
    name: { fr: "Crochet", en: "Crochet" },
    description: {
      fr: "Pose au crochet pour un look naturel",
      en: "Crochet install for a natural look",
    },
    priceFrom: 100,
    duration: "5h",
    depositRequired: true,
    depositAmount: 40,
  },
  {
    id: "feeding-braids-2",
    category: "extensions-braids",
    name: { fr: "Feeding Braids (2)", en: "Feeding Braids (2)" },
    description: {
      fr: "Deux tresses plaquées avec rajouts progressifs",
      en: "Two feed-in braids with progressive extensions",
    },
    priceFrom: 75,
    duration: "5h",
    depositRequired: true,
    depositAmount: 40,
    featured: true,
  },
  {
    id: "feeding-braids-4-6",
    category: "extensions-braids",
    name: { fr: "Feeding Braids (4-6)", en: "Feeding Braids (4-6)" },
    description: {
      fr: "De 4 à 6 tresses plaquées avec finition premium. Petite tresse extra +10$ par paire.",
      en: "4 to 6 feed-in braids with premium finish. Extra small braids +$10 per pair.",
    },
    priceFrom: 120,
    priceTo: 150,
    duration: "5h",
    depositRequired: true,
    depositAmount: 40,
    options: [
      {
        id: "extra-small-pair",
        name: { fr: "Petite tresse extra (par paire)", en: "Extra small braid (per pair)" },
        priceModifier: 10,
      },
    ],
  },
  {
    id: "feeding-braids-ponytail",
    category: "extensions-braids",
    name: { fr: "Feeding Braids Ponytail", en: "Feeding Braids Ponytail" },
    description: {
      fr: "Tresses plaquées avec queue de cheval élégante",
      en: "Feed-in braids with elegant ponytail",
    },
    priceFrom: 120,
    duration: "5h",
    depositRequired: true,
    depositAmount: 40,
  },
  {
    id: "limonade-braids",
    category: "extensions-braids",
    name: { fr: "Limonade Braids", en: "Lemonade Braids" },
    description: {
      fr: "Tresses latérales iconiques",
      en: "Iconic side-swept braids",
    },
    priceFrom: 140,
    duration: "5h",
    depositRequired: true,
    depositAmount: 40,
    featured: true,
  },
  {
    id: "knotless-braids",
    category: "extensions-braids",
    name: { fr: "Knotless Braids", en: "Knotless Braids" },
    description: {
      fr: "Knotless braids — small, medium ou large",
      en: "Knotless braids — small, medium, or large",
    },
    priceFrom: 160,
    duration: "5h",
    depositRequired: true,
    depositAmount: 40,
    featured: true,
  },

  // ─────────────────────────────────────────
  // EXTENSIONS (Leave-out) — DÉPÔT 40$
  // Leave-out category: 3H30  (per price list images)
  // ─────────────────────────────────────────
  {
    id: "leave-out",
    category: "extensions-leaveout",
    name: { fr: "Leave-out", en: "Leave-out" },
    description: {
      fr: "Pose complète avec leave-out",
      en: "Full install with leave-out",
    },
    priceFrom: 165,
    duration: "3.5h",
    depositRequired: true,
    depositAmount: 40,
  },
  {
    id: "weave-row",
    category: "extensions-leaveout",
    name: { fr: "Rangée à l'unité", en: "Weave Row (each)" },
    description: {
      fr: "Pose de greffes à la rangée",
      en: "Weave installation by row",
    },
    priceFrom: 20,
    duration: "30min",
    depositRequired: false,
    depositAmount: 0,
    bestFor: { fr: "Par rangée", en: "Per row" },
  },
  {
    id: "ponytail-silk",
    category: "extensions-leaveout",
    name: { fr: "Ponytail Silk", en: "Silk Ponytail" },
    description: {
      fr: "Queue de cheval soyeuse et élégante",
      en: "Silky and elegant ponytail",
    },
    priceFrom: 120,
    duration: "3.5h",
    depositRequired: true,
    depositAmount: 40,
  },
  {
    id: "weave-base",
    category: "extensions-leaveout",
    name: { fr: "Base pour Greffe", en: "Weave Base" },
    description: {
      fr: "Préparation de la base pour pose de greffes",
      en: "Base preparation for weave installation",
    },
    priceFrom: 40,
    duration: "3.5h",
    depositRequired: true,
    depositAmount: 40,
  },
  {
    id: "haute-coiffure",
    category: "extensions-leaveout",
    name: { fr: "Haute Coiffure", en: "High Fashion Styling" },
    description: {
      fr: "Coiffure de luxe pour événements spéciaux. Prix donné après consultation.",
      en: "Luxury styling for special events. Price after consultation.",
    },
    priceFrom: 0,
    duration: "Consultation",
    depositRequired: true,
    depositAmount: 40,
    bestFor: { fr: "Événements", en: "Events" },
  },
  {
    id: "consultation",
    category: "extensions-leaveout",
    name: { fr: "Consultation", en: "Consultation" },
    description: {
      fr: "Consultation personnalisée. 10$ déduit du prix final lors de la prise de rendez-vous.",
      en: "Personalized consultation. $10 deducted from the final price when you book.",
    },
    priceFrom: 30,
    duration: "30min",
    depositRequired: true,
    depositAmount: 30,
    bestFor: { fr: "Nouveaux clients", en: "New clients" },
  },

  // ─────────────────────────────────────────
  // LAVAGE — standalone category
  // ─────────────────────────────────────────
  {
    id: "lavage-dreads",
    category: "lavage",
    name: { fr: "Lavage Uniquement — Dreads & Retwist", en: "Wash Only — Dreads & Retwist" },
    description: {
      fr: "Lavage professionnel de vos dreads",
      en: "Professional wash for your locs",
    },
    priceFrom: 35,
    duration: "45min",
    depositRequired: true,
    depositAmount: 35,
  },
  {
    id: "lavage-naturel",
    category: "lavage",
    name: { fr: "Lavage Uniquement — Cheveux Naturel", en: "Wash Only — Natural Hair" },
    description: {
      fr: "Lavage professionnel des cheveux naturels",
      en: "Professional wash for natural hair",
    },
    priceFrom: 35,
    duration: "45min",
    depositRequired: true,
    depositAmount: 30,
  },
]

export const categories: { id: ServiceCategory; icon: string }[] = [
  { id: "dreads", icon: "🔒" },
  { id: "start-dreads", icon: "🌱" },
  { id: "natural", icon: "🌿" },
  { id: "color", icon: "🎨" },
  { id: "extensions-braids", icon: "✨" },
  { id: "extensions-leaveout", icon: "💎" },
  { id: "lavage", icon: "💧" },
]

export function getServicesByCategory(category: ServiceCategory): Service[] {
  return services.filter((s) => s.category === category)
}

export function getFeaturedServices(): Service[] {
  return services.filter((s) => s.featured)
}

export function getServiceById(id: string): Service | undefined {
  return services.find((s) => s.id === id)
}
