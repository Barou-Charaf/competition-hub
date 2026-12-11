export type CompetitionType = "SPORT"
export type CompetitionVisibility = "PRIVATE" | "PUBLIC"
export type CompetitionStatus = "DRAFT" | "REGISTRATION_OPEN" | "REGISTRATION_CLOSED" | "SCHEDULING" | "SCHEDULE_PUBLISHED" | "IN_PROGRESS" | "FINISHED" | "CANCELLED"
export type ActivityType = "SPORT_MATCH"

export interface Competition {
  id: string
  organizationId: string
  name: string
  slug: string
  description: string
  type: CompetitionType
  startDate: string
  endDate: string
  registrationStart: string
  registrationEnd: string
  maxParticipants: number | null
  visibility: CompetitionVisibility
  status: CompetitionStatus
  sportCode?: string | null
  sportName?: string | null
  version: number
}

export interface CompetitionInput {
  name: string
  description: string
  startDate: string
  endDate: string
  registrationStart: string
  registrationEnd: string
  maxParticipants: number
  visibility: CompetitionVisibility
}

export interface CompetitionStage {
  id: string
  name: string
  stageType: string
  sequence: number
  startAt: string | null
  endAt: string | null
  status: "PLANNED" | "ACTIVE" | "FINISHED" | "CANCELLED"
}

export interface CompetitionActivity {
  id: string
  stageId: string | null
  type: ActivityType
  requiredResourceType: string | null
  durationMinutes: number
  status: "UNSCHEDULED" | "SCHEDULED" | "IN_PROGRESS" | "FINISHED" | "CANCELLED"
  scheduledStart: string | null
  scheduledEnd: string | null
  assignedResourceId: string | null
  sequence: number
}

export interface CreateStageInput {
  name: string
  stageType: string
  sequence: number
  startAt: string | null
  endAt: string | null
}

export interface CreateActivityInput {
  stageId: string | null
  type: ActivityType
  requiredResourceType: string | null
  durationMinutes: number
  sequence: number
}
