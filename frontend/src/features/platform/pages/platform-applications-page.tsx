import { DateText, EnumText, T } from "@/features/i18n/translated-text"
import { useQuery } from "@tanstack/react-query"
import { ArrowRight, CircleAlert, ClipboardCheck } from "lucide-react"
import { Link, useSearchParams } from "react-router-dom"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { ApplicationStatusBadge } from "@/features/applications/components/application-status"
import type { ApplicationStatus } from "@/features/applications/types/application"
import { listPlatformApplications } from "@/features/platform/api/platform-api"

const statuses: (ApplicationStatus | "ALL")[] = ["ALL", "PENDING_REVIEW", "NEEDS_MORE_INFORMATION", "DRAFT", "APPROVED", "REJECTED"]

export function PlatformApplicationsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const requested = searchParams.get("status") as ApplicationStatus | null
  const status = statuses.includes(requested as ApplicationStatus) ? requested ?? undefined : undefined
  const applications = useQuery({ queryKey: ["platform", "applications", status ?? "all", { size: 50 }], queryFn: () => listPlatformApplications(status, 50) })
  return <div className="space-y-7"><header><p className="text-sm font-medium text-primary"><T>Platform administration</T></p><h1 className="mt-1 text-3xl font-semibold tracking-tight"><T>Application review queue</T></h1><p className="mt-2 text-muted-foreground"><T>Review submitted organization identities and record every decision.</T></p></header><div className="flex flex-wrap gap-2" aria-label="Filter applications">{statuses.map((item) => <Button key={item} size="sm" variant={(status ?? "ALL") === item ? "default" : "outline"} onClick={() => setSearchParams(item === "ALL" ? {} : { status: item })}><EnumText value={item} /></Button>)}</div>
    {applications.isPending && <div className="space-y-3" role="status">{[0, 1, 2].map((item) => <Skeleton className="h-24 w-full" key={item} />)}</div>}
    {applications.isError && <Alert className="border-destructive/40"><CircleAlert className="mb-2 size-4 text-destructive" /><AlertTitle><T>Review queue unavailable</T></AlertTitle><AlertDescription><T>Refresh the page to try again.</T></AlertDescription></Alert>}
    {applications.data?.content.length === 0 && <div className="rounded-xl border border-dashed p-14 text-center"><ClipboardCheck className="mx-auto size-9 text-muted-foreground" /><h2 className="mt-4 font-semibold"><T>No matching applications</T></h2><p className="mt-1 text-sm text-muted-foreground"><T>Change the status filter or return later.</T></p></div>}
    {!!applications.data?.content.length && <div className="overflow-hidden rounded-xl border bg-card/60"><div className="hidden grid-cols-[1.5fr_1fr_1fr_auto] gap-4 border-b bg-muted/40 px-5 py-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground md:grid"><span><T>Organization</T></span><span><T>Submitted</T></span><span><T>Status</T></span><span /></div>{applications.data.content.map((application) => <article className="grid gap-3 border-b p-5 last:border-0 md:grid-cols-[1.5fr_1fr_1fr_auto] md:items-center" key={application.id}><div><p className="font-medium">{application.proposedName}</p><p className="mt-1 text-sm capitalize text-muted-foreground">{application.city} · <EnumText value={application.organizationType} /></p></div><p className="text-sm text-muted-foreground">{application.submittedAt ? <DateText value={application.submittedAt} /> : <T>Not submitted</T>}</p><div><ApplicationStatusBadge status={application.status} /></div><Button asChild size="sm" variant="outline"><Link to={`/platform/applications/${application.id}`}><T>Review</T><ArrowRight className="size-4" /></Link></Button></article>)}</div>}
  </div>
}
