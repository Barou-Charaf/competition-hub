import { useQuery } from "@tanstack/react-query"
import { ArrowRight, CircleAlert, Trophy, UsersRound } from "lucide-react"
import { Link } from "react-router-dom"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { ParticipantStatusBadge } from "@/features/participants/components/participant-status-badge"
import { listMyParticipants } from "@/features/participants/api/participants-api"

const dateTime = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" })

export function MyParticipantsPage() {
  const registrations = useQuery({ queryKey: ["participants", "mine"], queryFn: () => listMyParticipants(), retry: false })
  return <section className="space-y-6"><header><p className="text-sm font-medium text-primary">Competition participation</p><h1 className="mt-1 text-3xl font-semibold tracking-tight">My registrations</h1><p className="mt-2 text-muted-foreground">Track the teams and individual entries you registered, manage team members, or withdraw an entry.</p></header>
    {registrations.isPending && <div className="space-y-3"><Skeleton className="h-32" /><Skeleton className="h-32" /></div>}
    {registrations.isError && <Alert className="border-destructive/40"><CircleAlert className="mb-2 size-4 text-destructive" /><AlertTitle>Registrations unavailable</AlertTitle><AlertDescription>Your registrations could not be loaded. Try again shortly.</AlertDescription></Alert>}
    {registrations.data?.content.length === 0 && <div className="rounded-xl border border-dashed bg-card/30 p-10 text-center"><Trophy className="mx-auto size-9 text-muted-foreground" /><h2 className="mt-4 font-semibold">No registrations yet</h2><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">When you register for a public competition, your individual or team entry will appear here.</p></div>}
    {!!registrations.data?.content.length && <div className="space-y-3">{registrations.data.content.map(({ participant, competitionName }) => <article className="flex flex-col justify-between gap-5 rounded-xl border bg-card/60 p-5 sm:flex-row sm:items-center" key={participant.id}><div><div className="flex flex-wrap items-center gap-2"><span className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-primary"><UsersRound className="size-3.5" />{participant.type}</span><ParticipantStatusBadge status={participant.status} /></div><h2 className="mt-2 text-lg font-semibold">{participant.displayName}</h2><p className="mt-1 text-sm text-muted-foreground">{competitionName} · Registered {dateTime.format(new Date(participant.registeredAt))}</p></div><Button asChild variant="outline"><Link to={`/competitions/${participant.competitionId}/participants/${participant.id}`}>Manage entry <ArrowRight className="size-4" /></Link></Button></article>)}</div>}
  </section>
}
