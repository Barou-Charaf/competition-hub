import { apiRequest } from "@/lib/api-client"
import type { CriterionInput, Evaluation, EvaluationCriterion, HackathonAccess, HackathonConfig, HackathonConfigInput, HackathonProject, HackathonRanking, ProjectInput } from "@/features/hackathons/types/hackathon"

export const getHackathonConfig = (competitionId: string) =>
  apiRequest<HackathonConfig>(`/api/competitions/${competitionId}/hackathon-config`)

export const configureHackathon = (competitionId: string, input: HackathonConfigInput) =>
  apiRequest<HackathonConfig>(`/api/competitions/${competitionId}/hackathon-config`, { method: "POST", body: JSON.stringify(input) })

export const getHackathonAccess = (competitionId: string) =>
  apiRequest<HackathonAccess>(`/api/competitions/${competitionId}/hackathon-access`)

export const listHackathonProjects = (competitionId: string) =>
  apiRequest<HackathonProject[]>(`/api/competitions/${competitionId}/projects`)

export const createHackathonProject = (competitionId: string, input: ProjectInput) =>
  apiRequest<HackathonProject>(`/api/competitions/${competitionId}/projects`, { method: "POST", body: JSON.stringify(input) })

export const updateHackathonProject = (projectId: string, input: ProjectInput) =>
  apiRequest<HackathonProject>(`/api/projects/${projectId}`, { method: "PATCH", body: JSON.stringify(input) })

export const submitHackathonProject = (projectId: string) =>
  apiRequest<HackathonProject>(`/api/projects/${projectId}/submit`, { method: "POST" })

export const assignProjectMentor = (projectId: string, staffId: string) =>
  apiRequest<HackathonProject>(`/api/projects/${projectId}/mentor`, { method: "PATCH", body: JSON.stringify({ staffId }) })

export const listEvaluationCriteria = (competitionId: string) =>
  apiRequest<EvaluationCriterion[]>(`/api/competitions/${competitionId}/evaluation-criteria`)

export const createEvaluationCriterion = (competitionId: string, input: CriterionInput) =>
  apiRequest<EvaluationCriterion>(`/api/competitions/${competitionId}/evaluation-criteria`, { method: "POST", body: JSON.stringify(input) })

export const listProjectEvaluations = (projectId: string) =>
  apiRequest<Evaluation[]>(`/api/projects/${projectId}/evaluations`)

export const evaluateProject = (projectId: string, criterionId: string, score: number, comment: string | null) =>
  apiRequest<Evaluation>(`/api/projects/${projectId}/evaluations`, { method: "POST", body: JSON.stringify({ criterionId, score, comment }) })

export const generateHackathonPitches = (competitionId: string) =>
  apiRequest<string[]>(`/api/competitions/${competitionId}/hackathon-pitches/generate`, { method: "POST" })

export const getHackathonRanking = (competitionId: string) =>
  apiRequest<HackathonRanking[]>(`/api/competitions/${competitionId}/hackathon-ranking`)

export const publishHackathonResults = (competitionId: string) =>
  apiRequest<HackathonConfig>(`/api/competitions/${competitionId}/hackathon-results/publish`, { method: "POST" })
