package com.competitionhub.competitions.entities;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.Instant;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class CompetitionActivityTest {
    @Test
    void movesFromScheduledToInProgressToFinished() {
        CompetitionActivity activity = CompetitionActivity.create(UUID.randomUUID(), UUID.randomUUID(), null,
                ActivityType.SPORT_MATCH, "SPORT_FIELD", 90, 1);
        activity.schedule(Instant.parse("2026-09-02T10:00:00Z"), UUID.randomUUID());

        activity.start();
        assertThat(activity.getStatus()).isEqualTo(ActivityStatus.IN_PROGRESS);

        activity.finish();
        assertThat(activity.getStatus()).isEqualTo(ActivityStatus.FINISHED);
        assertThatThrownBy(activity::start).isInstanceOf(IllegalStateException.class);
    }
}
