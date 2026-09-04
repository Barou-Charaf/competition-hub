package com.competitionhub.scheduling.dtos.requests;

import static org.assertj.core.api.Assertions.assertThat;

import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import java.time.Instant;
import java.util.UUID;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

class DisruptionRequestValidationTest {
    private static ValidatorFactory factory;
    private static Validator validator;

    @BeforeAll static void setup() { factory = Validation.buildDefaultValidatorFactory(); validator = factory.getValidator(); }
    @AfterAll static void close() { factory.close(); }

    @Test void acceptsOneTargetAndAnIncreasingTimeRange() {
        var request = request(UUID.randomUUID(), null, null, Instant.parse("2026-09-02T10:00:00Z"), Instant.parse("2026-09-02T11:00:00Z"));
        assertThat(validator.validate(request)).isEmpty();
    }

    @Test void rejectsMissingOrMultipleTargets() {
        var start = Instant.parse("2026-09-02T10:00:00Z");
        var end = Instant.parse("2026-09-02T11:00:00Z");
        assertThat(validator.validate(request(null, null, null, start, end))).anyMatch(v -> v.getMessage().contains("exactly one"));
        assertThat(validator.validate(request(UUID.randomUUID(), UUID.randomUUID(), null, start, end))).anyMatch(v -> v.getMessage().contains("exactly one"));
    }

    @Test void rejectsAReversedTimeRange() {
        var request = request(UUID.randomUUID(), null, null, Instant.parse("2026-09-02T11:00:00Z"), Instant.parse("2026-09-02T10:00:00Z"));
        assertThat(validator.validate(request)).anyMatch(v -> v.getMessage().contains("after startAt"));
    }

    private DisruptionRequest request(UUID resource, UUID staff, UUID activity, Instant start, Instant end) {
        return new DisruptionRequest("RESOURCE_UNAVAILABLE", resource, staff, activity, start, end, "Maintenance");
    }
}
