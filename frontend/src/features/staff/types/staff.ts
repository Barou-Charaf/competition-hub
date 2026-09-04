export type CompetitionStaffRole = "REFEREE" | "JUDGE" | "MENTOR" | "MODERATOR"
export type AvailabilityType = "AVAILABLE" | "UNAVAILABLE"

export interface CompetitionStaff {
  id: string
  competitionId: string
  userId: string
  role: CompetitionStaffRole
  status: "ACTIVE" | "REMOVED"
}

export interface StaffAvailability {
  id: string
  competitionStaffId: string
  startAt: string
  endAt: string
  type: AvailabilityType
}
