import { apiRequest } from "@/lib/api-client"
import type { MatchDecision, SportMatch, SportsConfig, SportsConfigInput, Standing } from "@/features/sports/types/sports"

export function getSportsConfig(competitionId: string) {
  return apiRequest<SportsConfig>(`/api/competitions/${competitionId}/sports-config`)
}

export function configureSportsCompetition(competitionId: string, input: SportsConfigInput) {
  return apiRequest<void>(`/api/competitions/${competitionId}/sports-config`, { method: "POST", body: JSON.stringify(input) })
}

export function generateFixtures(competitionId: string) {
  return apiRequest<SportMatch[]>(`/api/competitions/${competitionId}/matches/generate`, { method: "POST" })
}

export function listMatches(competitionId: string) {
  return apiRequest<SportMatch[]>(`/api/competitions/${competitionId}/matches`)
}

export function startMatch(matchId: string, confirmEarlyStart = false) {
  return apiRequest<SportMatch>(`/api/matches/${matchId}/start`, { method: "POST", body: JSON.stringify({ confirmEarlyStart }) })
}

export function finishMatch(matchId: string, homeScore: number, awayScore: number, winnerParticipantId?: string, decision?: MatchDecision) {
  return apiRequest<SportMatch>(`/api/matches/${matchId}/finish`, { method: "POST", body: JSON.stringify({ homeScore, awayScore, winnerParticipantId: winnerParticipantId || null, decision: decision || null }) })
}

export function getStandings(competitionId: string) {
  return apiRequest<Standing[]>(`/api/competitions/${competitionId}/standings`)
}
