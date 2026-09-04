import { Badge } from "@/components/ui/badge"
import type { ParticipantStatus } from "@/features/participants/types/participant"
import { cn } from "@/lib/utils"

const labels: Record<ParticipantStatus, string> = { PENDING: "Pending review", APPROVED: "Approved", REJECTED: "Rejected", WITHDRAWN: "Withdrawn" }

export function ParticipantStatusBadge({ status }: { status: ParticipantStatus }) {
  return <Badge className={cn(status === "APPROVED" && "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400", status === "REJECTED" && "border-destructive/40 bg-destructive/10 text-destructive")}>{labels[status]}</Badge>
}
