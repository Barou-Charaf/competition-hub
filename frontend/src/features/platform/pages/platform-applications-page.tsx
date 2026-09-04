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
  return <div className="space-y-7"><header><p className="text-sm font-medium text-primary">Platform administration</p><h1 className="mt-1 text-3xl font-semibold tracking-tight">Application review queue</h1><p className="mt-2 text-muted-foreground">Review submitted organization identities and record every decision.</p></header><div className="flex flex-wrap gap-2" aria-label="Filter applications">{statuses.map((item) => <Button key={item} size="sm" variant={(status ?? "ALL") === item ? "default" : "outline"} onClick={() => setSearchParams(item === "ALL" ? {} : { status: item })}>{item === "ALL" ? "All" : item.replaceAll("_", " ").toLowerCase()}</Button>)}</div>
    {applications.isPending && <div className="space-y-3" role="status">{[0, 1, 2].map((item) => <Skeleton className="h-24 w-full" key={item} />)}</div>}
    {applications.isError && <Alert className="border-destructive/40"><CircleAlert className="mb-2 size-4 text-destructive" /><AlertTitle>Review queue unavailable</AlertTitle><AlertDescription>Refresh the page to try again.</AlertDescription></Alert>}
    {applications.data?.content.length === 0 && <div className="rounded-xl border border-dashed p-14 text-center"><ClipboardCheck className="mx-auto size-9 text-muted-foreground" /><h2 className="mt-4 font-semibold">No matching applications</h2><p className="mt-1 text-sm text-muted-foreground">Change the status filter or return later.</p></div>}
    {!!applications.data?.content.length && <div className="overflow-hidden rounded-xl border bg-card/60"><div className="hidden grid-cols-[1.5fr_1fr_1fr_auto] gap-4 border-b bg-muted/40 px-5 py-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground md:grid"><span>Organization</span><span>Submitted</span><span>Status</span><span /></div>{applications.data.content.map((application) => <article className="grid gap-3 border-b p-5 last:border-0 md:grid-cols-[1.5fr_1fr_1fr_auto] md:items-center" key={application.id}><div><p className="font-medium">{application.proposedName}</p><p className="mt-1 text-sm capitalize text-muted-foreground">{application.city} · {application.organizationType.replaceAll("_", " ").toLowerCase()}</p></div><p className="text-sm text-muted-foreground">{application.submittedAt ? new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(application.submittedAt)) : "Not submitted"}</p><div><ApplicationStatusBadge status={application.status} /></div><Button asChild size="sm" variant="outline"><Link to={`/platform/applications/${application.id}`}>Review <ArrowRight className="size-4" /></Link></Button></article>)}</div>}
  </div>
}
