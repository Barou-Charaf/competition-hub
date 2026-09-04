package com.competitionhub.users.services;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.Test;

class EmailNormalizerTest {

    private final EmailNormalizer normalizer = new EmailNormalizer();

    @Test
    void trimsAndLowercasesEmailUsingStableRules() {
        assertThat(normalizer.normalize("  Ahmed.Example@GMAIL.COM "))
                .isEqualTo("ahmed.example@gmail.com");
    }

    @Test
    void rejectsMissingEmail() {
        assertThatThrownBy(() -> normalizer.normalize("  "))
                .isInstanceOf(IllegalArgumentException.class);
    }
}
