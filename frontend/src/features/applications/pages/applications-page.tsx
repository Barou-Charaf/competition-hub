import { T } from "@/features/i18n/translated-text"
import { useQuery } from "@tanstack/react-query"
import { ArrowRight, Building2, CircleAlert, ClipboardList, Plus } from "lucide-react"
import { Link } from "react-router-dom"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { listMyApplications } from "@/features/applications/api/applications-api"
import { ApplicationStatusBadge } from "@/features/applications/components/application-status"
import type { OrganizationApplication } from "@/features/applications/types/application"
import { useI18n } from "@/features/i18n/i18n-provider"

function actionLabel(application: OrganizationApplication) {
  if (application.status === "DRAFT") return "Continue application"
  if (application.status === "NEEDS_MORE_INFORMATION") return "Review requested changes"
  if (application.status === "APPROVED") return "Open organization"
  if (application.status === "REJECTED") return "View decision"
  return "View status"
}

export function ApplicationsPage() {
  const { formatDate, tr } = useI18n()
  const applications = useQuery({ queryKey: ["organization-applications", "mine", { size: 50 }], queryFn: () => listMyApplications(50) })
  return <div className="space-y-7">
    <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><p className="text-sm font-medium text-primary">{tr("Organization verification")}</p><h1 className="mt-1 text-3xl font-semibold tracking-tight">{tr("My applications")}</h1><p className="mt-2 text-muted-foreground">{tr("Create an organization through the platform's review and approval process.")}</p></div><Button asChild><Link to="/applications/new"><Plus className="size-4" /><T>Start application</T></Link></Button></header>
    {applications.isPending && <div className="grid gap-4 md:grid-cols-2" role="status" aria-label="Loading applications">{[0, 1, 2].map((item) => <div className="space-y-4 rounded-xl border p-6" key={item}><Skeleton className="h-5 w-1/2" /><Skeleton className="h-4 w-1/3" /><Skeleton className="h-10 w-full" /></div>)}</div>}
    {applications.isError && <Alert className="border-destructive/40"><CircleAlert className="mb-2 size-4 text-destructive" /><AlertTitle><T>Applications could not be loaded</T></AlertTitle><AlertDescription><T>Refresh the page to try again.</T></AlertDescription></Alert>}
    {applications.data?.content.length === 0 && <div className="rounded-xl border border-dashed bg-card/40 px-6 py-16 text-center"><ClipboardList className="mx-auto size-10 text-muted-foreground" /><h2 className="mt-5 text-xl font-semibold">{tr("You haven't submitted an organization application.")}</h2><p className="mx-auto mt-2 max-w-md text-muted-foreground">{tr("Start with your organization details, upload verification documents, and submit when everything is ready.")}</p><Button asChild className="mt-6"><Link to="/applications/new"><T>Start application</T></Link></Button></div>}
    {!!applications.data?.content.length && <div className="grid gap-4 md:grid-cols-2">{applications.data.content.map((application) => {
      const destination = application.status === "APPROVED" && application.approvedOrganizationId ? `/organizations/${application.approvedOrganizationId}` : `/applications/${application.id}`
      return <article className="rounded-xl border bg-card/60 p-5 shadow-sm" key={application.id}><div className="flex items-start gap-4"><span className="grid size-11 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary"><Building2 className="size-5" /></span><div className="min-w-0 flex-1"><div className="flex flex-wrap items-start justify-between gap-2"><h2 className="truncate font-semibold">{application.proposedName}</h2><ApplicationStatusBadge status={application.status} /></div><p className="mt-1 text-sm capitalize text-muted-foreground">{tr(application.organizationType.replaceAll("_", " ").toLowerCase())}</p></div></div><dl className="mt-5 grid grid-cols-2 gap-3 border-y py-4 text-sm"><div><dt className="text-muted-foreground">{tr("Submitted")}</dt><dd className="mt-1 font-medium">{application.submittedAt ? formatDate(application.submittedAt) : tr("Not submitted")}</dd></div><div><dt className="text-muted-foreground">{tr("City")}</dt><dd className="mt-1 font-medium">{application.city}</dd></div></dl><Button asChild className="mt-4 w-full" variant="outline"><Link to={destination}>{tr(actionLabel(application))} <ArrowRight className="size-4 rtl:rotate-180" /></Link></Button></article>
    })}</div>}
  </div>
}
