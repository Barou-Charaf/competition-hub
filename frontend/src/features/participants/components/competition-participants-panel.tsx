import { DateText, EnumText, T } from "@/features/i18n/translated-text"
import { useQuery } from "@tanstack/react-query"
import { ArrowRight, CircleAlert, UserPlus, UsersRound } from "lucide-react"
import { Link } from "react-router-dom"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import type { Competition } from "@/features/competitions/types/competition"
import { listCompetitionParticipants } from "@/features/participants/api/participants-api"
import { ParticipantStatusBadge } from "@/features/participants/components/participant-status-badge"
import { Badge } from "@/components/ui/badge"

export function CompetitionParticipantsPanel({ competition, organizationId }: { competition: Competition; organizationId: string }) {
  const participants = useQuery({ queryKey: ["competitions", competition.id, "participants"], queryFn: () => listCompetitionParticipants(competition.id), retry: false })
  return <section className="scroll-mt-6 space-y-5 rounded-xl border bg-card/60 p-6" id="participant-review"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><h2 className="flex items-center gap-2 text-lg font-semibold"><UsersRound className="size-5 text-primary" /><T>Participant review</T></h2><p className="mt-2 text-sm text-muted-foreground"><T>Review registrations and manage team composition.</T></p></div>{competition.status === "REGISTRATION_OPEN" && <Button asChild size="sm" variant="outline"><Link to={`/competitions/${competition.id}/register`}><UserPlus className="size-4" /><T>Register an entry</T></Link></Button>}</div>
    {participants.isPending && <Skeleton className="h-36 w-full" />}
    {participants.isError && <Alert className="border-destructive/40"><CircleAlert className="mb-2 size-4 text-destructive" /><AlertTitle><T>Participants unavailable</T></AlertTitle><AlertDescription><T>The participant roster could not be loaded.</T></AlertDescription></Alert>}
    {participants.data?.content.length === 0 && <div className="rounded-lg border border-dashed p-7 text-center text-sm text-muted-foreground"><T>No participant registrations have been submitted.</T></div>}
    {!!participants.data?.content.length && <div className="overflow-x-auto"><table className="w-full min-w-[45rem] text-start text-sm"><thead><tr className="border-b text-xs uppercase tracking-wide text-muted-foreground"><th className="px-3 py-3 font-medium"><T>Participant</T></th><th className="px-3 py-3 font-medium"><T>Source</T></th><th className="px-3 py-3 font-medium"><T>Submitted</T></th><th className="px-3 py-3 font-medium"><T>Status</T></th><th className="px-3 py-3 text-end font-medium"><T>Action</T></th></tr></thead><tbody>{participants.data.content.map((participant) => <tr className="border-b last:border-0" key={participant.id}><td className="px-3 py-4"><p className="font-medium">{participant.displayName}</p><p className="text-xs capitalize text-muted-foreground"><EnumText value={participant.type} /> · {participant.declaredTeamSize ?? 1} <T>people</T></p></td><td className="px-3 py-4">{participant.registeredByUserId ? <Badge><T>Account</T></Badge> : <Badge>{participant.guestEmailVerified ? "Guest · verified" : "Guest · unverified"}</Badge>}</td><td className="px-3 py-4 text-muted-foreground"><DateText value={participant.registeredAt} options={{ dateStyle: "medium", timeStyle: "short" }} /></td><td className="px-3 py-4"><ParticipantStatusBadge status={participant.status} /></td><td className="px-3 py-4 text-end"><Button asChild size="sm" variant="ghost"><Link to={`/competitions/${competition.id}/participants/${participant.id}?organizationId=${organizationId}`}><T>Review</T><ArrowRight className="size-4" /></Link></Button></td></tr>)}</tbody></table></div>}
  </section>
}
