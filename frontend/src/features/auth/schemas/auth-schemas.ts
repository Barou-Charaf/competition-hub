import { z } from "zod"

const email = z.string().trim().min(1, "Email is required.").email("Enter a valid email address.").max(320)

export const registrationSchema = z.object({
  name: z.string().trim().min(1, "Name is required.").max(150, "Name must not exceed 150 characters."),
  email,
  password: z.string().min(12, "Use at least 12 characters.").max(72, "Password must not exceed 72 characters."),
  confirmPassword: z.string().min(1, "Confirm your password."),
}).refine((value) => value.password === value.confirmPassword, {
  path: ["confirmPassword"], message: "Passwords do not match.",
})

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Password is required.").max(72, "Password must not exceed 72 characters."),
})

export const resendSchema = z.object({ email })

export type RegistrationFormValues = z.infer<typeof registrationSchema>
export type LoginFormValues = z.infer<typeof loginSchema>
export type ResendFormValues = z.infer<typeof resendSchema>
