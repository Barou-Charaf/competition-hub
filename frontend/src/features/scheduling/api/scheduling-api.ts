import { apiRequest } from "@/lib/api-client"
import type { ApiPage } from "@/lib/page"
import type { ConstraintInput, DisruptionInput, Schedule, ScheduleComparison, ScheduleDisruption, SchedulingConstraint } from "@/features/scheduling/types/scheduling"

export const listConstraints = (competitionId: string) => apiRequest<SchedulingConstraint[]>(`/api/competitions/${competitionId}/constraints`)
export const createConstraint = (competitionId: string, input: ConstraintInput) => apiRequest<SchedulingConstraint>(`/api/competitions/${competitionId}/constraints`, { method: "POST", body: JSON.stringify(input) })
export const updateConstraint = (competitionId: string, constraintId: string, input: ConstraintInput) => apiRequest<SchedulingConstraint>(`/api/competitions/${competitionId}/constraints/${constraintId}`, { method: "PATCH", body: JSON.stringify(input) })
export const deleteConstraint = (competitionId: string, constraintId: string) => apiRequest<void>(`/api/competitions/${competitionId}/constraints/${constraintId}`, { method: "DELETE" })
export const generateSchedule = (competitionId: string) => apiRequest<Schedule>(`/api/competitions/${competitionId}/schedules/generate`, { method: "POST" })
export const listSchedules = (competitionId: string) => apiRequest<ApiPage<Schedule>>(`/api/competitions/${competitionId}/schedules?size=50&sort=versionNumber,desc`)
export const getCurrentSchedule = (competitionId: string) => apiRequest<Schedule>(`/api/competitions/${competitionId}/schedules/current`)
export const approveSchedule = (scheduleId: string) => apiRequest<Schedule>(`/api/schedules/${scheduleId}/approve`, { method: "POST" })
export const publishSchedule = (scheduleId: string) => apiRequest<Schedule>(`/api/schedules/${scheduleId}/publish`, { method: "POST" })
export const deleteSchedule = (scheduleId: string) => apiRequest<void>(`/api/schedules/${scheduleId}`, { method: "DELETE" })
export const listDisruptions = (competitionId: string) => apiRequest<ScheduleDisruption[]>(`/api/competitions/${competitionId}/disruptions`)
export const createDisruption = (competitionId: string, input: DisruptionInput) => apiRequest<{ id: string }>(`/api/competitions/${competitionId}/disruptions`, { method: "POST", body: JSON.stringify(input) })
export const reschedule = (competitionId: string) => apiRequest<Schedule>(`/api/competitions/${competitionId}/schedules/reschedule`, { method: "POST" })
export const compareSchedules = (oldScheduleId: string, newScheduleId: string) => apiRequest<ScheduleComparison>(`/api/schedules/${oldScheduleId}/compare/${newScheduleId}`)
