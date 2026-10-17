package com.competitionhub.users.entities;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.Instant;
import org.junit.jupiter.api.Test;

class UserTest {

    private static final Instant CREATED_AT = Instant.parse("2026-08-30T09:00:00Z");

    @Test
    void localUserStartsEnabledAndUnverifiedWithoutPlatformRoles() {
        User user = User.createLocal(
                "  Ahmed Example  ",
                "ahmed@example.com",
                "$2a$12$abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ12",
                CREATED_AT);

        assertThat(user.getName()).isEqualTo("Ahmed Example");
        assertThat(user.getEmail()).isEqualTo("ahmed@example.com");
        assertThat(user.isEnabled()).isTrue();
        assertThat(user.isEmailVerified()).isFalse();
        assertThat(user.getPlatformRoles()).isEmpty();
        assertThat(user.getCreatedAt()).isEqualTo(CREATED_AT);
        assertThat(user.getUpdatedAt()).isEqualTo(CREATED_AT);
    }

    @Test
    void entityRequiresEmailToBeNormalizedBeforeCreation() {
        assertThatThrownBy(() -> User.createLocal(
                        "Ahmed",
                        " Ahmed@Example.COM ",
                        "$2a$12$abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ12",
                        CREATED_AT))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("normalized");
    }

    @Test
    void verificationAndRoleGrantAreExplicitIdempotentStateChanges() {
        User user = User.createLocal(
                "Ahmed",
                "ahmed@example.com",
                "$2a$12$abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ12",
                CREATED_AT);
        Instant changedAt = CREATED_AT.plusSeconds(60);

        user.markEmailVerified(changedAt);
        user.grantPlatformRole(PlatformRole.PLATFORM_ADMIN, changedAt);
        user.markEmailVerified(changedAt.plusSeconds(60));

        assertThat(user.isEmailVerified()).isTrue();
        assertThat(user.getPlatformRoles()).containsExactly(PlatformRole.PLATFORM_ADMIN);
        assertThat(user.getUpdatedAt()).isEqualTo(changedAt);
    }

    @Test
    void stateChangeRejectsTimeMovingBackwards() {
        User user = User.createLocal(
                "Ahmed",
                "ahmed@example.com",
                "$2a$12$abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ12",
                CREATED_AT);

        assertThatThrownBy(() -> user.disable(CREATED_AT.minusSeconds(1)))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("before");
    }

    @Test
    void profileAndPasswordChangesUpdateAccountState() {
        User user = User.createLocal(
                "Ahmed",
                "ahmed@example.com",
                "old-hash",
                CREATED_AT);
        Instant changedAt = CREATED_AT.plusSeconds(60);

        user.updateProfile("  Ahmed Benali  ", changedAt);
        user.changePassword("new-hash", changedAt.plusSeconds(60));

        assertThat(user.getName()).isEqualTo("Ahmed Benali");
        assertThat(user.getPasswordHash()).isEqualTo("new-hash");
        assertThat(user.getUpdatedAt()).isEqualTo(changedAt.plusSeconds(60));
    }
}
