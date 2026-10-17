import { T } from "@/features/i18n/translated-text"
import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { CircleAlert, LoaderCircle, MailPlus, Trash2, UserPlus } from "lucide-react"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { createOrganizationInvitation, listOrganizationInvitations, revokeOrganizationInvitation } from "@/features/organizations/api/organizations-api"
import { useOrganizationWorkspace } from "@/features/organizations/hooks/use-organization-workspace"
import type { OrganizationInvitation, OrganizationRole } from "@/features/organizations/types/organization"
import { mapServerFieldErrors } from "@/features/auth/components/form-errors"
import { isApiError } from "@/lib/errors"
import { useI18n } from "@/features/i18n/i18n-provider"

const schema = z.object({ email: z.string().trim().email("Enter a valid email address.").max(320), targetRole: z.enum(["ORGANIZATION_ADMIN", "COMPETITION_MANAGER", "STAFF"]) })
type Values = z.infer<typeof schema>
const selectClass = "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
function label(value: string) { return value.replace("ORGANIZATION_", "").replaceAll("_", " ").toLowerCase() }
export function OrganizationInvitationsPage() {
  const { organization, membership } = useOrganizationWorkspace()
  const queryClient = useQueryClient()
  const [inviteOpen, setInviteOpen] = useState(false)
  const [revokeTarget, setRevokeTarget] = useState<OrganizationInvitation | null>(null)
  const invitations = useQuery({ queryKey: ["organizations", organization.id, "invitations"], queryFn: () => listOrganizationInvitations(organization.id) })
  const roles: Exclude<OrganizationRole, "ORGANIZATION_OWNER">[] = membership.role === "ORGANIZATION_OWNER" ? ["ORGANIZATION_ADMIN", "COMPETITION_MANAGER", "STAFF"] : ["COMPETITION_MANAGER", "STAFF"]
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { email: "", targetRole: roles[0] } })
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["organizations", organization.id, "invitations"] })
  const create = useMutation({ mutationFn: (values: Values) => createOrganizationInvitation(organization.id, values.email, values.targetRole), onSuccess: async () => { setInviteOpen(false); form.reset({ email: "", targetRole: roles[0] }); await refresh(); toast.success(tr("Invitation created and queued for email delivery.")) } })
  const revoke = useMutation({ mutationFn: (id: string) => revokeOrganizationInvitation(organization.id, id), onSuccess: async () => { setRevokeTarget(null); await refresh(); toast.success(tr("Invitation revoked.")) } })
  const requestError = create.error ?? revoke.error ?? invitations.error
  const submit = form.handleSubmit(async (values) => { try { await create.mutateAsync(values) } catch (error) { mapServerFieldErrors(error, form.setError) } })
  const { formatDate, tr } = useI18n()

  return <section className="rounded-xl border bg-card/60"><div className="flex flex-col justify-between gap-4 border-b p-6 sm:flex-row sm:items-center"><div><div className="flex items-center gap-2"><UserPlus className="size-5 text-primary" /><h2 className="text-xl font-semibold">{tr("Invitations")}</h2></div><p className="mt-2 text-sm text-muted-foreground">{tr("Invite verified users by email without granting owner privileges.")}</p></div><Dialog open={inviteOpen} onOpenChange={setInviteOpen}><DialogTrigger asChild><Button><MailPlus className="size-4" /><T>Invite member</T></Button></DialogTrigger><DialogContent><DialogHeader><DialogTitle><T>Invite a member</T></DialogTitle><DialogDescription><T>The invitation is email-bound and expires according to the server policy. Acceptance creates the membership.</T></DialogDescription></DialogHeader><form onSubmit={submit}><div className="mt-6 space-y-5"><Field label="Email" htmlFor="invite-email" error={form.formState.errors.email?.message}><Input id="invite-email" type="email" {...form.register("email")} /></Field><Field label="Organization role" htmlFor="invite-role" error={form.formState.errors.targetRole?.message}><select className={selectClass} id="invite-role" {...form.register("targetRole")}>{roles.map((role) => <option key={role} value={role}>{tr(label(role))}</option>)}</select></Field></div><DialogFooter><DialogClose asChild><Button type="button" variant="outline"><T>Cancel</T></Button></DialogClose><Button disabled={create.isPending} type="submit">{create.isPending ? <LoaderCircle className="size-4 animate-spin" /> : <MailPlus className="size-4" />}{create.isPending ? "Sending…" : "Send invitation"}</Button></DialogFooter></form></DialogContent></Dialog></div>
    {requestError && <Alert className="m-5 border-destructive/40"><CircleAlert className="mb-2 size-4 text-destructive" /><AlertTitle><T>Invitation action failed</T></AlertTitle><AlertDescription>{isApiError(requestError) ? requestError.message : "Invitation data could not be updated."}</AlertDescription></Alert>}
    {invitations.isPending ? <div className="space-y-3 p-6"><Skeleton className="h-14" /><Skeleton className="h-14" /></div> : !invitations.data?.content.length ? <div className="p-10 text-center"><MailPlus className="mx-auto size-8 text-muted-foreground" /><p className="mt-3 font-medium">{tr("No invitations yet")}</p><p className="mt-1 text-sm text-muted-foreground">{tr("Invite staff or competition managers when you are ready.")}</p></div> : <div className="overflow-x-auto"><table className="w-full text-start text-sm"><thead className="border-b bg-muted/30 text-xs uppercase tracking-wide text-muted-foreground"><tr><th className="px-6 py-3 font-medium">{tr("Email")}</th><th className="px-4 py-3 font-medium">{tr("Role")}</th><th className="px-4 py-3 font-medium">{tr("Status")}</th><th className="px-4 py-3 font-medium">{tr("Expires")}</th><th className="px-6 py-3 text-end font-medium">{tr("Action")}</th></tr></thead><tbody className="divide-y">{invitations.data.content.map((invitation) => <tr key={invitation.id}><td className="px-6 py-4 font-medium">{invitation.email}</td><td className="px-4 py-4 capitalize">{tr(label(invitation.targetRole))}</td><td className="px-4 py-4"><Badge className="capitalize">{tr(invitation.status.toLowerCase())}</Badge></td><td className="px-4 py-4 text-muted-foreground">{formatDate(invitation.expiresAt, { dateStyle: "medium", timeStyle: "short" })}</td><td className="px-6 py-4 text-end">{invitation.status === "PENDING" && <Button aria-label={`${tr("Revoke invitation")} ${invitation.email}`} size="icon" variant="ghost" onClick={() => setRevokeTarget(invitation)}><Trash2 className="size-4" /></Button>}</td></tr>)}</tbody></table></div>}
    <Dialog open={!!revokeTarget} onOpenChange={(open) => !open && setRevokeTarget(null)}><DialogContent><DialogHeader><DialogTitle><T>Revoke invitation?</T></DialogTitle><DialogDescription>{revokeTarget ? `The pending invitation for ${revokeTarget.email} will no longer be usable.` : "Confirm invitation revocation."}</DialogDescription></DialogHeader><DialogFooter><DialogClose asChild><Button variant="outline"><T>Cancel</T></Button></DialogClose><Button variant="destructive" disabled={revoke.isPending} onClick={() => revokeTarget && revoke.mutate(revokeTarget.id)}>{revoke.isPending ? <LoaderCircle className="size-4 animate-spin" /> : <Trash2 className="size-4" />}{revoke.isPending ? "Revoking…" : "Revoke invitation"}</Button></DialogFooter></DialogContent></Dialog>
  </section>
}
