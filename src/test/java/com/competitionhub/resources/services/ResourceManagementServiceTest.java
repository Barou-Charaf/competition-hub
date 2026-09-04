package com.competitionhub.resources.services;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.competitionhub.audit.services.AuditService;
import com.competitionhub.exceptions.ConflictException;
import com.competitionhub.organizations.services.TenantAuthorizationService;
import com.competitionhub.resources.dtos.requests.CreateAvailabilityRequest;
import com.competitionhub.resources.dtos.requests.UpdateResourceStatusRequest;
import com.competitionhub.resources.entities.AvailabilityType;
import com.competitionhub.resources.entities.Resource;
import com.competitionhub.resources.entities.ResourceStatus;
import com.competitionhub.resources.repositories.ResourceAvailabilityRepository;
import com.competitionhub.resources.repositories.ResourceRepository;
import com.competitionhub.resources.repositories.VenueRepository;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class ResourceManagementServiceTest {
    private static final UUID ACTOR = UUID.fromString("11111111-1111-1111-1111-111111111111");
    private static final UUID ORGANIZATION = UUID.fromString("22222222-2222-2222-2222-222222222222");
    private static final UUID VENUE = UUID.fromString("33333333-3333-3333-3333-333333333333");
    private static final UUID RESOURCE = UUID.fromString("44444444-4444-4444-4444-444444444444");
    private static final Instant NOW = Instant.parse("2026-09-01T10:00:00Z");

    @Mock private VenueRepository venues;
    @Mock private ResourceRepository resources;
    @Mock private ResourceAvailabilityRepository availabilities;
    @Mock private TenantAuthorizationService authorization;
    @Mock private AuditService audit;

    @Test
    void changesStatusOnlyAfterAuthorizingCompetitionManagementAndAuditsIt() {
        Resource resource = Resource.create(ORGANIZATION, VENUE, "Main field", "field", 100, NOW.minusSeconds(60));
        when(resources.findById(RESOURCE)).thenReturn(Optional.of(resource));

        var response = service().changeStatus(ACTOR, RESOURCE,
                new UpdateResourceStatusRequest(ResourceStatus.UNAVAILABLE));

        assertThat(response.status()).isEqualTo(ResourceStatus.UNAVAILABLE);
        assertThat(resource.getUpdatedAt()).isEqualTo(NOW);
        verify(authorization).requireCompetitionManager(ACTOR, ORGANIZATION);
        verify(audit).record(ORGANIZATION, ACTOR, "RESOURCE_STATUS_CHANGED", "RESOURCE", null);
    }

    @Test
    void rejectsAvailabilityForRetiredResources() {
        Resource resource = Resource.create(ORGANIZATION, VENUE, "Old field", "field", null, NOW.minusSeconds(60));
        resource.changeStatus(ResourceStatus.RETIRED, NOW.minusSeconds(30));
        when(resources.findById(RESOURCE)).thenReturn(Optional.of(resource));

        var request = new CreateAvailabilityRequest(NOW.plusSeconds(3600), NOW.plusSeconds(7200),
                AvailabilityType.AVAILABLE, "Practice");

        assertThatThrownBy(() -> service().addAvailability(ACTOR, RESOURCE, request))
                .isInstanceOf(ConflictException.class)
                .hasMessageContaining("retired");
        verify(authorization).requireCompetitionManager(ACTOR, ORGANIZATION);
    }

    private ResourceManagementService service() {
        return new ResourceManagementService(venues, resources, availabilities, authorization, audit,
                Clock.fixed(NOW, ZoneOffset.UTC));
    }
}
