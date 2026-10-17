import { useQuery } from "@tanstack/react-query"
import { Building2, ExternalLink, Image, Mail, MapPin, Phone } from "lucide-react"
import { useEffect, useMemo } from "react"
import { getOrganizationLogoContent } from "@/features/organizations/api/organizations-api"
import { useOrganizationWorkspace } from "@/features/organizations/hooks/use-organization-workspace"
import { useI18n } from "@/features/i18n/i18n-provider"

export function OrganizationLogo({ id, name }: { id: string; name: string }) {
  const { tr } = useI18n()
  const content = useQuery({ queryKey: ["organizations", id, "logo-content"], queryFn: () => getOrganizationLogoContent(id), retry: false })
  const url = useMemo(() => content.data ? URL.createObjectURL(content.data) : null, [content.data])
  useEffect(() => () => { if (url) URL.revokeObjectURL(url) }, [url])
  return <div className="grid aspect-video place-items-center overflow-hidden rounded-xl border bg-muted/20">{url ? <img alt={`${name} logo`} className="h-full w-full object-contain" src={url} /> : content.isError ? <div className="px-5 text-center"><Image className="mx-auto size-10 text-muted-foreground" /><p className="mt-3 text-sm text-muted-foreground" role="alert">{tr("The organization logo could not be loaded.")}</p></div> : <Image className="size-10 animate-pulse text-muted-foreground" />}</div>
}

export function OrganizationOverviewPage() {
  const { organization, membership, hasLogo } = useOrganizationWorkspace()
  const { tr } = useI18n()
  return <div className="grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
    <section className="rounded-xl border bg-card/60 p-6"><div className="flex items-center gap-2"><Building2 className="size-5 text-primary" /><h2 className="text-lg font-semibold">{tr("Organization profile")}</h2></div><p className="mt-5 whitespace-pre-wrap leading-7 text-muted-foreground">{organization.description}</p><dl className="mt-7 grid gap-5 border-t pt-6 sm:grid-cols-2"><div><dt className="flex items-center gap-2 text-sm text-muted-foreground"><Mail className="size-4" />{tr("Official email")}</dt><dd className="mt-1 font-medium">{organization.email}</dd></div><div><dt className="flex items-center gap-2 text-sm text-muted-foreground"><Phone className="size-4" />{tr("Phone")}</dt><dd className="mt-1 font-medium">{organization.phone}</dd></div><div><dt className="flex items-center gap-2 text-sm text-muted-foreground"><MapPin className="size-4" />{tr("Address")}</dt><dd className="mt-1 font-medium">{organization.address}, {organization.city}</dd></div><div><dt className="text-sm text-muted-foreground">{tr("Membership")}</dt><dd className="mt-1 capitalize font-medium">{tr(membership.role.replace("ORGANIZATION_", "").replaceAll("_", " ").toLowerCase())} · {tr(membership.status.toLowerCase())}</dd></div>{organization.website && <div className="sm:col-span-2"><dt className="text-sm text-muted-foreground">{tr("Website")}</dt><dd className="mt-1"><a className="inline-flex items-center gap-1 font-medium text-primary hover:underline" href={organization.website} rel="noreferrer" target="_blank">{organization.website}<ExternalLink className="size-3.5" /></a></dd></div>}</dl></section>
    <aside className="space-y-5">{hasLogo && <OrganizationLogo id={organization.id} name={organization.name} />}<section className="rounded-xl border bg-card/60 p-5"><h2 className="font-semibold">{tr("Backend-authorized access")}</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">{tr("This workspace is available because your membership is active. Navigation and actions are derived from capabilities returned by the server.")}</p></section></aside>
  </div>
}
