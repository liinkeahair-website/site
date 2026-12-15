import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import { PasswordForm } from '@/components/auth/password-form'

export const metadata = { title: 'Liinkea Hair | Password', robots: { index: false } }

export default async function PasswordPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) redirect('/auth/login?redirect=/auth/change-password')
  return <main className="flex min-h-svh items-center justify-center bg-background p-4">
    <PasswordForm email={session.user.email} />
  </main>
}
