import { DateText, EnumText, T } from "@/features/i18n/translated-text"
import { useI18n } from "@/features/i18n/i18n-provider"
import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ArrowLeft, Check, CircleAlert, LoaderCircle, Trash2, UserPlus, UsersRound, X } from "lucide-react"
import { useForm } from "react-hook-form"
import { Link, useParams, useSearchParams } from "react-router-dom"
import { toast } from "sonner"
import { z } from "zod"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { useAuth } from "@/features/auth/components/auth-provider"
import { getOrganizationWorkspace } from "@/features/organizations/api/organizations-api"
import { getCompetition } from "@/features/competitions/api/competitions-api"
import { addParticipantMember, approveParticipant, getParticipant, listCompetitionParticipants, listParticipantMembers, rejectParticipant, removeParticipantMember, withdrawParticipant } from "@/features/participants/api/participants-api"
import { ParticipantStatusBadge } from "@/features/participants/components/participant-status-badge"
import { participantMemberSchema, participantRejectionSchema } from "@/features/participants/schemas/participant-schema"
import { mapServerFieldErrors } from "@/features/auth/components/form-errors"
import { isApiError } from "@/lib/errors"

type MemberValues = z.infer<typeof participantMemberSchema>
type RejectionValues = z.infer<typeof participantRejectionSchema>
export function ParticipantDetailPage() {
  const { tr } = useI18n()
  const { competitionId = "", participantId = "" } = useParams()
  const [search] = useSearchParams()
  const organizationId = search.get("organizationId") ?? ""
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const participant = useQuery({ queryKey: ["competitions", competitionId, "participants", participantId], queryFn: () => getParticipant(competitionId, participantId), enabled: !!competitionId && !!participantId, retry: false })
  const workspace = useQuery({ queryKey: ["organizations", organizationId, "workspace"], queryFn: () => getOrganizationWorkspace(organizationId), enabled: !!organizationId, retry: false })
  const members = useQuery({ queryKey: ["competitions", competitionId, "participants", participantId, "members"], queryFn: () => listParticipantMembers(competitionId, participantId), enabled: participant.isSuccess, retry: false })
  const canManage = workspace.data?.capabilities.includes("MANAGE_COMPETITIONS") ?? false
  const competition = useQuery({ queryKey: ["competitions", competitionId], queryFn: () => getCompetition(competitionId), enabled: canManage, retry: false })
  const roster = useQuery({ queryKey: ["competitions", competitionId, "participants", { size: 100 }], queryFn: () => listCompetitionParticipants(competitionId, 0, 100), enabled: canManage, retry: false })
  const isOwner = participant.data?.registeredByUserId === user?.id
  const canEditTeam = isOwner || canManage
  const memberForm = useForm<MemberValues>({ resolver: zodResolver(participantMemberSchema), defaultValues: { email: "", role: "MEMBER" } })
  const rejectionForm = useForm<RejectionValues>({ resolver: zodResolver(participantRejectionSchema), defaultValues: { reason: "" } })

  const refresh = async () => Promise.all([
    queryClient.invalidateQueries({ queryKey: ["competitions", competitionId, "participants"] }),
    queryClient.invalidateQueries({ queryKey: ["participants", "mine"] }),
  ])
  const approve = useMutation({ mutationFn: () => approveParticipant(competitionId, participantId), onSuccess: async () => { await refresh(); toast.success(tr("Participant approved.")) } })
  const reject = useMutation({ mutationFn: (values: RejectionValues) => rejectParticipant(competitionId, participantId, values.reason), onSuccess: async () => { await refresh(); rejectionForm.reset(); toast.success(tr("Participant rejected.")) } })
  const withdraw = useMutation({ mutationFn: () => withdrawParticipant(competitionId, participantId), onSuccess: async () => { await refresh(); toast.success(tr("Registration withdrawn.")) } })
  const addMember = useMutation({ mutationFn: (values: MemberValues) => addParticipantMember(competitionId, participantId, values.email, values.role), onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: ["competitions", competitionId, "participants", participantId, "members"] }); memberForm.reset({ email: "", role: "MEMBER" }); toast.success(tr("Team member added.")) } })
  const removeMember = useMutation({ mutationFn: (memberId: string) => removeParticipantMember(competitionId, participantId, memberId), onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: ["competitions", competitionId, "participants", participantId, "members"] }); toast.success(tr("Team member removed.")) } })
  const add = memberForm.handleSubmit(async (values) => { try { await addMember.mutateAsync(values) } catch (error) { mapServerFieldErrors(error, memberForm.setError) } })
  const rejectSubmit = rejectionForm.handleSubmit(async (values) => { try { await reject.mutateAsync(values) } catch (error) { mapServerFieldErrors(error, rejectionForm.setError) } })
  const back = organizationId ? `/organizations/${organizationId}/competitions/${competitionId}` : "/participants"

  if (participant.isPending) return <div className="space-y-5"><Skeleton className="h-12 w-72" /><Skeleton className="h-72 w-full" /></div>
  if (participant.isError || !participant.data) return <Alert className="border-destructive/40"><CircleAlert className="mb-2 size-4 text-destructive" /><AlertTitle><T>Participant unavailable</T></AlertTitle><AlertDescription><T>This entry does not exist, or you are neither its owner nor an authorized competition manager.</T></AlertDescription><Button asChild className="mt-4" size="sm"><Link to={back}><T>Go back</T></Link></Button></Alert>
  const value = participant.data
  const actionError = approve.error ?? reject.error ?? withdraw.error
  const approvedCount = roster.data?.content.filter((entry) => entry.status === "APPROVED").length ?? 0
  const approvalClosed = competition.data?.status !== "REGISTRATION_OPEN"
  const rosterFull = competition.data?.maxParticipants != null && approvedCount >= competition.data.maxParticipants

  return <div className="space-y-6"><Button asChild size="sm" variant="ghost"><Link to={back}><ArrowLeft className="size-4" /><T>Back</T></Link></Button><section className="rounded-xl border bg-card/60 p-6 sm:p-7"><div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start"><div><div className="flex flex-wrap items-center gap-2"><span className="text-xs font-semibold uppercase tracking-wide text-primary">{value.type}</span><ParticipantStatusBadge status={value.status} />{isOwner && <Badge><T>Your registration</T></Badge>}</div><h1 className="mt-3 text-3xl font-semibold tracking-tight">{value.displayName}</h1><p className="mt-2 text-sm text-muted-foreground"><T>Registered</T><DateText value={value.registeredAt} options={{ dateStyle: "medium", timeStyle: "short" }} /></p></div>{isOwner && value.status !== "WITHDRAWN" && <Button disabled={withdraw.isPending} onClick={() => { if (window.confirm(tr("Withdraw this participant registration?"))) withdraw.mutate() }} variant="outline">{withdraw.isPending ? <LoaderCircle className="size-4 animate-spin" /> : <X className="size-4" />}<T>Withdraw</T></Button>}</div>
    {!value.registeredByUserId && <div className="mt-6 grid gap-3 rounded-lg border p-4 sm:grid-cols-2"><div><p className="text-xs text-muted-foreground"><T>Guest contact</T></p><p className="mt-1 font-medium">{value.guestContactName}</p></div><div><p className="text-xs text-muted-foreground"><T>Contact email</T></p><p className="mt-1 font-medium">{value.guestContactEmail}</p><Badge className="mt-2">{value.guestEmailVerified ? "Verified" : "Awaiting verification"}</Badge></div></div>}
    {value.rejectionReason && <Alert className="mt-6 border-destructive/40"><CircleAlert className="mb-2 size-4 text-destructive" /><AlertTitle><T>Rejection reason</T></AlertTitle><AlertDescription>{value.rejectionReason}</AlertDescription></Alert>}
    {actionError && <p className="mt-5 text-sm text-destructive" role="alert">{isApiError(actionError) ? actionError.message : "The participant status could not be updated."}</p>}
    {canManage && value.status === "PENDING" && <div className="mt-6 grid gap-5 border-t pt-6 lg:grid-cols-2"><div className="rounded-lg border p-4"><h2 className="font-semibold"><T>Approve registration</T></h2><p className="mt-2 text-sm leading-6 text-muted-foreground"><T>Approval makes this participant eligible for competition operations and scheduling.</T>{!value.registeredByUserId && !value.guestEmailVerified ? ` ${tr("The guest must verify their email first.")}` : ""}</p>{rosterFull && <p className="mt-3 text-sm font-medium text-amber-600 dark:text-amber-400"><T>The required participant count has already been reached.</T></p>}{approvalClosed && competition.data && <p className="mt-3 text-sm font-medium text-amber-600 dark:text-amber-400"><T>Participants can only be approved while registration is open.</T></p>}<Button className="mt-4" disabled={approve.isPending || competition.isPending || roster.isPending || approvalClosed || rosterFull || (!value.registeredByUserId && !value.guestEmailVerified)} onClick={() => approve.mutate()} size="sm"><Check className="size-4" /><T>Approve</T></Button></div><form className="rounded-lg border p-4" onSubmit={rejectSubmit}><h2 className="font-semibold"><T>Reject registration</T></h2><div className="mt-3"><Field label="Reason" htmlFor="rejection-reason" error={rejectionForm.formState.errors.reason?.message}><Textarea id="rejection-reason" {...rejectionForm.register("reason")} /></Field></div><Button className="mt-4" disabled={reject.isPending} size="sm" type="submit" variant="destructive"><X className="size-4" /><T>Reject</T></Button></form></div>}
  </section>
  <section className="space-y-5 rounded-xl border bg-card/60 p-6"><div><h2 className="flex items-center gap-2 text-lg font-semibold"><UsersRound className="size-5 text-primary" />{tr(value.type === "TEAM" ? "Team members" : "Individual competitor")}</h2><p className="mt-2 text-sm text-muted-foreground"><T>The user who created the entry is protected as its</T>{tr(value.type === "TEAM" ? "Captain" : "Competitor").toLocaleLowerCase()}.</p></div>
    {members.isPending && <Skeleton className="h-28 w-full" />}{members.isError && <Alert className="border-destructive/40"><CircleAlert className="mb-2 size-4 text-destructive" /><AlertTitle><T>Members unavailable</T></AlertTitle><AlertDescription><T>The membership list could not be loaded.</T></AlertDescription></Alert>}
    {!!members.data?.length && <div className="divide-y rounded-lg border">{members.data.map((member) => <div className="flex flex-col justify-between gap-3 px-4 py-3 sm:flex-row sm:items-center" key={member.id}><div><div className="flex items-center gap-2"><p className="font-medium">{member.userName ?? tr("Unknown user")}</p>{member.userId === value.registeredByUserId && <Badge><T>Owner</T></Badge>}</div>{member.userEmail && <p className="mt-1 text-xs text-muted-foreground">{member.userEmail}</p>}<p className="mt-1 text-xs text-muted-foreground"><EnumText value={member.role} /> · <EnumText value={member.status} /></p></div>{canEditTeam && member.status === "ACTIVE" && member.userId !== value.registeredByUserId && <Button aria-label={`${tr("Remove")} ${member.userName ?? tr("Unknown user")}`} disabled={removeMember.isPending} onClick={() => { if (window.confirm(tr("Remove this member from the team?"))) removeMember.mutate(member.id) }} size="sm" variant="ghost"><Trash2 className="size-4 text-destructive" /><T>Remove</T></Button>}</div>)}</div>}
    {value.type === "TEAM" && canEditTeam && value.status !== "WITHDRAWN" && <form className="grid gap-4 border-t pt-5 sm:grid-cols-[1fr_0.55fr_auto] sm:items-end" onSubmit={add}><Field label="Member email" htmlFor="team-member-email" error={memberForm.formState.errors.email?.message} hint="Enter the verified email address of an existing Competition Hub account."><Input autoComplete="email" id="team-member-email" placeholder="member@example.com" type="email" {...memberForm.register("email")} /></Field><Field label="Team role" htmlFor="team-role" error={memberForm.formState.errors.role?.message}><Input id="team-role" placeholder="MEMBER" {...memberForm.register("role")} /></Field><Button disabled={addMember.isPending} type="submit">{addMember.isPending ? <LoaderCircle className="size-4 animate-spin" /> : <UserPlus className="size-4" />}<T>Add member</T></Button>{addMember.isError && <p className="text-sm text-destructive sm:col-span-3" role="alert">{isApiError(addMember.error) ? tr(addMember.error.message) : tr("The member could not be added.")}</p>}</form>}
  </section></div>
}
