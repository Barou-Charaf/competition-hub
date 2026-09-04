package com.competitionhub.participants.entities;

import static org.assertj.core.api.Assertions.*;

import java.time.Instant;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class GuestCompetitionParticipantTest {
    private static final Instant NOW = Instant.parse("2026-09-03T12:00:00Z");

    @Test
    void guestCannotBeApprovedBeforeEmailVerification() {
        CompetitionParticipant participant = CompetitionParticipant.registerGuest(
                UUID.randomUUID(), ParticipantType.TEAM, "Guest Team", "Captain",
                "captain@example.com", 4, NOW);

        assertThatThrownBy(() -> participant.approve(NOW.plusSeconds(1)))
                .isInstanceOf(IllegalStateException.class);
        assertThat(participant.getStatus()).isEqualTo(ParticipantStatus.PENDING);
    }

    @Test
    void verifiedGuestCanBeApproved() {
        CompetitionParticipant participant = CompetitionParticipant.registerGuest(
                UUID.randomUUID(), ParticipantType.TEAM, "Guest Team", "Captain",
                "captain@example.com", 4, NOW);
        participant.verifyGuestEmail(NOW.plusSeconds(1));
        participant.approve(NOW.plusSeconds(2));

        assertThat(participant.getStatus()).isEqualTo(ParticipantStatus.APPROVED);
        assertThat(participant.getDeclaredTeamSize()).isEqualTo(4);
        assertThat(participant.getRegisteredByUserId()).isNull();
    }
}
