import { apiRequest } from "@/lib/api-client"
import type { ApiPage } from "@/lib/page"
import type { ResourceAvailability, ResourceAvailabilityType, ResourceStatus, SchedulableResource, Venue, VenueSuggestion } from "@/features/resources/types/resource"

export function listOrganizationVenues(organizationId: string, page = 0, size = 50) {
  return apiRequest<ApiPage<Venue>>(`/api/organizations/${organizationId}/venues?page=${page}&size=${size}`)
}

export function createVenue(organizationId: string, input: { name: string; address: string; city: string; latitude: number | null; longitude: number | null; description: string }) {
  return apiRequest<Venue>(`/api/organizations/${organizationId}/venues`, { method: "POST", body: JSON.stringify(input) })
}

export function searchVenueSuggestions(organizationId: string, query: string, language: "en" | "fr" | "ar") {
  const parameters = new URLSearchParams({ query, language })
  return apiRequest<VenueSuggestion[]>(`/api/organizations/${organizationId}/venue-suggestions?${parameters}`)
}

export function listOrganizationResources(organizationId: string, page = 0, size = 100) {
  return apiRequest<ApiPage<SchedulableResource>>(`/api/organizations/${organizationId}/resources?page=${page}&size=${size}`)
}

export function createResource(venueId: string, input: { name: string; type: string; capacity: number | null }) {
  return apiRequest<SchedulableResource>(`/api/venues/${venueId}/resources`, { method: "POST", body: JSON.stringify(input) })
}

export function changeResourceStatus(resourceId: string, status: ResourceStatus) {
  return apiRequest<SchedulableResource>(`/api/resources/${resourceId}/status`, { method: "PATCH", body: JSON.stringify({ status }) })
}

export function listResourceAvailability(resourceId: string) {
  return apiRequest<ResourceAvailability[]>(`/api/resources/${resourceId}/availability`)
}

export function addResourceAvailability(resourceId: string, input: { startAt: string; endAt: string; type: ResourceAvailabilityType; reason: string }) {
  return apiRequest<ResourceAvailability>(`/api/resources/${resourceId}/availability`, { method: "POST", body: JSON.stringify(input) })
}

export function removeResourceAvailability(resourceId: string, availabilityId: string) {
  return apiRequest<void>(`/api/resources/${resourceId}/availability/${availabilityId}`, { method: "DELETE" })
}
