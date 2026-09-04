import type { InvitationAcceptance, InvitationPreview } from "@/features/organizations/types/organization"
import { apiRequest } from "@/lib/api-client"

function invitationPath(token: string) {
  return `/api/invitations/${encodeURIComponent(token)}`
}

export function previewInvitation(token: string) {
  return apiRequest<InvitationPreview>(invitationPath(token), { retryAuthentication: false })
}

export function acceptInvitation(token: string) {
  return apiRequest<InvitationAcceptance>(`${invitationPath(token)}/accept`, { method: "POST" })
}
