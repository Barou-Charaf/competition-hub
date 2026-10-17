import { T } from "@/features/i18n/translated-text"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { CircleAlert, LoaderCircle, Trash2, Users } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import { changeOrganizationMemberRole, listOrganizationMembers, removeOrganizationMember } from "@/features/organizations/api/organizations-api"
import { useOrganizationWorkspace } from "@/features/organizations/hooks/use-organization-workspace"
import type { OrganizationMember, OrganizationRole } from "@/features/organizations/types/organization"
import { isApiError } from "@/lib/errors"
import { useI18n } from "@/features/i18n/i18n-provider"

const selectClass = "h-9 rounded-md border border-input bg-background px-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
function label(value: string) { return value.replace("ORGANIZATION_", "").replaceAll("_", " ").toLowerCase() }
export function OrganizationMembersPage() {
  const { organization, membership } = useOrganizationWorkspace()
  const queryClient = useQueryClient()
  const [removeTarget, setRemoveTarget] = useState<OrganizationMember | null>(null)
  const members = useQuery({ queryKey: ["organizations", organization.id, "members"], queryFn: () => listOrganizationMembers(organization.id) })
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["organizations", organization.id, "members"] })
  const roleUpdate = useMutation({ mutationFn: ({ memberId, role }: { memberId: string; role: OrganizationRole }) => changeOrganizationMemberRole(organization.id, memberId, role), onSuccess: async () => { await refresh(); toast.success(tr("Member role updated.")) } })
  const removal = useMutation({ mutationFn: (memberId: string) => removeOrganizationMember(organization.id, memberId), onSuccess: async () => { setRemoveTarget(null); await refresh(); toast.success(tr("Membership removed.")) } })
  const error = roleUpdate.error ?? removal.error ?? members.error
  const assignableRoles: OrganizationRole[] = membership.role === "ORGANIZATION_OWNER" ? ["ORGANIZATION_ADMIN", "COMPETITION_MANAGER", "STAFF"] : ["COMPETITION_MANAGER", "STAFF"]
  const { formatDate, tr } = useI18n()

  function canManage(target: OrganizationMember) {
    if (target.status !== "ACTIVE" || target.id === membership.id || target.role === "ORGANIZATION_OWNER") return false
    return true
  }

  return <section className="rounded-xl border bg-card/60"><div className="flex flex-col justify-between gap-3 border-b p-6 sm:flex-row sm:items-center"><div><div className="flex items-center gap-2"><Users className="size-5 text-primary" /><h2 className="text-xl font-semibold">{tr("Members")}</h2></div><p className="mt-2 text-sm text-muted-foreground">{tr("Manage active membership roles within the hierarchy enforced by the backend.")}</p></div>{members.data && <Badge>{tr("{{count}} members", { count: members.data.totalElements })}</Badge>}</div>
    {error && <Alert className="m-5 border-destructive/40"><CircleAlert className="mb-2 size-4 text-destructive" /><AlertTitle><T>Member action failed</T></AlertTitle><AlertDescription>{isApiError(error) ? error.message : "Member data could not be updated."}</AlertDescription></Alert>}
    {members.isPending ? <div className="space-y-3 p-6"><Skeleton className="h-14" /><Skeleton className="h-14" /></div> : !members.data?.content.length ? <div className="p-10 text-center text-sm text-muted-foreground">{tr("No membership records were returned.")}</div> : <div className="overflow-x-auto"><table className="w-full text-start text-sm"><thead className="border-b bg-muted/30 text-xs uppercase tracking-wide text-muted-foreground"><tr><th className="px-6 py-3 font-medium">{tr("Member")}</th><th className="px-4 py-3 font-medium">{tr("Role")}</th><th className="px-4 py-3 font-medium">{tr("Status")}</th><th className="px-4 py-3 font-medium">{tr("Joined")}</th><th className="px-6 py-3 text-end font-medium">{tr("Actions")}</th></tr></thead><tbody className="divide-y">{members.data.content.map((member) => <tr key={member.id}><td className="px-6 py-4"><div className="font-medium">{member.name}</div><div className="mt-0.5 text-xs text-muted-foreground">{member.email}</div></td><td className="px-4 py-4">{canManage(member) ? <select aria-label={`${tr("Role")} ${member.name}`} className={selectClass} disabled={roleUpdate.isPending} value={member.role} onChange={(event) => roleUpdate.mutate({ memberId: member.id, role: event.target.value as OrganizationRole })}>{assignableRoles.map((role) => <option key={role} value={role}>{tr(label(role))}</option>)}</select> : <span className="capitalize">{tr(label(member.role))}</span>}</td><td className="px-4 py-4"><Badge className="capitalize">{tr(member.status.toLowerCase())}</Badge></td><td className="px-4 py-4 text-muted-foreground">{formatDate(member.joinedAt)}</td><td className="px-6 py-4 text-end">{canManage(member) && <Button aria-label={`${tr("Remove")} ${member.name}`} size="icon" variant="ghost" onClick={() => setRemoveTarget(member)}><Trash2 className="size-4" /></Button>}</td></tr>)}</tbody></table></div>}
    <Dialog open={!!removeTarget} onOpenChange={(open) => !open && setRemoveTarget(null)}><DialogContent><DialogHeader><DialogTitle><T>Remove organization member?</T></DialogTitle><DialogDescription>{removeTarget ? `${removeTarget.name} — ${organization.name}` : tr("Confirm membership removal.")}</DialogDescription></DialogHeader><DialogFooter><DialogClose asChild><Button variant="outline"><T>Cancel</T></Button></DialogClose><Button variant="destructive" disabled={removal.isPending} onClick={() => removeTarget && removal.mutate(removeTarget.id)}>{removal.isPending ? <LoaderCircle className="size-4 animate-spin" /> : <Trash2 className="size-4" />}{removal.isPending ? "Removing…" : "Remove member"}</Button></DialogFooter></DialogContent></Dialog>
  </section>
}
