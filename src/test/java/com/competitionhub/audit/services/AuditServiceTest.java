package com.competitionhub.audit.services;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.competitionhub.audit.entities.AuditLog;
import com.competitionhub.audit.repositories.AuditLogRepository;
import com.competitionhub.organizations.services.TenantAuthorizationService;
import com.competitionhub.users.entities.User;
import com.competitionhub.users.repositories.UserRepository;
import java.time.Clock;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;

@ExtendWith(MockitoExtension.class)
class AuditServiceTest {
    @Mock private AuditLogRepository repository;
    @Mock private UserRepository userRepository;
    @Mock private Clock clock;
    @Mock private TenantAuthorizationService authorization;
    @Mock private User actor;

    @Test
    void returnsTheActorsReadableNameWithoutRemovingTheTraceableId() {
        UUID requesterId = UUID.fromString("11111111-1111-1111-1111-111111111111");
        UUID organizationId = UUID.fromString("22222222-2222-2222-2222-222222222222");
        UUID actorId = UUID.fromString("33333333-3333-3333-3333-333333333333");
        UUID venueId = UUID.fromString("44444444-4444-4444-4444-444444444444");
        PageRequest pageable = PageRequest.of(0, 20);
        AuditLog log = AuditLog.create(
                organizationId, actorId, "VENUE_CREATED", "VENUE", venueId, null, Instant.parse("2026-10-18T10:00:00Z"));
        when(repository.findByOrganizationIdOrderByOccurredAtDesc(organizationId, pageable))
                .thenReturn(new PageImpl<>(List.of(log), pageable, 1));
        when(userRepository.findAllById(java.util.Set.of(actorId))).thenReturn(List.of(actor));
        when(actor.getId()).thenReturn(actorId);
        when(actor.getName()).thenReturn("Amina Organizer");

        var result = new AuditService(repository, userRepository, clock, authorization)
                .list(requesterId, organizationId, pageable);

        assertThat(result.getContent()).singleElement().satisfies(response -> {
            assertThat(response.actorUserId()).isEqualTo(actorId);
            assertThat(response.actorName()).isEqualTo("Amina Organizer");
            assertThat(response.action()).isEqualTo("VENUE_CREATED");
        });
        verify(authorization).requireManager(requesterId, organizationId);
    }
}
