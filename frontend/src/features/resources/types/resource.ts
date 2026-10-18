export type ResourceStatus = "ACTIVE" | "UNAVAILABLE" | "RETIRED"
export type ResourceAvailabilityType = "AVAILABLE" | "UNAVAILABLE"

export interface Venue {
  id: string
  organizationId: string
  name: string
  address: string
  city: string
  latitude: number | null
  longitude: number | null
  description: string | null
}

export interface VenueSuggestion {
  id: string
  name: string
  formattedAddress: string
  city: string
  latitude: number
  longitude: number
}

export interface SchedulableResource {
  id: string
  organizationId: string
  venueId: string
  name: string
  type: string
  capacity: number | null
  status: ResourceStatus
}

export interface ResourceAvailability {
  id: string
  resourceId: string
  startAt: string
  endAt: string
  type: ResourceAvailabilityType
  reason: string | null
}
