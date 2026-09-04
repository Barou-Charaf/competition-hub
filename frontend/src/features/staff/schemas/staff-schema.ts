import { z } from "zod"

export const staffAssignmentSchema = z.object({
  userId: z.string().uuid("Enter the verified user's valid ID."),
  role: z.enum(["REFEREE", "JUDGE", "MENTOR", "MODERATOR"]),
})

export const staffAvailabilitySchema = z.object({
  startAt: z.string().min(1, "Start time is required."),
  endAt: z.string().min(1, "End time is required."),
  type: z.enum(["AVAILABLE", "UNAVAILABLE"]),
}).superRefine((value, context) => {
  if (value.startAt && value.endAt && new Date(value.endAt) <= new Date(value.startAt)) context.addIssue({ code: "custom", path: ["endAt"], message: "End time must be after the start time." })
})
