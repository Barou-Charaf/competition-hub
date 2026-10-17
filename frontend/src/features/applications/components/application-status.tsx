import { Badge } from "@/components/ui/badge"
import type { ApplicationStatus } from "@/features/applications/types/application"
import { cn } from "@/lib/utils"
import { useI18n } from "@/features/i18n/i18n-provider"

const applicationStatusLabel: Record<ApplicationStatus, string> = {
  DRAFT: "Draft",
  PENDING_REVIEW: "Pending review",
  NEEDS_MORE_INFORMATION: "More information required",
  APPROVED: "Approved",
  REJECTED: "Rejected",
}

const colors: Record<ApplicationStatus, string> = {
  DRAFT: "border-slate-500/30 bg-slate-500/10 text-slate-500",
  PENDING_REVIEW: "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400",
  NEEDS_MORE_INFORMATION: "border-orange-500/30 bg-orange-500/10 text-orange-600 dark:text-orange-400",
  APPROVED: "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  REJECTED: "border-destructive/30 bg-destructive/10 text-destructive",
}

export function ApplicationStatusBadge({ status }: { status: ApplicationStatus }) {
  const { tr } = useI18n()
  return <Badge className={cn(colors[status])}>{tr(applicationStatusLabel[status])}</Badge>
}
