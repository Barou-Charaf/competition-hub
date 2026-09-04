package com.competitionhub.config;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.password.PasswordEncoder;

class PasswordConfigTest {

    @Test
    void bcryptEncoderProducesSaltedHashesAndVerifiesPasswords() {
        PasswordEncoder encoder = new PasswordConfig().passwordEncoder(4);

        String firstHash = encoder.encode("A strong local password");
        String secondHash = encoder.encode("A strong local password");

        assertThat(firstHash).isNotEqualTo(secondHash);
        assertThat(encoder.matches("A strong local password", firstHash)).isTrue();
        assertThat(encoder.matches("wrong password", firstHash)).isFalse();
    }
}
