export type CompetitionStaffRole = "REFEREE" | "JUDGE" | "MODERATOR"
export type AvailabilityType = "AVAILABLE" | "UNAVAILABLE"

export interface CompetitionStaff {
  id: string
  competitionId: string
  userId: string
  userName: string | null
  userEmail: string | null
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
