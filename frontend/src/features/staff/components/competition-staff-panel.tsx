import { DateText, EnumText, T } from "@/features/i18n/translated-text"
import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { CalendarClock, ChevronDown, ChevronUp, CircleAlert, LoaderCircle, Plus, Trash2, UserRoundCog } from "lucide-react"
import { useState } from "react"
import { useForm, useWatch } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import type { Competition } from "@/features/competitions/types/competition"
import { listOrganizationMembers } from "@/features/organizations/api/organizations-api"
import type { OrganizationMember } from "@/features/organizations/types/organization"
import { addStaffAvailability, assignCompetitionStaff, listCompetitionStaff, listStaffAvailability, removeCompetitionStaff } from "@/features/staff/api/staff-api"
import { staffAssignmentSchema, staffAvailabilitySchema } from "@/features/staff/schemas/staff-schema"
import type { CompetitionStaff, CompetitionStaffRole } from "@/features/staff/types/staff"
import { mapServerFieldErrors } from "@/features/auth/components/form-errors"
import { isApiError } from "@/lib/errors"
import { useI18n } from "@/features/i18n/i18n-provider"

type AssignmentValues = z.infer<typeof staffAssignmentSchema>
type AvailabilityValues = z.infer<typeof staffAvailabilitySchema>
const selectClass = "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
const labels: Record<CompetitionStaffRole, string> = { REFEREE: "Referee", JUDGE: "Judge", MODERATOR: "Moderator" }

function rolesFor(): CompetitionStaffRole[] {
  return ["REFEREE", "JUDGE", "MODERATOR"]
}

function StaffCard({ competitionId, staff, member }: { competitionId: string; staff: CompetitionStaff; member?: OrganizationMember }) {
  const { tr } = useI18n()
  const [expanded, setExpanded] = useState(false)
  const queryClient = useQueryClient()
  const availability = useQuery({ queryKey: ["competitions", competitionId, "staff", staff.id, "availability"], queryFn: () => listStaffAvailability(competitionId, staff.id), enabled: expanded, retry: false })
  const form = useForm<AvailabilityValues>({ resolver: zodResolver(staffAvailabilitySchema), defaultValues: { startAt: "", endAt: "", type: "AVAILABLE" } })
  const add = useMutation({ mutationFn: (values: AvailabilityValues) => addStaffAvailability(competitionId, staff.id, new Date(values.startAt).toISOString(), new Date(values.endAt).toISOString(), values.type), onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: ["competitions", competitionId, "staff", staff.id, "availability"] }); form.reset({ startAt: "", endAt: "", type: "AVAILABLE" }); toast.success(tr("Availability window added.")) } })
  const remove = useMutation({ mutationFn: () => removeCompetitionStaff(competitionId, staff.id), onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: ["competitions", competitionId, "staff"] }); toast.success(tr("Staff assignment removed.")) } })
  const submit = form.handleSubmit(async (values) => { try { await add.mutateAsync(values) } catch (error) { mapServerFieldErrors(error, form.setError) } })

  return <article className="rounded-lg border"><div className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center"><div><div className="flex flex-wrap items-center gap-2"><h3 className="font-semibold">{member?.name ?? tr("Unknown user")}</h3><Badge>{tr(labels[staff.role])}</Badge><Badge className={staff.status === "REMOVED" ? "border-destructive/30 bg-destructive/10 text-destructive" : "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"}><EnumText value={staff.status} /></Badge></div><p className="mt-1 text-xs text-muted-foreground">{member?.email || tr("Account details unavailable")}</p></div><div className="flex gap-2">{staff.status === "ACTIVE" && <Button aria-expanded={expanded} onClick={() => setExpanded((value) => !value)} size="sm" variant="outline"><CalendarClock className="size-4" /><T>Availability</T>{expanded ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}</Button>}{staff.status === "ACTIVE" && <Button aria-label={`Remove ${tr(labels[staff.role])} ${member?.name ?? tr("Unknown user")}`} disabled={remove.isPending} onClick={() => { if (window.confirm(tr("Remove this staff assignment?"))) remove.mutate() }} size="sm" variant="ghost"><Trash2 className="size-4 text-destructive" /><T>Remove</T></Button>}</div></div>
    {expanded && <div className="space-y-5 border-t bg-muted/10 p-4"><div><h4 className="text-sm font-semibold"><T>Availability windows</T></h4>{availability.isPending && <Skeleton className="mt-3 h-16" />}{availability.isError && <p className="mt-2 text-sm text-destructive"><T>Availability could not be loaded.</T></p>}{availability.data?.length === 0 && <p className="mt-2 text-sm text-muted-foreground"><T>No windows configured. Scheduling requires at least one available window.</T></p>}{!!availability.data?.length && <ul className="mt-3 space-y-2">{availability.data.map((window) => <li className="flex flex-wrap justify-between gap-2 rounded-md border bg-background px-3 py-2 text-sm" key={window.id}><span><DateText value={window.startAt} options={{ dateStyle: "medium", timeStyle: "short" }} /> – <DateText value={window.endAt} options={{ dateStyle: "medium", timeStyle: "short" }} /></span><Badge><EnumText value={window.type} /></Badge></li>)}</ul>}</div><form className="grid gap-4 border-t pt-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_0.7fr_auto] lg:items-end" onSubmit={submit}><Field label="Starts" htmlFor={`staff-${staff.id}-start`} error={form.formState.errors.startAt?.message}><Input id={`staff-${staff.id}-start`} type="datetime-local" {...form.register("startAt")} /></Field><Field label="Ends" htmlFor={`staff-${staff.id}-end`} error={form.formState.errors.endAt?.message}><Input id={`staff-${staff.id}-end`} type="datetime-local" {...form.register("endAt")} /></Field><Field label="Window type" htmlFor={`staff-${staff.id}-type`}><select className={selectClass} id={`staff-${staff.id}-type`} {...form.register("type")}><option value="AVAILABLE"><T>Available</T></option><option value="UNAVAILABLE"><T>Unavailable</T></option></select></Field><Button disabled={add.isPending} type="submit">{add.isPending ? <LoaderCircle className="size-4 animate-spin" /> : <Plus className="size-4" />}<T>Add window</T></Button>{add.isError && <p className="text-sm text-destructive sm:col-span-2 lg:col-span-4" role="alert">{isApiError(add.error) ? tr(add.error.message) : tr("The availability window could not be added.")}</p>}</form></div>}
  </article>
}

export function CompetitionStaffPanel({ competition }: { competition: Competition }) {
  const { tr } = useI18n()
  const queryClient = useQueryClient()
  const [memberSearch, setMemberSearch] = useState("")
  const roles = rolesFor()
  const staff = useQuery({ queryKey: ["competitions", competition.id, "staff"], queryFn: () => listCompetitionStaff(competition.id), retry: false })
  const members = useQuery({ queryKey: ["organizations", competition.organizationId, "members", { size: 100 }], queryFn: () => listOrganizationMembers(competition.organizationId, 0, 100), retry: false })
  const form = useForm<AssignmentValues>({ resolver: zodResolver(staffAssignmentSchema), defaultValues: { userId: "", role: roles[0] } })
  const selectedRole = useWatch({ control: form.control, name: "role" })
  const selectedUserId = useWatch({ control: form.control, name: "userId" })
  const activeMembers = members.data?.content.filter((member) => member.status === "ACTIVE") ?? []
  const normalizedSearch = memberSearch.trim().toLowerCase()
  const candidates = activeMembers.filter((member) => {
    const matchesSearch = member.userId === selectedUserId || !normalizedSearch || `${member.name} ${member.email} ${member.role}`.toLowerCase().includes(normalizedSearch)
    const alreadyAssigned = staff.data?.content.some((assignment) => assignment.status === "ACTIVE" && assignment.userId === member.userId && assignment.role === selectedRole)
    return matchesSearch && !alreadyAssigned
  })
  const memberByUserId = new Map(activeMembers.map((member) => [member.userId, member]))
  staff.data?.content.forEach((assignment) => {
    if (!memberByUserId.has(assignment.userId)) {
      memberByUserId.set(assignment.userId, {
        id: assignment.id,
        organizationId: competition.organizationId,
        userId: assignment.userId,
        name: assignment.userName ?? tr("Unknown user"),
        email: assignment.userEmail ?? "",
        role: "STAFF",
        status: assignment.status === "ACTIVE" ? "ACTIVE" : "REMOVED",
        joinedAt: "",
        version: 0,
      })
    }
  })
  const assign = useMutation({ mutationFn: (values: AssignmentValues) => assignCompetitionStaff(competition.id, values.userId, values.role), onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: ["competitions", competition.id, "staff"] }); form.reset({ userId: "", role: roles[0] }); setMemberSearch(""); toast.success(tr("Staff member assigned.")) } })
  const submit = form.handleSubmit(async (values) => { try { await assign.mutateAsync(values) } catch (error) { mapServerFieldErrors(error, form.setError) } })

  return <section className="scroll-mt-6 space-y-5 rounded-xl border bg-card/60 p-6" id="competition-staff"><div><h2 className="flex items-center gap-2 text-lg font-semibold"><UserRoundCog className="size-5 text-primary" /><T>Competition staff</T></h2><p className="mt-2 text-sm text-muted-foreground"><T>Select active organization members, give them an operational role for this competition, and define when scheduling may use them.</T></p></div>
    {staff.isPending && <Skeleton className="h-36 w-full" />}{staff.isError && <Alert className="border-destructive/40"><CircleAlert className="mb-2 size-4 text-destructive" /><AlertTitle><T>Staff unavailable</T></AlertTitle><AlertDescription><T>The staff assignments could not be loaded.</T></AlertDescription></Alert>}
    {staff.data?.content.length === 0 && <div className="rounded-lg border border-dashed p-7 text-center text-sm text-muted-foreground"><T>No staff members assigned.</T></div>}{!!staff.data?.content.length && <div className="space-y-3">{staff.data.content.map((assignment) => <StaffCard competitionId={competition.id} key={assignment.id} member={memberByUserId.get(assignment.userId)} staff={assignment} />)}</div>}
    {members.isError && <Alert className="border-destructive/40"><CircleAlert className="mb-2 size-4 text-destructive" /><AlertTitle><T>Organization members unavailable</T></AlertTitle><AlertDescription><T>The member selector could not be loaded.</T></AlertDescription></Alert>}
    <form className="grid gap-4 border-t pt-5 sm:grid-cols-2 lg:grid-cols-[1fr_1.3fr_0.8fr_auto] lg:items-end" onSubmit={submit}><Field label="Find member" htmlFor="staff-member-search" hint="Search by name, email, or organization role."><Input id="staff-member-search" onChange={(event) => setMemberSearch(event.target.value)} placeholder="Search organization members…" value={memberSearch} /></Field><Field label="Organization member" htmlFor="staff-user-id" error={form.formState.errors.userId?.message} hint="Only active members are available."><select className={selectClass} disabled={members.isPending || members.isError} id="staff-user-id" {...form.register("userId")}><option value="">{members.isPending ? tr("Loading members…") : candidates.length ? tr("Select a member") : tr("No eligible members")}</option>{candidates.map((member) => <option key={member.id} value={member.userId}>{member.name} · {member.email} · {tr(member.role.replace("ORGANIZATION_", "").replaceAll("_", " ").toLowerCase())}</option>)}</select></Field><Field label="Staff role" htmlFor="staff-role" error={form.formState.errors.role?.message}><select className={selectClass} id="staff-role" {...form.register("role", { onChange: () => form.setValue("userId", "") })}><option disabled value=""><T>Select a role</T></option>{roles.map((role) => <option key={role} value={role}>{tr(labels[role])}</option>)}</select></Field><Button disabled={assign.isPending || members.isPending || members.isError} type="submit">{assign.isPending ? <LoaderCircle className="size-4 animate-spin" /> : <Plus className="size-4" />}<T>Assign staff</T></Button>{assign.isError && <p className="text-sm text-destructive sm:col-span-2 lg:col-span-4" role="alert">{isApiError(assign.error) ? tr(assign.error.message) : tr("The staff member could not be assigned.")}</p>}</form>
  </section>
}
