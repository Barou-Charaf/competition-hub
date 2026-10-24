package com.competitionhub.competitions.services;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.competitionhub.audit.services.AuditService;
import com.competitionhub.competitions.entities.Competition;
import com.competitionhub.competitions.entities.CompetitionStatus;
import com.competitionhub.competitions.entities.CompetitionType;
import com.competitionhub.competitions.entities.CompetitionVisibility;
import com.competitionhub.competitions.repositories.CompetitionRepository;
import com.competitionhub.exceptions.ResourceNotFoundException;
import com.competitionhub.exceptions.ConflictException;
import com.competitionhub.organizations.services.TenantAuthorizationService;
import com.competitionhub.participants.entities.ParticipantStatus;
import com.competitionhub.participants.repositories.CompetitionParticipantRepository;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

@ExtendWith(MockitoExtension.class)
class CompetitionServiceTest {

    private static final Instant NOW = Instant.parse("2026-10-24T12:00:00Z");

    @Mock private CompetitionRepository repository;
    @Mock private CompetitionParticipantRepository participants;
    @Mock private TenantAuthorizationService authorization;
    @Mock private AuditService audit;

    private CompetitionService service;

    @BeforeEach
    void setUp() {
        service = new CompetitionService(repository, participants, authorization, audit, Clock.fixed(NOW, ZoneOffset.UTC));
    }

    @Test
    void publicCatalogExcludesCancelledAndCompetitionsWhoseThreeDayWindowExpired() {
        Pageable pageable = PageRequest.of(0, 12);
        LocalDate cutoff = LocalDate.of(2026, 10, 21);
        when(repository.findByVisibilityAndPublishedAtIsNotNullAndStatusNotAndEndDateAfter(
                CompetitionVisibility.PUBLIC,
                CompetitionStatus.CANCELLED,
                cutoff,
                pageable)).thenReturn(Page.empty(pageable));

        Page<?> result = service.publicList(pageable);

        assertThat(result).isEmpty();
        verify(repository).findByVisibilityAndPublishedAtIsNotNullAndStatusNotAndEndDateAfter(
                CompetitionVisibility.PUBLIC,
                CompetitionStatus.CANCELLED,
                cutoff,
                pageable);
    }

    @Test
    void cancelledCompetitionCannotBeOpenedFromItsOldPublicSlug() {
        Competition competition = publishedCompetition(LocalDate.of(2026, 10, 25));
        competition.cancel(NOW.minusSeconds(60));
        when(repository.findBySlugAndVisibilityAndPublishedAtIsNotNull(
                "atlas-cup", CompetitionVisibility.PUBLIC)).thenReturn(Optional.of(competition));

        assertThatThrownBy(() -> service.publicBySlug("atlas-cup"))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    void registrationCannotCloseUntilTheConfiguredRosterIsFull() {
        UUID actor = UUID.randomUUID();
        Competition competition = openCompetition(8);
        when(repository.findByIdForUpdate(competition.getId())).thenReturn(Optional.of(competition));
        when(participants.countByCompetitionIdAndStatus(competition.getId(), ParticipantStatus.APPROVED))
                .thenReturn(3L);

        assertThatThrownBy(() -> service.close(actor, competition.getId()))
                .isInstanceOf(ConflictException.class)
                .hasMessageContaining("Required: 8, approved: 3");
        assertThat(competition.getStatus()).isEqualTo(CompetitionStatus.REGISTRATION_OPEN);
    }

    @Test
    void registrationClosesWhenTheConfiguredRosterIsFull() {
        UUID actor = UUID.randomUUID();
        Competition competition = openCompetition(8);
        when(repository.findByIdForUpdate(competition.getId())).thenReturn(Optional.of(competition));
        when(participants.countByCompetitionIdAndStatus(competition.getId(), ParticipantStatus.APPROVED))
                .thenReturn(8L);

        service.close(actor, competition.getId());

        assertThat(competition.getStatus()).isEqualTo(CompetitionStatus.REGISTRATION_CLOSED);
    }

    private Competition publishedCompetition(LocalDate endDate) {
        Competition competition = Competition.create(
                UUID.randomUUID(),
                UUID.randomUUID(),
                "Atlas Cup",
                "atlas-cup",
                "Regional competition",
                CompetitionType.SPORT,
                LocalDate.of(2026, 10, 19),
                endDate,
                NOW.minusSeconds(7200),
                NOW.plusSeconds(7200),
                16,
                CompetitionVisibility.PUBLIC,
                NOW.minusSeconds(10800));
        competition.openRegistration(NOW.minusSeconds(3600));
        return competition;
    }

    private Competition openCompetition(int maxParticipants) {
        Competition competition = Competition.create(
                UUID.randomUUID(), UUID.randomUUID(), "Atlas Cup", "atlas-cup", "Regional competition",
                CompetitionType.SPORT, LocalDate.of(2026, 10, 25), LocalDate.of(2026, 10, 27),
                NOW.minusSeconds(7200), NOW.plusSeconds(7200), maxParticipants,
                CompetitionVisibility.PRIVATE, NOW.minusSeconds(10800));
        competition.openRegistration(NOW.minusSeconds(3600));
        return competition;
    }
}
