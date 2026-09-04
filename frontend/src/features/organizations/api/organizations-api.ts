import type { Organization, OrganizationAuditLog, OrganizationInvitation, OrganizationMember, OrganizationRole, OrganizationWorkspace, UpdateOrganizationInput } from "@/features/organizations/types/organization"
import { apiRequest } from "@/lib/api-client"
import type { ApiPage } from "@/lib/page"

export function listMyOrganizations(size = 3) {
  return apiRequest<ApiPage<OrganizationWorkspace>>(`/api/organizations?page=0&size=${size}`)
}

export function getOrganizationWorkspace(id: string) {
  return apiRequest<OrganizationWorkspace>(`/api/organizations/${id}`)
}

export function getOrganizationLogoContent(id: string) {
  return apiRequest<Blob>(`/api/organizations/${id}/logo/content`)
}

export function replaceOrganizationLogo(id: string, file: File) {
  const body = new FormData()
  body.append("file", file)
  return apiRequest<{ filename: string; contentType: string; sizeBytes: number }>(`/api/organizations/${id}/logo`, { method: "POST", body })
}

export function updateOrganization(id: string, input: UpdateOrganizationInput) {
  return apiRequest<Organization>(`/api/organizations/${id}`, { method: "PATCH", body: JSON.stringify(input) })
}

export function listOrganizationMembers(id: string, page = 0, size = 50) {
  return apiRequest<ApiPage<OrganizationMember>>(`/api/organizations/${id}/members?page=${page}&size=${size}`)
}

export function changeOrganizationMemberRole(organizationId: string, membershipId: string, role: OrganizationRole) {
  return apiRequest<unknown>(`/api/organizations/${organizationId}/members/${membershipId}`, { method: "PATCH", body: JSON.stringify({ role }) })
}

export function removeOrganizationMember(organizationId: string, membershipId: string) {
  return apiRequest<void>(`/api/organizations/${organizationId}/members/${membershipId}`, { method: "DELETE" })
}

export function listOrganizationInvitations(id: string, page = 0, size = 50) {
  return apiRequest<ApiPage<OrganizationInvitation>>(`/api/organizations/${id}/invitations?page=${page}&size=${size}`)
}

export function createOrganizationInvitation(organizationId: string, email: string, targetRole: Exclude<OrganizationRole, "ORGANIZATION_OWNER">) {
  return apiRequest<OrganizationInvitation>(`/api/organizations/${organizationId}/invitations`, { method: "POST", body: JSON.stringify({ email, targetRole }) })
}

export function revokeOrganizationInvitation(organizationId: string, invitationId: string) {
  return apiRequest<void>(`/api/organizations/${organizationId}/invitations/${invitationId}`, { method: "DELETE" })
}

export function listOrganizationAuditLogs(id: string, page = 0, size = 50) {
  return apiRequest<ApiPage<OrganizationAuditLog>>(`/api/organizations/${id}/audit-logs?page=${page}&size=${size}`)
}
