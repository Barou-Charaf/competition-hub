import { EnumText, T } from "@/features/i18n/translated-text"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Building2, CircleAlert, PauseCircle, PlayCircle } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import type { Organization } from "@/features/organizations/types/organization"
import { listPlatformOrganizations, reactivateOrganization, suspendOrganization, type OrganizationStatus } from "@/features/platform/api/platform-api"
import { PlatformActionDialog } from "@/features/platform/components/platform-action-dialog"
import { isApiError } from "@/lib/errors"
import { useI18n } from "@/features/i18n/i18n-provider"

type OrganizationAction = { kind: "suspend" | "reactivate"; organization: Organization } | null
const statuses: (OrganizationStatus | "ALL")[] = ["ALL", "ACTIVE", "SUSPENDED", "BLOCKED", "CLOSED"]

export function PlatformOrganizationsPage() {
  const queryClient = useQueryClient()
  const { tr } = useI18n()
  const [status, setStatus] = useState<OrganizationStatus | undefined>()
  const [action, setAction] = useState<OrganizationAction>(null)
  const organizations = useQuery({ queryKey: ["platform", "organizations", status ?? "all", { size: 50 }], queryFn: () => listPlatformOrganizations(status, 50) })
  const transition = useMutation({ mutationFn: ({ action, reason }: { action: Exclude<OrganizationAction, null>; reason: string }) => action.kind === "suspend" ? suspendOrganization(action.organization.id, reason) : reactivateOrganization(action.organization.id, reason), onSuccess: async (updated) => { await queryClient.invalidateQueries({ queryKey: ["platform", "organizations"] }); setAction(null); toast.success(tr("{{name}} is now {{status}}.", { name: updated.name, status: tr(updated.status.toLowerCase()) })) } })
  const error = transition.error ? (isApiError(transition.error) ? transition.error.message : tr("The organization status could not be changed.")) : null
  return <div className="space-y-7"><header><p className="text-sm font-medium text-primary"><T>Platform administration</T></p><h1 className="mt-1 text-3xl font-semibold tracking-tight"><T>Organizations</T></h1><p className="mt-2 text-muted-foreground"><T>Inspect tenant status and restrict access when platform safety requires it.</T></p></header><div className="flex flex-wrap gap-2">{statuses.map((item) => <Button key={item} size="sm" variant={(status ?? "ALL") === item ? "default" : "outline"} onClick={() => setStatus(item === "ALL" ? undefined : item)}><EnumText value={item} /></Button>)}</div>{error && <Alert className="border-destructive/40"><CircleAlert className="mb-2 size-4 text-destructive" /><AlertTitle><T>Status change failed</T></AlertTitle><AlertDescription>{error}</AlertDescription></Alert>}
    {organizations.isPending && <div className="space-y-3">{[0, 1, 2].map((item) => <Skeleton className="h-24 w-full" key={item} />)}</div>}{organizations.isError && <Alert className="border-destructive/40"><CircleAlert className="mb-2 size-4 text-destructive" /><AlertTitle><T>Organizations unavailable</T></AlertTitle><AlertDescription><T>Refresh the page to try again.</T></AlertDescription></Alert>}{organizations.data?.content.length === 0 && <div className="rounded-xl border border-dashed p-14 text-center"><Building2 className="mx-auto size-9 text-muted-foreground" /><p className="mt-4 font-medium"><T>No organizations match this status.</T></p></div>}
    {!!organizations.data?.content.length && <div className="grid gap-4 lg:grid-cols-2">{organizations.data.content.map((organization) => <article className="rounded-xl border bg-card/60 p-5" key={organization.id}><div className="flex items-start gap-3"><span className="grid size-10 place-items-center rounded-lg bg-primary/10 text-primary"><Building2 className="size-5" /></span><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-semibold">{organization.name}</h2><Badge><EnumText value={organization.status} /></Badge></div><p className="mt-1 text-sm text-muted-foreground">{organization.slug} · {organization.city}</p></div></div><p className="mt-4 line-clamp-2 text-sm leading-6 text-muted-foreground">{organization.description}</p><div className="mt-5 border-t pt-4">{organization.status === "ACTIVE" && <Button size="sm" variant="destructive" onClick={() => setAction({ kind: "suspend", organization })}><PauseCircle className="size-4" /><T>Suspend access</T></Button>}{organization.status === "SUSPENDED" && <Button size="sm" onClick={() => setAction({ kind: "reactivate", organization })}><PlayCircle className="size-4" /><T>Reactivate</T></Button>}{!(["ACTIVE", "SUSPENDED"] as string[]).includes(organization.status) && <p className="text-sm text-muted-foreground"><T>No status action is available for this state.</T></p>}</div></article>)}</div>}
    <PlatformActionDialog open={!!action} onOpenChange={(open) => !open && setAction(null)} title={action?.kind === "suspend" ? tr("Suspend {{name}}", { name: action.organization.name }) : tr("Reactivate {{name}}", { name: action?.organization.name ?? tr("organization") })} description={tr(action?.kind === "suspend" ? "Members will lose normal tenant access until a platform administrator reactivates the organization." : "Normal organization access will be restored for active members.")} confirmLabel={tr(action?.kind === "suspend" ? "Suspend organization" : "Reactivate organization")} destructive={action?.kind === "suspend"} pending={transition.isPending} onConfirm={(reason) => action && transition.mutate({ action, reason })} />
  </div>
}
