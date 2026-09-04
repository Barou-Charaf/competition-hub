package com.competitionhub.organizations.dtos.responses;

import com.competitionhub.organizations.entities.MembershipStatus;
import com.competitionhub.organizations.entities.OrganizationMembership;
import com.competitionhub.organizations.entities.OrganizationRole;
import java.time.Instant;
import java.util.UUID;

public record MembershipResponse(
        UUID id, UUID organizationId, UUID userId, OrganizationRole role,
        MembershipStatus status, Instant joinedAt, long version) {
    public static MembershipResponse from(OrganizationMembership value) {
        return new MembershipResponse(value.getId(), value.getOrganizationId(), value.getUserId(),
                value.getRole(), value.getStatus(), value.getJoinedAt(), value.getVersion());
    }
}
