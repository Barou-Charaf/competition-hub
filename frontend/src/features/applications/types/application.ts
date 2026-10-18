export type ApplicationStatus = "DRAFT" | "PENDING_REVIEW" | "NEEDS_MORE_INFORMATION" | "APPROVED" | "REJECTED"

export interface OrganizationApplication {
  id: string
  applicantUserId: string
  applicantName: string | null
  applicantEmail: string | null
  proposedName: string
  organizationType: "SPORTS_ASSOCIATION" | "SPORTS_CLUB" | "SCHOOL_CLUB" | "UNIVERSITY" | "COMPANY" | "NONPROFIT" | "FEDERATION" | "OTHER"
  description: string
  registrationNumber: string | null
  officialEmail: string
  phone: string
  address: string
  city: string
  website: string | null
  status: ApplicationStatus
  submittedAt: string | null
  reviewedAt: string | null
  reviewMessage: string | null
  rejectionReason: string | null
  approvedOrganizationId: string | null
  version: number
}

export type OrganizationType = OrganizationApplication["organizationType"]

export interface OrganizationApplicationInput {
  proposedName: string
  organizationType: OrganizationType
  description: string
  registrationNumber: string
  officialEmail: string
  phone: string
  address: string
  city: string
  website: string
}

export interface ApplicationDocument {
  id: string
  documentType: string
  originalFilename: string
  contentType: string
  sizeBytes: number
  verificationStatus: "PENDING" | "ACCEPTED" | "REJECTED"
  uploadedAt: string
}

export interface ApplicationLogo {
  id: string
  originalFilename: string
  contentType: "image/png" | "image/jpeg" | "image/webp"
  sizeBytes: number
  uploadedAt: string
}
