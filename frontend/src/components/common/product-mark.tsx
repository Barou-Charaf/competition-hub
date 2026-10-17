import { T } from "@/features/i18n/translated-text"
import { Trophy } from "lucide-react"
import { cn } from "@/lib/utils"

export function ProductMark({ compact = false, className }: { compact?: boolean; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 font-semibold tracking-tight", className)}>
      <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground shadow-[0_0_24px_-8px_var(--primary)]">
        <Trophy aria-hidden="true" className="size-4" />
      </span>
      {!compact && <span><T>Competition Hub</T></span>}
    </span>
  )
}
