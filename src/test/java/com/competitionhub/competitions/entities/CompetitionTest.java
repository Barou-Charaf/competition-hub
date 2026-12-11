package com.competitionhub.competitions.entities;

import static org.assertj.core.api.Assertions.*;

import java.time.*;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class CompetitionTest {
    @Test
    void lifecycleUsesExplicitTransitions() {
        Instant now = Instant.parse("2026-08-30T10:00:00Z");
        Competition competition = competition(CompetitionVisibility.PRIVATE, now);

        competition.openRegistration(now);

        assertThat(competition.registrationAcceptsAt(now)).isTrue();
        competition.publish(now);
        assertThat(competition.isPubliclyPublished()).isTrue();
        competition.closeRegistration(now.plusSeconds(1));
        competition.beginScheduling(now.plusSeconds(2));
        competition.markSchedulePublished(now.plusSeconds(3));
        competition.markSchedulePublished(now.plusSeconds(4));
        competition.beginCompetition(now.plusSeconds(5));
        competition.finishCompetition(now.plusSeconds(6));
        assertThat(competition.getStatus()).isEqualTo(CompetitionStatus.FINISHED);
        assertThat(competition.getUpdatedAt()).isEqualTo(now.plusSeconds(6));
    }

    @Test
    void cannotFinishCompetitionBeforeItHasStarted() {
        Instant now = Instant.parse("2026-08-30T10:00:00Z");
        Competition competition = competition(CompetitionVisibility.PRIVATE, now);

        assertThatThrownBy(() -> competition.finishCompetition(now.plusSeconds(1)))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("Invalid competition state transition");
    }

    @Test
    void publicVisibilityAloneDoesNotPublishDraft() {
        Instant now = Instant.parse("2026-08-30T10:00:00Z");
        Competition competition = competition(CompetitionVisibility.PUBLIC, now);

        assertThat(competition.isPubliclyPublished()).isFalse();
    }

    @Test
    void openingRegistrationPublishesCompetitionConfiguredAsPublic() {
        Instant now = Instant.parse("2026-08-30T10:00:00Z");
        Competition competition = competition(CompetitionVisibility.PUBLIC, now);

        competition.openRegistration(now.plusSeconds(1));

        assertThat(competition.getStatus()).isEqualTo(CompetitionStatus.REGISTRATION_OPEN);
        assertThat(competition.getPublishedAt()).isEqualTo(now.plusSeconds(1));
        assertThat(competition.isPubliclyPublished()).isTrue();
    }

    @Test
    void openingRegistrationKeepsPrivateCompetitionUnpublished() {
        Instant now = Instant.parse("2026-08-30T10:00:00Z");
        Competition competition = competition(CompetitionVisibility.PRIVATE, now);

        competition.openRegistration(now.plusSeconds(1));

        assertThat(competition.getPublishedAt()).isNull();
        assertThat(competition.isPubliclyPublished()).isFalse();
    }

    @Test
    void publicCompetitionExpiresThreeCalendarDaysAfterItsEndDate() {
        Instant now = Instant.parse("2026-08-30T10:00:00Z");
        Competition competition = competition(CompetitionVisibility.PUBLIC, now);
        competition.openRegistration(now.plusSeconds(1));

        assertThat(competition.isPubliclyVisibleOn(LocalDate.of(2026, 9, 4))).isTrue();
        assertThat(competition.isPubliclyVisibleOn(LocalDate.of(2026, 9, 5))).isFalse();
    }

    @Test
    void cancelledCompetitionIsNeverPubliclyVisible() {
        Instant now = Instant.parse("2026-08-30T10:00:00Z");
        Competition competition = competition(CompetitionVisibility.PUBLIC, now);
        competition.openRegistration(now.plusSeconds(1));
        competition.cancel(now.plusSeconds(2));

        assertThat(competition.isPubliclyVisibleOn(LocalDate.of(2026, 9, 1))).isFalse();
    }

    @Test
    void cannotCloseDraftRegistration() {
        Instant now = Instant.parse("2026-08-30T10:00:00Z");
        Competition competition = competition(CompetitionVisibility.PRIVATE, now);

        assertThatThrownBy(() -> competition.closeRegistration(now))
                .isInstanceOf(IllegalStateException.class);
    }

    private Competition competition(CompetitionVisibility visibility, Instant now) {
        return Competition.create(
                UUID.randomUUID(),
                UUID.randomUUID(),
                "Cup",
                "cup",
                "desc",
                CompetitionType.SPORT,
                LocalDate.of(2026, 9, 1),
                LocalDate.of(2026, 9, 2),
                now,
                now.plusSeconds(3600),
                16,
                visibility,
                now);
    }
}
