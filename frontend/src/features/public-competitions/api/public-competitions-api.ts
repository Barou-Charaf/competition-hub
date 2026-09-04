import { apiRequest } from "@/lib/api-client"
import type { ApiPage } from "@/lib/page"
import type { Competition } from "@/features/competitions/types/competition"
import type { HackathonRanking } from "@/features/hackathons/types/hackathon"
import type { Schedule } from "@/features/scheduling/types/scheduling"
import type { Standing } from "@/features/sports/types/sports"
import type { GuestRegistrationInput, GuestRegistrationOptions, GuestRegistrationStatus } from "@/features/public-competitions/types/public-competition"

export const listPublicCompetitions = (page = 0, size = 12) =>
  apiRequest<ApiPage<Competition>>(`/api/public/competitions?page=${page}&size=${size}&sort=startDate,asc`)

export const getPublicCompetition = (slug: string) =>
  apiRequest<Competition>(`/api/public/competitions/${encodeURIComponent(slug)}`)

export const getPublicRegistrationOptions = (competitionId: string) =>
  apiRequest<GuestRegistrationOptions>(`/api/public/competitions/${competitionId}/registration-options`)

export const registerGuestParticipant = (competitionId: string, input: GuestRegistrationInput) =>
  apiRequest<{ message: string }>(`/api/public/competitions/${competitionId}/registrations`, { method: "POST", body: JSON.stringify(input) })

export const verifyGuestRegistration = (token: string) =>
  apiRequest<GuestRegistrationStatus>("/api/public/guest-registrations/verify", { method: "POST", body: JSON.stringify({ token }) })

export const getGuestRegistrationStatus = (token: string) =>
  apiRequest<GuestRegistrationStatus>("/api/public/guest-registrations/status", { method: "POST", body: JSON.stringify({ token }) })

export const getPublicSchedule = (competitionId: string) =>
  apiRequest<Schedule>(`/api/public/competitions/${competitionId}/schedule`)

export const getPublicStandings = (competitionId: string) =>
  apiRequest<Standing[]>(`/api/public/competitions/${competitionId}/standings`)

export const getPublicHackathonRanking = (competitionId: string) =>
  apiRequest<HackathonRanking[]>(`/api/public/competitions/${competitionId}/hackathon-ranking`)
