import { Badge } from "@/components/ui/badge"
import type { CompetitionStatus } from "@/features/competitions/types/competition"
import { cn } from "@/lib/utils"
import { useI18n } from "@/features/i18n/i18n-provider"

const labels: Record<CompetitionStatus, string> = {
  DRAFT: "Draft",
  REGISTRATION_OPEN: "Registration open",
  REGISTRATION_CLOSED: "Registration closed",
  SCHEDULING: "Scheduling",
  SCHEDULE_PUBLISHED: "Schedule published",
  IN_PROGRESS: "In progress",
  FINISHED: "Finished",
  CANCELLED: "Cancelled",
}

export function CompetitionStatusBadge({ status }: { status: CompetitionStatus }) {
  const { tr } = useI18n()
  return <Badge className={cn(status === "CANCELLED" && "border-destructive/40 bg-destructive/10 text-destructive", status === "REGISTRATION_OPEN" && "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400")}>{tr(labels[status])}</Badge>
}
