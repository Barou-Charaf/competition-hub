package com.competitionhub.sports.entities;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.Instant;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class SportMatchTest {
    @Test
    void scoreResultResolvesWinner() {
        UUID home = UUID.randomUUID();
        SportMatch match = match(home, UUID.randomUUID());

        match.finish(2, 1, false, null, null, Instant.parse("2026-11-03T10:10:00Z"));

        assertThat(match.getWinnerParticipantId()).isEqualTo(home);
        assertThat(match.getResultDecision()).isEqualTo(MatchDecision.REGULAR_SCORE);
        assertThat(match.getMatchStatus()).isEqualTo(MatchStatus.FINISHED);
    }

    @Test
    void knockoutTieRequiresWinnerAndOfficialDecision() {
        SportMatch match = match(UUID.randomUUID(), UUID.randomUUID());

        assertThatThrownBy(() -> match.finish(4, 4, false, null, null,
                Instant.parse("2026-11-03T10:10:00Z")))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("official winner");
    }

    @Test
    void tiedTaekwondoResultRecordsGoldenPointWinner() {
        UUID home = UUID.randomUUID();
        SportMatch match = match(home, UUID.randomUUID());

        match.finish(4, 4, false, home, MatchDecision.GOLDEN_POINT,
                Instant.parse("2026-11-03T10:10:00Z"));

        assertThat(match.getWinnerParticipantId()).isEqualTo(home);
        assertThat(match.getResultDecision()).isEqualTo(MatchDecision.GOLDEN_POINT);
    }

    @Test
    void leagueDrawRemainsValidWhenRulesAllowIt() {
        SportMatch match = match(UUID.randomUUID(), UUID.randomUUID());

        match.finish(1, 1, true, null, null, Instant.parse("2026-11-03T10:10:00Z"));

        assertThat(match.getWinnerParticipantId()).isNull();
        assertThat(match.getResultDecision()).isEqualTo(MatchDecision.DRAW);
    }

    @Test
    void rejectsWinnerWhoIsNotInTheMatch() {
        SportMatch match = match(UUID.randomUUID(), UUID.randomUUID());

        assertThatThrownBy(() -> match.finish(4, 4, false, UUID.randomUUID(), MatchDecision.SUPERIORITY,
                Instant.parse("2026-11-03T10:10:00Z")))
                .isInstanceOf(IllegalStateException.class);
    }

    private SportMatch match(UUID home, UUID away) {
        SportMatch match = SportMatch.direct(UUID.randomUUID(), UUID.randomUUID(), UUID.randomUUID(),
                home, away, 1, 1);
        match.start(Instant.parse("2026-11-03T10:00:00Z"));
        return match;
    }
}
