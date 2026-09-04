package com.competitionhub.auth.dtos.requests;

import static org.assertj.core.api.Assertions.assertThat;

import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

class RegisterRequestValidationTest {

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
    void acceptsValidRegistrationInput() {
        RegisterRequest request = new RegisterRequest(
                "Ahmed Example",
                "ahmed@example.com",
                "a sufficiently long password");

        assertThat(validator.validate(request)).isEmpty();
    }

    @Test
    void rejectsBlankNameInvalidEmailAndShortPassword() {
        RegisterRequest request = new RegisterRequest(" ", "not-an-email", "short");

        assertThat(validator.validate(request))
                .extracting(violation -> violation.getPropertyPath().toString())
                .contains("name", "email", "password");
    }
}
