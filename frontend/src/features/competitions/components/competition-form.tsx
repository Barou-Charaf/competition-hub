import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { CircleAlert, LoaderCircle, Save } from "lucide-react"
import { useForm } from "react-hook-form"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { mapServerFieldErrors } from "@/features/auth/components/form-errors"
import { createCompetition, updateCompetition } from "@/features/competitions/api/competitions-api"
import { competitionSchema, type CompetitionFormValues } from "@/features/competitions/schemas/competition-schema"
import type { Competition, CompetitionInput } from "@/features/competitions/types/competition"
import { isApiError } from "@/lib/errors"

const selectClass = "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"

function localDateTime(value: string) {
  const date = new Date(value)
  const offset = date.getTimezoneOffset() * 60_000
  return new Date(date.getTime() - offset).toISOString().slice(0, 16)
}

function defaults(competition?: Competition): CompetitionFormValues {
  return competition ? {
    name: competition.name,
    description: competition.description,
    type: competition.type,
    startDate: competition.startDate,
    endDate: competition.endDate,
    registrationStart: localDateTime(competition.registrationStart),
    registrationEnd: localDateTime(competition.registrationEnd),
    maxParticipants: competition.maxParticipants ?? 1,
    visibility: competition.visibility,
  } : { name: "", description: "", type: "SPORT", startDate: "", endDate: "", registrationStart: "", registrationEnd: "", maxParticipants: 16, visibility: "PRIVATE" }
}

export function CompetitionForm({ organizationId, competition }: { organizationId: string; competition?: Competition }) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const form = useForm<CompetitionFormValues>({ resolver: zodResolver(competitionSchema), defaultValues: defaults(competition) })
  const mutation = useMutation({
    mutationFn: (input: CompetitionInput) => competition ? updateCompetition(competition.id, input) : createCompetition(organizationId, input),
    onSuccess: async (saved) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["organizations", organizationId, "competitions"] }),
        queryClient.invalidateQueries({ queryKey: ["competitions", saved.id] }),
      ])
      toast.success(competition ? "Competition updated." : "Competition created as a draft.")
      navigate(`/organizations/${organizationId}/competitions/${saved.id}`)
    },
  })
  const submit = form.handleSubmit(async (values) => {
    const input: CompetitionInput = { ...values, registrationStart: new Date(values.registrationStart).toISOString(), registrationEnd: new Date(values.registrationEnd).toISOString() }
    try { await mutation.mutateAsync(input) } catch (error) { mapServerFieldErrors(error, form.setError) }
  })
  const requestError = mutation.error ? (isApiError(mutation.error) ? mutation.error.message : "The competition could not be saved.") : null

  return <>
    {requestError && <Alert className="mb-6 border-destructive/40"><CircleAlert className="mb-2 size-4 text-destructive" /><AlertTitle>Competition not saved</AlertTitle><AlertDescription>{requestError}</AlertDescription></Alert>}
    <form className="grid gap-5 rounded-xl border bg-card/60 p-6 sm:grid-cols-2 sm:p-7" onSubmit={submit} noValidate>
      <div className="sm:col-span-2"><Field label="Competition name" htmlFor="competition-name" error={form.formState.errors.name?.message}><Input id="competition-name" autoFocus {...form.register("name")} /></Field></div>
      <div className="sm:col-span-2"><Field label="Description" htmlFor="competition-description" error={form.formState.errors.description?.message}><Textarea id="competition-description" {...form.register("description")} /></Field></div>
      <Field label="Competition type" htmlFor="competition-type" error={form.formState.errors.type?.message}><select className={selectClass} disabled={!!competition} id="competition-type" {...form.register("type")}><option value="SPORT">Sports competition</option><option value="HACKATHON">Hackathon</option></select></Field>
      <Field label="Initial visibility" htmlFor="competition-visibility" error={form.formState.errors.visibility?.message} hint="Private competitions remain inside your organization workspace."><select className={selectClass} id="competition-visibility" {...form.register("visibility")}><option value="PRIVATE">Private</option><option value="PUBLIC">Public</option></select></Field>
      <Field label="Competition start" htmlFor="competition-start" error={form.formState.errors.startDate?.message}><Input id="competition-start" type="date" {...form.register("startDate")} /></Field>
      <Field label="Competition end" htmlFor="competition-end" error={form.formState.errors.endDate?.message}><Input id="competition-end" type="date" {...form.register("endDate")} /></Field>
      <Field label="Registration opens" htmlFor="registration-start" error={form.formState.errors.registrationStart?.message}><Input id="registration-start" type="datetime-local" {...form.register("registrationStart")} /></Field>
      <Field label="Registration closes" htmlFor="registration-end" error={form.formState.errors.registrationEnd?.message}><Input id="registration-end" type="datetime-local" {...form.register("registrationEnd")} /></Field>
      <Field label="Maximum participants" htmlFor="max-participants" error={form.formState.errors.maxParticipants?.message}><Input id="max-participants" min={1} step={1} type="number" {...form.register("maxParticipants", { valueAsNumber: true })} /></Field>
      <div className="flex items-end justify-end sm:col-span-2 border-t pt-5"><Button disabled={mutation.isPending} type="submit">{mutation.isPending ? <LoaderCircle className="size-4 animate-spin" /> : <Save className="size-4" />}{mutation.isPending ? "Saving…" : competition ? "Save draft" : "Create competition"}</Button></div>
    </form>
  </>
}
