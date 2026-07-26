import { Resend } from "resend"

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null

// IMPORTANT: Resend only allows sending from a domain you own and have verified
// in your Resend dashboard (resend.com/domains). Free email providers like
// @gmail.com, @hotmail.com, @outlook.com are NOT allowed as the sender and will
// cause sends to fail silently.
//
// Options:
//   A) Use "onboarding@resend.dev" (Resend's shared domain) — works immediately
//      but goes to your verified Resend account email only.
//   B) Add and verify liinkeahair.com in Resend → Domains, then set
//      RESEND_FROM_EMAIL to "LiinkeaHair <noreply@liinkeahair.com>"
//
const rawFrom = process.env.RESEND_FROM_EMAIL || ""
const isFreeEmail = /(@gmail\.|@hotmail\.|@outlook\.|@yahoo\.|@icloud\.)/i.test(rawFrom)
const FROM_ADDRESS = isFreeEmail || !rawFrom
  ? "LiinkeaHair <onboarding@resend.dev>"
  : rawFrom

if (isFreeEmail) {
  console.error(
    `[v0:email] RESEND_FROM_EMAIL is set to "${rawFrom}" which is a free email provider. ` +
    "Resend does not allow this as a sender. Falling back to onboarding@resend.dev. " +
    "To fix: verify liinkeahair.com in your Resend dashboard and update RESEND_FROM_EMAIL."
  )
}

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "liinkea_hair@hotmail.com"

interface BookingEmailData {
  clientName: string
  clientEmail: string
  clientPhone?: string
  serviceName: string
  bookingDate: string
  bookingTime: string
  servicePriceCents: number
  depositCents: number
  depositPaid: boolean
  notes?: string | null
  bookingId: string
  staffEmail?: string | null
  staffName?: string | null
}

function formatCurrency(cents: number) {
  return `$${(cents / 100).toFixed(2)} CAD`
}

function bookingHtml(d: BookingEmailData, audience: "client" | "admin" | "worker") {
  const heading =
    audience === "client"
      ? "Your booking is confirmed"
      : audience === "worker"
      ? "You have a new appointment"
      : "New booking received"
  const greeting =
    audience === "client"
      ? `Hi ${d.clientName.split(" ")[0]},`
      : audience === "worker"
      ? `Hi ${d.staffName?.split(" ")[0] ?? ""},`
      : `New booking from ${d.clientName}`

  const showClientDetails = audience === "admin" || audience === "worker"

  return `<!doctype html>
<html><body style="font-family:Helvetica,Arial,sans-serif;background:#faf8f4;padding:24px;color:#2a2a2a;">
  <div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:12px;padding:32px;border:1px solid #ecdfc4;">
    <h1 style="margin:0 0 8px;font-size:22px;color:#1a1a1a;">${heading}</h1>
    <p style="margin:0 0 24px;color:#4a4a4a;">${greeting}</p>

    <table style="width:100%;border-collapse:collapse;font-size:14px;">
      <tr><td style="padding:8px 0;color:#888;">Service</td><td style="padding:8px 0;text-align:right;font-weight:600;">${d.serviceName}</td></tr>
      <tr><td style="padding:8px 0;color:#888;">Date</td><td style="padding:8px 0;text-align:right;">${d.bookingDate}</td></tr>
      <tr><td style="padding:8px 0;color:#888;">Time</td><td style="padding:8px 0;text-align:right;">${d.bookingTime}</td></tr>
      <tr><td style="padding:8px 0;color:#888;">Total</td><td style="padding:8px 0;text-align:right;">${formatCurrency(d.servicePriceCents)}</td></tr>
      <tr><td style="padding:8px 0;color:#888;">Deposit</td><td style="padding:8px 0;text-align:right;">${formatCurrency(d.depositCents)} ${d.depositPaid ? "(paid)" : "(unpaid)"}</td></tr>
      ${d.staffName ? `<tr><td style="padding:8px 0;color:#888;">Styliste</td><td style="padding:8px 0;text-align:right;font-weight:600;">${d.staffName}</td></tr>` : ""}
      ${showClientDetails ? `<tr><td style="padding:8px 0;color:#888;">Client</td><td style="padding:8px 0;text-align:right;">${d.clientName}</td></tr>
      <tr><td style="padding:8px 0;color:#888;">Email</td><td style="padding:8px 0;text-align:right;">${d.clientEmail}</td></tr>
      <tr><td style="padding:8px 0;color:#888;">Phone</td><td style="padding:8px 0;text-align:right;">${d.clientPhone || "—"}</td></tr>` : ""}
      ${d.notes ? `<tr><td style="padding:8px 0;color:#888;">Notes</td><td style="padding:8px 0;text-align:right;">${d.notes}</td></tr>` : ""}
    </table>

    <p style="margin-top:24px;font-size:12px;color:#999;">Booking ID: ${d.bookingId}</p>
  </div>
</body></html>`
}

export async function sendBookingEmails(data: BookingEmailData) {
  if (!resend) {
    console.error("[v0:email] RESEND_API_KEY is not set — cannot send booking emails. Add it to Vercel env vars.")
    return { sent: false, reason: "no-resend-key" }
  }

  console.log("[v0:email] Sending booking emails for booking", data.bookingId, {
    from: FROM_ADDRESS,
    adminTo: ADMIN_EMAIL,
    clientTo: data.clientEmail,
    staffTo: data.staffEmail ?? "none",
    staffName: data.staffName ?? "none",
    service: data.serviceName,
    date: data.bookingDate,
    time: data.bookingTime,
  })

  const results: { to: string; ok: boolean; error?: string }[] = []

  // Helper that sends one email and captures success/failure individually
  // so a failed client email doesn't block the admin notification.
  async function trySend(to: string, subject: string, html: string, audience: string) {
    try {
      const res = await resend!.emails.send({ from: FROM_ADDRESS, to, subject, html })
      // Resend returns { data, error } — must check res.error, not just catch
      const resTyped = res as unknown as { data?: { id?: string }; error?: { message?: string; name?: string } }
      if (resTyped.error) {
        const msg = resTyped.error.message ?? resTyped.error.name ?? "unknown resend error"
        console.error(`[v0:email] Resend rejected (${audience}) to ${to}: ${msg}`, resTyped.error)
        results.push({ to, ok: false, error: msg })
      } else {
        const id = resTyped.data?.id
        console.log(`[v0:email] Sent (${audience}) to ${to} — id: ${id}`)
        results.push({ to, ok: true })
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      console.error(`[v0:email] Exception (${audience}) to ${to}:`, msg)
      results.push({ to, ok: false, error: msg })
    }
  }

  // 1. Client confirmation
  await trySend(
    data.clientEmail,
    `Confirmation de réservation — ${data.serviceName}`,
    bookingHtml(data, "client"),
    "client"
  )

  // 2. Admin (owner) notification — always goes to liinkea_hair@hotmail.com
  await trySend(
    ADMIN_EMAIL,
    `Nouvelle réservation : ${data.serviceName} — ${data.bookingDate} ${data.bookingTime}`,
    bookingHtml(data, "admin"),
    "admin"
  )

  // 3. Worker notification — only if the booked worker has an email and it
  //    differs from the admin address (avoid duplicate inbox for the owner).
  if (data.staffEmail && data.staffEmail.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
    await trySend(
      data.staffEmail,
      `Nouveau rendez-vous : ${data.serviceName} — ${data.bookingDate} ${data.bookingTime}`,
      bookingHtml(data, "worker"),
      "worker"
    )
  }

  const allOk = results.every((r) => r.ok)
  console.log("[v0:email] Done. All sent:", allOk, results)
  return { sent: allOk, results }
}
