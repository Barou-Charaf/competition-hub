import { useQuery } from "@tanstack/react-query"
import { ArrowLeft, Building2, CircleAlert, Clock3, Edit3, ExternalLink } from "lucide-react"
import { Link, useParams } from "react-router-dom"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { getMyApplication } from "@/features/applications/api/applications-api"
import { ApplicationStatusBadge } from "@/features/applications/components/application-status"

function Detail({ label, value }: { label: string; value?: string | null }) {
  return <div><dt className="text-sm text-muted-foreground">{label}</dt><dd className="mt-1 whitespace-pre-wrap font-medium">{value || "—"}</dd></div>
}

export function ApplicationDetailPage() {
  const { id = "" } = useParams()
  const application = useQuery({ queryKey: ["organization-applications", id], queryFn: () => getMyApplication(id), enabled: !!id })
  if (application.isPending) return <div className="space-y-5" role="status"><Skeleton className="h-8 w-64" /><Skeleton className="h-44 w-full" /><Skeleton className="h-64 w-full" /></div>
  if (application.isError || !application.data) return <Alert className="border-destructive/40"><CircleAlert className="mb-2 size-4 text-destructive" /><AlertTitle>Application unavailable</AlertTitle><AlertDescription>It may not exist, or you may not have access to it.</AlertDescription></Alert>
  const value = application.data
  const editable = value.status === "DRAFT" || value.status === "NEEDS_MORE_INFORMATION"
  return <div className="space-y-6">
    <Button asChild size="sm" variant="ghost"><Link to="/applications"><ArrowLeft className="size-4" />Back to applications</Link></Button>
    <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start"><div><div className="flex flex-wrap items-center gap-3"><h1 className="text-3xl font-semibold tracking-tight">{value.proposedName}</h1><ApplicationStatusBadge status={value.status} /></div><p className="mt-2 capitalize text-muted-foreground">{value.organizationType.replaceAll("_", " ").toLowerCase()}</p></div>{editable && <Button asChild><Link to={`/applications/${value.id}/edit`}><Edit3 className="size-4" />{value.status === "NEEDS_MORE_INFORMATION" ? "Make requested changes" : "Continue application"}</Link></Button>}</header>
    {value.status === "NEEDS_MORE_INFORMATION" && <Alert className="border-orange-500/40 bg-orange-500/5"><CircleAlert className="mb-2 size-4 text-orange-500" /><AlertTitle>More information required</AlertTitle><AlertDescription>{value.reviewMessage || "The platform reviewer requested changes. Review your information and resubmit the application."}</AlertDescription></Alert>}
    {value.status === "REJECTED" && <Alert className="border-destructive/40"><CircleAlert className="mb-2 size-4 text-destructive" /><AlertTitle>Application rejected</AlertTitle><AlertDescription>{value.rejectionReason || "The reviewer did not provide an additional reason."}</AlertDescription></Alert>}
    {value.status === "APPROVED" && <Alert className="border-emerald-500/40 bg-emerald-500/5"><Building2 className="mb-2 size-4 text-emerald-500" /><AlertTitle>Organization approved</AlertTitle><AlertDescription>Your organization workspace is ready.</AlertDescription>{value.approvedOrganizationId && <Button asChild className="mt-4" size="sm"><Link to={`/organizations/${value.approvedOrganizationId}`}>Open workspace <ExternalLink className="size-4" /></Link></Button>}</Alert>}
    {value.status === "PENDING_REVIEW" && <Alert className="border-amber-500/40 bg-amber-500/5"><Clock3 className="mb-2 size-4 text-amber-500" /><AlertTitle>Review in progress</AlertTitle><AlertDescription>Your application is locked while a platform administrator reviews it.</AlertDescription></Alert>}
    <section className="rounded-xl border bg-card/60 p-6"><h2 className="text-lg font-semibold">Organization information</h2><dl className="mt-6 grid gap-6 sm:grid-cols-2"><Detail label="Official name" value={value.proposedName} /><Detail label="Registration number" value={value.registrationNumber} /><div className="sm:col-span-2"><Detail label="Description" value={value.description} /></div><Detail label="Official email" value={value.officialEmail} /><Detail label="Phone" value={value.phone} /><Detail label="Address" value={value.address} /><Detail label="City" value={value.city} /><Detail label="Website" value={value.website} /></dl></section>
    <section className="rounded-xl border bg-card/60 p-6"><h2 className="text-lg font-semibold">Verification documents</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">The backend confirms documents during submission, but its current API does not return uploaded-document metadata. Documents uploaded in a previous session cannot be listed here yet.</p></section>
  </div>
}
