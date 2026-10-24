import { useMutation, useQueries, useQuery, useQueryClient } from "@tanstack/react-query"
import { CalendarRange, Check, CircleAlert, CircleDashed, Clock3, LoaderCircle, MapPin, Settings2, Sparkles, UsersRound } from "lucide-react"
import { useState } from "react"
import { Link } from "react-router-dom"
import { toast } from "sonner"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { DateText, EnumText, T } from "@/features/i18n/translated-text"
import { useI18n } from "@/features/i18n/i18n-provider"
import { runCompetitionAction } from "@/features/competitions/api/competitions-api"
import type { Competition } from "@/features/competitions/types/competition"
import { listCompetitionParticipants } from "@/features/participants/api/participants-api"
import { addResourceAvailability, listOrganizationResources, listResourceAvailability } from "@/features/resources/api/resources-api"
import { generateSchedule } from "@/features/scheduling/api/scheduling-api"
import { generateFixtures, getSportsConfig, listMatches } from "@/features/sports/api/sports-api"
import { listCompetitionStaff, listStaffAvailability } from "@/features/staff/api/staff-api"
import { isApiError } from "@/lib/errors"

function overlaps(startAt: string, endAt: string, competition: Competition) {
  const periodStart = new Date(`${competition.startDate}T00:00:00Z`).getTime()
  const periodEnd = new Date(`${competition.endDate}T23:59:59Z`).getTime()
  return new Date(startAt).getTime() <= periodEnd && new Date(endAt).getTime() >= periodStart
}

function scrollTo(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" })
}

function dailyWindows(competition: Competition, startTime: string, endTime: string) {
  const firstDay = new Date(`${competition.startDate}T12:00:00Z`)
  const lastDay = new Date(`${competition.endDate}T12:00:00Z`)
  const windows: { startAt: string; endAt: string }[] = []
  for (const day = new Date(firstDay); day <= lastDay; day.setUTCDate(day.getUTCDate() + 1)) {
    const date = day.toISOString().slice(0, 10)
    const startAt = new Date(`${date}T${startTime}:00`)
    const endAt = new Date(`${date}T${endTime}:00`)
    if (!endAt.getTime() || !startAt.getTime() || endAt <= startAt) throw new Error("End time must be after start time.")
    windows.push({ startAt: startAt.toISOString(), endAt: endAt.toISOString() })
    if (windows.length > 93) throw new Error("Quick availability supports competition periods of up to 93 days.")
  }
  return windows
}

function ReadinessItem({ ready, title, detail }: { ready: boolean; title: string; detail: React.ReactNode }) {
  return <div className="flex gap-3 rounded-lg border bg-background/60 p-4">
    <span className={`mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full ${ready ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" : "bg-amber-500/15 text-amber-600 dark:text-amber-400"}`}>{ready ? <Check className="size-4" /> : <CircleDashed className="size-4" />}</span>
    <div><p className="text-sm font-medium">{title}</p><div className="mt-1 text-xs leading-5 text-muted-foreground">{detail}</div></div>
  </div>
}

export function CompetitionOperationsGuide({ competition, canManage }: { competition: Competition; canManage: boolean }) {
  const { tr, formatDate, formatNumber } = useI18n()
  const client = useQueryClient()
  const [availabilityStart, setAvailabilityStart] = useState("18:00")
  const [availabilityEnd, setAvailabilityEnd] = useState("22:00")
  const [excludedResourceIds, setExcludedResourceIds] = useState<string[]>([])
  const [availabilityInputError, setAvailabilityInputError] = useState("")
  const config = useQuery({ queryKey: ["competitions", competition.id, "sports-config"], queryFn: () => getSportsConfig(competition.id), retry: false })
  const configMissing = config.isError && isApiError(config.error) && config.error.status === 404
  const participants = useQuery({ queryKey: ["competitions", competition.id, "participants", { size: 100 }], queryFn: () => listCompetitionParticipants(competition.id, 0, 100), enabled: canManage, retry: false })
  const resources = useQuery({ queryKey: ["organizations", competition.organizationId, "resources"], queryFn: () => listOrganizationResources(competition.organizationId, 0, 100), enabled: canManage, retry: false })
  const staff = useQuery({ queryKey: ["competitions", competition.id, "staff"], queryFn: () => listCompetitionStaff(competition.id, 0, 100), enabled: canManage, retry: false })
  const matches = useQuery({ queryKey: ["competitions", competition.id, "matches"], queryFn: () => listMatches(competition.id), enabled: canManage && config.isSuccess, retry: false })
  const compatibleResources = (resources.data?.content ?? []).filter((resource) => resource.status === "ACTIVE" && (!config.data || resource.type.toUpperCase() === config.data.requiredResourceType.toUpperCase()))
  const selectedResourceIds = compatibleResources.map((resource) => resource.id).filter((id) => !excludedResourceIds.includes(id))
  const resourceAvailability = useQueries({ queries: compatibleResources.map((resource) => ({ queryKey: ["resources", resource.id, "availability"], queryFn: () => listResourceAvailability(resource.id), enabled: canManage && !!config.data, retry: false })) })
  const activeReferees = (staff.data?.content ?? []).filter((assignment) => assignment.status === "ACTIVE" && assignment.role === "REFEREE")
  const refereeAvailability = useQueries({ queries: activeReferees.map((assignment) => ({ queryKey: ["competitions", competition.id, "staff", assignment.id, "availability"], queryFn: () => listStaffAvailability(competition.id, assignment.id), enabled: canManage, retry: false })) })
  const availableResources = compatibleResources.filter((_, index) => resourceAvailability[index]?.data?.some((window) => window.type === "AVAILABLE" && overlaps(window.startAt, window.endAt, competition)))
  const availableReferees = activeReferees.filter((_, index) => refereeAvailability[index]?.data?.some((window) => window.type === "AVAILABLE" && overlaps(window.startAt, window.endAt, competition)))
  const roster = participants.data?.content ?? []
  const approved = roster.filter((participant) => participant.status === "APPROVED").length
  const pending = roster.filter((participant) => participant.status === "PENDING").length
  const requiredParticipants = competition.maxParticipants ?? 2
  const sportReady = config.isSuccess
  const resourcesReady = sportReady && availableResources.length > 0
  const participantsReady = approved >= requiredParticipants
  const staffReady = availableReferees.length > 0
  const scheduleReady = ["SCHEDULE_PUBLISHED", "IN_PROGRESS", "FINISHED"].includes(competition.status)
  const loading = config.isPending || participants.isPending || resources.isPending || staff.isPending || resourceAvailability.some((query) => query.isPending) || refereeAvailability.some((query) => query.isPending)

  const refresh = async () => Promise.all([
    client.invalidateQueries({ queryKey: ["competitions", competition.id] }),
    client.invalidateQueries({ queryKey: ["competitions", competition.id, "matches"] }),
    client.invalidateQueries({ queryKey: ["competitions", competition.id, "activities"] }),
    client.invalidateQueries({ queryKey: ["competitions", competition.id, "schedules"] }),
    client.invalidateQueries({ queryKey: ["competitions", competition.id, "schedule-current"] }),
  ])
  const lifecycle = useMutation({ mutationFn: (action: "open-registration" | "close-registration") => runCompetitionAction(competition.id, action), onSuccess: async () => { await refresh(); toast.success(tr("Competition moved to the next step.")) } })
  const generate = useMutation({
    mutationFn: async () => {
      const existingMatches = await listMatches(competition.id)
      if (!existingMatches.length) {
        const generatedMatches = await generateFixtures(competition.id)
        client.setQueryData(["competitions", competition.id, "matches"], generatedMatches)
      }
      return generateSchedule(competition.id)
    },
    onSuccess: async () => { await refresh(); toast.success(tr("Fixtures and a conflict-aware schedule proposal were generated.")); scrollTo("scheduling-workspace") },
  })
  const addDailyAvailability = useMutation({
    mutationFn: async () => {
      const windows = dailyWindows(competition, availabilityStart, availabilityEnd)
      await Promise.all(selectedResourceIds.flatMap((resourceId) => windows.map((window) => addResourceAvailability(resourceId, { ...window, type: "AVAILABLE", reason: tr("Competition daily operating hours") }))))
    },
    onSuccess: async () => {
      setAvailabilityInputError("")
      await Promise.all(selectedResourceIds.map((resourceId) => client.invalidateQueries({ queryKey: ["resources", resourceId, "availability"] })))
      toast.success(tr("Daily availability was added to the selected resources."))
    },
    onError: (error) => { if (!(error instanceof Error && error.message.includes("time"))) return; setAvailabilityInputError(tr(error.message)) },
  })
  const actionError = lifecycle.error ?? generate.error

  if (!canManage) return null
  return <section className="space-y-6 rounded-xl border border-primary/20 bg-gradient-to-br from-primary/8 via-card to-card p-6 sm:p-7" aria-labelledby="competition-guide-title">
    <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start"><div><p className="text-sm font-medium text-primary"><T>Guided competition setup</T></p><h2 className="mt-1 text-2xl font-semibold" id="competition-guide-title"><T>Prepare, generate, and publish</T></h2><p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground"><T>Competition Hub reuses your organization resources and availability. Complete the items below, then generate the fixtures and schedule together.</T></p></div><Badge className="w-fit"><EnumText value={competition.status} /></Badge></div>

    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
      <ReadinessItem ready={sportReady} title={tr("Sport and format")} detail={sportReady ? <><strong className="font-medium text-foreground">{tr(config.data.sportName)}</strong> · <EnumText value={config.data.format} /> · {config.data.matchDurationMinutes} {tr("min")}</> : tr("Choose a sport to apply its recommended duration, rest, scoring, and resource type.")} />
      <ReadinessItem ready={resourcesReady} title={tr("Compatible resources")} detail={sportReady ? tr("{{ready}} of {{total}} active compatible resources have availability during the competition period.", { ready: availableResources.length, total: compatibleResources.length }) : tr("Resource compatibility is calculated after the sport is selected.")} />
      <ReadinessItem ready={participantsReady} title={tr("Approved participants")} detail={tr("{{approved}} of {{required}} required approved · {{pending}} awaiting review", { approved: formatNumber(approved), required: formatNumber(requiredParticipants), pending: formatNumber(pending) })} />
      <ReadinessItem ready={staffReady} title={tr("Operational staff")} detail={tr("{{ready}} referees have availability during the competition period.", { ready: formatNumber(availableReferees.length) })} />
    </div>

    {sportReady && <div className="rounded-lg border bg-background/50 p-4"><div className="flex flex-wrap items-center justify-between gap-3"><div><h3 className="flex items-center gap-2 font-medium"><MapPin className="size-4 text-primary" /><T>Scheduling resources for this period</T></h3><p className="mt-1 text-xs text-muted-foreground"><DateText value={`${competition.startDate}T00:00:00`} /> – <DateText value={`${competition.endDate}T00:00:00`} /> · <T>required type</T><EnumText value={config.data.requiredResourceType} /></p></div><Button asChild size="sm" variant="outline"><Link to={`/organizations/${competition.organizationId}/resources?type=${encodeURIComponent(config.data.requiredResourceType)}&startDate=${encodeURIComponent(competition.startDate)}&endDate=${encodeURIComponent(competition.endDate)}`}><Settings2 className="size-4" /><T>Manage reusable availability</T></Link></Button></div>{availableResources.length ? <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">{availableResources.map((resource) => { const resourceIndex = compatibleResources.findIndex((candidate) => candidate.id === resource.id); const windows = (resourceAvailability[resourceIndex]?.data ?? []).filter((window) => window.type === "AVAILABLE" && overlaps(window.startAt, window.endAt, competition)); const first = windows[0]; return <div className="rounded-md border bg-card p-3" key={resource.id}><p className="flex items-center gap-2 text-sm font-medium"><Check className="size-4 text-emerald-500" />{resource.name}</p><p className="mt-1 text-xs text-muted-foreground">{tr("{{count}} availability windows in this period", { count: formatNumber(windows.length) })}</p>{first && <p className="mt-2 text-xs"><T>First available:</T>{formatDate(first.startAt, { dateStyle: "medium", timeStyle: "short" })} – {formatDate(first.endAt, { timeStyle: "short" })}</p>}</div> })}</div> : <p className="mt-4 text-sm text-amber-600 dark:text-amber-400"><T>No compatible resource has an available window overlapping these dates.</T></p>}
      {compatibleResources.length > 0 && !["SCHEDULING", "SCHEDULE_PUBLISHED", "IN_PROGRESS", "FINISHED", "CANCELLED"].includes(competition.status) && <details className="mt-4 border-t pt-4"><summary className="cursor-pointer text-sm font-medium"><T>Quick daily availability</T></summary><p className="mt-2 text-xs text-muted-foreground"><T>Apply the same operating hours to every day of this competition for the resources you select.</T></p><div className="mt-4 grid gap-4 lg:grid-cols-[1fr_1fr_1.4fr_auto] lg:items-end"><label className="space-y-2 text-sm"><span><T>Daily start</T></span><Input onChange={(event) => setAvailabilityStart(event.target.value)} type="time" value={availabilityStart} /></label><label className="space-y-2 text-sm"><span><T>Daily end</T></span><Input onChange={(event) => setAvailabilityEnd(event.target.value)} type="time" value={availabilityEnd} /></label><fieldset className="space-y-2"><legend className="text-sm"><T>Apply to resources</T></legend><div className="flex flex-wrap gap-3">{compatibleResources.map((resource) => <label className="flex items-center gap-2 text-sm" key={resource.id}><input checked={!excludedResourceIds.includes(resource.id)} onChange={(event) => setExcludedResourceIds((current) => event.target.checked ? current.filter((id) => id !== resource.id) : [...current, resource.id])} type="checkbox" />{resource.name}</label>)}</div></fieldset><Button disabled={!selectedResourceIds.length || addDailyAvailability.isPending} onClick={() => { setAvailabilityInputError(""); addDailyAvailability.mutate() }} type="button">{addDailyAvailability.isPending ? <LoaderCircle className="size-4 animate-spin" /> : <Clock3 className="size-4" />}<T>Apply daily hours</T></Button></div>{availabilityInputError && <p className="mt-3 text-sm text-destructive" role="alert">{availabilityInputError}</p>}{addDailyAvailability.isError && !availabilityInputError && <p className="mt-3 text-sm text-destructive" role="alert">{isApiError(addDailyAvailability.error) ? tr(addDailyAvailability.error.message) : tr("Availability could not be added.")}</p>}</details>}
    </div>}

    <div className="rounded-lg border bg-background/70 p-5"><div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center"><div><h3 className="flex items-center gap-2 font-semibold">{competition.status === "DRAFT" ? <Settings2 className="size-5 text-primary" /> : competition.status === "REGISTRATION_OPEN" ? <UsersRound className="size-5 text-primary" /> : competition.status === "REGISTRATION_CLOSED" ? <Sparkles className="size-5 text-primary" /> : <CalendarRange className="size-5 text-primary" />}<T>Recommended next action</T></h3><p className="mt-2 text-sm text-muted-foreground">{competition.status === "DRAFT" ? tr(sportReady ? "The competition setup is saved. You may open registration now and finish resources or staff before registration closes." : "Choose the sport and format below before opening registration.") : competition.status === "REGISTRATION_OPEN" ? tr(participantsReady ? "The required roster is complete. Review any remaining entries, then close registration." : "Keep registration open until all {{required}} required participants are approved.", { required: formatNumber(requiredParticipants) }) : competition.status === "REGISTRATION_CLOSED" ? tr(resourcesReady && staffReady && participantsReady ? "Everything required by the scheduler is ready. Generate fixtures and a schedule proposal in one step." : "Finish the incomplete readiness items before generating the competition plan.") : competition.status === "SCHEDULING" ? tr("Review the generated proposal, approve it, and publish the schedule.") : scheduleReady ? tr("The schedule is published. Use match operations to run the competition and record results.") : tr("No guided action is available in the current state.")}</p></div><div className="flex shrink-0 flex-wrap gap-2">{competition.status === "DRAFT" && !sportReady && <Button onClick={() => scrollTo("sports-operations")}><T>Choose sport</T></Button>}{competition.status === "DRAFT" && sportReady && <Button disabled={lifecycle.isPending} onClick={() => lifecycle.mutate("open-registration")}><T>Open registration</T></Button>}{competition.status === "REGISTRATION_OPEN" && <><Button onClick={() => scrollTo("participant-review")} variant="outline"><T>Review entries</T></Button><Button disabled={!participantsReady || lifecycle.isPending} onClick={() => lifecycle.mutate("close-registration")}><T>Close final roster</T></Button></>}{competition.status === "REGISTRATION_CLOSED" && <Button disabled={!resourcesReady || !participantsReady || !staffReady || generate.isPending || matches.isPending} onClick={() => generate.mutate()}><Sparkles className="size-4" /><T>Generate competition plan</T></Button>}{competition.status === "SCHEDULING" && <Button onClick={() => scrollTo("scheduling-workspace")}><T>Review schedule proposal</T></Button>}{scheduleReady && <Button onClick={() => scrollTo("sports-operations")}><T>Open match operations</T></Button>}</div></div>
      {competition.status === "REGISTRATION_CLOSED" && (!resourcesReady || !participantsReady || !staffReady) && <ul className="mt-4 grid gap-2 border-t pt-4 text-xs text-muted-foreground sm:grid-cols-3">{!resourcesReady && <li className="flex gap-2"><MapPin className="size-4 shrink-0 text-amber-500" /><T>Add compatible resource availability.</T></li>}{!participantsReady && <li className="flex gap-2"><UsersRound className="size-4 shrink-0 text-amber-500" /><T>Approve at least two participants.</T></li>}{!staffReady && <li className="flex gap-2"><Clock3 className="size-4 shrink-0 text-amber-500" /><T>Assign an available referee.</T></li>}</ul>}
    </div>

    {loading && <p className="inline-flex items-center gap-2 text-sm text-muted-foreground"><LoaderCircle className="size-4 animate-spin" /><T>Checking competition readiness…</T></p>}
    {config.isError && !configMissing && <Alert className="border-destructive/40"><CircleAlert className="mb-2 size-4 text-destructive" /><AlertTitle><T>Readiness check unavailable</T></AlertTitle><AlertDescription><T>The sports configuration could not be loaded.</T></AlertDescription></Alert>}
    {actionError && <Alert className="border-destructive/40"><CircleAlert className="mb-2 size-4 text-destructive" /><AlertTitle><T>The recommended action failed</T></AlertTitle><AlertDescription>{isApiError(actionError) ? tr(actionError.message) : tr("The competition could not move to the next step.")}</AlertDescription></Alert>}
  </section>
}
