package com.competitionhub.users.services;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.competitionhub.auth.services.RefreshSessionService;
import com.competitionhub.exceptions.ForbiddenException;
import com.competitionhub.users.dtos.requests.ChangePasswordRequest;
import com.competitionhub.users.dtos.requests.UpdateProfileRequest;
import com.competitionhub.users.entities.User;
import com.competitionhub.users.repositories.UserRepository;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

@ExtendWith(MockitoExtension.class)
class CurrentUserServiceTest {

    private static final UUID USER_ID = UUID.fromString("a304e24d-848b-4e8b-8e28-1b98bcda7311");
    private static final Instant NOW = Instant.parse("2026-09-17T12:00:00Z");

    @Mock private UserRepository users;
    @Mock private PasswordEncoder passwordEncoder;
    @Mock private RefreshSessionService refreshSessions;

    private CurrentUserService service;
    private User user;

    @BeforeEach
    void setUp() {
        service = new CurrentUserService(
                users,
                passwordEncoder,
                refreshSessions,
                Clock.fixed(NOW, ZoneOffset.UTC));
        user = User.createLocal("Original Name", "user@example.com", "old-hash", NOW.minusSeconds(60));
        when(users.findByIdWithPlatformRoles(USER_ID)).thenReturn(Optional.of(user));
    }

    @Test
    void updatesTheAuthenticatedUsersProfile() {
        var response = service.update(USER_ID, new UpdateProfileRequest("  Updated Name  "));

        assertThat(response.name()).isEqualTo("Updated Name");
        assertThat(user.getUpdatedAt()).isEqualTo(NOW);
    }

    @Test
    void changesPasswordAndRevokesEveryRefreshSession() {
        when(passwordEncoder.matches("current-password", "old-hash")).thenReturn(true);
        when(passwordEncoder.encode("a-new-secure-password")).thenReturn("new-hash");

        service.changePassword(USER_ID, new ChangePasswordRequest(
                "current-password",
                "a-new-secure-password"));

        assertThat(user.getPasswordHash()).isEqualTo("new-hash");
        verify(refreshSessions).revokeAllForUser(USER_ID);
    }

    @Test
    void rejectsAnIncorrectCurrentPassword() {
        when(passwordEncoder.matches("wrong-password", "old-hash")).thenReturn(false);

        assertThatThrownBy(() -> service.changePassword(
                        USER_ID,
                        new ChangePasswordRequest("wrong-password", "a-new-secure-password")))
                .isInstanceOf(ForbiddenException.class)
                .hasMessage("The current password is incorrect.");
        verify(refreshSessions, never()).revokeAllForUser(USER_ID);
    }
}
