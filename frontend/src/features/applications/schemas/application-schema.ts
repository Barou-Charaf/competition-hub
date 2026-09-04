import { z } from "zod"

export const organizationTypes = ["SPORTS_ASSOCIATION", "SPORTS_CLUB", "SCHOOL_CLUB", "UNIVERSITY", "COMPANY", "NONPROFIT", "FEDERATION", "OTHER"] as const

export const applicationSchema = z.object({
  organizationType: z.enum(organizationTypes, { message: "Choose an organization type." }),
  proposedName: z.string().trim().min(1, "Organization name is required.").max(180),
  description: z.string().trim().min(1, "Description is required.").max(3000),
  registrationNumber: z.string().trim().max(100),
  officialEmail: z.string().trim().min(1, "Official email is required.").email("Enter a valid email.").max(320),
  phone: z.string().trim().min(1, "Phone number is required.").max(40),
  address: z.string().trim().min(1, "Address is required.").max(300),
  city: z.string().trim().min(1, "City is required.").max(120),
  website: z.string().trim().max(500).refine((value) => !value || /^https?:\/\/.+/.test(value), "Website must begin with http:// or https://."),
})

export type ApplicationFormValues = z.infer<typeof applicationSchema>
