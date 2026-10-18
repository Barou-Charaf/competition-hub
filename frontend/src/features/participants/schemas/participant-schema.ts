import { z } from "zod"

export const participantRegistrationSchema = z.object({
  type: z.enum(["TEAM", "INDIVIDUAL"]),
  displayName: z.string().trim().min(1, "Participant or team name is required.").max(180, "Use no more than 180 characters."),
})

export const participantMemberSchema = z.object({
  email: z.string().trim().min(1, "Email is required.").email("Enter a valid email address."),
  role: z.string().trim().min(1, "Member role is required.").max(30, "Use no more than 30 characters.").regex(/^[A-Za-z][A-Za-z0-9_-]*$/, "Use letters, numbers, underscores, or hyphens."),
})

export const participantRejectionSchema = z.object({
  reason: z.string().trim().min(1, "Rejection reason is required.").max(1000, "Use no more than 1,000 characters."),
})
