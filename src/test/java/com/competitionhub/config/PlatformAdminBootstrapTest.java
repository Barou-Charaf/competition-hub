package com.competitionhub.config;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import com.competitionhub.users.entities.PlatformRole;
import com.competitionhub.users.entities.User;
import com.competitionhub.users.repositories.UserRepository;
import com.competitionhub.users.services.EmailNormalizer;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

@ExtendWith(MockitoExtension.class)
class PlatformAdminBootstrapTest {

    private static final Instant NOW = Instant.parse("2026-10-17T10:00:00Z");
    private static final String NAME = "Platform Administrator";
    private static final String EMAIL = "admin@example.com";
    private static final String PASSWORD = "a-valid-test-password";

    @Mock
    private UserRepository users;

    @Mock
    private PasswordEncoder passwordEncoder;

    private EmailNormalizer emailNormalizer;
    private Clock clock;

    @BeforeEach
    void setUp() {
        emailNormalizer = new EmailNormalizer();
        clock = Clock.fixed(NOW, ZoneOffset.UTC);
    }

    @Test
    void createsVerifiedEnabledAdministratorWhenConfiguredEmailDoesNotExist() {
        when(users.findByEmail(EMAIL)).thenReturn(Optional.empty());
        when(passwordEncoder.encode(PASSWORD)).thenReturn("bcrypt-hash");

        bootstrap(NAME, " ADMIN@EXAMPLE.COM ", PASSWORD).run(null);

        ArgumentCaptor<User> captor = ArgumentCaptor.forClass(User.class);
        verify(users).saveAndFlush(captor.capture());
        User administrator = captor.getValue();
        assertThat(administrator.getName()).isEqualTo(NAME);
        assertThat(administrator.getEmail()).isEqualTo(EMAIL);
        assertThat(administrator.getPasswordHash()).isEqualTo("bcrypt-hash");
        assertThat(administrator.isEnabled()).isTrue();
        assertThat(administrator.isEmailVerified()).isTrue();
        assertThat(administrator.getPlatformRoles()).containsExactly(PlatformRole.PLATFORM_ADMIN);
    }

    @Test
    void existingUserNeedsOnlyEmailAndNeverUsesBootstrapPassword() {
        User existing = User.createLocal("Existing User", EMAIL, "existing-hash", NOW.minusSeconds(60));
        when(users.findByEmail(EMAIL)).thenReturn(Optional.of(existing));

        bootstrap("", EMAIL, "obsolete").run(null);

        assertThat(existing.isEmailVerified()).isTrue();
        assertThat(existing.getPlatformRoles()).containsExactly(PlatformRole.PLATFORM_ADMIN);
        assertThat(existing.getPasswordHash()).isEqualTo("existing-hash");
        verify(passwordEncoder, never()).encode(any());
        verify(users, never()).saveAndFlush(any());
    }

    @Test
    void doesNothingWhenAllBootstrapConfigurationIsEmpty() {
        bootstrap("", "", "").run(null);

        verifyNoInteractions(users, passwordEncoder);
    }

    @Test
    void requiresCreationCredentialsOnlyAfterEmailLookupFindsNoUser() {
        when(users.findByEmail(EMAIL)).thenReturn(Optional.empty());
        PlatformAdminBootstrap bootstrap = bootstrap(NAME, EMAIL, "");

        assertThatThrownBy(() -> bootstrap.run(null))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("PLATFORM_ADMIN_PASSWORD");
        verify(users).findByEmail(EMAIL);
        verifyNoInteractions(passwordEncoder);
    }

    @Test
    void rejectsBootstrapFieldsWithoutAnEmailBeforeAccessingDatabase() {
        PlatformAdminBootstrap bootstrap = bootstrap(NAME, "", PASSWORD);

        assertThatThrownBy(() -> bootstrap.run(null))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("PLATFORM_ADMIN_EMAIL");
        verifyNoInteractions(users, passwordEncoder);
    }

    @Test
    void refusesToPromoteDisabledExistingAccount() {
        User existing = User.createLocal("Disabled User", EMAIL, "existing-hash", NOW.minusSeconds(120));
        existing.disable(NOW.minusSeconds(60));
        when(users.findByEmail(EMAIL)).thenReturn(Optional.of(existing));

        PlatformAdminBootstrap bootstrap = bootstrap(NAME, EMAIL, PASSWORD);

        assertThatThrownBy(() -> bootstrap.run(null))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("disabled account");
        assertThat(existing.getPlatformRoles()).isEmpty();
        verify(passwordEncoder, never()).encode(any());
    }

    private PlatformAdminBootstrap bootstrap(String name, String email, String password) {
        return new PlatformAdminBootstrap(
                users,
                emailNormalizer,
                passwordEncoder,
                clock,
                name,
                email,
                password);
    }
}
