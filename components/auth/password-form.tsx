"use client"

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { authClient } from '@/lib/auth-client'
import { useLanguage } from '@/lib/i18n'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card'

export function PasswordForm({ email }: { email: string }) {
  const fr = useLanguage().language === 'fr'
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const data = new FormData(event.currentTarget)
    const currentPassword = String(data.get('current'))
    const newPassword = String(data.get('next'))
    if (newPassword !== data.get('confirm')) return setError(fr ? 'Les mots de passe ne correspondent pas.' : 'New passwords do not match.')
    if (currentPassword === newPassword) return setError(fr ? 'Choisissez un autre mot de passe.' : 'Choose a different password.')
    setBusy(true)
    setError('')
    try {
      const result = await authClient.changePassword({ currentPassword, newPassword, revokeOtherSessions: true })
      if (result.error) setError(fr ? 'Vérifiez votre mot de passe actuel et réessayez.' : 'Check your current password and try again.')
      else setDone(true)
    } catch {
      setError(fr ? 'Connexion interrompue. Réessayez.' : 'Connection interrupted. Please try again.')
    } finally { setBusy(false) }
  }
  return <Card className="w-full max-w-md">
    <CardHeader>
      <CardTitle className="font-serif text-2xl">{fr ? 'Modifier le mot de passe' : 'Change password'}</CardTitle>
      <CardDescription className="break-all">{email}</CardDescription>
    </CardHeader>
    <CardContent>
      {done ? <p role="status">{fr ? 'Mot de passe modifié. Les autres sessions sont fermées.' : 'Password changed. Other sessions have been signed out.'}</p> :
        <form method="post" onSubmit={submit}>
          <input hidden readOnly autoComplete="username" value={email} />
          <FieldGroup className="gap-4">
            {[
              ['current', fr ? 'Mot de passe actuel' : 'Current password'],
              ['next', fr ? 'Nouveau mot de passe (8 caractères minimum)' : 'New password (at least 8 characters)'],
              ['confirm', fr ? 'Confirmer le nouveau mot de passe' : 'Confirm new password'],
            ].map(([id, label]) => <Field key={id}>
              <FieldLabel htmlFor={id}>{label}</FieldLabel>
              <Input type="password" id={id} name={id} autoComplete={id === 'current' ? 'current-password' : 'new-password'} minLength={id === 'current' ? 1 : 8} maxLength={128} required />
            </Field>)}
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            <Button type="submit" disabled={busy}>{busy ? '…' : fr ? 'Enregistrer' : 'Save password'}</Button>
          </FieldGroup>
        </form>}
    </CardContent>
    <CardFooter><Link className="text-sm underline" href="/portal">{fr ? 'Retour au tableau de bord' : 'Back to dashboard'}</Link></CardFooter>
  </Card>
}
