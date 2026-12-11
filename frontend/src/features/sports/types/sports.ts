export type SportCode = "FOOTBALL" | "BASKETBALL" | "VOLLEYBALL" | "HANDBALL" | "TENNIS" | "TAEKWONDO" | "BOXING" | "KICKBOXING" | "JUJUTSU" | "BRAZILIAN_JIU_JITSU" | "KARATE" | "JUDO" | "MUAY_THAI" | "WRESTLING" | "MMA" | "SAMBO" | "WUSHU_SANSHOU" | "ARM_WRESTLING"
export type SportCategory = "TEAM" | "RACKET" | "COMBAT"
export type CompetitionFormat = "ROUND_ROBIN" | "DOUBLE_ROUND_ROBIN" | "KNOCKOUT" | "GROUP_STAGE_AND_KNOCKOUT"
export type MatchStatus = "CREATED" | "IN_PROGRESS" | "FINISHED" | "CANCELLED"
export type CombatScoringSystem = "POINTS" | "TEN_POINT_MUST" | "ROUND_POINTS" | "IPPON_WAZA_ARI" | "SUBMISSION_POINTS" | "KNOCKDOWN_POINTS" | "HYBRID"
export type CombatDrawResolution = "ALLOW_DRAW" | "JUDGES_DECISION" | "EXTRA_ROUND" | "GOLDEN_SCORE" | "OVERTIME"
export type MatchDecision = "REGULAR_SCORE" | "DRAW" | "GOLDEN_POINT" | "SUPERIORITY" | "JUDGES_DECISION" | "EXTRA_ROUND" | "OVERTIME"

export interface CombatRules {
  rulesetName: string
  scoringSystem: CombatScoringSystem
  drawResolution: CombatDrawResolution
  rounds: number
  roundDurationSeconds: number
  breakDurationSeconds: number
  weighInRequired: boolean
  protectiveEquipmentRequired: boolean
  weightDivisions: string[]
}

export interface SportsConfig {
  competitionId: string
  sportCode: SportCode
  sportName: string
  sportCategory: SportCategory
  requiredResourceType: string
  format: CompetitionFormat
  matchDurationMinutes: number
  minimumRestMinutes: number
  winPoints: number
  drawPoints: number
  lossPoints: number
  combatRules: CombatRules | null
}

export interface SportsConfigInput {
  sportCode: SportCode
  format: CompetitionFormat
  matchDurationMinutes: number
  minimumRestMinutes: number
  winPoints: number
  drawPoints: number
  lossPoints: number
  combatRules?: CombatRules | null
}

export interface SportMatch {
  id: string
  activityId: string
  homeParticipantId: string | null
  homeParticipantName: string | null
  awayParticipantId: string | null
  awayParticipantName: string | null
  homeSourceMatchId?: string | null
  awaySourceMatchId?: string | null
  homeScore: number | null
  awayScore: number | null
  winnerParticipantId: string | null
  winnerParticipantName: string | null
  resultDecision?: MatchDecision | null
  status: MatchStatus
  roundNumber: number
  matchNumber: number
  scheduledStartAt: string | null
  scheduledEndAt: string | null
  actualStartedAt: string | null
  actualEndedAt: string | null
  startAllowed: boolean
  earlyStart: boolean
  startBlockedReason: string | null
  earliestStartAt: string | null
}

export interface Standing {
  participantId: string
  displayName: string
  played: number
  won: number
  drawn: number
  lost: number
  goalsFor: number
  goalsAgainst: number
  goalDifference: number
  points: number
}
