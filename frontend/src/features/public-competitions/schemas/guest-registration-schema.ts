import { z } from "zod"

export const guestRegistrationSchema = z.object({
  contactName: z.string().trim().min(2, "Enter your full name.").max(150),
  email: z.string().trim().email("Enter a valid email address.").max(320),
  type: z.enum(["TEAM", "INDIVIDUAL"]),
  displayName: z.string().trim().min(1, "Participant or team name is required.").max(180),
  teamSize: z.string().regex(/^\d+$/, "Enter a whole number.").refine((value) => Number(value) >= 1 && Number(value) <= 100, "Team size must be from 1 to 100."),
  website: z.string().max(0, "Leave this field empty."),
})
