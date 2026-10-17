import { z } from "zod"

export const profileSchema = z.object({
  name: z.string().trim().min(1, "Name is required.").max(150, "Name must not exceed 150 characters."),
})

export const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required.").max(72, "Current password must not exceed 72 characters."),
  newPassword: z.string().min(12, "Use at least 12 characters.").max(72, "Password must not exceed 72 characters."),
  confirmPassword: z.string().min(1, "Confirm your new password."),
}).refine((value) => value.newPassword === value.confirmPassword, {
  path: ["confirmPassword"],
  message: "Passwords do not match.",
})

export type ProfileValues = z.infer<typeof profileSchema>
export type PasswordChangeValues = z.infer<typeof passwordChangeSchema>
