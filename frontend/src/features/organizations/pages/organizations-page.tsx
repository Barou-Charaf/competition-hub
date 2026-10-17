import { T } from "@/features/i18n/translated-text"
import { useQuery } from "@tanstack/react-query"
import { ArrowRight, Building2, CircleAlert } from "lucide-react"
import { Link } from "react-router-dom"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { listMyOrganizations } from "@/features/organizations/api/organizations-api"
import { useI18n } from "@/features/i18n/i18n-provider"

function roleLabel(role: string) {
  return role.replace("ORGANIZATION_", "").replaceAll("_", " ").toLowerCase()
}

export function OrganizationsPage() {
  const { tr } = useI18n()
  const workspaces = useQuery({ queryKey: ["organizations", "mine", { size: 50 }], queryFn: () => listMyOrganizations(50) })
  return <div className="space-y-6">
    <header><p className="text-sm font-medium text-primary">{tr("Memberships")}</p><h1 className="mt-1 text-3xl font-semibold tracking-tight">{tr("My organizations")}</h1><p className="mt-2 text-muted-foreground">{tr("Only active memberships in active organizations grant workspace access.")}</p></header>
    {workspaces.isPending && <div className="grid gap-4 md:grid-cols-2">{[0, 1].map((item) => <Skeleton className="h-44" key={item} />)}</div>}
    {workspaces.isError && <Alert className="border-destructive/40"><CircleAlert className="mb-2 size-4 text-destructive" /><AlertTitle><T>Organizations unavailable</T></AlertTitle><AlertDescription><T>Your memberships could not be loaded. Refresh and try again.</T></AlertDescription></Alert>}
    {workspaces.data?.content.length === 0 && <div className="rounded-xl border border-dashed p-10 text-center"><Building2 className="mx-auto size-8 text-muted-foreground" /><h2 className="mt-4 font-semibold">{tr("No active organization membership")}</h2><p className="mt-2 text-sm text-muted-foreground">{tr("An application does not grant workspace access until it is approved.")}</p><Button asChild className="mt-5"><Link to="/applications/new"><T>Apply for an organization</T></Link></Button></div>}
    {!!workspaces.data?.content.length && <div className="grid gap-4 md:grid-cols-2">{workspaces.data.content.map((workspace) => <article className="rounded-xl border bg-card/60 p-6" key={workspace.organization.id}><div className="flex items-start gap-4"><span className="grid size-11 place-items-center rounded-lg bg-primary/10 text-primary"><Building2 className="size-5" /></span><div className="min-w-0 flex-1"><h2 className="truncate font-semibold">{workspace.organization.name}</h2><p className="mt-1 text-sm text-muted-foreground">{workspace.organization.city}</p></div><Badge className="capitalize">{tr(roleLabel(workspace.membership.role))}</Badge></div><p className="mt-5 line-clamp-2 text-sm leading-6 text-muted-foreground">{workspace.organization.description}</p><Button asChild className="mt-5" size="sm"><Link to={`/organizations/${workspace.organization.id}`}><T>Open workspace</T><ArrowRight className="size-4 rtl:rotate-180" /></Link></Button></article>)}</div>}
  </div>
}
