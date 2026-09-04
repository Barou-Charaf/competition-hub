package com.competitionhub.organizations.services;

import com.competitionhub.exceptions.ErrorCode;
import com.competitionhub.exceptions.ResourceNotFoundException;
import com.competitionhub.organizations.entities.MembershipStatus;
import com.competitionhub.organizations.entities.OrganizationMembership;
import com.competitionhub.organizations.entities.OrganizationRole;
import com.competitionhub.organizations.entities.OrganizationStatus;
import com.competitionhub.organizations.repositories.OrganizationMembershipRepository;
import com.competitionhub.organizations.repositories.OrganizationRepository;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class TenantAuthorizationService {
    private final OrganizationMembershipRepository membershipRepository;
    private final OrganizationRepository organizationRepository;

    @Transactional(readOnly = true)
    public OrganizationMembership requireMember(UUID userId, UUID organizationId) {
        organizationRepository.findByIdAndStatus(organizationId, OrganizationStatus.ACTIVE)
                .orElseThrow(this::notFound);
        return membershipRepository.findByOrganizationIdAndUserIdAndStatus(
                organizationId, userId, MembershipStatus.ACTIVE).orElseThrow(this::notFound);
    }

    @Transactional(readOnly = true)
    public OrganizationMembership requireManager(UUID userId, UUID organizationId) {
        OrganizationMembership membership = requireMember(userId, organizationId);
        if (!membership.getRole().canManageOrganization()) throw notFound();
        return membership;
    }

    @Transactional(readOnly = true)
    public OrganizationMembership requireCompetitionManager(UUID userId, UUID organizationId) {
        OrganizationMembership membership = requireMember(userId, organizationId);
        if (!membership.getRole().canManageCompetitions()) throw notFound();
        return membership;
    }

    public void requireMayManageRole(OrganizationMembership actor, OrganizationRole targetRole) {
        if (targetRole == OrganizationRole.ORGANIZATION_OWNER
                || (actor.getRole() == OrganizationRole.ORGANIZATION_ADMIN
                && targetRole == OrganizationRole.ORGANIZATION_ADMIN)) {
            throw notFound();
        }
    }

    private ResourceNotFoundException notFound() {
        return new ResourceNotFoundException(
                ErrorCode.ORGANIZATION_ACCESS_DENIED, "Organization resource not found.");
    }
}
