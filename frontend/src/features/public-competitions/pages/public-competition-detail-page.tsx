import { T } from "@/features/i18n/translated-text"
import { useQuery } from "@tanstack/react-query"
import { ArrowLeft, CalendarClock, CalendarDays, CircleAlert, Medal, Users } from "lucide-react"
import { Link, useParams } from "react-router-dom"
import { GridBackground } from "@/components/animations/grid-background"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { getPublicCompetition, getPublicRegistrationOptions, getPublicSchedule, getPublicStandings } from "@/features/public-competitions/api/public-competitions-api"
import { useI18n } from "@/features/i18n/i18n-provider"

const humanize = (value: string) => value.replaceAll("_", " ").toLowerCase().replace(/^./, (letter) => letter.toUpperCase())

export function PublicCompetitionDetailPage() {
  const { slug = "" } = useParams()
  const { tr, formatDate, formatNumber } = useI18n()
  const competition = useQuery({ queryKey: ["public", "competitions", slug], queryFn: () => getPublicCompetition(slug), enabled: !!slug, retry: false })
  const id = competition.data?.id ?? ""
  const options = useQuery({ queryKey: ["public", "competitions", id, "registration-options"], queryFn: () => getPublicRegistrationOptions(id), enabled: !!id, retry: false })
  const schedule = useQuery({ queryKey: ["public", "competitions", id, "schedule"], queryFn: () => getPublicSchedule(id), enabled: !!id, retry: false })
  const standings = useQuery({ queryKey: ["public", "competitions", id, "standings"], queryFn: () => getPublicStandings(id), enabled: !!id, retry: false })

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
    {schedule.data && <section className="space-y-4 rounded-xl border bg-card/70 p-6"><h2 className="flex items-center gap-2 text-lg font-semibold"><CalendarClock className="size-5 text-primary" /><T>Published schedule</T></h2>{schedule.data.assignments.map((item) => <div className="grid gap-1 rounded-lg border p-4 text-sm sm:grid-cols-[1fr_1fr_1fr]" key={item.activityId}><span className="font-medium">{tr(humanize(item.activityType ?? "Activity"))}</span><span>{formatDate(item.startAt, { dateStyle: "medium", timeStyle: "short" })}</span><span className="text-muted-foreground">{item.resourceName ?? tr("Resource to be announced")}</span></div>)}</section>}
    {!!standings.data?.length && <section className="rounded-xl border bg-card/70 p-6"><h2 className="flex items-center gap-2 text-lg font-semibold"><Medal className="size-5 text-primary" /><T>Standings</T></h2><div className="mt-4 overflow-x-auto"><table className="w-full min-w-[620px] text-start text-sm"><thead><tr className="border-b text-muted-foreground"><th className="p-3">#</th><th className="p-3"><T>Participant</T></th><th className="p-3"><T>Played</T></th><th className="p-3"><T>W-D-L</T></th><th className="p-3 text-end"><T>Points</T></th></tr></thead><tbody>{standings.data.map((row, index) => <tr className="border-b last:border-0" key={row.participantId}><td className="p-3">{index + 1}</td><td className="p-3 font-medium">{row.displayName}</td><td className="p-3">{row.played}</td><td className="p-3">{row.won}-{row.drawn}-{row.lost}</td><td className="p-3 text-end font-bold">{row.points}</td></tr>)}</tbody></table></div></section>}
  </div></main>
}
