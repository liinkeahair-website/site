"use client"

import { Suspense, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useSearchParams } from "next/navigation"
import { CheckCircle, Lock, Eye, EyeOff, Loader2, ArrowRight, Calendar, CreditCard } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { completeInaugurationSignup } from "@/app/actions/stripe"
import { createClient } from "@/lib/supabase/client"

function SuccessContent() {
  const params = useSearchParams()
  const router = useRouter()
  const sessionId = params.get("session_id")

  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  async function handleCreateAccount() {
    if (!sessionId) { setError("Session introuvable."); return }
    if (password.length < 6) { setError("Le mot de passe doit avoir au moins 6 caractères."); return }
    if (password !== confirm) { setError("Les mots de passe ne correspondent pas."); return }

    setLoading(true)
    setError(null)

    const result = await completeInaugurationSignup({ sessionId, password })

    if ("error" in result && result.error) {
      setError(result.error)
      setLoading(false)
      return
    }

    // Auto sign-in
    if ("email" in result && result.email) {
      const supabase = createClient()
      if (supabase) {
        await supabase.auth.signInWithPassword({ email: result.email, password })
      }
    }

    setDone(true)
    setLoading(false)

    // Redirect to dashboard after short delay
    setTimeout(() => router.push("/dashboard"), 2000)
  }

  // Done state
  if (done) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center px-6">
        <div className="max-w-md w-full text-center space-y-6">
          <div className="flex justify-center">
            <div className="relative">
              <div className="absolute inset-0 bg-[#c9a84c]/20 blur-2xl rounded-full" />
              <CheckCircle className="relative h-16 w-16 text-[#c9a84c]" />
            </div>
          </div>
          <div>
            <p className="text-[#c9a84c] text-xs tracking-[0.3em] uppercase mb-2">Compte créé</p>
            <h1 className="font-serif text-3xl font-light text-white">
              Bienvenue chez <span className="italic text-[#c9a84c]">Liinkea Hair</span>
            </h1>
            <p className="text-white/50 mt-3 text-sm">Redirection vers votre espace client...</p>
          </div>
          <div className="w-8 h-8 border-2 border-[#c9a84c] border-t-transparent rounded-full animate-spin mx-auto" />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center px-6 py-12">
      <div className="max-w-lg w-full space-y-8">

        {/* Payment confirmed badge */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 bg-green-500/10 border border-green-500/30 px-4 py-2">
            <CheckCircle className="h-4 w-4 text-green-400" />
            <span className="text-green-400 text-xs tracking-widest uppercase font-medium">
              Paiement de 40$ confirmé
            </span>
          </div>
          <div>
            <p className="text-[#c9a84c] text-xs tracking-[0.3em] uppercase">Dernière étape</p>
            <h1 className="font-serif text-4xl sm:text-5xl font-light text-white leading-tight mt-1 text-balance">
              Créez votre <span className="italic text-[#c9a84c]">mot de passe</span>
            </h1>
            <p className="text-white/50 mt-3 text-sm leading-relaxed max-w-sm mx-auto">
              Votre compte Liinkea Hair vous donnera accès à votre espace client,
              vos rendez-vous et vos points de fidélité.
            </p>
          </div>
        </div>

        {/* What you get */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white/5 border border-white/10 p-4 space-y-1.5">
            <Calendar className="h-4 w-4 text-[#c9a84c]" />
            <p className="text-white text-sm font-medium">Votre rendez-vous</p>
            <p className="text-white/40 text-xs">Visible dans votre tableau de bord dès la connexion.</p>
          </div>
          <div className="bg-white/5 border border-white/10 p-4 space-y-1.5">
            <CreditCard className="h-4 w-4 text-[#c9a84c]" />
            <p className="text-white text-sm font-medium">75$/mois automatique</p>
            <p className="text-white/40 text-xs">Facturé automatiquement à partir du mois prochain.</p>
          </div>
        </div>

        {/* Password form */}
        <div className="bg-white/5 border border-white/10 p-6 space-y-5">
          <div className="space-y-1.5">
            <Label className="text-white/70 text-xs uppercase tracking-widest">
              Choisir un mot de passe *
            </Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30" />
              <Input
                type={showPw ? "text" : "password"}
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="bg-[#0a0a0a] border-white/10 text-white placeholder:text-white/20 rounded-none h-11 pl-9 pr-10"
                placeholder="Min. 6 caractères"
              />
              <button
                type="button"
                onClick={() => setShowPw(s => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white transition-colors"
              >
                {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-white/70 text-xs uppercase tracking-widest">
              Confirmer le mot de passe *
            </Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30" />
              <Input
                type={showPw ? "text" : "password"}
                value={confirm}
                onChange={e => setConfirm(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleCreateAccount()}
                className="bg-[#0a0a0a] border-white/10 text-white placeholder:text-white/20 rounded-none h-11 pl-9"
                placeholder="Répétez le mot de passe"
              />
            </div>
          </div>

          {error && (
            <p className="text-red-400 text-sm bg-red-500/10 border border-red-500/20 px-3 py-2">
              {error}
            </p>
          )}

          <Button
            onClick={handleCreateAccount}
            disabled={loading || !password || !confirm}
            className="w-full bg-[#c9a84c] hover:bg-[#b8953f] text-black font-medium uppercase tracking-widest text-xs h-12 rounded-none disabled:opacity-40"
          >
            {loading
              ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Création du compte...</>
              : <>Créer mon compte et accéder au tableau de bord <ArrowRight className="h-4 w-4 ml-2" /></>
            }
          </Button>
        </div>

        {sessionId && (
          <p className="text-white/20 text-xs text-center">
            Ref: {sessionId.slice(0, 28)}…
          </p>
        )}
      </div>
    </div>
  )
}

export default function InaugurationSuccessPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#c9a84c] border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <SuccessContent />
    </Suspense>
  )
}
