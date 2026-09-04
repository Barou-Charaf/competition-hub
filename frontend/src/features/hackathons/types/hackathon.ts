export interface HackathonConfig {
  competitionId: string
  minTeamSize: number
  maxTeamSize: number
  projectSubmissionDeadline: string
  pitchDurationMinutes: number
  judgingMode: "SINGLE_JUDGE" | "PANEL"
  mentorsEnabled: boolean
  resultsPublishedAt: string | null
}

export interface HackathonAccess {
  manager: boolean
  judge: boolean
  projectOwner: boolean
}

export interface HackathonProject {
  id: string
  competitionId: string
  participantId: string
  participantName: string
  title: string
  description: string
  repositoryUrl: string | null
  demoUrl: string | null
  pitchActivityId: string | null
  mentorStaffId: string | null
  mentorUserId: string | null
  status: "DRAFT" | "SUBMITTED"
  submittedAt: string | null
  version: number
}

export interface EvaluationCriterion {
  id: string
  competitionId: string
  name: string
  description: string
  weight: number
  maxScore: number
}

export interface Evaluation {
  id: string
  projectId: string
  judgeUserId: string
  criterionId: string
  score: number
  comment: string | null
}

export interface HackathonRanking {
  rank: number
  projectId: string
  projectTitle: string
  score: number
}

export interface HackathonConfigInput {
  minTeamSize: number
  maxTeamSize: number
  projectSubmissionDeadline: string
  pitchDurationMinutes: number
  judgingMode: "SINGLE_JUDGE" | "PANEL"
  mentorsEnabled: boolean
}

export interface ProjectInput {
  participantId: string
  title: string
  description: string
  repositoryUrl: string | null
  demoUrl: string | null
}

export interface CriterionInput {
  name: string
  description: string
  weight: number
  maxScore: number
}
