export type ScheduleStatus = "PROPOSED" | "APPROVED" | "PUBLISHED" | "SUPERSEDED"
export interface ScheduleAssignment { activityId: string; activityType: string | null; activitySequence: number | null; resourceId: string; resourceName: string | null; resourceType: string | null; staffId: string | null; staffRole: string | null; staffUserId: string | null; staffName: string | null; judgeStaffId: string | null; judgeUserId: string | null; judgeName: string | null; startAt: string; endAt: string }
export interface Schedule { id: string; competitionId: string; version: number; status: ScheduleStatus; hardScore: number; softScore: number; generatedAt: string; assignments: ScheduleAssignment[] }
export interface SchedulingConstraint { id: string; type: string; hard: boolean; weight: number; configurationJson: string | null; enabled: boolean; version: number }
export interface ConstraintInput { type: string; hard: boolean; weight: number; configurationJson: string; enabled: boolean }
export interface ScheduleDisruption { id: string; type: string; affectedResourceId: string | null; affectedStaffId: string | null; affectedActivityId: string | null; startAt: string; endAt: string; reason: string; createdAt: string }
export interface DisruptionInput { type: string; affectedResourceId: string | null; affectedStaffId: string | null; affectedActivityId: string | null; startAt: string; endAt: string; reason: string }
export interface ScheduleComparison { oldScheduleId: string; newScheduleId: string; unchanged: number; moved: number; resourceChanged: number; changedActivityIds: string[] }
