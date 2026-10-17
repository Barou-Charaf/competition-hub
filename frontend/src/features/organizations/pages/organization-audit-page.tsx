import { T } from "@/features/i18n/translated-text"
import { useQuery } from "@tanstack/react-query"
import { CircleAlert, History } from "lucide-react"
import { useState } from "react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { listOrganizationAuditLogs } from "@/features/organizations/api/organizations-api"
import { useOrganizationWorkspace } from "@/features/organizations/hooks/use-organization-workspace"
import { isApiError } from "@/lib/errors"
import { useI18n } from "@/features/i18n/i18n-provider"

const actionLabels: Record<string, string> = {
  ORGANIZATION_APPROVED: "Organization approved",
  ORGANIZATION_PROFILE_UPDATED: "Organization profile updated",
  ORGANIZATION_INVITATION_CREATED: "Invitation created",
  ORGANIZATION_INVITATION_REVOKED: "Invitation revoked",
  ORGANIZATION_INVITATION_ACCEPTED: "Invitation accepted",
  MEMBERSHIP_ROLE_CHANGED: "Membership role changed",
  MEMBERSHIP_REMOVED: "Membership removed",
}
function displayAction(value: string) { return actionLabels[value] ?? value.replaceAll("_", " ").toLowerCase().replace(/^./, (letter) => letter.toUpperCase()) }
export function OrganizationAuditPage() {
  const { organization } = useOrganizationWorkspace()
  const [page, setPage] = useState(0)
  const logs = useQuery({ queryKey: ["organizations", organization.id, "audit", page], queryFn: () => listOrganizationAuditLogs(organization.id, page, 20) })
  const { formatDate, tr } = useI18n()
  return <section className="rounded-xl border bg-card/60"><div className="flex items-center gap-2 border-b p-6"><History className="size-5 text-primary" /><div><h2 className="text-xl font-semibold">{tr("Audit history")}</h2><p className="mt-1 text-sm text-muted-foreground">{tr("A server-recorded history of important organization changes.")}</p></div></div>
    {logs.isError && <Alert className="m-5 border-destructive/40"><CircleAlert className="mb-2 size-4 text-destructive" /><AlertTitle><T>Audit history unavailable</T></AlertTitle><AlertDescription>{isApiError(logs.error) ? logs.error.message : "The audit history could not be loaded."}</AlertDescription></Alert>}
    {logs.isPending ? <div className="space-y-3 p-6"><Skeleton className="h-20" /><Skeleton className="h-20" /></div> : !logs.data?.content.length ? <div className="p-10 text-center"><History className="mx-auto size-8 text-muted-foreground" /><p className="mt-3 font-medium">{tr("No audit events recorded")}</p><p className="mt-1 text-sm text-muted-foreground">{tr("Important workspace changes will appear here.")}</p></div> : <ol className="divide-y">{logs.data.content.map((log) => <li className="flex gap-4 p-6" key={log.id}><span className="mt-1.5 size-2.5 shrink-0 rounded-full bg-primary" /><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center justify-between gap-2"><p className="font-medium">{tr(displayAction(log.action))}</p><time className="text-xs text-muted-foreground" dateTime={log.occurredAt}>{formatDate(log.occurredAt, { dateStyle: "medium", timeStyle: "medium" })}</time></div><div className="mt-2 flex flex-wrap gap-2"><Badge>{tr(log.entityType.replaceAll("_", " ").toLowerCase())}</Badge><span className="font-mono text-xs text-muted-foreground">{tr("Actor {{id}}", { id: log.actorUserId })}</span></div></div></li>)}</ol>}
    {logs.data && logs.data.totalPages > 1 && <div className="flex items-center justify-between border-t px-6 py-4"><p className="text-sm text-muted-foreground">{tr("Page {{page}} of {{total}}", { page: logs.data.number + 1, total: logs.data.totalPages })}</p><div className="flex gap-2"><Button disabled={logs.data.first} size="sm" variant="outline" onClick={() => setPage((value) => Math.max(0, value - 1))}><T>Previous</T></Button><Button disabled={logs.data.last} size="sm" variant="outline" onClick={() => setPage((value) => value + 1)}><T>Next</T></Button></div></div>}
  </section>
}
