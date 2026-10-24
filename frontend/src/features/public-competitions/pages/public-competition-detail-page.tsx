import { T } from "@/features/i18n/translated-text"
import { useQuery } from "@tanstack/react-query"
import { ArrowLeft, CalendarClock, CalendarDays, CircleAlert, Clock3, MapPin, Medal, Users } from "lucide-react"
import { Link, useParams } from "react-router-dom"
import { GridBackground } from "@/components/animations/grid-background"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { getPublicCompetition, getPublicMatches, getPublicRegistrationOptions, getPublicSchedule, getPublicStandings } from "@/features/public-competitions/api/public-competitions-api"
import { useI18n } from "@/features/i18n/i18n-provider"
import { PublicKnockoutBracket } from "@/features/public-competitions/components/public-knockout-bracket"
import { PublicStandingsTable } from "@/features/public-competitions/components/public-standings-table"

const humanize = (value: string) => value.replaceAll("_", " ").toLowerCase().replace(/^./, (letter) => letter.toUpperCase())

export function PublicCompetitionDetailPage() {
  const { slug = "" } = useParams()
  const { tr, formatDate, formatNumber } = useI18n()
  const competition = useQuery({ queryKey: ["public", "competitions", slug], queryFn: () => getPublicCompetition(slug), enabled: !!slug, retry: false })
  const id = competition.data?.id ?? ""
  const options = useQuery({ queryKey: ["public", "competitions", id, "registration-options"], queryFn: () => getPublicRegistrationOptions(id), enabled: !!id, retry: false })
  const schedule = useQuery({ queryKey: ["public", "competitions", id, "schedule"], queryFn: () => getPublicSchedule(id), enabled: !!id, retry: false })
  const standings = useQuery({ queryKey: ["public", "competitions", id, "standings"], queryFn: () => getPublicStandings(id), enabled: !!id, retry: false })
  const matches = useQuery({ queryKey: ["public", "competitions", id, "matches"], queryFn: () => getPublicMatches(id), enabled: !!id, retry: false })

  if (competition.isPending) return <main className="mx-auto max-w-6xl space-y-5 px-5 pt-28"><Skeleton className="h-12 w-72" /><Skeleton className="h-80 w-full" /></main>
  if (competition.isError || !competition.data) return <main className="mx-auto max-w-3xl px-5 pt-32"><Alert className="border-destructive/40"><CircleAlert className="mb-2 size-4 text-destructive" /><AlertTitle><T>Competition not found</T></AlertTitle><AlertDescription><T>This competition is not public or no longer exists.</T></AlertDescription><Button asChild className="mt-4"><Link to="/competitions"><T>Browse competitions</T></Link></Button></Alert></main>

  const value = competition.data
  return <main className="relative min-h-screen px-5 pb-20 pt-28 sm:px-8"><GridBackground /><div className="relative mx-auto max-w-6xl space-y-6">
    <Button asChild size="sm" variant="ghost"><Link to="/competitions"><ArrowLeft className="size-4" /><T>All public competitions</T></Link></Button>
    <section className="rounded-2xl border bg-card/75 p-6 shadow-xl shadow-primary/5 backdrop-blur sm:p-9">
      <div className="flex flex-col justify-between gap-6 md:flex-row"><div><div className="flex flex-wrap gap-2"><Badge>{tr("Sports competition")}</Badge><Badge>{tr(humanize(value.status))}</Badge></div><h1 className="mt-4 text-4xl font-semibold tracking-tight">{value.name}</h1><p className="mt-5 max-w-3xl whitespace-pre-wrap leading-7 text-muted-foreground">{value.description}</p></div>{options.data?.registrationOpen && <Button asChild size="lg"><Link to={`/competitions/${value.slug}/apply`}><T>Register without an account</T></Link></Button>}</div>
      <dl className="mt-8 grid gap-4 border-t pt-6 sm:grid-cols-3"><div><dt className="flex items-center gap-2 text-xs text-muted-foreground"><CalendarDays className="size-4" /><T>Competition dates</T></dt><dd className="mt-1 font-medium">{formatDate(value.startDate + "T00:00:00", { dateStyle: "long" })} – {formatDate(value.endDate + "T00:00:00", { dateStyle: "long" })}</dd></div><div><dt className="flex items-center gap-2 text-xs text-muted-foreground"><CalendarClock className="size-4" /><T>Registration closes</T></dt><dd className="mt-1 font-medium">{formatDate(value.registrationEnd, { dateStyle: "medium", timeStyle: "short" })}</dd></div><div><dt className="flex items-center gap-2 text-xs text-muted-foreground"><Users className="size-4" /><T>Capacity</T></dt><dd className="mt-1 font-medium">{value.maxParticipants == null ? tr("No limit") : formatNumber(value.maxParticipants)}</dd></div></dl>
      {options.data && !options.data.registrationOpen && <Alert className="mt-5"><CircleAlert className="mb-2 size-4" /><AlertTitle><T>Registration is currently closed</T></AlertTitle><AlertDescription><T>You can still follow published schedules and results below.</T></AlertDescription></Alert>}
    </section>
    {!!standings.data?.length && <section className="rounded-2xl border bg-card/70 p-5 shadow-sm sm:p-6"><div className="mb-5 flex items-center gap-3"><span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><Medal className="size-5" /></span><div><h2 className="text-lg font-semibold"><T>Standings</T></h2><p className="text-sm text-muted-foreground"><T>Competition participants and results.</T></p></div></div><PublicStandingsTable rows={standings.data} showPositions={value.status === "FINISHED"} /></section>}
    {schedule.data && <section className="rounded-2xl border bg-card/75 p-5 shadow-sm sm:p-6">
      <header className="flex items-center gap-3">
        <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><CalendarClock className="size-5" /></span>
        <div><h2 className="text-lg font-semibold"><T>Published schedule</T></h2><p className="text-sm text-muted-foreground">{matches.data?.length ? <T>Opening matches advance from both sides toward the final.</T> : <>{formatNumber(schedule.data.assignments.length)} <T>Activity</T></>}</p></div>
      </header>
      {matches.data?.length
        ? <PublicKnockoutBracket assignments={schedule.data.assignments} matches={matches.data} />
        : <div className="mt-5 grid gap-3 md:grid-cols-2">{schedule.data.assignments.map((item, index) => <article className="group rounded-xl border bg-background/70 p-4 transition-colors hover:border-primary/25 hover:bg-primary/[0.025]" key={item.activityId}><div className="flex items-start gap-3"><span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-muted font-semibold tabular-nums text-muted-foreground">{formatNumber(index + 1)}</span><div className="min-w-0"><h3 className="font-semibold">{tr(humanize(item.activityType ?? "Activity"))}</h3><p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground"><Clock3 className="size-4 shrink-0 text-primary" />{formatDate(item.startAt, { dateStyle: "medium", timeStyle: "short" })}</p><p className="mt-1.5 flex items-center gap-2 text-sm text-muted-foreground"><MapPin className="size-4 shrink-0 text-primary" /><span className="truncate">{item.resourceName ?? tr("Resource to be announced")}</span></p></div></div></article>)}</div>}
    </section>}
  </div>
  </main>
}
