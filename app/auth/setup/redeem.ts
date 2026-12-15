'use server'

import { createHash } from 'node:crypto'
import { and, eq, gt, sql } from 'drizzle-orm'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { authSessions, credentials, setupRecords, users } from '@/lib/db/schema'

export async function redeem(email: string, code: string, password: string) {
  if (typeof email !== 'string' || email.length > 254 || typeof code !== 'string' ||
      !/^[A-Za-z0-9_-]{32}$/.test(code) || typeof password !== 'string' ||
      password.trim().length < 12 || password.length > 128 || password === code) return false

  const identifier = 'first-login:' + createHash('sha256').update(code).digest('hex')
  const context = await auth.$context
  try {
    return await db.transaction(async tx => {
      const [invite] = await tx.select({ id: setupRecords.id, userId: users.id })
        .from(setupRecords).innerJoin(users, eq(users.id, setupRecords.value))
        .where(and(eq(setupRecords.identifier, identifier), eq(users.email, email.trim().toLowerCase()),
          gt(setupRecords.expiresAt, sql`clock_timestamp()`))).for('update')
      if (!invite) return false

      const changed = await tx.update(credentials).set({
        password: await context.password.hash(password), updatedAt: sql`clock_timestamp()`,
      }).where(and(eq(credentials.userId, invite.userId), eq(credentials.providerId, 'credential'),
        eq(credentials.createdAt, credentials.updatedAt))).returning({ id: credentials.id })
      if (changed.length !== 1) throw new Error('Account not pending')
      await tx.delete(authSessions).where(eq(authSessions.userId, invite.userId))
      await tx.delete(setupRecords).where(eq(setupRecords.id, invite.id))
      return true
    })
  } catch { return false }
}
