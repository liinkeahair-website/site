import { confirmDeposit } from "@/lib/deposit-confirmation"
export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET,
    signature = request.headers.get("stripe-signature")
  if (!signature) return new Response(null, { status: 400 })
  if (!secret || !process.env.STRIPE_SECRET_KEY)
    return new Response(null, { status: 503 })
  const { stripe } = await import("@/lib/stripe")
  let event
  try {
    event = stripe.webhooks.constructEvent(
      await request.text(),
      signature,
      secret,
    )
  } catch {
    return new Response(null, { status: 400 })
  }
  if (
    event.type === "checkout.session.completed" ||
    event.type === "checkout.session.async_payment_succeeded"
  ) {
    const session = event.data.object,
      id = session.metadata?.booking_id
    if (
      id &&
      session.payment_status === "paid" &&
      !(await confirmDeposit(session.id, id))
    ) {
      console.error("Paid booking needs reconciliation", id)
      return new Response(null, { status: 409 })
    }
  }
  return Response.json({ received: true })
}
