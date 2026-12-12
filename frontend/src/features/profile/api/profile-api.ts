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

export function getProfilePhoto({ signal }: { signal?: AbortSignal } = {}) {
  return apiRequest<Blob>("/api/me/photo", { signal })
}

export function uploadProfilePhoto(file: File) {
  const body = new FormData()
  body.append("file", file)
  return apiRequest<AuthUser>("/api/me/photo", { method: "POST", body })
}

export function removeProfilePhoto() {
  return apiRequest<AuthUser>("/api/me/photo", { method: "DELETE" })
}
