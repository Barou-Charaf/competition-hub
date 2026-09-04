import { z } from "zod"

export const competitionSchema = z.object({
  name: z.string().trim().min(1, "Competition name is required.").max(180, "Use no more than 180 characters."),
  description: z.string().trim().min(1, "Description is required.").max(5000, "Use no more than 5,000 characters."),
  type: z.enum(["SPORT", "HACKATHON"]),
  startDate: z.string().min(1, "Start date is required."),
  endDate: z.string().min(1, "End date is required."),
  registrationStart: z.string().min(1, "Registration start is required."),
  registrationEnd: z.string().min(1, "Registration end is required."),
  maxParticipants: z.coerce.number().int("Enter a whole number.").positive("Enter at least one participant."),
  visibility: z.enum(["PRIVATE", "PUBLIC"]),
}).superRefine((value, context) => {
  if (value.startDate && value.endDate && value.endDate < value.startDate) context.addIssue({ code: "custom", path: ["endDate"], message: "End date cannot be before the start date." })
  if (value.registrationStart && value.registrationEnd && new Date(value.registrationEnd) <= new Date(value.registrationStart)) context.addIssue({ code: "custom", path: ["registrationEnd"], message: "Registration must end after it starts." })
})

export type CompetitionFormValues = z.infer<typeof competitionSchema>
