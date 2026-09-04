package com.competitionhub.organizations.dtos.responses;

import com.competitionhub.organizations.entities.MembershipStatus;
import com.competitionhub.organizations.entities.OrganizationMembership;
import com.competitionhub.organizations.entities.OrganizationRole;
import com.competitionhub.users.entities.User;
import java.time.Instant;
import java.util.UUID;

public record OrganizationMemberResponse(
        UUID id, UUID organizationId, UUID userId, String name, String email,
        OrganizationRole role, MembershipStatus status, Instant joinedAt, long version) {
    public static OrganizationMemberResponse from(OrganizationMembership membership, User user) {
        return new OrganizationMemberResponse(membership.getId(), membership.getOrganizationId(),
                membership.getUserId(), user.getName(), user.getEmail(), membership.getRole(),
                membership.getStatus(), membership.getJoinedAt(), membership.getVersion());
    }
}
