import type { ApiPage } from "@/lib/page"
import { apiRequest } from "@/lib/api-client"
import type { Competition, CompetitionActivity, CompetitionInput, CompetitionStage, CreateActivityInput, CreateStageInput } from "@/features/competitions/types/competition"

export function listOrganizationCompetitions(organizationId: string, page = 0, size = 20) {
  return apiRequest<ApiPage<Competition>>(`/api/organizations/${organizationId}/competitions?page=${page}&size=${size}&sort=startDate,desc`)
}

export function getCompetition(id: string) {
  return apiRequest<Competition>(`/api/competitions/${id}`)
}

export function createCompetition(organizationId: string, input: CompetitionInput) {
  return apiRequest<Competition>(`/api/organizations/${organizationId}/competitions`, { method: "POST", body: JSON.stringify(input) })
}

export function updateCompetition(id: string, input: CompetitionInput) {
  return apiRequest<Competition>(`/api/competitions/${id}`, { method: "PATCH", body: JSON.stringify(input) })
}

export function runCompetitionAction(id: string, action: "open-registration" | "close-registration" | "publish" | "cancel") {
  return apiRequest<Competition>(`/api/competitions/${id}/${action}`, { method: "POST" })
}

export function listCompetitionStages(id: string) {
  return apiRequest<CompetitionStage[]>(`/api/competitions/${id}/stages`)
}

export function createCompetitionStage(id: string, input: CreateStageInput) {
  return apiRequest<CompetitionStage>(`/api/competitions/${id}/stages`, { method: "POST", body: JSON.stringify(input) })
}

export function listCompetitionActivities(id: string) {
  return apiRequest<CompetitionActivity[]>(`/api/competitions/${id}/activities`)
}

export function createCompetitionActivity(id: string, input: CreateActivityInput) {
  return apiRequest<CompetitionActivity>(`/api/competitions/${id}/activities`, { method: "POST", body: JSON.stringify(input) })
}
