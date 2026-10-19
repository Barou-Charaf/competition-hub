import { DateText, EnumText, T } from "@/features/i18n/translated-text"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ArrowLeft, CalendarDays, CircleAlert, Clock3, Eye, Layers3, LoaderCircle, Pencil, Plus, Users } from "lucide-react"
import { useForm } from "react-hook-form"
import { Link, useParams } from "react-router-dom"
import { toast } from "sonner"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { CompetitionStatusBadge } from "@/features/competitions/components/competition-status-badge"
import { CompetitionOperationsGuide } from "@/features/competitions/components/competition-operations-guide"
import { createCompetitionActivity, createCompetitionStage, getCompetition, listCompetitionActivities, listCompetitionStages, runCompetitionAction } from "@/features/competitions/api/competitions-api"
import type { ActivityType, Competition, CompetitionStage } from "@/features/competitions/types/competition"
import { useOrganizationWorkspace } from "@/features/organizations/hooks/use-organization-workspace"
import { CompetitionParticipantsPanel } from "@/features/participants/components/competition-participants-panel"
import { CompetitionStaffPanel } from "@/features/staff/components/competition-staff-panel"
import { SportsOperationsPanel } from "@/features/sports/components/sports-operations-panel"
import { SchedulingOperationsPanel } from "@/features/scheduling/components/scheduling-operations-panel"
import { isApiError } from "@/lib/errors"
import { useI18n } from "@/features/i18n/i18n-provider"

const selectClass = "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"

function LifecycleActions({ competition, canManage }: { competition: Competition; canManage: boolean }) {
  const { tr } = useI18n()
  const queryClient = useQueryClient()
  const action = useMutation({ mutationFn: (value: "open-registration" | "close-registration" | "publish" | "cancel") => runCompetitionAction(competition.id, value), onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: ["competitions", competition.id] }); toast.success(tr("Competition status updated.")) } })
  if (!canManage) return null
  const run = (value: "open-registration" | "close-registration" | "publish" | "cancel") => {
    if (value === "cancel" && !window.confirm(tr("Cancel this competition? This state change cannot be undone."))) return
    action.mutate(value)
  }
  return <div className="flex flex-wrap gap-2">
    {competition.status === "DRAFT" && <Button asChild size="sm" variant="outline"><Link to={`edit`}><Pencil className="size-4" /><T>Edit draft</T></Link></Button>}
    {competition.visibility === "PRIVATE" && ["REGISTRATION_OPEN", "SCHEDULE_PUBLISHED"].includes(competition.status) && <Button disabled={action.isPending} onClick={() => run("publish")} size="sm" variant="outline"><Eye className="size-4" /><T>Publish publicly</T></Button>}
    {!['FINISHED', 'CANCELLED'].includes(competition.status) && <Button disabled={action.isPending} onClick={() => run("cancel")} size="sm" variant="destructive"><T>Cancel</T></Button>}
    {action.isPending && <span className="inline-flex items-center gap-2 text-sm text-muted-foreground"><LoaderCircle className="size-4 animate-spin" /><T>Updating…</T></span>}
    {action.isError && <p className="w-full text-sm text-destructive" role="alert">{isApiError(action.error) ? action.error.message : "The status could not be updated."}</p>}
  </div>
}

interface StageValues { name: string; stageType: string; sequence: number; startAt: string; endAt: string }
interface ActivityValues { stageId: string; type: ActivityType; requiredResourceType: string; durationMinutes: number; sequence: number }

function StructureBuilder({ competition, canManage }: { competition: Competition; canManage: boolean }) {
  const { tr } = useI18n()
  const queryClient = useQueryClient()
  const stages = useQuery({ queryKey: ["competitions", competition.id, "stages"], queryFn: () => listCompetitionStages(competition.id), retry: false })
  const activities = useQuery({ queryKey: ["competitions", competition.id, "activities"], queryFn: () => listCompetitionActivities(competition.id), retry: false })
  const stageForm = useForm<StageValues>({ defaultValues: { name: "", stageType: "ROUND", sequence: 1, startAt: "", endAt: "" } })
  const activityForm = useForm<ActivityValues>({ defaultValues: { stageId: "", type: "SPORT_MATCH", requiredResourceType: "", durationMinutes: 60, sequence: 1 } })
  const createStage = useMutation({ mutationFn: (values: StageValues) => createCompetitionStage(competition.id, { ...values, startAt: values.startAt ? new Date(values.startAt).toISOString() : null, endAt: values.endAt ? new Date(values.endAt).toISOString() : null }), onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: ["competitions", competition.id, "stages"] }); stageForm.reset({ ...stageForm.getValues(), name: "", sequence: stageForm.getValues("sequence") + 1 }); toast.success(tr("Stage added.")) } })
  const createActivity = useMutation({ mutationFn: (values: ActivityValues) => createCompetitionActivity(competition.id, { ...values, stageId: values.stageId || null, requiredResourceType: values.requiredResourceType.trim() || null }), onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: ["competitions", competition.id, "activities"] }); activityForm.reset({ ...activityForm.getValues(), requiredResourceType: "", sequence: activityForm.getValues("sequence") + 1 }); toast.success(tr("Activity added.")) } })
  const loading = stages.isPending || activities.isPending
  const failed = stages.isError || activities.isError

  return <section className="space-y-5 rounded-xl border bg-card/60 p-6"><div><h2 className="flex items-center gap-2 text-lg font-semibold"><Layers3 className="size-5 text-primary" /><T>Competition structure</T></h2><p className="mt-2 text-sm text-muted-foreground"><T>Stages group the operational activities that will later be scheduled against staff and resources.</T></p></div>
    {loading && <Skeleton className="h-40 w-full" />}
    {failed && <Alert className="border-destructive/40"><CircleAlert className="mb-2 size-4 text-destructive" /><AlertTitle><T>Structure unavailable</T></AlertTitle><AlertDescription><T>Stages or activities could not be loaded.</T></AlertDescription></Alert>}
    {!loading && !failed && <div className="space-y-4">{stages.data?.length === 0 && activities.data?.length === 0 && <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground"><T>No stages or activities have been configured.</T></div>}{stages.data?.map((stage) => <StageCard key={stage.id} stage={stage} activities={activities.data?.filter((activity) => activity.stageId === stage.id) ?? []} />)}{activities.data?.some((activity) => !activity.stageId) && <div className="rounded-lg border p-4"><h3 className="font-medium"><T>Unassigned activities</T></h3><ul className="mt-3 space-y-2">{activities.data.filter((activity) => !activity.stageId).map((activity) => <li className="flex justify-between rounded-md bg-muted/40 px-3 py-2 text-sm" key={activity.id}><span><EnumText value={activity.type} /></span><span className="text-muted-foreground">{activity.durationMinutes} <T>min</T></span></li>)}</ul></div>}</div>}
    {canManage && <div className="grid gap-5 border-t pt-5 lg:grid-cols-2"><form className="space-y-4 rounded-lg border p-4" onSubmit={stageForm.handleSubmit((values) => createStage.mutate(values))}><div><h3 className="font-semibold"><T>Add stage</T></h3><p className="mt-1 text-xs text-muted-foreground"><T>Examples: Group stage, quarterfinals, semifinals, or final.</T></p></div><Field label="Stage name" htmlFor="stage-name" error={stageForm.formState.errors.name?.message}><Input id="stage-name" {...stageForm.register("name", { required: "Stage name is required.", maxLength: { value: 180, message: "Use no more than 180 characters." } })} /></Field><div className="grid gap-3 sm:grid-cols-2"><Field label="Stage type" htmlFor="stage-type"><Input id="stage-type" {...stageForm.register("stageType", { required: true, maxLength: 50 })} /></Field><Field label="Sequence" htmlFor="stage-sequence"><Input id="stage-sequence" min={1} type="number" {...stageForm.register("sequence", { required: true, valueAsNumber: true, min: 1 })} /></Field></div><div className="grid gap-3 sm:grid-cols-2"><Field label="Starts (optional)" htmlFor="stage-start"><Input id="stage-start" type="datetime-local" {...stageForm.register("startAt")} /></Field><Field label="Ends (optional)" htmlFor="stage-end"><Input id="stage-end" type="datetime-local" {...stageForm.register("endAt")} /></Field></div>{createStage.isError && <p className="text-sm text-destructive" role="alert">{isApiError(createStage.error) ? tr(createStage.error.message) : tr("The stage could not be added.")}</p>}<Button disabled={createStage.isPending} size="sm" type="submit"><Plus className="size-4" /><T>Add stage</T></Button></form>
      <form className="space-y-4 rounded-lg border p-4" onSubmit={activityForm.handleSubmit((values) => createActivity.mutate(values))}><div><h3 className="font-semibold"><T>Add activity</T></h3><p className="mt-1 text-xs text-muted-foreground"><T>Create an unscheduled match inside a stage.</T></p></div><Field label="Stage" htmlFor="activity-stage"><select className={selectClass} id="activity-stage" {...activityForm.register("stageId")}><option value=""><T>No stage yet</T></option>{stages.data?.map((stage) => <option key={stage.id} value={stage.id}>{stage.sequence}. {stage.name}</option>)}</select></Field><div className="grid gap-3 sm:grid-cols-2"><Field label="Activity type" htmlFor="activity-type"><select className={selectClass} id="activity-type" {...activityForm.register("type")}><option value="SPORT_MATCH"><T>Sport match</T></option></select></Field><Field label="Duration (minutes)" htmlFor="activity-duration"><Input id="activity-duration" min={1} type="number" {...activityForm.register("durationMinutes", { required: true, valueAsNumber: true, min: 1 })} /></Field></div><div className="grid gap-3 sm:grid-cols-2"><Field label="Resource type (optional)" htmlFor="activity-resource"><Input id="activity-resource" placeholder="Court, field, ring…" {...activityForm.register("requiredResourceType", { maxLength: 60 })} /></Field><Field label="Sequence" htmlFor="activity-sequence"><Input id="activity-sequence" min={1} type="number" {...activityForm.register("sequence", { required: true, valueAsNumber: true, min: 1 })} /></Field></div>{createActivity.isError && <p className="text-sm text-destructive" role="alert">{isApiError(createActivity.error) ? tr(createActivity.error.message) : tr("The activity could not be added.")}</p>}<Button disabled={createActivity.isPending} size="sm" type="submit"><Plus className="size-4" /><T>Add activity</T></Button></form></div>}
  </section>
}

function StageCard({ stage, activities }: { stage: CompetitionStage; activities: Awaited<ReturnType<typeof listCompetitionActivities>> }) {
  return <article className="rounded-lg border p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-wide text-primary"><T>Stage</T>{stage.sequence} · <EnumText value={stage.stageType} /></p><h3 className="mt-1 font-semibold">{stage.name}</h3></div><Badge><EnumText value={stage.status} /></Badge></div>{stage.startAt && <p className="mt-2 text-xs text-muted-foreground"><DateText value={stage.startAt} options={{ dateStyle: "medium", timeStyle: "short" }} />{stage.endAt && <> – <DateText value={stage.endAt} options={{ dateStyle: "medium", timeStyle: "short" }} /></>}</p>}<ul className="mt-3 space-y-2">{activities.map((activity) => <li className="flex flex-wrap justify-between gap-2 rounded-md bg-muted/40 px-3 py-2 text-sm" key={activity.id}><span>{activity.sequence}. <EnumText value={activity.type} /></span><span className="text-muted-foreground">{activity.durationMinutes} <T>min ·</T><EnumText value={activity.status} /></span></li>)}{activities.length === 0 && <li className="text-sm text-muted-foreground"><T>No activities in this stage.</T></li>}</ul></article>
}

export function CompetitionDetailPage() {
  const { organization, capabilities } = useOrganizationWorkspace()
  const { competitionId = "" } = useParams()
  const competition = useQuery({ queryKey: ["competitions", competitionId], queryFn: () => getCompetition(competitionId), enabled: !!competitionId, retry: false })
  if (competition.isPending) return <div className="space-y-5"><Skeleton className="h-12 w-80" /><Skeleton className="h-64 w-full" /></div>
  if (competition.isError || !competition.data || competition.data.organizationId !== organization.id) return <Alert className="border-destructive/40"><CircleAlert className="mb-2 size-4 text-destructive" /><AlertTitle><T>Competition unavailable</T></AlertTitle><AlertDescription><T>This competition does not exist or your organization membership cannot access it.</T></AlertDescription><Button asChild className="mt-4" size="sm"><Link to={`/organizations/${organization.id}/competitions`}><T>Back to competitions</T></Link></Button></Alert>
  const value = competition.data
  const canManage = capabilities.includes("MANAGE_COMPETITIONS")
  return <div className="space-y-6"><Button asChild size="sm" variant="ghost"><Link to={`/organizations/${organization.id}/competitions`}><ArrowLeft className="size-4" /><T>All competitions</T></Link></Button><section className="rounded-xl border bg-card/60 p-6 sm:p-7"><div className="flex flex-col justify-between gap-5 md:flex-row"><div><div className="flex flex-wrap items-center gap-2"><span className="text-xs font-semibold uppercase tracking-[0.14em] text-primary"><EnumText value="SPORTS_COMPETITION" /></span><CompetitionStatusBadge status={value.status} /><Badge><EnumText value={value.visibility} /></Badge></div><h2 className="mt-3 text-3xl font-semibold tracking-tight">{value.name}</h2><p className="mt-4 max-w-3xl whitespace-pre-wrap leading-7 text-muted-foreground">{value.description}</p></div>{value.status === "REGISTRATION_OPEN" && <Button asChild><Link to={`/competitions/${value.id}/register`}><Plus className="size-4" /><T>Register an entry</T></Link></Button>}</div><dl className="mt-7 grid gap-4 border-y py-5 sm:grid-cols-3"><div><dt className="flex items-center gap-2 text-xs text-muted-foreground"><CalendarDays className="size-4" /><T>Competition dates</T></dt><dd className="mt-1 text-sm font-medium"><DateText value={value.startDate + "T00:00:00"} /> – <DateText value={value.endDate + "T00:00:00"} /></dd></div><div><dt className="flex items-center gap-2 text-xs text-muted-foreground"><Clock3 className="size-4" /><T>Registration window</T></dt><dd className="mt-1 text-sm font-medium"><DateText value={value.registrationStart} options={{ dateStyle: "medium", timeStyle: "short" }} /> – <DateText value={value.registrationEnd} options={{ dateStyle: "medium", timeStyle: "short" }} /></dd></div><div><dt className="flex items-center gap-2 text-xs text-muted-foreground"><Users className="size-4" /><T>Capacity</T></dt><dd className="mt-1 text-sm font-medium">{value.maxParticipants ?? <T>No limit</T>}</dd></div></dl><div className="mt-5"><LifecycleActions canManage={canManage} competition={value} /></div></section>
    <CompetitionOperationsGuide canManage={canManage} competition={value} />
    <SportsOperationsPanel canManage={canManage} competition={value} />
    {canManage && <CompetitionParticipantsPanel competition={value} organizationId={organization.id} />}
    {canManage && <CompetitionStaffPanel competition={value} />}
    <SchedulingOperationsPanel canManage={canManage} competition={value} />
    {canManage ? <details className="rounded-xl border bg-card/40"><summary className="cursor-pointer px-6 py-5 text-lg font-semibold"><T>Advanced manual structure</T></summary><div className="border-t p-4"><p className="mb-4 text-sm text-muted-foreground"><T>The normal sports workflow generates match activities automatically. Use this only for exceptional custom stages or activities.</T></p><StructureBuilder canManage competition={value} /></div></details> : <section className="rounded-xl border bg-card/60 p-6"><h2 className="font-semibold"><T>Competition operations</T></h2><p className="mt-2 text-sm leading-6 text-muted-foreground"><T>Participant review, staff assignment, stage configuration, and activity management are available to organization owners, administrators, and competition managers.</T></p></section>}
  </div>
}
