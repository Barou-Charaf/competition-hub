package com.competitionhub.scheduling.entities;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.Instant;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class ScheduleTest {
    @Test
    void onlyProposalsCanBeDiscarded() {
        Schedule proposal = Schedule.proposed(UUID.randomUUID(), UUID.randomUUID(), 1, 0, 0,
                UUID.randomUUID(), Instant.parse("2026-11-02T12:00:00Z"));
        proposal.discard();

        assertThat(proposal.getStatus()).isEqualTo(ScheduleStatus.DISCARDED);
        assertThatThrownBy(proposal::discard).isInstanceOf(IllegalStateException.class);
    }
}
