import 'server-only'

import Stripe from 'stripe'

/**
 * Required environment variables:
 *   STRIPE_SECRET_KEY        — Stripe secret key (sk_live_... or sk_test_...)
 *   STRIPE_WEBHOOK_SECRET    — Webhook signing secret from the Stripe dashboard
 *                              (whsec_...). Used in app/api/webhooks/stripe/route.ts
 *                              to verify event signatures.
 */
const stripeSecretKey = process.env.STRIPE_SECRET_KEY

if (!stripeSecretKey) {
  throw new Error(
    '[Config] STRIPE_SECRET_KEY is not set. ' +
    'Add it in Vercel → Project → Settings → Environment Variables (or the v0 Vars panel).'
  )
}

export const stripe = new Stripe(stripeSecretKey, {
  apiVersion: '2026-04-22.dahlia',
})
