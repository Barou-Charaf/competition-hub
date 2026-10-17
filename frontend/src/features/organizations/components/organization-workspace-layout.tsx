import { useQuery } from "@tanstack/react-query"
import { Building2, CircleAlert, History, Settings, Trophy, UserPlus, Users, Warehouse } from "lucide-react"
import { Link, Outlet, useLocation, useParams } from "react-router-dom"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { getOrganizationWorkspace } from "@/features/organizations/api/organizations-api"
import type { OrganizationCapability } from "@/features/organizations/types/organization"
import { useI18n } from "@/features/i18n/i18n-provider"
import type { TranslationKey } from "@/features/i18n/messages"
import { EnumText } from "@/features/i18n/translated-text"

const sections: { suffix: string; label: TranslationKey; icon: typeof Building2; capability: OrganizationCapability }[] = [
  { suffix: "", label: "nav.overview", icon: Building2, capability: "VIEW_WORKSPACE" },
  { suffix: "/competitions", label: "nav.competitions", icon: Trophy, capability: "VIEW_WORKSPACE" },
  { suffix: "/resources", label: "landing.resources", icon: Warehouse, capability: "VIEW_WORKSPACE" },
  { suffix: "/settings", label: "organization.settings", icon: Settings, capability: "MANAGE_ORGANIZATION" },
  { suffix: "/members", label: "organization.members", icon: Users, capability: "MANAGE_MEMBERS" },
  { suffix: "/invitations", label: "organization.invitations", icon: UserPlus, capability: "MANAGE_INVITATIONS" },
  { suffix: "/audit", label: "organization.audit", icon: History, capability: "VIEW_AUDIT" },
]

export function OrganizationWorkspaceLayout() {
  const { organizationId = "" } = useParams()
  const { pathname } = useLocation()
  const { t } = useI18n()
  const workspace = useQuery({ queryKey: ["organizations", organizationId, "workspace"], queryFn: () => getOrganizationWorkspace(organizationId), enabled: !!organizationId, retry: false })
  if (workspace.isPending) return <div className="space-y-5"><Skeleton className="h-10 w-72" /><Skeleton className="h-16 w-full" /><Skeleton className="h-72 w-full" /></div>
  if (workspace.isError || !workspace.data) return <Alert className="border-destructive/40"><CircleAlert className="mb-2 size-4 text-destructive" /><AlertTitle>{t("organization.unavailable")}</AlertTitle><AlertDescription>{t("organization.unavailableDescription")}</AlertDescription><Button asChild className="mt-4" size="sm" variant="outline"><Link to="/organizations">{t("organization.back")}</Link></Button></Alert>

  const value = workspace.data
  const requested = sections.find((section) => section.suffix && pathname.includes(`/organizations/${organizationId}${section.suffix}`)) ?? sections[0]
  if (!value.capabilities.includes(requested.capability)) return <Alert className="border-destructive/40"><CircleAlert className="mb-2 size-4 text-destructive" /><AlertTitle>{t("organization.accessDenied")}</AlertTitle><AlertDescription>{t("organization.accessDeniedDescription")}</AlertDescription><Button asChild className="mt-4" size="sm"><Link to={`/organizations/${organizationId}`}>{t("organization.openOverview")}</Link></Button></Alert>

  return <div className="space-y-6">
    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-sm font-medium text-primary">{t("organization.workspace")}</p><h1 className="mt-1 text-3xl font-semibold tracking-tight">{value.organization.name}</h1><p className="mt-2 capitalize text-muted-foreground">{value.organization.city} · <EnumText value={value.organization.type} /></p></div><Badge className="w-fit capitalize"><EnumText stripPrefix="ORGANIZATION_" value={value.membership.role} /></Badge></header>
    <nav className="flex flex-wrap gap-2" aria-label={t("organization.workspace")}>{sections.filter((section) => value.capabilities.includes(section.capability)).map(({ suffix, label, icon: Icon }) => <Button asChild key={label} size="sm" variant={requested.label === label ? "default" : "outline"}><Link to={`/organizations/${organizationId}${suffix}`}><Icon className="size-4" />{t(label)}</Link></Button>)}</nav>
    <Outlet context={value} />
  </div>
}
