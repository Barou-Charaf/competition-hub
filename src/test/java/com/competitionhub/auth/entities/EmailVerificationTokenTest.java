package com.competitionhub.auth.entities;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.competitionhub.users.entities.User;
import java.time.Instant;
import org.junit.jupiter.api.Test;

class EmailVerificationTokenTest {
    private static final Instant NOW = Instant.parse("2026-08-30T10:00:00Z");
    private static final String HASH = "a".repeat(64);

    @Test
    void tokenIsSingleUse() {
        EmailVerificationToken token = EmailVerificationToken.issue(user(), HASH, NOW, NOW.plusSeconds(3600));
        assertThat(token.isUsableAt(NOW.plusSeconds(1))).isTrue();
        token.consume(NOW.plusSeconds(2));
        assertThat(token.isUsableAt(NOW.plusSeconds(3))).isFalse();
        assertThatThrownBy(() -> token.consume(NOW.plusSeconds(4)))
                .isInstanceOf(IllegalStateException.class);
    }

    @Test
    void expiredTokenIsNotUsable() {
        EmailVerificationToken token = EmailVerificationToken.issue(user(), HASH, NOW, NOW.plusSeconds(60));
        assertThat(token.isUsableAt(NOW.plusSeconds(60))).isFalse();
    }

    private User user() {
        return User.createLocal("Ahmed", "ahmed@example.com", "$2a$12$hash", NOW);
    }
}
