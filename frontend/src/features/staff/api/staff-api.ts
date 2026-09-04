import { apiRequest } from "@/lib/api-client"
import type { ApiPage } from "@/lib/page"
import type { AvailabilityType, CompetitionStaff, CompetitionStaffRole, StaffAvailability } from "@/features/staff/types/staff"

export function listCompetitionStaff(competitionId: string, page = 0, size = 50) {
  return apiRequest<ApiPage<CompetitionStaff>>(`/api/competitions/${competitionId}/staff?page=${page}&size=${size}`)
}

export function assignCompetitionStaff(competitionId: string, userId: string, role: CompetitionStaffRole) {
  return apiRequest<CompetitionStaff>(`/api/competitions/${competitionId}/staff`, { method: "POST", body: JSON.stringify({ userId, role }) })
}

export function removeCompetitionStaff(competitionId: string, staffId: string) {
  return apiRequest<void>(`/api/competitions/${competitionId}/staff/${staffId}`, { method: "DELETE" })
}

export function listStaffAvailability(competitionId: string, staffId: string) {
  return apiRequest<StaffAvailability[]>(`/api/competitions/${competitionId}/staff/${staffId}/availability`)
}

export function addStaffAvailability(competitionId: string, staffId: string, startAt: string, endAt: string, type: AvailabilityType) {
  return apiRequest<void>(`/api/competitions/${competitionId}/staff/${staffId}/availability`, { method: "POST", body: JSON.stringify({ startAt, endAt, type }) })
}
