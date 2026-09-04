export type SportCode = "FOOTBALL" | "BASKETBALL" | "VOLLEYBALL" | "HANDBALL" | "TENNIS"
export type CompetitionFormat = "ROUND_ROBIN" | "DOUBLE_ROUND_ROBIN" | "KNOCKOUT" | "GROUP_STAGE_AND_KNOCKOUT"
export type MatchStatus = "CREATED" | "IN_PROGRESS" | "FINISHED" | "CANCELLED"

export interface SportsConfig {
  competitionId: string
  sportCode: SportCode
  sportName: string
  format: CompetitionFormat
  matchDurationMinutes: number
  minimumRestMinutes: number
  winPoints: number
  drawPoints: number
  lossPoints: number
}

export interface SportsConfigInput {
  sportCode: SportCode
  format: CompetitionFormat
  matchDurationMinutes: number
  minimumRestMinutes: number
  winPoints: number
  drawPoints: number
  lossPoints: number
}

export interface SportMatch {
  id: string
  activityId: string
  homeParticipantId: string | null
  homeParticipantName: string | null
  awayParticipantId: string | null
  awayParticipantName: string | null
  homeScore: number | null
  awayScore: number | null
  winnerParticipantId: string | null
  winnerParticipantName: string | null
  status: MatchStatus
  roundNumber: number
  matchNumber: number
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
