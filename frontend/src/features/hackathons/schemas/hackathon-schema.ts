import { z } from "zod"

const optionalUrl = z.string().trim().refine((value) => !value || z.string().url().safeParse(value).success, "Enter a valid URL.")

export const hackathonConfigSchema = z.object({
  minTeamSize: z.string().regex(/^\d+$/, "Enter a whole number.").refine((value) => Number(value) >= 1, "Minimum is 1."),
  maxTeamSize: z.string().regex(/^\d+$/, "Enter a whole number.").refine((value) => Number(value) >= 1, "Minimum is 1."),
  projectSubmissionDeadline: z.string().min(1, "Choose a deadline."),
  pitchDurationMinutes: z.string().regex(/^\d+$/, "Enter a whole number.").refine((value) => Number(value) >= 1, "Minimum is 1."),
  judgingMode: z.enum(["SINGLE_JUDGE", "PANEL"]),
  mentorsEnabled: z.boolean(),
}).refine((value) => Number(value.maxTeamSize) >= Number(value.minTeamSize), { message: "Maximum must be at least the minimum.", path: ["maxTeamSize"] })

export const projectSchema = z.object({
  title: z.string().trim().min(2, "Enter at least 2 characters.").max(180),
  description: z.string().trim().min(10, "Enter at least 10 characters.").max(5000),
  repositoryUrl: optionalUrl,
  demoUrl: optionalUrl,
})

export const criterionSchema = z.object({
  name: z.string().trim().min(2, "Enter at least 2 characters.").max(120),
  description: z.string().trim().min(2, "Enter at least 2 characters.").max(1000),
  weight: z.string().refine((value) => Number(value) > 0 && Number(value) <= 100, "Use a weight from 0 to 100."),
  maxScore: z.string().refine((value) => Number(value) > 0, "Maximum score must be positive."),
})

export const evaluationSchema = z.object({
  criterionId: z.string().min(1, "Choose a criterion."),
  score: z.string().refine((value) => Number(value) >= 0, "Score cannot be negative."),
  comment: z.string().trim().max(2000),
})
