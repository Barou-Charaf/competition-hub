import { useMutation, useQueryClient } from "@tanstack/react-query"
import { CircleAlert, LoaderCircle, Plus, Sparkles, Warehouse } from "lucide-react"
import { useState } from "react"
import { useForm, useWatch } from "react-hook-form"
import { useSearchParams } from "react-router-dom"
import { toast } from "sonner"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { mapServerFieldErrors } from "@/features/auth/components/form-errors"
import { DateText, EnumText, T } from "@/features/i18n/translated-text"
import { useI18n } from "@/features/i18n/i18n-provider"
import { addResourceAvailability, createResource } from "@/features/resources/api/resources-api"
import { resourcePreset, resourcePresets } from "@/features/resources/lib/resource-presets"
import { resourceSchema } from "@/features/resources/schemas/resource-schema"
import type { Venue } from "@/features/resources/types/resource"
import { isApiError } from "@/lib/errors"

type ResourceValues = z.infer<typeof resourceSchema>
const selectClass = "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"

function dailyWindows(startDate: string, endDate: string, startTime: string, endTime: string) {
  const firstDay = new Date(`${startDate}T12:00:00Z`)
  const lastDay = new Date(`${endDate}T12:00:00Z`)
  const windows: { startAt: string; endAt: string }[] = []
  for (const day = new Date(firstDay); day <= lastDay; day.setUTCDate(day.getUTCDate() + 1)) {
    const date = day.toISOString().slice(0, 10)
    const startAt = new Date(`${date}T${startTime}:00`)
    const endAt = new Date(`${date}T${endTime}:00`)
    if (endAt <= startAt) throw new Error("End time must be after the start time.")
    windows.push({ startAt: startAt.toISOString(), endAt: endAt.toISOString() })
    if (windows.length > 93) throw new Error("Quick availability supports competition periods of up to 93 days.")
  }
  return windows
}

export function ResourceCreationForm({ organizationId, venues }: { organizationId: string; venues: Venue[] }) {
  const { tr, formatNumber } = useI18n()
  const [search] = useSearchParams()
  const requestedType = search.get("type")?.trim().toUpperCase() ?? ""
  const requestedPreset = resourcePreset(requestedType)
  const requestedStart = search.get("startDate") ?? ""
  const requestedEnd = search.get("endDate") ?? ""
  const defaultType = requestedPreset?.type ?? "FIELD"
  const queryClient = useQueryClient()
  const [quantity, setQuantity] = useState(1)
  const [dailyStart, setDailyStart] = useState("08:00")
  const [dailyEnd, setDailyEnd] = useState("18:00")
  const [availableFrom, setAvailableFrom] = useState("")
  const [availableUntil, setAvailableUntil] = useState("")
  const [availabilityError, setAvailabilityError] = useState("")
  const form = useForm<ResourceValues>({ resolver: zodResolver(resourceSchema), defaultValues: { venueId: "", name: requestedPreset ? tr(requestedPreset.exampleName) : "", type: defaultType, capacity: "" } })
  const resourceType = useWatch({ control: form.control, name: "type" })
  const selectedPreset = resourcePreset(resourceType)

  const create = useMutation({
    mutationFn: async ({ values, count }: { values: ResourceValues; count: number }) => {
      const created = []
      for (let index = 0; index < count; index += 1) {
        const name = count === 1 ? values.name : `${values.name} ${index + 1}`
        created.push(await createResource(values.venueId, { name, type: values.type, capacity: values.capacity ? Number(values.capacity) : null }))
      }
      let availabilityFailures = 0
      const windows = requestedStart && requestedEnd
        ? dailyWindows(requestedStart, requestedEnd, dailyStart, dailyEnd)
        : availableFrom && availableUntil
          ? [{ startAt: new Date(availableFrom).toISOString(), endAt: new Date(availableUntil).toISOString() }]
          : []
      if (windows.length) {
        const results = await Promise.allSettled(created.flatMap((resource) => windows.map((window) => addResourceAvailability(resource.id, {
          ...window,
          type: "AVAILABLE",
          reason: tr("Initial operating availability"),
        }))))
        availabilityFailures = results.filter((result) => result.status === "rejected").length
      }
      return { count: created.length, availabilityFailures, availabilityAdded: windows.length > 0 }
    },
    onSuccess: async ({ count, availabilityFailures, availabilityAdded }, { values }) => {
      await queryClient.invalidateQueries({ queryKey: ["organizations", organizationId, "resources"] })
      form.reset({ venueId: values.venueId, name: "", type: values.type, capacity: values.capacity })
      setQuantity(1)
      if (availabilityFailures) toast.warning(tr("Resources were created, but some availability windows could not be added."))
      else if (availabilityAdded) toast.success(tr("{{count}} resources created and made available.", { count: formatNumber(count) }))
      else toast.success(tr("{{count}} resources created. Add availability before using them in a competition.", { count: formatNumber(count) }))
    },
  })

  const chooseType = (type: string) => {
    if (type === "CUSTOM") {
      form.setValue("type", "", { shouldDirty: true, shouldValidate: true })
      return
    }
    const preset = resourcePreset(type)
    form.setValue("type", type, { shouldDirty: true, shouldValidate: true })
    if (!form.getValues("name") && preset) form.setValue("name", tr(preset.exampleName), { shouldDirty: true })
  }

  const submit = form.handleSubmit(async (values) => {
    setAvailabilityError("")
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
      setAvailabilityError(tr("Quantity must be between 1 and 20."))
      return
    }
    if (requestedStart && requestedEnd && dailyEnd <= dailyStart) {
      setAvailabilityError(tr("End time must be after the start time."))
      return
    }
    if ((availableFrom && !availableUntil) || (!availableFrom && availableUntil)) {
      setAvailabilityError(tr("Provide both availability dates or leave both empty."))
      return
    }
    if (availableFrom && new Date(availableUntil) <= new Date(availableFrom)) {
      setAvailabilityError(tr("End time must be after the start time."))
      return
    }
    try { await create.mutateAsync({ values, count: quantity }) } catch (error) { mapServerFieldErrors(error, form.setError) }
  })

  return <form className="space-y-5 rounded-xl border bg-card/60 p-5" onSubmit={submit}>
    <div><h3 className="flex items-center gap-2 font-semibold"><Warehouse className="size-4 text-primary" /><T>Create competition resources</T></h3><p className="mt-1 text-xs leading-5 text-muted-foreground"><T>Choose the area used by the sport. Each independently usable field, court, mat, ring, cage, or platform should be a separate resource.</T></p></div>

    {requestedPreset && <Alert className="border-primary/30 bg-primary/5"><Sparkles className="mb-2 size-4 text-primary" /><AlertTitle><T>Required by your competition</T></AlertTitle><AlertDescription><T>This competition needs a</T><strong className="mx-1"><EnumText value={requestedPreset.type} /></strong><T>resource with availability during</T>{requestedStart && requestedEnd ? <><DateText value={`${requestedStart}T00:00:00`} /> – <DateText value={`${requestedEnd}T00:00:00`} /></> : <T>its competition dates</T>}.</AlertDescription></Alert>}

    <Field label="Venue" htmlFor="resource-venue" error={form.formState.errors.venueId?.message}><select className={selectClass} disabled={!venues.length} id="resource-venue" {...form.register("venueId")}><option value=""><T>Select a venue</T></option>{venues.map((venue) => <option key={venue.id} value={venue.id}>{venue.name}</option>)}</select></Field>

    <Field label="Competition area" htmlFor="resource-category" error={form.formState.errors.type?.message}><select className={selectClass} id="resource-category" onChange={(event) => chooseType(event.target.value)} value={selectedPreset?.type ?? "CUSTOM"}>{resourcePresets.map((preset) => <option key={preset.type} value={preset.type}>{tr(preset.label)} — {preset.type}</option>)}<option value="CUSTOM"><T>Other resource type</T></option></select></Field>

    {selectedPreset ? <div className="rounded-lg border bg-muted/20 p-4"><div className="flex flex-wrap items-center gap-2"><Badge><EnumText value={selectedPreset.type} /></Badge><p className="font-medium">{tr(selectedPreset.label)}</p></div><p className="mt-2 text-sm leading-6 text-muted-foreground">{tr(selectedPreset.description)}</p><div className="mt-3 flex flex-wrap gap-2">{selectedPreset.sports.map((sport) => <Badge key={sport} className="font-normal">{tr(sport)}</Badge>)}</div></div> : <Field label="Custom resource type" htmlFor="resource-type" error={form.formState.errors.type?.message} hint="Use a short reusable category such as POOL or TRACK."><Input id="resource-type" placeholder="POOL, TRACK…" {...form.register("type", { setValueAs: (value) => String(value).toUpperCase() })} /></Field>}

    <div className="grid gap-4 sm:grid-cols-2"><Field label="Base resource name" htmlFor="resource-name" error={form.formState.errors.name?.message} hint={quantity > 1 ? "Numbers are added automatically, for example Mat 1, Mat 2, Mat 3." : "Give this specific area a name managers will recognize."}><Input id="resource-name" placeholder={selectedPreset ? tr(selectedPreset.exampleName) : tr("Main competition area")} {...form.register("name")} /></Field><Field label="Number of identical areas" htmlFor="resource-quantity" hint="Create one resource for every area that can host a match at the same time."><Input id="resource-quantity" max={20} min={1} onChange={(event) => setQuantity(Number(event.target.value))} type="number" value={quantity} /></Field></div>
    <Field label="Capacity (optional)" htmlFor="resource-capacity" error={form.formState.errors.capacity?.message} hint="Spectator or participant capacity; it does not control how many matches run simultaneously."><Input id="resource-capacity" inputMode="numeric" {...form.register("capacity")} /></Field>

    <div className="space-y-4 rounded-lg border p-4"><div><h4 className="font-medium"><T>Initial availability</T></h4><p className="mt-1 text-xs leading-5 text-muted-foreground"><T>Optional, but a competition cannot schedule this resource until an available window overlaps its dates.</T></p></div>{requestedStart && requestedEnd ? <><p className="text-sm text-muted-foreground"><T>These hours will be added separately to every competition day, without making the resource available overnight.</T></p><div className="grid gap-4 sm:grid-cols-2"><Field label="Daily start" htmlFor="resource-daily-start"><Input id="resource-daily-start" onChange={(event) => setDailyStart(event.target.value)} type="time" value={dailyStart} /></Field><Field label="Daily end" htmlFor="resource-daily-end"><Input id="resource-daily-end" onChange={(event) => setDailyEnd(event.target.value)} type="time" value={dailyEnd} /></Field></div></> : <div className="grid gap-4 sm:grid-cols-2"><Field label="Available from" htmlFor="resource-available-from"><Input id="resource-available-from" onChange={(event) => setAvailableFrom(event.target.value)} type="datetime-local" value={availableFrom} /></Field><Field label="Available until" htmlFor="resource-available-until"><Input id="resource-available-until" onChange={(event) => setAvailableUntil(event.target.value)} type="datetime-local" value={availableUntil} /></Field></div>}</div>

    {!venues.length && <Alert><CircleAlert className="mb-2 size-4" /><AlertTitle><T>Create a venue first</T></AlertTitle><AlertDescription><T>Every schedulable resource must belong to a venue.</T></AlertDescription></Alert>}
    {availabilityError && <p className="text-sm text-destructive" role="alert">{availabilityError}</p>}
    {create.isError && <p className="text-sm text-destructive" role="alert">{isApiError(create.error) ? tr(create.error.message) : tr("The resource could not be created.")}</p>}
    <Button disabled={create.isPending || !venues.length} type="submit">{create.isPending ? <LoaderCircle className="size-4 animate-spin" /> : <Plus className="size-4" />}<T>{quantity > 1 ? "Create resources" : "Create resource"}</T></Button>
  </form>
}
