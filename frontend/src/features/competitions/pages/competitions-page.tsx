import { T } from "@/features/i18n/translated-text"
import { useQuery } from "@tanstack/react-query"
import { ArrowRight, CalendarDays, CircleAlert, Plus, Trophy } from "lucide-react"
import { Link } from "react-router-dom"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { CompetitionStatusBadge } from "@/features/competitions/components/competition-status-badge"
import { listOrganizationCompetitions } from "@/features/competitions/api/competitions-api"
import { useOrganizationWorkspace } from "@/features/organizations/hooks/use-organization-workspace"
import { useI18n } from "@/features/i18n/i18n-provider"

export function CompetitionsPage() {
  const { tr, formatDate } = useI18n()
  const workspace = useOrganizationWorkspace()
  const { organization, capabilities } = workspace
  const canManage = capabilities.includes("MANAGE_COMPETITIONS")
  const competitions = useQuery({ queryKey: ["organizations", organization.id, "competitions"], queryFn: () => listOrganizationCompetitions(organization.id), retry: false })

  return <section className="space-y-6">
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><h2 className="text-xl font-semibold"><T>Competitions</T></h2><p className="mt-1 text-sm text-muted-foreground"><T>Plan and operate sports competitions for</T>{organization.name}.</p></div>{canManage && <Button asChild><Link to={`/organizations/${organization.id}/competitions/new`}><Plus className="size-4" /><T>New competition</T></Link></Button>}</div>
    {competitions.isPending && <div className="grid gap-4 md:grid-cols-2"><Skeleton className="h-52" /><Skeleton className="h-52" /></div>}
    {competitions.isError && <Alert className="border-destructive/40"><CircleAlert className="mb-2 size-4 text-destructive" /><AlertTitle><T>Competitions unavailable</T></AlertTitle><AlertDescription><T>The competition list could not be loaded. Try again shortly.</T></AlertDescription></Alert>}
    {competitions.data?.content.length === 0 && <div className="rounded-xl border border-dashed bg-card/30 p-10 text-center"><Trophy className="mx-auto size-9 text-muted-foreground" /><h3 className="mt-4 font-semibold"><T>No competitions yet</T></h3><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">{tr(canManage ? "Create the first draft, define its dates, then add stages and activities." : "A competition manager has not created a competition for this organization yet.")}</p>{canManage && <Button asChild className="mt-5" size="sm"><Link to={`/organizations/${organization.id}/competitions/new`}><T>Create first competition</T></Link></Button>}</div>}
    {!!competitions.data?.content.length && <div className="grid gap-4 md:grid-cols-2">{competitions.data.content.map((competition) => <article className="group rounded-xl border bg-card/60 p-5 transition-colors hover:border-primary/40" key={competition.id}><div className="flex items-start justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">{tr("Sports")}</p><h3 className="mt-2 text-lg font-semibold">{competition.name}</h3></div><CompetitionStatusBadge status={competition.status} /></div><p className="mt-3 line-clamp-2 text-sm leading-6 text-muted-foreground">{competition.description}</p><div className="mt-5 flex items-center gap-2 border-t pt-4 text-sm text-muted-foreground"><CalendarDays className="size-4" /><span>{formatDate(competition.startDate + "T00:00:00")} – {formatDate(competition.endDate + "T00:00:00")}</span></div><Button asChild className="mt-4 w-full" variant="outline"><Link to={`/organizations/${organization.id}/competitions/${competition.id}`}><T>Open competition</T><ArrowRight className="size-4" /></Link></Button></article>)}</div>}
  </section>
}
