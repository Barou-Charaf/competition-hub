package com.competitionhub.organizations.dtos.responses;

import com.competitionhub.organizations.entities.InvitationStatus;
import com.competitionhub.organizations.entities.OrganizationInvitation;
import com.competitionhub.organizations.entities.OrganizationRole;
import java.time.Instant;
import java.util.UUID;

public record InvitationResponse(
        UUID id, UUID organizationId, String email, OrganizationRole targetRole,
        InvitationStatus status, UUID invitedByUserId, Instant createdAt, Instant expiresAt) {
    public static InvitationResponse from(OrganizationInvitation value) {
        return new InvitationResponse(value.getId(), value.getOrganizationId(), value.getEmail(),
                value.getTargetRole(), value.getStatus(), value.getInvitedByUserId(),
                value.getCreatedAt(), value.getExpiresAt());
    }
}
