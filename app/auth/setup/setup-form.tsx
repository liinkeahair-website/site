'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useLanguage } from '@/lib/i18n'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { redeem } from './redeem'

export function SetupForm() {
  const fr = useLanguage().language === 'fr'
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState('')
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const form = new FormData(event.currentTarget)
    const password = String(form.get('password'))
    if (password !== form.get('confirm')) return setError(fr ? 'Les mots de passe ne correspondent pas.' : 'Passwords do not match.')
    if (password.trim().length < 12) return setError(fr ? 'Utilisez au moins 12 caractères.' : 'Use at least 12 characters.')
    setBusy(true)
    setError('')
    try {
      if (await redeem(String(form.get('email')), String(form.get('code')).trim(), password)) setDone(true)
      else setError(fr ? 'Vérifiez le courriel et le code. Le code peut être expiré ou déjà utilisé.' : 'Check your email address and code. The code may have expired or already been used.')
    } catch { setError(fr ? 'Connexion interrompue. Réessayez.' : 'Connection interrupted. Try again.') }
    finally { setBusy(false) }
  }
  return <Card className="w-full max-w-md">
    <CardHeader><CardTitle><h1 className="font-serif text-2xl">{fr ? 'Activer mon compte' : 'Activate my account'}</h1></CardTitle></CardHeader>
    <CardContent>
      {done ? <p role="status">{fr ? 'Mot de passe créé. Connectez-vous avec votre courriel et votre nouveau mot de passe.' : 'Password created. Sign in with your email and new password.'}</p> :
        <form method="post" onSubmit={submit}>
          <FieldGroup className="gap-4">
            {[
              ['email', fr ? 'Courriel' : 'Email', 'username'],
              ['code', fr ? 'Code à usage unique' : 'One-time code', 'one-time-code'],
              ['password', fr ? 'Mot de passe (12 caractères minimum)' : 'Password (at least 12 characters)', 'new-password'],
              ['confirm', fr ? 'Confirmer le mot de passe' : 'Confirm password', 'new-password'],
            ].map(([id, label, auto]) => <Field key={id}>
              <FieldLabel htmlFor={id}>{label}</FieldLabel>
              <Input id={id} name={id} type={id === 'email' ? 'email' : 'password'} autoComplete={auto} required minLength={auto === 'new-password' ? 12 : undefined} maxLength={id === 'email' ? 254 : 128} />
            </Field>)}
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            <Button disabled={busy}>{busy ? '…' : fr ? 'Créer mon mot de passe' : 'Create password'}</Button>
          </FieldGroup>
        </form>}
    </CardContent>
    <CardFooter><Link href="/auth/login" className="text-sm underline underline-offset-4">{fr ? 'Connexion' : 'Sign in'}</Link></CardFooter>
  </Card>
}
