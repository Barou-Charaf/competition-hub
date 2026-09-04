import type { AuthenticationResponse } from "@/features/auth/types/auth"
import { apiRequest } from "@/lib/api-client"

export interface RegisterPayload { name: string; email: string; password: string }
export interface RegistrationResponse { userId: string; name: string; maskedEmail: string; emailVerified: boolean }
export interface LoginPayload { email: string; password: string }
export interface MessageResponse { message: string }

export function registerAccount(payload: RegisterPayload) {
  return apiRequest<RegistrationResponse>("/api/auth/register", {
    method: "POST", body: JSON.stringify(payload), retryAuthentication: false,
  })
}

export function login(payload: LoginPayload) {
  return apiRequest<AuthenticationResponse>("/api/auth/login", {
    method: "POST", body: JSON.stringify(payload), retryAuthentication: false,
  })
}

const confirmations = new Map<string, Promise<void>>()

export function confirmEmail(token: string) {
  let confirmation = confirmations.get(token)
  if (!confirmation) {
    confirmation = apiRequest<void>("/api/auth/email-verification/confirm", {
      method: "POST", body: JSON.stringify({ token }), retryAuthentication: false,
    })
    confirmations.set(token, confirmation)
  }
  return confirmation
}

export function resendVerification(email: string) {
  return apiRequest<MessageResponse>("/api/auth/email-verification/resend", {
    method: "POST", body: JSON.stringify({ email }), retryAuthentication: false,
  })
}

export function logout() {
  return apiRequest<void>("/api/auth/logout", { method: "POST", retryAuthentication: false })
}

export function resetConfirmationCacheForTests() {
  confirmations.clear()
}
