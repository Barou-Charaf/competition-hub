import type { ParticipantStatus, ParticipantType } from "@/features/participants/types/participant"

export interface GuestRegistrationOptions {
  registrationOpen: boolean
  minimumTeamSize: number | null
  maximumTeamSize: number | null
  projectSubmissionDeadline: string | null
}

export interface GuestRegistrationStatus {
  participantId: string
  competitionId: string
  competitionName: string
  competitionSlug: string
  displayName: string
  type: ParticipantType
  status: ParticipantStatus
  emailVerified: boolean
  rejectionReason: string | null
  teamSize: number
  registeredAt: string
}

export interface GuestRegistrationInput {
  contactName: string
  email: string
  type: ParticipantType
  displayName: string
  teamSize: number
  website: string
}
