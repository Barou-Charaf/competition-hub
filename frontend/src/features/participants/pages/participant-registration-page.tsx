import { T } from "@/features/i18n/translated-text"
import { useI18n } from "@/features/i18n/i18n-provider"
import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ArrowLeft, CircleAlert, LoaderCircle, UserPlus } from "lucide-react"
import { useForm } from "react-hook-form"
import { Link, useNavigate, useParams } from "react-router-dom"
import { toast } from "sonner"
import { z } from "zod"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { getCompetition } from "@/features/competitions/api/competitions-api"
import { registerParticipant } from "@/features/participants/api/participants-api"
import { participantRegistrationSchema } from "@/features/participants/schemas/participant-schema"
import { mapServerFieldErrors } from "@/features/auth/components/form-errors"
import { isApiError } from "@/lib/errors"

type Values = z.infer<typeof participantRegistrationSchema>
const selectClass = "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"

export function ParticipantRegistrationPage() {
  const { tr } = useI18n()
  const { competitionId = "" } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const competition = useQuery({ queryKey: ["competitions", competitionId], queryFn: () => getCompetition(competitionId), enabled: !!competitionId, retry: false })
  const form = useForm<Values>({ resolver: zodResolver(participantRegistrationSchema), defaultValues: { type: "TEAM", displayName: "" } })
  const register = useMutation({ mutationFn: (values: Values) => registerParticipant(competitionId, values.type, values.displayName), onSuccess: async (participant) => { await queryClient.invalidateQueries({ queryKey: ["participants", "mine"] }); toast.success(tr("Registration submitted for review.")); navigate(`/competitions/${competitionId}/participants/${participant.id}`) } })
  const submit = form.handleSubmit(async (values) => { try { await register.mutateAsync(values) } catch (error) { mapServerFieldErrors(error, form.setError) } })
  const error = register.error ? (isApiError(register.error) ? tr(register.error.message) : tr("The registration could not be submitted.")) : null
  return <section className="mx-auto max-w-2xl"><Button asChild className="mb-5" size="sm" variant="ghost"><Link to="/participants"><ArrowLeft className="size-4" /><T>My registrations</T></Link></Button><header><p className="text-sm font-medium text-primary"><T>Participant registration</T></p><h1 className="mt-1 text-3xl font-semibold tracking-tight"><T>Register for</T>{competition.data?.name ?? tr("this competition")}</h1><p className="mt-2 text-muted-foreground"><T>Create an individual or team entry. The competition manager must approve it before it becomes eligible for scheduling.</T></p></header>
    {competition.data && competition.data.status !== "REGISTRATION_OPEN" && <Alert className="mt-6 border-destructive/40"><CircleAlert className="mb-2 size-4 text-destructive" /><AlertTitle><T>Registration is not open</T></AlertTitle><AlertDescription><T>This competition is not currently accepting registrations.</T></AlertDescription></Alert>}
    {error && <Alert className="mt-6 border-destructive/40"><CircleAlert className="mb-2 size-4 text-destructive" /><AlertTitle><T>Registration failed</T></AlertTitle><AlertDescription>{error}</AlertDescription></Alert>}
    <form className="mt-6 space-y-5 rounded-xl border bg-card/60 p-6" onSubmit={submit} noValidate><Field label="Entry type" htmlFor="participant-type" error={form.formState.errors.type?.message}><select className={selectClass} id="participant-type" {...form.register("type")}><option value="TEAM"><T>Team</T></option><option value="INDIVIDUAL"><T>Individual</T></option></select></Field><Field label="Participant or team name" htmlFor="participant-name" error={form.formState.errors.displayName?.message} hint="This name appears in manager review queues, fixtures, and rankings."><Input autoFocus id="participant-name" {...form.register("displayName")} /></Field><div className="flex justify-end border-t pt-5"><Button disabled={register.isPending || (!!competition.data && competition.data.status !== "REGISTRATION_OPEN")} type="submit">{register.isPending ? <LoaderCircle className="size-4 animate-spin" /> : <UserPlus className="size-4" />}{register.isPending ? "Submitting…" : "Submit registration"}</Button></div></form>
  </section>
}
