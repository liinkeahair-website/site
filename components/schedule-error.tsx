import { Button } from '@/components/ui/button'

export function ScheduleError({fr, retry, customer = false}: {fr:boolean; retry:()=>void; customer?:boolean}) {
  return <div className="rounded-lg border bg-muted p-5 text-center text-foreground">
    <div className="flex flex-col items-center gap-3">
      <p role="alert" className="text-balance">{fr ? 'Impossible de charger les disponibilités. Réessayez dans un instant.' : 'We couldn’t load the schedule. Please try again.'}</p>
      <Button type="button" variant="outline" onClick={retry}>{fr ? 'Réessayer' : 'Try again'}</Button>
      {customer && <a className="underline underline-offset-4" href="tel:+15149091658">{fr ? 'Réserver par téléphone' : 'Book by phone'} · 514 909-1658</a>}
    </div>
  </div>
}
