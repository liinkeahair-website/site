// Stripe requires at least 30 minutes at checkout creation; allow time for the redirect.
export const PENDING_HOLD_MS = 32 * 60 * 1000

export function serviceMinutes(label: string) {
  const n = parseFloat(label)
  return Number.isFinite(n) ? Math.round(n * (label.includes('min') ? 1 : 60)) : 60
}

export function calendarDate(d: Date) {
  return [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-')
}

export function earliestDay(now = Date.now()) {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Toronto' }).format(now + 16 * 3600000)
}

function minutes(time: string) {
  if (!/^(?:[01]\d|2[0-3]):[0-5]\d(?::00(?:\.0+)?)?$/.test(time)) throw new Error('Invalid schedule time')
  return Number(time.slice(0,2))*60 + Number(time.slice(3,5))
}

type Appointment = {booking_time:string; service_duration:number|null; status:string; created_at:string|null}
export function appointmentStarts(date:string, open:string, close:string, duration:number, bookings:Appointment[], now = Date.now()) {
  if (!Number.isInteger(duration) || duration <= 0 || duration > 1440) return []
  const cutoff = now + 16 * 3600000
  const day = earliestDay(now)
  if (date < day) return []
  const clock = new Intl.DateTimeFormat('en-GB', {timeZone:'America/Toronto',hour:'2-digit',minute:'2-digit'})
  const earliest = date === day ? minutes(clock.format(cutoff)) + (cutoff % 60000 ? 1 : 0) : 0
  const busy = bookings.filter(b => b.status !== 'cancelled' && !(b.status === 'pending' && b.created_at && Date.parse(b.created_at) < now - PENDING_HOLD_MS)).map(b => {
    const start = minutes(b.booking_time)
    return {start, end:start + Math.max(180,b.service_duration ?? 0)}
  })
  const slots:string[] = []
  const end = minutes(close)
  const length = Math.max(180,duration)
  for (let start = minutes(open); start + length <= end; start += 30) {
    if (start < earliest || busy.some(b => start < b.end && start + length > b.start)) continue
    slots.push(`${String(Math.floor(start/60)).padStart(2,'0')}:${String(start%60).padStart(2,'0')}`)
  }
  return slots
}
