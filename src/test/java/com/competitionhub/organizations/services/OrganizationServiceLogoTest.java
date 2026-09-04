package com.competitionhub.organizations.services;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import com.competitionhub.audit.services.AuditService;
import com.competitionhub.exceptions.BadRequestException;
import com.competitionhub.organizationapplications.storage.PrivateDocumentStorage;
import com.competitionhub.organizations.entities.Organization;
import com.competitionhub.organizations.entities.OrganizationMembership;
import com.competitionhub.organizations.entities.OrganizationRole;
import com.competitionhub.organizations.entities.OrganizationStatus;
import com.competitionhub.organizations.entities.MembershipStatus;
import com.competitionhub.organizations.repositories.OrganizationMembershipRepository;
import com.competitionhub.organizations.repositories.OrganizationRepository;
import com.competitionhub.users.repositories.UserRepository;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;

@ExtendWith(MockitoExtension.class)
class OrganizationServiceLogoTest {
    @Mock OrganizationRepository organizations;
    @Mock OrganizationMembershipRepository memberships;
    @Mock TenantAuthorizationService authorization;
    @Mock AuditService audit;
    @Mock PrivateDocumentStorage storage;
    @Mock UserRepository users;
    @Mock Organization organization;
    @Mock OrganizationMembership membership;
    OrganizationService service;
    UUID actor = UUID.randomUUID();
    UUID organizationId = UUID.randomUUID();

    @BeforeEach void setup() {
        service = new OrganizationService(organizations, memberships, authorization, audit,
                Clock.fixed(Instant.parse("2026-09-02T10:00:00Z"), ZoneOffset.UTC), storage, users);
    }

    @Test void replacesAStoredLogoAfterCheckingManagerAccessAndRealFileBytes() {
        byte[] png = new byte[] {(byte) 0x89, 'P', 'N', 'G', 13, 10, 26, 10};
        var file = new MockMultipartFile("file", "club.png", "image/png", png);
        when(organizations.findById(organizationId)).thenReturn(Optional.of(organization));
        when(storage.store(any(), eq(".png"))).thenReturn("new-logo.png");
        when(organization.getLogoFilename()).thenReturn("club.png");
        when(organization.getLogoContentType()).thenReturn("image/png");
        when(organization.getLogoSizeBytes()).thenReturn(8L);

        service.replaceLogo(actor, organizationId, file);

        verify(authorization).requireManager(actor, organizationId);
        verify(organization).replaceStoredLogo("new-logo.png", "club.png", "image/png", 8L,
                Instant.parse("2026-09-02T10:00:00Z"));
        verify(organizations).saveAndFlush(organization);
        verify(audit).record(organizationId, actor, "ORGANIZATION_LOGO_REPLACED", "ORGANIZATION", organizationId);
    }

    @Test void rejectsContentThatOnlyClaimsToBeAnImage() {
        when(organizations.findById(organizationId)).thenReturn(Optional.of(organization));
        var fake = new MockMultipartFile("file", "club.png", "image/png", "not an image".getBytes());
        assertThatThrownBy(() -> service.replaceLogo(actor, organizationId, fake)).isInstanceOf(BadRequestException.class);
        verifyNoInteractions(storage);
    }

    @Test void listsOnlyMembershipsWhoseOrganizationsAreActive() {
        PageRequest page = PageRequest.of(0, 50);
        when(memberships.findAccessibleByUserId(
                actor, MembershipStatus.ACTIVE, OrganizationStatus.ACTIVE, page))
                .thenReturn(new PageImpl<>(java.util.List.of(membership), page, 1));
        when(membership.getOrganizationId()).thenReturn(organizationId);
        when(membership.getRole()).thenReturn(OrganizationRole.COMPETITION_MANAGER);
        when(organizations.findByIdAndStatus(organizationId, OrganizationStatus.ACTIVE))
                .thenReturn(Optional.of(organization));
        when(organization.getId()).thenReturn(organizationId);
        when(organization.getName()).thenReturn("Active club");

        var result = service.listMine(actor, page);

        assertThat(result.getTotalElements()).isEqualTo(1);
        assertThat(result.getContent().get(0).organization().name()).isEqualTo("Active club");
        verify(memberships).findAccessibleByUserId(
                actor, MembershipStatus.ACTIVE, OrganizationStatus.ACTIVE, page);
    }
}
