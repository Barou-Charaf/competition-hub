package com.competitionhub.resources.dtos.requests;

import static org.assertj.core.api.Assertions.assertThat;

import com.competitionhub.resources.entities.AvailabilityType;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import java.time.Instant;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

class CreateAvailabilityRequestValidationTest {
    private static ValidatorFactory validatorFactory;
    private static Validator validator;

    @BeforeAll
    static void createValidator() {
        validatorFactory = Validation.buildDefaultValidatorFactory();
        validator = validatorFactory.getValidator();
    }

    @AfterAll
    static void closeValidator() {
        validatorFactory.close();
    }

    @Test
    void acceptsAForwardMovingAvailabilityRange() {
        var request = new CreateAvailabilityRequest(
                Instant.parse("2026-09-02T10:00:00Z"),
                Instant.parse("2026-09-02T12:00:00Z"),
                AvailabilityType.AVAILABLE,
                "Training");

        assertThat(validator.validate(request)).isEmpty();
    }

    @Test
    void rejectsAnAvailabilityRangeThatDoesNotMoveForward() {
        var request = new CreateAvailabilityRequest(
                Instant.parse("2026-09-02T12:00:00Z"),
                Instant.parse("2026-09-02T10:00:00Z"),
                AvailabilityType.UNAVAILABLE,
                "Maintenance");

        assertThat(validator.validate(request))
                .extracting(violation -> violation.getPropertyPath().toString())
                .contains("validRange");
    }
}
