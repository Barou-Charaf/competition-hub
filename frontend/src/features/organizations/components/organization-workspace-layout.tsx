import { useQuery } from "@tanstack/react-query"
import { Building2, CircleAlert, History, Settings, Trophy, UserPlus, Users, Warehouse } from "lucide-react"
import { Link, Outlet, useLocation, useParams } from "react-router-dom"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { getOrganizationWorkspace } from "@/features/organizations/api/organizations-api"
import type { OrganizationCapability } from "@/features/organizations/types/organization"

const sections: { suffix: string; label: string; icon: typeof Building2; capability: OrganizationCapability }[] = [
  { suffix: "", label: "Overview", icon: Building2, capability: "VIEW_WORKSPACE" },
  { suffix: "/competitions", label: "Competitions", icon: Trophy, capability: "VIEW_WORKSPACE" },
  { suffix: "/resources", label: "Resources", icon: Warehouse, capability: "VIEW_WORKSPACE" },
  { suffix: "/settings", label: "Settings", icon: Settings, capability: "MANAGE_ORGANIZATION" },
  { suffix: "/members", label: "Members", icon: Users, capability: "MANAGE_MEMBERS" },
  { suffix: "/invitations", label: "Invitations", icon: UserPlus, capability: "MANAGE_INVITATIONS" },
  { suffix: "/audit", label: "Audit", icon: History, capability: "VIEW_AUDIT" },
]

export function OrganizationWorkspaceLayout() {
  const { organizationId = "" } = useParams()
  const { pathname } = useLocation()
  const workspace = useQuery({ queryKey: ["organizations", organizationId, "workspace"], queryFn: () => getOrganizationWorkspace(organizationId), enabled: !!organizationId, retry: false })
  if (workspace.isPending) return <div className="space-y-5"><Skeleton className="h-10 w-72" /><Skeleton className="h-16 w-full" /><Skeleton className="h-72 w-full" /></div>
  if (workspace.isError || !workspace.data) return <Alert className="border-destructive/40"><CircleAlert className="mb-2 size-4 text-destructive" /><AlertTitle>Organization workspace unavailable</AlertTitle><AlertDescription>This organization does not exist, is inactive, or your account has no active membership. No organization data has been displayed.</AlertDescription><Button asChild className="mt-4" size="sm" variant="outline"><Link to="/organizations">Back to my organizations</Link></Button></Alert>

  const value = workspace.data
  const requested = sections.find((section) => section.suffix && pathname.includes(`/organizations/${organizationId}${section.suffix}`)) ?? sections[0]
  if (!value.capabilities.includes(requested.capability)) return <Alert className="border-destructive/40"><CircleAlert className="mb-2 size-4 text-destructive" /><AlertTitle>Access not available for your role</AlertTitle><AlertDescription>Your active membership does not include the capability required for this organization section.</AlertDescription><Button asChild className="mt-4" size="sm"><Link to={`/organizations/${organizationId}`}>Open workspace overview</Link></Button></Alert>

  return <div className="space-y-6">
    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-sm font-medium text-primary">Organization workspace</p><h1 className="mt-1 text-3xl font-semibold tracking-tight">{value.organization.name}</h1><p className="mt-2 capitalize text-muted-foreground">{value.organization.city} · {value.organization.type.replaceAll("_", " ").toLowerCase()}</p></div><Badge className="w-fit capitalize">{value.membership.role.replace("ORGANIZATION_", "").replaceAll("_", " ").toLowerCase()}</Badge></header>
    <nav className="flex flex-wrap gap-2" aria-label="Organization workspace">{sections.filter((section) => value.capabilities.includes(section.capability)).map(({ suffix, label, icon: Icon }) => <Button asChild key={label} size="sm" variant={requested.label === label ? "default" : "outline"}><Link to={`/organizations/${organizationId}${suffix}`}><Icon className="size-4" />{label}</Link></Button>)}</nav>
    <Outlet context={value} />
  </div>
}
