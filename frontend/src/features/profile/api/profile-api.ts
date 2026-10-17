import type { AuthUser } from "@/features/auth/types/auth"
import { apiRequest } from "@/lib/api-client"

export function updateProfile(name: string) {
  return apiRequest<AuthUser>("/api/me", {
    method: "PATCH",
    body: JSON.stringify({ name }),
  })
}

export function changePassword(currentPassword: string, newPassword: string) {
  return apiRequest<void>("/api/me/password", {
    method: "PATCH",
    body: JSON.stringify({ currentPassword, newPassword }),
    retryAuthentication: false,
  })
}
