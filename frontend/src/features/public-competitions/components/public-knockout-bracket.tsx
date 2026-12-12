import { Clock3, MapPin, Trophy } from "lucide-react"
import { useI18n } from "@/features/i18n/i18n-provider"
import type { ScheduleAssignment } from "@/features/scheduling/types/scheduling"
import type { SportMatch } from "@/features/sports/types/sports"
import { cn } from "@/lib/utils"

const CARD_WIDTH = 184
const CARD_HEIGHT = 180
const COLUMN_STEP = 202
const VERTICAL_GAP = 48
const PADDING = 32

interface MatchPosition {
  x: number
  y: number
}

const humanize = (value: string) => value.replaceAll("_", " ").toLowerCase().replace(/^./, (letter) => letter.toUpperCase())

function buildLayout(matches: SportMatch[]) {
  const roundNumbers = [...new Set(matches.map((match) => match.roundNumber))].sort((a, b) => a - b)
  const matchesById = new Map(matches.map((match) => [match.id, match]))
  const finalRound = roundNumbers.at(-1)
  const finalMatch = matches.filter((match) => match.roundNumber === finalRound).sort((a, b) => a.matchNumber - b.matchNumber)[0]
  const positions = new Map<string, MatchPosition>()

  const branchDepth = (matchId: string | null | undefined): number => {
    const match = matchId ? matchesById.get(matchId) : undefined
    if (!match) return 0
    return 1 + Math.max(branchDepth(match.homeSourceMatchId), branchDepth(match.awaySourceMatchId))
  }
  const leafCount = (matchId: string | null | undefined): number => {
    const match = matchId ? matchesById.get(matchId) : undefined
    if (!match) return 1
    if (!match.homeSourceMatchId && !match.awaySourceMatchId) return 1
    return leafCount(match.homeSourceMatchId) + leafCount(match.awaySourceMatchId)
  }

  const maxDepth = Math.max(branchDepth(finalMatch?.homeSourceMatchId), branchDepth(finalMatch?.awaySourceMatchId), 1)
  const maxLeaves = Math.max(leafCount(finalMatch?.homeSourceMatchId), leafCount(finalMatch?.awaySourceMatchId), 1)
  const width = Math.max(1040, PADDING * 2 + CARD_WIDTH + maxDepth * COLUMN_STEP * 2)
  const height = Math.max(540, PADDING * 2 + maxLeaves * CARD_HEIGHT + Math.max(0, maxLeaves - 1) * VERTICAL_GAP)
  const centerX = width / 2

  const placeBranch = (matchId: string | null | undefined, side: -1 | 1, depth: number, top: number, bottom: number) => {
    const match = matchId ? matchesById.get(matchId) : undefined
    if (!match) return
    positions.set(match.id, { x: centerX + side * depth * COLUMN_STEP, y: (top + bottom - CARD_HEIGHT) / 2 })
    if (!match.homeSourceMatchId && !match.awaySourceMatchId) return
    const middle = (top + bottom) / 2
    placeBranch(match.homeSourceMatchId, side, depth + 1, top, middle)
    placeBranch(match.awaySourceMatchId, side, depth + 1, middle, bottom)
  }

  if (finalMatch) {
    positions.set(finalMatch.id, { x: centerX, y: (height - CARD_HEIGHT) / 2 })
    placeBranch(finalMatch.homeSourceMatchId, -1, 1, PADDING, height - PADDING)
    placeBranch(finalMatch.awaySourceMatchId, 1, 1, PADDING, height - PADDING)
  }

  return {
    height,
    positions,
    roundNumbers,
    width,
  }
}

function roundLabel(roundIndex: number, roundCount: number, roundNumber: number, tr: (text: string) => string) {
  if (roundIndex === roundCount - 1) return tr("Final")
  if (roundIndex === roundCount - 2) return tr("Semi-final")
  return `${tr("Round")} ${roundNumber}`
}

function sourceLabel(sourceId: string | null | undefined, matchesById: Map<string, SportMatch>, tr: (text: string) => string, formatNumber: (value: number) => string) {
  const source = sourceId ? matchesById.get(sourceId) : undefined
  return source ? `${tr("Winner of match")} ${formatNumber(source.matchNumber)}` : tr("To be decided")
}

function MatchCard({ assignment, label, match, matchesById, position }: {
  assignment?: ScheduleAssignment
  label: string
  match: SportMatch
  matchesById: Map<string, SportMatch>
  position: MatchPosition
}) {
  const { formatDate, formatNumber, tr } = useI18n()
  const home = match.homeParticipantName ?? sourceLabel(match.homeSourceMatchId, matchesById, tr, formatNumber)
  const away = match.awayParticipantName ?? sourceLabel(match.awaySourceMatchId, matchesById, tr, formatNumber)
  const hasScore = match.homeScore != null && match.awayScore != null

  return <article
    aria-label={`${tr("Match")} ${formatNumber(match.matchNumber)}: ${home} vs ${away}`}
    className={cn("absolute z-10 rounded-xl border bg-card p-3 shadow-sm", label === tr("Final") && "border-primary/40 shadow-md shadow-primary/10")}
    style={{ height: CARD_HEIGHT, left: position.x, top: position.y, transform: "translateX(-50%)", width: CARD_WIDTH }}
  >
    <div className="flex items-center justify-between gap-3 text-[0.6875rem] font-medium uppercase tracking-wide text-muted-foreground">
      <span className="flex items-center gap-1.5">{label === tr("Final") && <Trophy className="size-3.5 text-primary" />}{label}</span>
      <span>{tr("Match")} {formatNumber(match.matchNumber)}</span>
    </div>
    <div className="mt-3 flex min-h-11 items-center justify-between gap-3 rounded-lg bg-muted/45 px-3 py-2.5">
      <p className="min-w-0 flex-1 break-words text-center text-sm font-semibold leading-5" title={`${home} vs ${away}`}>{home} <span className="px-1 text-xs font-normal text-muted-foreground">vs</span> {away}</p>
      {hasScore && <span className="shrink-0 font-bold tabular-nums">{formatNumber(match.homeScore!)}–{formatNumber(match.awayScore!)}</span>}
    </div>
    <div className="mt-3 space-y-1.5 text-xs text-muted-foreground">
      {assignment && <p className="flex items-center gap-1.5"><Clock3 className="size-3.5 text-primary" />{formatDate(assignment.startAt, { dateStyle: "medium", timeStyle: "short" })}</p>}
      {assignment?.resourceName && <p className="flex items-center gap-1.5"><MapPin className="size-3.5 text-primary" /><span className="truncate">{assignment.resourceName}</span></p>}
      {!assignment && <p>{tr(humanize(match.status))}</p>}
    </div>
  </article>
}

export function PublicKnockoutBracket({ assignments, matches }: { assignments: ScheduleAssignment[]; matches: SportMatch[] }) {
  const { tr } = useI18n()
  const layout = buildLayout(matches)
  const matchesById = new Map(matches.map((match) => [match.id, match]))
  const assignmentsByActivity = new Map(assignments.map((assignment) => [assignment.activityId, assignment]))
  const orderedMatches = [...matches].sort((a, b) => b.roundNumber - a.roundNumber || a.matchNumber - b.matchNumber)

  return <div className="mt-5 overflow-x-auto rounded-xl border bg-background/45" aria-label={tr("Knockout bracket")} role="group">
    <div className="relative" style={{ height: layout.height, minWidth: layout.width, width: layout.width }}>
      <svg aria-hidden="true" className="absolute inset-0 size-full text-border" data-testid="bracket-connectors" viewBox={`0 0 ${layout.width} ${layout.height}`}>
        {matches.flatMap((match) => {
          const parent = layout.positions.get(match.id)
          if (!parent) return []
          return [match.homeSourceMatchId, match.awaySourceMatchId].flatMap((sourceId) => {
            const child = sourceId ? layout.positions.get(sourceId) : undefined
            if (!child) return []
            const childIsLeft = child.x < parent.x
            const childEdge = child.x + (childIsLeft ? CARD_WIDTH / 2 : -CARD_WIDTH / 2)
            const parentEdge = parent.x + (childIsLeft ? -CARD_WIDTH / 2 : CARD_WIDTH / 2)
            const middleX = (childEdge + parentEdge) / 2
            const childY = child.y + CARD_HEIGHT / 2
            const parentY = parent.y + CARD_HEIGHT / 2
            return <path d={`M ${childEdge} ${childY} H ${middleX} V ${parentY} H ${parentEdge}`} fill="none" key={`${match.id}-${sourceId}`} stroke="currentColor" strokeLinecap="round" strokeWidth="2" />
          })
        })}
      </svg>
      {orderedMatches.map((match) => {
        const roundIndex = layout.roundNumbers.indexOf(match.roundNumber)
        const position = layout.positions.get(match.id)
        if (!position) return null
        return <MatchCard
          assignment={assignmentsByActivity.get(match.activityId)}
          key={match.id}
          label={roundLabel(roundIndex, layout.roundNumbers.length, match.roundNumber, tr)}
          match={match}
          matchesById={matchesById}
          position={position}
        />
      })}
    </div>
  </div>
}
