import { Resend } from "resend"

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null

const FROM_ADDRESS = process.env.RESEND_FROM_EMAIL || "Liinkea Hair <onboarding@resend.dev>"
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
    console.log("[v0] Resend not configured, skipping email send")
    return { sent: false, reason: "no-resend-key" }
  }

  try {
    const sends: Promise<unknown>[] = []

    // 1. Client confirmation
    sends.push(
      resend.emails.send({
        from: FROM_ADDRESS,
        to: data.clientEmail,
        subject: `Booking confirmation — ${data.serviceName}`,
        html: bookingHtml(data, "client"),
      })
    )

    // 2. Admin (owner) notification — always goes to liinkea_hair@hotmail.com
    sends.push(
      resend.emails.send({
        from: FROM_ADDRESS,
        to: ADMIN_EMAIL,
        subject: `New booking: ${data.serviceName} — ${data.bookingDate} ${data.bookingTime}`,
        html: bookingHtml(data, "admin"),
      })
    )

    // 3. Worker notification — only if the booked worker has an email and it
    //    differs from the admin address (avoid duplicate inbox for the owner).
    if (data.staffEmail && data.staffEmail.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
      sends.push(
        resend.emails.send({
          from: FROM_ADDRESS,
          to: data.staffEmail,
          subject: `New appointment: ${data.serviceName} — ${data.bookingDate} ${data.bookingTime}`,
          html: bookingHtml(data, "worker"),
        })
      )
    }

    await Promise.all(sends)
    return { sent: true }
  } catch (error) {
    console.error("[v0] Email send failed:", error)
    return { sent: false, reason: error instanceof Error ? error.message : "unknown" }
  }
}
