import { T } from "@/features/i18n/translated-text"
import { useI18n } from "@/features/i18n/i18n-provider"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ArrowLeft, CheckCircle2, CircleAlert, Download, FileLock2, Image, LoaderCircle, Mail, MapPin, MessageSquareMore, Phone, XCircle as XCircle2 } from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { toast } from "sonner"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { ApplicationStatusBadge } from "@/features/applications/components/application-status"
import { approveApplication, downloadPlatformApplicationDocument, getPlatformApplication, getPlatformApplicationLogo, getPlatformApplicationLogoContent, listPlatformApplicationDocuments, rejectApplication, requestApplicationInformation } from "@/features/platform/api/platform-api"
import { PlatformActionDialog } from "@/features/platform/components/platform-action-dialog"
import { isApiError } from "@/lib/errors"

type ReviewAction = "approve" | "request" | "reject" | null

function Detail({ label, value }: { label: string; value?: string | null }) { const { tr } = useI18n(); return <div><dt className="text-sm text-muted-foreground">{tr(label)}</dt><dd className="mt-1 whitespace-pre-wrap font-medium">{value || "—"}</dd></div> }

function ReviewerLogo({ applicationId, updatedAt }: { applicationId: string; updatedAt: string }) {
  const { tr } = useI18n()
  const content = useQuery({ queryKey: ["platform", "applications", applicationId, "logo-content", updatedAt], queryFn: () => getPlatformApplicationLogoContent(applicationId) })
  const url = useMemo(() => content.data ? URL.createObjectURL(content.data) : null, [content.data])
  useEffect(() => () => { if (url) URL.revokeObjectURL(url) }, [url])
  return <div className="mt-4 grid aspect-video place-items-center overflow-hidden rounded-lg border bg-muted/20">{url ? <img alt={tr("Organization logo")} className="h-full w-full object-contain" src={url} /> : <LoaderCircle className="size-5 animate-spin" />}</div>
}

function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob); const anchor = document.createElement("a")
  anchor.href = url; anchor.download = filename; anchor.click(); URL.revokeObjectURL(url)
}

export function PlatformApplicationReviewPage() {
  const { tr } = useI18n()
  const { id = "" } = useParams()
  const queryClient = useQueryClient()
  const [action, setAction] = useState<ReviewAction>(null)
  const application = useQuery({ queryKey: ["platform", "applications", id], queryFn: () => getPlatformApplication(id), enabled: !!id })
  const documents = useQuery({ queryKey: ["platform", "applications", id, "documents"], queryFn: () => listPlatformApplicationDocuments(id), enabled: !!id })
  const logo = useQuery({ queryKey: ["platform", "applications", id, "logo"], queryFn: () => getPlatformApplicationLogo(id), enabled: !!id })
  const transition = useMutation({ mutationFn: async ({ action, reason }: { action: Exclude<ReviewAction, null>; reason: string }) => {
    if (action === "approve") return (await approveApplication(id)).application
    if (action === "request") return requestApplicationInformation(id, reason)
    return rejectApplication(id, reason)
  }, onSuccess: async (updated) => {
    queryClient.setQueryData(["platform", "applications", id], updated)
    await queryClient.invalidateQueries({ queryKey: ["platform", "applications"] })
    await queryClient.invalidateQueries({ queryKey: ["platform", "organizations"] })
    setAction(null); toast.success(tr(updated.status === "APPROVED" ? "Organization approved and created." : "Review decision recorded."))
  } })
  if (application.isPending) return <div className="space-y-5"><Skeleton className="h-8 w-72" /><Skeleton className="h-44 w-full" /><Skeleton className="h-72 w-full" /></div>
  if (application.isError || !application.data) return <Alert className="border-destructive/40"><CircleAlert className="mb-2 size-4 text-destructive" /><AlertTitle><T>Application unavailable</T></AlertTitle><AlertDescription><T>It may not exist or your account may not have platform-admin access.</T></AlertDescription></Alert>
  const value = application.data
  const pending = value.status === "PENDING_REVIEW"
  const error = transition.error ? (isApiError(transition.error) ? tr(transition.error.message) : tr("The review action could not be completed.")) : null
  return <div className="space-y-6"><Button asChild size="sm" variant="ghost"><Link to="/platform/applications"><ArrowLeft className="size-4" /><T>Back to review queue</T></Link></Button><header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start"><div><p className="text-sm font-medium text-primary"><T>Application review</T></p><div className="mt-2 flex flex-wrap items-center gap-3"><h1 className="text-3xl font-semibold tracking-tight">{value.proposedName}</h1><ApplicationStatusBadge status={value.status} /></div><p className="mt-2 text-sm text-muted-foreground"><T>Applicant</T><span className="font-medium text-foreground">{value.applicantName ?? tr("Unknown user")}</span>{value.applicantEmail && <span> · {value.applicantEmail}</span>}</p></div>{pending && <div className="flex flex-wrap gap-2"><Button variant="outline" onClick={() => setAction("request")}><MessageSquareMore className="size-4" /><T>Request information</T></Button><Button variant="destructive" onClick={() => setAction("reject")}><XCircle2 className="size-4" /><T>Reject</T></Button><Button onClick={() => setAction("approve")}><CheckCircle2 className="size-4" /><T>Approve</T></Button></div>}</header>
    {error && <Alert className="border-destructive/40"><CircleAlert className="mb-2 size-4 text-destructive" /><AlertTitle><T>Review action failed</T></AlertTitle><AlertDescription>{error}</AlertDescription></Alert>}
    {!pending && <Alert><AlertTitle><T>This application is no longer pending</T></AlertTitle><AlertDescription><T>Review actions are disabled because a decision has already changed its state.</T></AlertDescription></Alert>}
    <div className="grid gap-6 xl:grid-cols-[1.4fr_0.6fr]"><section className="rounded-xl border bg-card/60 p-6"><h2 className="text-lg font-semibold"><T>Organization information</T></h2><dl className="mt-6 grid gap-6 sm:grid-cols-2"><Detail label="Organization type" value={value.organizationType.replaceAll("_", " ").toLowerCase()} /><Detail label="Registration number" value={value.registrationNumber} /><div className="sm:col-span-2"><Detail label="Description" value={value.description} /></div><Detail label="Official email" value={value.officialEmail} /><Detail label="Phone" value={value.phone} /><Detail label="Address" value={value.address} /><Detail label="City" value={value.city} /><Detail label="Website" value={value.website} /></dl></section><aside className="space-y-5"><section className="rounded-xl border bg-card/60 p-5"><h2 className="font-semibold"><T>Verification contacts</T></h2><div className="mt-4 space-y-3 text-sm"><a className="flex items-center gap-2 hover:text-primary" href={`mailto:${value.officialEmail}`}><Mail className="size-4" />{value.officialEmail}</a><a className="flex items-center gap-2 hover:text-primary" href={`tel:${value.phone}`}><Phone className="size-4" />{value.phone}</a><p className="flex items-start gap-2"><MapPin className="mt-0.5 size-4 shrink-0" />{value.address}, {value.city}</p></div></section><section className="rounded-xl border bg-card/60 p-5"><div className="flex items-center gap-2"><Image className="size-4 text-primary" /><h2 className="font-semibold"><T>Organization logo</T></h2></div>{logo.data ? <><ReviewerLogo applicationId={id} updatedAt={logo.data.uploadedAt} /><p className="mt-2 truncate text-xs text-muted-foreground">{logo.data.originalFilename}</p></> : <p className="mt-3 text-sm text-muted-foreground"><T>No optional logo was provided.</T></p>}</section><section className="rounded-xl border bg-card/60 p-5"><div className="flex items-center gap-2"><FileLock2 className="size-4 text-primary" /><h2 className="font-semibold"><T>Private documents</T></h2></div>{documents.isPending ? <Skeleton className="mt-4 h-16" /> : documents.data?.length ? <ul className="mt-4 space-y-2">{documents.data.map((document) => <li className="rounded-lg border p-3" key={document.id}><p className="truncate text-sm font-medium">{document.originalFilename}</p><p className="mt-1 text-xs text-muted-foreground">{document.documentType.replaceAll("_", " ").toLowerCase()} · {(document.sizeBytes / 1024).toFixed(0)} <T>KB</T></p><Button className="mt-2" size="sm" variant="outline" onClick={async () => { try { saveBlob(await downloadPlatformApplicationDocument(id, document.id), document.originalFilename) } catch { toast.error(tr("Document download failed.")) } }}><Download className="size-4" /><T>Download</T></Button></li>)}</ul> : <p className="mt-3 text-sm text-muted-foreground"><T>No verification documents found.</T></p>}</section></aside></div>
    <PlatformActionDialog open={action === "request"} onOpenChange={(open) => !open && setAction(null)} title="Request more information" description="Return this application to the applicant with a clear description of the required changes." confirmLabel="Send request" pending={transition.isPending} onConfirm={(reason) => transition.mutate({ action: "request", reason })} />
    <PlatformActionDialog open={action === "reject"} onOpenChange={(open) => !open && setAction(null)} title="Reject organization application" description="This decision prevents approval of this application. Provide a clear, professional reason for the applicant." confirmLabel="Reject application" destructive pending={transition.isPending} onConfirm={(reason) => transition.mutate({ action: "reject", reason })} />
    <PlatformActionDialog open={action === "approve"} onOpenChange={(open) => !open && setAction(null)} title="Approve and create organization" description="Approval atomically creates the organization and owner membership. Confirm only after completing verification." confirmLabel="Approve organization" requireReason={false} pending={transition.isPending} onConfirm={() => transition.mutate({ action: "approve", reason: "" })}><Alert className="mt-5 border-amber-500/40"><AlertTitle><T>Final platform action</T></AlertTitle><AlertDescription><T>The backend will create a tenant from this application. This operation cannot be repeated.</T></AlertDescription></Alert></PlatformActionDialog>
  </div>
}
