"use client"

import Link from 'next/link'
import { KeyRound } from 'lucide-react'
import { useLanguage } from '@/lib/i18n'
import { Button } from '@/components/ui/button'

export function PasswordLink({ compact = false }: { compact?: boolean }) {
  const { language } = useLanguage()
  const title = language === 'fr' ? 'Modifier le mot de passe' : 'Change password'
  return <Button asChild variant="ghost" size={compact ? 'icon' : 'default'} className={compact ? 'size-8' : 'w-full justify-start'}>
    <Link href="/auth/change-password" title={title} aria-label={title}>
      <KeyRound aria-hidden="true" />{!compact && title}
    </Link>
  </Button>
}
