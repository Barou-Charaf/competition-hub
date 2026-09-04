import { apiRequest } from "@/lib/api-client"
import type { ApiPage } from "@/lib/page"
import type { Participant, ParticipantMember, ParticipantRegistration, ParticipantType } from "@/features/participants/types/participant"

export function listMyParticipants(page = 0, size = 20) {
  return apiRequest<ApiPage<ParticipantRegistration>>(`/api/me/participants?page=${page}&size=${size}`)
}

export function listCompetitionParticipants(competitionId: string, page = 0, size = 50) {
  return apiRequest<ApiPage<Participant>>(`/api/competitions/${competitionId}/participants?page=${page}&size=${size}&sort=registeredAt,desc`)
}

export function registerParticipant(competitionId: string, type: ParticipantType, displayName: string) {
  return apiRequest<Participant>(`/api/competitions/${competitionId}/participants`, { method: "POST", body: JSON.stringify({ type, displayName }) })
}

export function getParticipant(competitionId: string, participantId: string) {
  return apiRequest<Participant>(`/api/competitions/${competitionId}/participants/${participantId}`)
}

export function approveParticipant(competitionId: string, participantId: string) {
  return apiRequest<Participant>(`/api/competitions/${competitionId}/participants/${participantId}/approve`, { method: "POST" })
}

export function rejectParticipant(competitionId: string, participantId: string, reason: string) {
  return apiRequest<Participant>(`/api/competitions/${competitionId}/participants/${participantId}/reject`, { method: "POST", body: JSON.stringify({ reason }) })
}

export function withdrawParticipant(competitionId: string, participantId: string) {
  return apiRequest<Participant>(`/api/competitions/${competitionId}/participants/${participantId}/withdraw`, { method: "POST" })
}

export function listParticipantMembers(competitionId: string, participantId: string) {
  return apiRequest<ParticipantMember[]>(`/api/competitions/${competitionId}/participants/${participantId}/members`)
}

export function addParticipantMember(competitionId: string, participantId: string, userId: string, role: string) {
  return apiRequest<ParticipantMember>(`/api/competitions/${competitionId}/participants/${participantId}/members`, { method: "POST", body: JSON.stringify({ userId, role }) })
}

export function removeParticipantMember(competitionId: string, participantId: string, memberId: string) {
  return apiRequest<ParticipantMember>(`/api/competitions/${competitionId}/participants/${participantId}/members/${memberId}`, { method: "DELETE" })
}
