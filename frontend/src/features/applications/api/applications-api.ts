import type { ApplicationDocument, ApplicationLogo, OrganizationApplication, OrganizationApplicationInput } from "@/features/applications/types/application"
import { apiRequest } from "@/lib/api-client"
import { isApiError } from "@/lib/errors"
import type { ApiPage } from "@/lib/page"

export function listMyApplications(size = 3) {
  return apiRequest<ApiPage<OrganizationApplication>>(`/api/me/organization-applications?page=0&size=${size}&sort=createdAt,desc`)
}

export function getMyApplication(id: string) {
  return apiRequest<OrganizationApplication>(`/api/organization-applications/${id}`)
}

export function createApplication(input: OrganizationApplicationInput) {
  return apiRequest<OrganizationApplication>("/api/organization-applications", { method: "POST", body: JSON.stringify(input) })
}

export function updateApplication(id: string, input: OrganizationApplicationInput) {
  return apiRequest<OrganizationApplication>(`/api/organization-applications/${id}`, { method: "PATCH", body: JSON.stringify(input) })
}

export function uploadApplicationDocument(id: string, documentType: string, file: File) {
  const body = new FormData()
  body.set("documentType", documentType)
  body.set("file", file)
  return apiRequest<ApplicationDocument>(`/api/organization-applications/${id}/documents`, { method: "POST", body })
}

export function deleteApplicationDocument(applicationId: string, documentId: string) {
  return apiRequest<void>(`/api/organization-applications/${applicationId}/documents/${documentId}`, { method: "DELETE" })
}

export function listApplicationDocuments(id: string) {
  return apiRequest<ApplicationDocument[]>(`/api/organization-applications/${id}/documents`)
}

export function downloadApplicationDocument(applicationId: string, documentId: string) {
  return apiRequest<Blob>(`/api/organization-applications/${applicationId}/documents/${documentId}/content`)
}

export async function getApplicationLogo(id: string) {
  try { return await apiRequest<ApplicationLogo>(`/api/organization-applications/${id}/logo`) }
  catch (error) { if (isApiError(error) && error.status === 404) return null; throw error }
}

export function getApplicationLogoContent(id: string) {
  return apiRequest<Blob>(`/api/organization-applications/${id}/logo/content`)
}

export function uploadApplicationLogo(id: string, file: File) {
  const body = new FormData()
  body.set("file", file)
  return apiRequest<ApplicationLogo>(`/api/organization-applications/${id}/logo`, { method: "POST", body })
}

export function deleteApplicationLogo(id: string) {
  return apiRequest<void>(`/api/organization-applications/${id}/logo`, { method: "DELETE" })
}

export function submitApplication(id: string) {
  return apiRequest<OrganizationApplication>(`/api/organization-applications/${id}/submit`, { method: "POST" })
}
