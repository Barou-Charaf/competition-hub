export type ParticipantType = "TEAM" | "INDIVIDUAL"
export type ParticipantStatus = "PENDING" | "APPROVED" | "REJECTED" | "WITHDRAWN"

export interface Participant {
  id: string
  competitionId: string
  type: ParticipantType
  displayName: string
  status: ParticipantStatus
  rejectionReason: string | null
  registeredByUserId: string | null
  guestContactName: string | null
  guestContactEmail: string | null
  guestEmailVerified: boolean
  declaredTeamSize: number
  registeredAt: string
  version: number
}

export interface ParticipantRegistration {
  participant: Participant
  competitionName: string
  competitionSlug: string
}

export interface ParticipantMember {
  id: string
  participantId: string
  userId: string
  userName: string | null
  userEmail: string | null
  role: string
  status: "ACTIVE" | "REMOVED"
  joinedAt: string
}
