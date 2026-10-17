import { T } from "@/features/i18n/translated-text"
import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQuery } from "@tanstack/react-query"
import { ArrowLeft, CheckCircle2, CircleAlert, LoaderCircle, MailCheck, ShieldCheck } from "lucide-react"
import { useForm, useWatch } from "react-hook-form"
import { Link, useParams } from "react-router-dom"
import { z } from "zod"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { getPublicCompetition, getPublicRegistrationOptions, registerGuestParticipant } from "@/features/public-competitions/api/public-competitions-api"
import { guestRegistrationSchema } from "@/features/public-competitions/schemas/guest-registration-schema"
import { isApiError } from "@/lib/errors"

type Values = z.infer<typeof guestRegistrationSchema>
const selectClass = "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"

export function GuestRegistrationPage() {
  const { slug = "" } = useParams()
  const competition = useQuery({ queryKey: ["public", "competitions", slug], queryFn: () => getPublicCompetition(slug), enabled: !!slug, retry: false })
  const options = useQuery({ queryKey: ["public", "competitions", competition.data?.id, "registration-options"], queryFn: () => getPublicRegistrationOptions(competition.data!.id), enabled: !!competition.data?.id, retry: false })
  const form = useForm<Values>({ resolver: zodResolver(guestRegistrationSchema), defaultValues: { contactName: "", email: "", type: "TEAM", displayName: "", teamSize: "1", website: "" } })
  const type = useWatch({ control: form.control, name: "type" })
  const registration = useMutation({ mutationFn: (value: Values) => registerGuestParticipant(competition.data!.id, { ...value, teamSize: value.type === "INDIVIDUAL" ? 1 : Number(value.teamSize) }) })
  const submit = form.handleSubmit((value) => registration.mutate(value))
  if (registration.isSuccess) return <main className="mx-auto grid min-h-screen max-w-2xl place-items-center px-5 pt-16"><div className="w-full rounded-2xl border bg-card/75 p-8 text-center"><MailCheck className="mx-auto size-12 text-primary" /><h1 className="mt-5 text-3xl font-semibold"><T>Check your email</T></h1><p className="mx-auto mt-3 max-w-lg leading-7 text-muted-foreground">{registration.data.message} <T>The private link remains valid for seven days.</T></p><Button asChild className="mt-7" variant="outline"><Link to={`/competitions/${slug}`}><T>Return to competition</T></Link></Button></div></main>
  return <main className="mx-auto min-h-screen max-w-2xl px-5 pb-16 pt-28"><Button asChild className="mb-5" size="sm" variant="ghost"><Link to={`/competitions/${slug}`}><ArrowLeft className="size-4" /><T>Competition details</T></Link></Button><p className="text-sm font-semibold text-primary"><T>Guest registration</T></p><h1 className="mt-2 text-3xl font-semibold"><T>Apply for</T>{competition.data?.name ?? "this competition"}</h1><p className="mt-3 leading-7 text-muted-foreground"><T>No account or password is required. We verify your email before an organizer can approve the entry.</T></p>
    {options.data && !options.data.registrationOpen && <Alert className="mt-6 border-destructive/40"><CircleAlert className="mb-2 size-4 text-destructive" /><AlertTitle><T>Registration is closed</T></AlertTitle><AlertDescription><T>This competition is not accepting entries.</T></AlertDescription></Alert>}
    <form className="mt-7 space-y-5 rounded-xl border bg-card/70 p-6" noValidate onSubmit={submit}><div className="grid gap-4 sm:grid-cols-2"><Field label="Your name" htmlFor="guest-name" error={form.formState.errors.contactName?.message}><Input autoComplete="name" id="guest-name" {...form.register("contactName")} /></Field><Field label="Email" htmlFor="guest-email" error={form.formState.errors.email?.message}><Input autoComplete="email" id="guest-email" type="email" {...form.register("email")} /></Field></div><div className="grid gap-4 sm:grid-cols-2"><Field label="Entry type" htmlFor="guest-type"><select className={selectClass} id="guest-type" {...form.register("type", { onChange: (event) => event.target.value === "INDIVIDUAL" && form.setValue("teamSize", "1") })}><option value="TEAM"><T>Team</T></option><option value="INDIVIDUAL"><T>Individual</T></option></select></Field><Field label="Participant or team name" htmlFor="guest-display" error={form.formState.errors.displayName?.message}><Input id="guest-display" {...form.register("displayName")} /></Field></div>{type === "TEAM" && <Field label="Number of team members" htmlFor="guest-team-size" error={form.formState.errors.teamSize?.message}><Input id="guest-team-size" max={100} min={1} type="number" {...form.register("teamSize")} /></Field>}<div aria-hidden="true" className="hidden"><label htmlFor="guest-website"><T>Website</T></label><input autoComplete="off" id="guest-website" tabIndex={-1} {...form.register("website")} /></div><div className="rounded-lg bg-muted/30 p-4 text-sm text-muted-foreground"><p className="flex items-center gap-2 font-medium text-foreground"><ShieldCheck className="size-4 text-primary" /><T>How your details are used</T></p><p className="mt-2 leading-6"><T>Your name and email are shared only with authorized competition managers for reviewing and contacting this entry. The verification link is private.</T></p></div>{registration.isError && <Alert className="border-destructive/40"><CircleAlert className="mb-2 size-4 text-destructive" /><AlertTitle><T>Registration failed</T></AlertTitle><AlertDescription>{isApiError(registration.error) ? registration.error.message : "The registration could not be submitted."}</AlertDescription></Alert>}<Button className="w-full" disabled={registration.isPending || !options.data?.registrationOpen} type="submit">{registration.isPending ? <LoaderCircle className="size-4 animate-spin" /> : <CheckCircle2 className="size-4" />}<T>Submit guest registration</T></Button></form>
  </main>
}
