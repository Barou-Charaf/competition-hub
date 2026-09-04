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
import { addParticipantMember, approveParticipant, getParticipant, listParticipantMembers, rejectParticipant, removeParticipantMember, withdrawParticipant } from "@/features/participants/api/participants-api"
import { ParticipantStatusBadge } from "@/features/participants/components/participant-status-badge"
import { participantMemberSchema, participantRejectionSchema } from "@/features/participants/schemas/participant-schema"
import { mapServerFieldErrors } from "@/features/auth/components/form-errors"
import { isApiError } from "@/lib/errors"
import { ParticipantProjectPanel } from "@/features/hackathons/components/participant-project-panel"

type MemberValues = z.infer<typeof participantMemberSchema>
type RejectionValues = z.infer<typeof participantRejectionSchema>
const dateTime = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" })

export function ParticipantDetailPage() {
  const { competitionId = "", participantId = "" } = useParams()
  const [search] = useSearchParams()
  const organizationId = search.get("organizationId") ?? ""
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const participant = useQuery({ queryKey: ["competitions", competitionId, "participants", participantId], queryFn: () => getParticipant(competitionId, participantId), enabled: !!competitionId && !!participantId, retry: false })
  const workspace = useQuery({ queryKey: ["organizations", organizationId, "workspace"], queryFn: () => getOrganizationWorkspace(organizationId), enabled: !!organizationId, retry: false })
  const members = useQuery({ queryKey: ["competitions", competitionId, "participants", participantId, "members"], queryFn: () => listParticipantMembers(competitionId, participantId), enabled: participant.isSuccess, retry: false })
  const canManage = workspace.data?.capabilities.includes("MANAGE_COMPETITIONS") ?? false
  const isOwner = participant.data?.registeredByUserId === user?.id
  const canEditTeam = isOwner || canManage
  const memberForm = useForm<MemberValues>({ resolver: zodResolver(participantMemberSchema), defaultValues: { userId: "", role: "MEMBER" } })
  const rejectionForm = useForm<RejectionValues>({ resolver: zodResolver(participantRejectionSchema), defaultValues: { reason: "" } })

  const refresh = async () => Promise.all([
    queryClient.invalidateQueries({ queryKey: ["competitions", competitionId, "participants"] }),
    queryClient.invalidateQueries({ queryKey: ["participants", "mine"] }),
  ])
  const approve = useMutation({ mutationFn: () => approveParticipant(competitionId, participantId), onSuccess: async () => { await refresh(); toast.success("Participant approved.") } })
  const reject = useMutation({ mutationFn: (values: RejectionValues) => rejectParticipant(competitionId, participantId, values.reason), onSuccess: async () => { await refresh(); rejectionForm.reset(); toast.success("Participant rejected.") } })
  const withdraw = useMutation({ mutationFn: () => withdrawParticipant(competitionId, participantId), onSuccess: async () => { await refresh(); toast.success("Registration withdrawn.") } })
  const addMember = useMutation({ mutationFn: (values: MemberValues) => addParticipantMember(competitionId, participantId, values.userId, values.role), onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: ["competitions", competitionId, "participants", participantId, "members"] }); memberForm.reset({ userId: "", role: "MEMBER" }); toast.success("Team member added.") } })
  const removeMember = useMutation({ mutationFn: (memberId: string) => removeParticipantMember(competitionId, participantId, memberId), onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: ["competitions", competitionId, "participants", participantId, "members"] }); toast.success("Team member removed.") } })
  const add = memberForm.handleSubmit(async (values) => { try { await addMember.mutateAsync(values) } catch (error) { mapServerFieldErrors(error, memberForm.setError) } })
  const rejectSubmit = rejectionForm.handleSubmit(async (values) => { try { await reject.mutateAsync(values) } catch (error) { mapServerFieldErrors(error, rejectionForm.setError) } })
  const back = organizationId ? `/organizations/${organizationId}/competitions/${competitionId}` : "/participants"

  if (participant.isPending) return <div className="space-y-5"><Skeleton className="h-12 w-72" /><Skeleton className="h-72 w-full" /></div>
  if (participant.isError || !participant.data) return <Alert className="border-destructive/40"><CircleAlert className="mb-2 size-4 text-destructive" /><AlertTitle>Participant unavailable</AlertTitle><AlertDescription>This entry does not exist, or you are neither its owner nor an authorized competition manager.</AlertDescription><Button asChild className="mt-4" size="sm"><Link to={back}>Go back</Link></Button></Alert>
  const value = participant.data
  const actionError = approve.error ?? reject.error ?? withdraw.error

  return <div className="space-y-6"><Button asChild size="sm" variant="ghost"><Link to={back}><ArrowLeft className="size-4" />Back</Link></Button><section className="rounded-xl border bg-card/60 p-6 sm:p-7"><div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start"><div><div className="flex flex-wrap items-center gap-2"><span className="text-xs font-semibold uppercase tracking-wide text-primary">{value.type}</span><ParticipantStatusBadge status={value.status} />{isOwner && <Badge>Your registration</Badge>}</div><h1 className="mt-3 text-3xl font-semibold tracking-tight">{value.displayName}</h1><p className="mt-2 text-sm text-muted-foreground">Registered {dateTime.format(new Date(value.registeredAt))}</p></div>{isOwner && value.status !== "WITHDRAWN" && <Button disabled={withdraw.isPending} onClick={() => { if (window.confirm("Withdraw this participant registration?")) withdraw.mutate() }} variant="outline">{withdraw.isPending ? <LoaderCircle className="size-4 animate-spin" /> : <X className="size-4" />}Withdraw</Button>}</div>
    {!value.registeredByUserId && <div className="mt-6 grid gap-3 rounded-lg border p-4 sm:grid-cols-2"><div><p className="text-xs text-muted-foreground">Guest contact</p><p className="mt-1 font-medium">{value.guestContactName}</p></div><div><p className="text-xs text-muted-foreground">Contact email</p><p className="mt-1 font-medium">{value.guestContactEmail}</p><Badge className="mt-2">{value.guestEmailVerified ? "Verified" : "Awaiting verification"}</Badge></div></div>}
    {value.rejectionReason && <Alert className="mt-6 border-destructive/40"><CircleAlert className="mb-2 size-4 text-destructive" /><AlertTitle>Rejection reason</AlertTitle><AlertDescription>{value.rejectionReason}</AlertDescription></Alert>}
    {actionError && <p className="mt-5 text-sm text-destructive" role="alert">{isApiError(actionError) ? actionError.message : "The participant status could not be updated."}</p>}
    {canManage && value.status === "PENDING" && <div className="mt-6 grid gap-5 border-t pt-6 lg:grid-cols-2"><div className="rounded-lg border p-4"><h2 className="font-semibold">Approve registration</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">Approval makes this participant eligible for competition operations and scheduling.{!value.registeredByUserId && !value.guestEmailVerified ? " The guest must verify their email first." : ""}</p><Button className="mt-4" disabled={approve.isPending || (!value.registeredByUserId && !value.guestEmailVerified)} onClick={() => approve.mutate()} size="sm"><Check className="size-4" />Approve</Button></div><form className="rounded-lg border p-4" onSubmit={rejectSubmit}><h2 className="font-semibold">Reject registration</h2><div className="mt-3"><Field label="Reason" htmlFor="rejection-reason" error={rejectionForm.formState.errors.reason?.message}><Textarea id="rejection-reason" {...rejectionForm.register("reason")} /></Field></div><Button className="mt-4" disabled={reject.isPending} size="sm" type="submit" variant="destructive"><X className="size-4" />Reject</Button></form></div>}
  </section>
  <ParticipantProjectPanel competitionId={competitionId} isOwner={isOwner} participantId={participantId} participantName={value.displayName} participantStatus={value.status} />
  <section className="space-y-5 rounded-xl border bg-card/60 p-6"><div><h2 className="flex items-center gap-2 text-lg font-semibold"><UsersRound className="size-5 text-primary" />{value.type === "TEAM" ? "Team members" : "Individual competitor"}</h2><p className="mt-2 text-sm text-muted-foreground">The user who created the entry is protected as its {value.type === "TEAM" ? "captain" : "competitor"}.</p></div>
    {members.isPending && <Skeleton className="h-28 w-full" />}{members.isError && <Alert className="border-destructive/40"><CircleAlert className="mb-2 size-4 text-destructive" /><AlertTitle>Members unavailable</AlertTitle><AlertDescription>The membership list could not be loaded.</AlertDescription></Alert>}
    {!!members.data?.length && <div className="divide-y rounded-lg border">{members.data.map((member) => <div className="flex flex-col justify-between gap-3 px-4 py-3 sm:flex-row sm:items-center" key={member.id}><div><div className="flex items-center gap-2"><p className="font-mono text-sm">{member.userId}</p>{member.userId === value.registeredByUserId && <Badge>Owner</Badge>}</div><p className="mt-1 text-xs text-muted-foreground">{member.role.replaceAll("_", " ")} · {member.status.toLowerCase()}</p></div>{canEditTeam && member.status === "ACTIVE" && member.userId !== value.registeredByUserId && <Button aria-label={`Remove user ${member.userId}`} disabled={removeMember.isPending} onClick={() => { if (window.confirm("Remove this member from the team?")) removeMember.mutate(member.id) }} size="sm" variant="ghost"><Trash2 className="size-4 text-destructive" />Remove</Button>}</div>)}</div>}
    {value.type === "TEAM" && canEditTeam && value.status !== "WITHDRAWN" && <form className="grid gap-4 border-t pt-5 sm:grid-cols-[1fr_0.55fr_auto] sm:items-end" onSubmit={add}><Field label="Existing user ID" htmlFor="team-user-id" error={memberForm.formState.errors.userId?.message} hint="Use the UUID of an existing Competition Hub account."><Input id="team-user-id" placeholder="00000000-0000-0000-0000-000000000000" {...memberForm.register("userId")} /></Field><Field label="Team role" htmlFor="team-role" error={memberForm.formState.errors.role?.message}><Input id="team-role" placeholder="MEMBER" {...memberForm.register("role")} /></Field><Button disabled={addMember.isPending} type="submit">{addMember.isPending ? <LoaderCircle className="size-4 animate-spin" /> : <UserPlus className="size-4" />}Add member</Button>{addMember.isError && <p className="text-sm text-destructive sm:col-span-3" role="alert">{isApiError(addMember.error) ? addMember.error.message : "The member could not be added."}</p>}</form>}
  </section></div>
}
