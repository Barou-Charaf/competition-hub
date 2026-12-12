import { Medal } from "lucide-react"
import { T } from "@/features/i18n/translated-text"
import { useI18n } from "@/features/i18n/i18n-provider"
import type { Standing } from "@/features/sports/types/sports"
import { cn } from "@/lib/utils"

const initials = (name: string) => name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("")

const podiumStyles = [
  "border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300",
  "border-slate-300 bg-slate-50 text-slate-600 dark:border-slate-400/30 dark:bg-slate-400/10 dark:text-slate-300",
  "border-orange-300 bg-orange-50 text-orange-700 dark:border-orange-500/30 dark:bg-orange-500/10 dark:text-orange-300",
]

function Position({ index }: { index: number }) {
  const { formatNumber } = useI18n()
  const position = index + 1

  return <span
    aria-label={`Position ${position}`}
    className={cn("inline-flex size-8 items-center justify-center rounded-full border text-xs font-semibold", position <= 3 ? podiumStyles[index] : "border-border bg-background text-muted-foreground")}
  >
    {position <= 3 ? <Medal className="size-4" /> : formatNumber(position)}
  </span>
}

export function PublicStandingsTable({ rows, showPositions }: { rows: Standing[]; showPositions: boolean }) {
  const { formatNumber, tr } = useI18n()

  return <div className="overflow-hidden rounded-xl border bg-background/60">
    <div className="overflow-x-auto">
      <table className="w-full min-w-[42.5rem] text-sm" aria-label={tr("Standings")}>
        <thead className="border-b bg-muted/30 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          <tr>
            {showPositions && <th className="w-20 px-5 py-3 text-start">#</th>}
            <th className="px-5 py-3 text-start"><T>Participant</T></th>
            <th className="px-5 py-3 text-center"><T>Played</T></th>
            <th className="px-5 py-3 text-center"><T>W-D-L</T></th>
            <th className="px-5 py-3 text-end"><T>Points</T></th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {rows.map((row, index) => <tr className="transition-colors hover:bg-muted/20" key={row.participantId}>
            {showPositions && <td className="px-5 py-3"><Position index={index} /></td>}
            <td className="px-5 py-3">
              <div className="flex items-center gap-3">
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">{initials(row.displayName)}</span>
                <span className="font-medium">{row.displayName}</span>
              </div>
            </td>
            <td className="px-5 py-3 text-center tabular-nums">{formatNumber(row.played)}</td>
            <td className="px-5 py-3 text-center"><span className="inline-flex rounded-full bg-muted px-3 py-1 text-xs font-medium tabular-nums text-muted-foreground">{formatNumber(row.won)} · {formatNumber(row.drawn)} · {formatNumber(row.lost)}</span></td>
            <td className="px-5 py-3 text-end"><span className="inline-flex min-w-10 justify-center rounded-full bg-primary px-3 py-1 text-xs font-semibold tabular-nums text-primary-foreground">{formatNumber(row.points)}</span></td>
          </tr>)}
        </tbody>
      </table>
    </div>
    <div className="flex items-center justify-between gap-4 border-t bg-muted/10 px-5 py-3 text-xs text-muted-foreground">
      <span><T>W-D-L</T></span>
      <span><T>Standings</T> · {formatNumber(rows.length)} <T>Participants</T></span>
    </div>
  </div>
}
