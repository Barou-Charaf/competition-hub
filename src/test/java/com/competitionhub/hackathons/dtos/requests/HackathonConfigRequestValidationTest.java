package com.competitionhub.hackathons.dtos.requests;

import static org.assertj.core.api.Assertions.assertThat;

import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import java.time.Instant;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

class HackathonConfigRequestValidationTest {
    private static ValidatorFactory factory;
    private static Validator validator;

    @BeforeAll
    static void setup() {
        factory = Validation.buildDefaultValidatorFactory();
        validator = factory.getValidator();
    }

    @AfterAll
    static void close() {
        factory.close();
    }

    @Test
    void acceptsAValidPanelConfiguration() {
        var request = new HackathonConfigRequest(
                2, 5, Instant.parse("2026-10-01T12:00:00Z"), 10, "PANEL", true);
        assertThat(validator.validate(request)).isEmpty();
    }

    @Test
    void rejectsAnInvertedTeamRangeAndUnknownJudgingMode() {
        var request = new HackathonConfigRequest(
                5, 2, Instant.parse("2026-10-01T12:00:00Z"), 10, "POPULAR_VOTE", true);
        assertThat(validator.validate(request)).extracting("message")
                .contains("maxTeamSize must be greater than or equal to minTeamSize")
                .anyMatch(message -> message.toString().contains("must match"));
    }
}
