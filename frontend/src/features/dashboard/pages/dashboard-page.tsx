import { useQuery } from "@tanstack/react-query"
import { ArrowRight, Bell, Building2, CircleAlert, ClipboardList, Plus } from "lucide-react"
import { Link } from "react-router-dom"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { listMyApplications } from "@/features/applications/api/applications-api"
import type { ApplicationStatus } from "@/features/applications/types/application"
import { useAuth } from "@/features/auth/components/auth-provider"
import { listNotifications } from "@/features/notifications/api/notifications-api"
import { listMyOrganizations } from "@/features/organizations/api/organizations-api"

const statusLabel: Record<ApplicationStatus, string> = {
  DRAFT: "Draft",
  PENDING_REVIEW: "Pending review",
  NEEDS_MORE_INFORMATION: "More information needed",
  APPROVED: "Approved",
  REJECTED: "Rejected",
}

function formatDate(value: string | null) {
  if (!value) return "Not submitted"
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(value))
}

function Panel({ title, action, children }: { title: string; action: React.ReactNode; children: React.ReactNode }) {
  return <section className="rounded-xl border bg-card/60 p-5 shadow-sm sm:p-6"><div className="mb-5 flex items-center justify-between gap-4"><h2 className="font-semibold">{title}</h2>{action}</div>{children}</section>
}

function LoadingRows() {
  return <div className="space-y-3" role="status" aria-label="Loading dashboard data">{[0, 1].map((item) => <div className="space-y-2 rounded-lg border p-4" key={item}><Skeleton className="h-4 w-2/5" /><Skeleton className="h-3 w-3/4" /></div>)}</div>
}

export function DashboardPage() {
  const { user } = useAuth()
  const organizations = useQuery({ queryKey: ["organizations", "mine", { size: 3 }], queryFn: () => listMyOrganizations(3) })
  const applications = useQuery({ queryKey: ["organization-applications", "mine", { size: 3 }], queryFn: () => listMyApplications(3) })
  const notifications = useQuery({ queryKey: ["notifications", "dashboard", { size: 4 }], queryFn: () => listNotifications(0, 4) })
  const hasError = organizations.isError || applications.isError || notifications.isError

  return <div className="space-y-7">
    <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
      <div><p className="text-sm font-medium text-primary">Your workspace</p><h1 className="mt-1 text-3xl font-semibold tracking-tight">Welcome, {user?.name}</h1><p className="mt-2 text-muted-foreground">Manage your organizations and follow every application from one place.</p></div>
      <Button asChild><Link to="/applications/new"><Plus className="size-4" />Apply for an organization</Link></Button>
    </header>

    {hasError && <Alert className="border-destructive/40"><CircleAlert className="mb-2 size-4 text-destructive" /><AlertTitle>Some dashboard data could not be loaded</AlertTitle><AlertDescription>Refresh the page to try again. Your account and existing data are safe.</AlertDescription></Alert>}

    <div className="grid gap-4 sm:grid-cols-3">
      {[
        { label: "My organizations", value: organizations.data?.totalElements, icon: Building2 },
        { label: "My applications", value: applications.data?.totalElements, icon: ClipboardList },
        { label: "Recent notifications", value: notifications.data?.totalElements, icon: Bell },
      ].map(({ label, value, icon: Icon }) => <div className="rounded-xl border bg-card/60 p-5" key={label}><div className="flex items-center justify-between"><p className="text-sm text-muted-foreground">{label}</p><Icon className="size-4 text-primary" /></div>{value == null ? <Skeleton className="mt-4 h-8 w-12" /> : <p className="mt-3 text-3xl font-semibold">{value}</p>}</div>)}
    </div>

    <div className="grid gap-6 xl:grid-cols-2">
      <Panel title="My organizations" action={<Button asChild size="sm" variant="ghost"><Link to="/organizations">View all <ArrowRight className="size-3.5" /></Link></Button>}>
        {organizations.isPending ? <LoadingRows /> : organizations.data?.content.length ? <div className="space-y-3">{organizations.data.content.map((workspace) => <Link className="flex items-center gap-3 rounded-lg border p-4 transition-colors hover:bg-accent" key={workspace.organization.id} to={`/organizations/${workspace.organization.id}`}><span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary"><Building2 className="size-5" /></span><span className="min-w-0"><span className="block truncate font-medium">{workspace.organization.name}</span><span className="block truncate text-sm text-muted-foreground">{workspace.organization.city} · {workspace.membership.role.replace("ORGANIZATION_", "").replaceAll("_", " ").toLowerCase()}</span></span><Badge className="ml-auto">Open workspace</Badge></Link>)}</div> : <div className="rounded-lg border border-dashed p-6 text-center"><Building2 className="mx-auto size-7 text-muted-foreground" /><p className="mt-3 font-medium">You don&apos;t belong to an organization yet.</p><p className="mt-1 text-sm text-muted-foreground">Submit a verified application to create one.</p><Button asChild className="mt-4" size="sm"><Link to="/applications/new">Apply for an organization</Link></Button></div>}
      </Panel>

      <Panel title="My organization applications" action={<Button asChild size="sm" variant="ghost"><Link to="/applications">View all <ArrowRight className="size-3.5" /></Link></Button>}>
        {applications.isPending ? <LoadingRows /> : applications.data?.content.length ? <div className="space-y-3">{applications.data.content.map((application) => <Link className="block rounded-lg border p-4 transition-colors hover:bg-accent" key={application.id} to={`/applications/${application.id}`}><div className="flex items-start justify-between gap-3"><span className="font-medium">{application.proposedName}</span><Badge>{statusLabel[application.status]}</Badge></div><p className="mt-2 text-sm text-muted-foreground">{formatDate(application.submittedAt)}</p></Link>)}</div> : <div className="rounded-lg border border-dashed p-6 text-center"><ClipboardList className="mx-auto size-7 text-muted-foreground" /><p className="mt-3 font-medium">You haven&apos;t submitted an organization application.</p><p className="mt-1 text-sm text-muted-foreground">Start a draft and complete it at your pace.</p><Button asChild className="mt-4" size="sm"><Link to="/applications/new">Start application</Link></Button></div>}
      </Panel>
    </div>

    <Panel title="Notifications" action={<Button asChild size="sm" variant="ghost"><Link to="/notifications">View all <ArrowRight className="size-3.5" /></Link></Button>}>
      {notifications.isPending ? <LoadingRows /> : notifications.data?.content.length ? <div className="divide-y">{notifications.data.content.map((notification) => <div className="flex gap-3 py-4 first:pt-0 last:pb-0" key={notification.id}><span className={`mt-1 size-2 shrink-0 rounded-full ${notification.read ? "bg-muted-foreground/35" : "bg-primary"}`} aria-label={notification.read ? "Read" : "Unread"} /><div><p className="font-medium">{notification.title}</p><p className="mt-1 text-sm text-muted-foreground">{notification.message}</p><p className="mt-2 text-xs text-muted-foreground">{formatDate(notification.createdAt)}</p></div></div>)}</div> : <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">You&apos;re all caught up. New account and application updates will appear here.</div>}
    </Panel>
  </div>
}
