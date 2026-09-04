import type { OrganizationApplication, ApplicationStatus, ApplicationDocument, ApplicationLogo } from "@/features/applications/types/application"
import type { Organization } from "@/features/organizations/types/organization"
import { apiRequest } from "@/lib/api-client"
import { isApiError } from "@/lib/errors"
import type { ApiPage } from "@/lib/page"

export type OrganizationStatus = Organization["status"]

export function listPlatformApplications(status?: ApplicationStatus, size = 20) {
  const query = new URLSearchParams({ page: "0", size: String(size), sort: "submittedAt,asc" })
  if (status) query.set("status", status)
  return apiRequest<ApiPage<OrganizationApplication>>(`/api/platform/organization-applications?${query}`)
}

export function getPlatformApplication(id: string) {
  return apiRequest<OrganizationApplication>(`/api/platform/organization-applications/${id}`)
}

export function requestApplicationInformation(id: string, message: string) {
  return apiRequest<OrganizationApplication>(`/api/platform/organization-applications/${id}/request-information`, { method: "POST", body: JSON.stringify({ message }) })
}

export function rejectApplication(id: string, message: string) {
  return apiRequest<OrganizationApplication>(`/api/platform/organization-applications/${id}/reject`, { method: "POST", body: JSON.stringify({ message }) })
}

export function approveApplication(id: string) {
  return apiRequest<{ application: OrganizationApplication; organization: Organization }>(`/api/platform/organization-applications/${id}/approve`, { method: "POST" })
}

export function listPlatformApplicationDocuments(id: string) {
  return apiRequest<ApplicationDocument[]>(`/api/platform/organization-applications/${id}/documents`)
}

export function downloadPlatformApplicationDocument(applicationId: string, documentId: string) {
  return apiRequest<Blob>(`/api/platform/organization-applications/${applicationId}/documents/${documentId}/content`)
}

export async function getPlatformApplicationLogo(id: string) {
  try { return await apiRequest<ApplicationLogo>(`/api/platform/organization-applications/${id}/logo`) }
  catch (error) { if (isApiError(error) && error.status === 404) return null; throw error }
}

export function getPlatformApplicationLogoContent(id: string) {
  return apiRequest<Blob>(`/api/platform/organization-applications/${id}/logo/content`)
}

export function listPlatformOrganizations(status?: OrganizationStatus, size = 50) {
  const query = new URLSearchParams({ page: "0", size: String(size), sort: "createdAt,desc" })
  if (status) query.set("status", status)
  return apiRequest<ApiPage<Organization>>(`/api/platform/organizations?${query}`)
}

export function suspendOrganization(id: string, reason: string) {
  return apiRequest<Organization>(`/api/platform/organizations/${id}/suspend`, { method: "POST", body: JSON.stringify({ reason }) })
}

export function reactivateOrganization(id: string, reason: string) {
  return apiRequest<Organization>(`/api/platform/organizations/${id}/reactivate`, { method: "POST", body: JSON.stringify({ reason }) })
}
