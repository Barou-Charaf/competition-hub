export interface Organization {
  id: string
  name: string
  slug: string
  description: string
  type: "SPORTS_ASSOCIATION" | "SPORTS_CLUB" | "SCHOOL_CLUB" | "UNIVERSITY" | "COMPANY" | "NONPROFIT" | "FEDERATION" | "OTHER"
  logoUrl: string | null
  email: string
  phone: string
  address: string
  city: string
  website: string | null
  status: "ACTIVE" | "SUSPENDED" | "BLOCKED" | "CLOSED"
  createdAt: string
  version: number
}

export type OrganizationRole = "ORGANIZATION_OWNER" | "ORGANIZATION_ADMIN" | "COMPETITION_MANAGER" | "STAFF"
export type OrganizationCapability = "VIEW_WORKSPACE" | "MANAGE_ORGANIZATION" | "MANAGE_MEMBERS" | "MANAGE_INVITATIONS" | "VIEW_AUDIT" | "MANAGE_COMPETITIONS"

export interface OrganizationWorkspace {
  organization: Organization
  membership: {
    id: string
    organizationId: string
    userId: string
    role: OrganizationRole
    status: "ACTIVE" | "SUSPENDED" | "REMOVED"
    joinedAt: string
    version: number
  }
  capabilities: OrganizationCapability[]
  hasLogo: boolean
}

export interface OrganizationMember {
  id: string
  organizationId: string
  userId: string
  name: string
  email: string
  role: OrganizationRole
  status: "ACTIVE" | "SUSPENDED" | "REMOVED"
  joinedAt: string
  version: number
}

export interface OrganizationInvitation {
  id: string
  organizationId: string
  email: string
  targetRole: Exclude<OrganizationRole, "ORGANIZATION_OWNER">
  status: "PENDING" | "ACCEPTED" | "EXPIRED" | "REVOKED"
  invitedByUserId: string
  createdAt: string
  expiresAt: string
}

export interface InvitationPreview {
  organizationName: string
  targetRole: Exclude<OrganizationRole, "ORGANIZATION_OWNER">
  maskedEmail: string
  expiresAt: string
}

export interface InvitationAcceptance {
  organization: Organization
  membership: OrganizationWorkspace["membership"]
}

export interface OrganizationAuditLog {
  id: string
  actorUserId: string
  actorName: string | null
  action: string
  entityType: string
  entityId: string
  occurredAt: string
}

export interface UpdateOrganizationInput {
  description: string
  email: string
  phone: string
  address: string
  city: string
  website: string
  logoUrl: string
}
