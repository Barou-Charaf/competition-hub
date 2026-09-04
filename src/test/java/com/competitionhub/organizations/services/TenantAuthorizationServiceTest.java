package com.competitionhub.organizations.services;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.when;

import com.competitionhub.exceptions.ResourceNotFoundException;
import com.competitionhub.organizations.entities.MembershipStatus;
import com.competitionhub.organizations.entities.Organization;
import com.competitionhub.organizations.entities.OrganizationMembership;
import com.competitionhub.organizations.entities.OrganizationStatus;
import com.competitionhub.organizations.repositories.OrganizationMembershipRepository;
import com.competitionhub.organizations.repositories.OrganizationRepository;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class TenantAuthorizationServiceTest {
    @Mock OrganizationMembershipRepository membershipRepository;
    @Mock OrganizationRepository organizationRepository;
    private TenantAuthorizationService service;

    @BeforeEach
    void setUp() { service = new TenantAuthorizationService(membershipRepository, organizationRepository); }

    @Test
    void activeMemberCanAccessOwnTenant() {
        UUID userId = UUID.randomUUID();
        UUID organizationId = UUID.randomUUID();
        Organization organization = org();
        OrganizationMembership membership = orgMembership();
        when(organizationRepository.findByIdAndStatus(organizationId, OrganizationStatus.ACTIVE))
                .thenReturn(Optional.of(organization));
        when(membershipRepository.findByOrganizationIdAndUserIdAndStatus(
                organizationId, userId, MembershipStatus.ACTIVE)).thenReturn(Optional.of(membership));
        assertThat(service.requireMember(userId, organizationId)).isSameAs(membership);
    }

    @Test
    void userFromAnotherTenantGetsNotFound() {
        UUID userId = UUID.randomUUID();
        UUID organizationId = UUID.randomUUID();
        when(organizationRepository.findByIdAndStatus(organizationId, OrganizationStatus.ACTIVE))
                .thenReturn(Optional.of(org()));
        when(membershipRepository.findByOrganizationIdAndUserIdAndStatus(
                organizationId, userId, MembershipStatus.ACTIVE)).thenReturn(Optional.empty());
        assertThatThrownBy(() -> service.requireMember(userId, organizationId))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessage("Organization resource not found.");
    }

    private Organization org() { return org.mockito.Mockito.mock(Organization.class); }
    private OrganizationMembership orgMembership() { return org.mockito.Mockito.mock(OrganizationMembership.class); }
}
