import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { CircleAlert, ImageUp, LoaderCircle, Save } from "lucide-react"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { replaceOrganizationLogo, updateOrganization } from "@/features/organizations/api/organizations-api"
import { useOrganizationWorkspace } from "@/features/organizations/hooks/use-organization-workspace"
import { mapServerFieldErrors } from "@/features/auth/components/form-errors"
import { isApiError } from "@/lib/errors"

const schema = z.object({
  description: z.string().trim().min(1, "Description is required.").max(3000),
  email: z.string().trim().email("Enter a valid official email.").max(320),
  phone: z.string().trim().min(1, "Phone is required.").max(40),
  address: z.string().trim().min(1, "Address is required.").max(300),
  city: z.string().trim().min(1, "City is required.").max(120),
  website: z.string().trim().max(500).refine((value) => !value || /^https?:\/\/.+/.test(value), "Website must begin with http:// or https://"),
  logoUrl: z.string().max(500),
})
type Values = z.infer<typeof schema>

export function OrganizationSettingsPage() {
  const { organization } = useOrganizationWorkspace()
  const queryClient = useQueryClient()
  const [logo, setLogo] = useState<File | null>(null)
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { description: organization.description, email: organization.email, phone: organization.phone, address: organization.address, city: organization.city, website: organization.website ?? "", logoUrl: organization.logoUrl ?? "" } })
  const update = useMutation({ mutationFn: (values: Values) => updateOrganization(organization.id, values), onSuccess: async () => {
    await Promise.all([queryClient.invalidateQueries({ queryKey: ["organizations", organization.id, "workspace"] }), queryClient.invalidateQueries({ queryKey: ["organizations", "mine"] })])
    toast.success("Organization profile updated.")
  } })
  const error = update.error ? (isApiError(update.error) ? update.error.message : "The organization profile could not be updated.") : null
  const uploadLogo = useMutation({ mutationFn: () => replaceOrganizationLogo(organization.id, logo as File), onSuccess: async () => {
    setLogo(null)
    await Promise.all([queryClient.invalidateQueries({ queryKey: ["organizations", organization.id, "workspace"] }), queryClient.invalidateQueries({ queryKey: ["organizations", organization.id, "logo-content"] })])
    toast.success("Organization logo updated.")
  } })
  const submit = form.handleSubmit(async (values) => { try { await update.mutateAsync(values) } catch (requestError) { mapServerFieldErrors(requestError, form.setError) } })

  return <div className="max-w-3xl space-y-6"><section className="rounded-xl border bg-card/60 p-6 sm:p-7"><h2 className="text-xl font-semibold">Organization settings</h2><p className="mt-2 text-sm text-muted-foreground">Update the official profile used throughout this workspace. Organization identity and membership remain server-controlled.</p>
    {error && <Alert className="mt-5 border-destructive/40"><CircleAlert className="mb-2 size-4 text-destructive" /><AlertTitle>Profile update failed</AlertTitle><AlertDescription>{error}</AlertDescription></Alert>}
    <form className="mt-7 grid gap-5 sm:grid-cols-2" onSubmit={submit}><div className="sm:col-span-2"><Field label="Description" htmlFor="organization-description" error={form.formState.errors.description?.message}><Textarea id="organization-description" {...form.register("description")} /></Field></div><Field label="Official email" htmlFor="organization-email" error={form.formState.errors.email?.message}><Input id="organization-email" type="email" {...form.register("email")} /></Field><Field label="Phone" htmlFor="organization-phone" error={form.formState.errors.phone?.message}><Input id="organization-phone" {...form.register("phone")} /></Field><div className="sm:col-span-2"><Field label="Address" htmlFor="organization-address" error={form.formState.errors.address?.message}><Input id="organization-address" {...form.register("address")} /></Field></div><Field label="City" htmlFor="organization-city" error={form.formState.errors.city?.message}><Input id="organization-city" {...form.register("city")} /></Field><Field label="Website" htmlFor="organization-website" error={form.formState.errors.website?.message}><Input id="organization-website" placeholder="https://example.org" {...form.register("website")} /></Field><div className="sm:col-span-2 flex justify-end border-t pt-5"><Button disabled={update.isPending} type="submit">{update.isPending ? <LoaderCircle className="size-4 animate-spin" /> : <Save className="size-4" />}{update.isPending ? "Saving…" : "Save changes"}</Button></div></form>
  </section><section className="rounded-xl border bg-card/60 p-6 sm:p-7"><h2 className="text-lg font-semibold">Organization logo</h2><p className="mt-2 text-sm text-muted-foreground">Upload a genuine PNG, JPEG, or WEBP image up to 5 MB. The private stored image is used on the organization overview.</p>{uploadLogo.isError && <Alert className="mt-5 border-destructive/40"><CircleAlert className="mb-2 size-4 text-destructive" /><AlertTitle>Logo update failed</AlertTitle><AlertDescription>{isApiError(uploadLogo.error) ? uploadLogo.error.message : "The logo could not be uploaded."}</AlertDescription></Alert>}<div className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end"><Field label="Choose replacement logo" htmlFor="organization-logo"><Input accept="image/png,image/jpeg,image/webp" id="organization-logo" onChange={(event) => setLogo(event.target.files?.[0] ?? null)} type="file" /></Field><Button disabled={!logo || uploadLogo.isPending} onClick={() => uploadLogo.mutate()} type="button">{uploadLogo.isPending ? <LoaderCircle className="size-4 animate-spin" /> : <ImageUp className="size-4" />}Upload logo</Button></div></section></div>
}
