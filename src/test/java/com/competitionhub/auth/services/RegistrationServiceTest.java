package com.competitionhub.auth.services;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.competitionhub.auth.dtos.requests.RegisterRequest;
import com.competitionhub.auth.dtos.responses.RegistrationResponse;
import com.competitionhub.exceptions.ConflictException;
import com.competitionhub.exceptions.ErrorCode;
import com.competitionhub.users.entities.User;
import com.competitionhub.users.repositories.UserRepository;
import com.competitionhub.users.services.EmailNormalizer;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

@ExtendWith(MockitoExtension.class)
class RegistrationServiceTest {

    private static final Instant NOW = Instant.parse("2026-08-30T10:00:00Z");
    private static final String HASH = "$2a$12$abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ1";

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private EmailVerificationService emailVerificationService;

    private RegistrationService registrationService;

    @BeforeEach
    void setUp() {
        registrationService = new RegistrationService(
                userRepository,
                new EmailNormalizer(),
                passwordEncoder,
                Clock.fixed(NOW, ZoneOffset.UTC),
                emailVerificationService);
    }

    @Test
    void registersNormalizedUnverifiedUserWithEncodedPassword() {
        UUID userId = UUID.fromString("1fa06e7d-7cb4-4ad2-a88b-2623272c9fd8");
        RegisterRequest request = new RegisterRequest(
                "Ahmed Example",
                "  AHMED@Example.COM ",
                "a sufficiently long password");
        when(userRepository.existsByEmail("ahmed@example.com")).thenReturn(false);
        when(passwordEncoder.encode(request.password())).thenReturn(HASH);
        when(userRepository.saveAndFlush(any(User.class))).thenAnswer(invocation -> {
            User user = invocation.getArgument(0);
            ReflectionTestUtils.setField(user, "id", userId);
            return user;
        });

        RegistrationResponse response = registrationService.register(request);

        assertThat(response.userId()).isEqualTo(userId);
        assertThat(response.name()).isEqualTo("Ahmed Example");
        assertThat(response.maskedEmail()).isEqualTo("a***@example.com");
        assertThat(response.emailVerified()).isFalse();

        ArgumentCaptor<User> userCaptor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).saveAndFlush(userCaptor.capture());
        assertThat(userCaptor.getValue().getEmail()).isEqualTo("ahmed@example.com");
        assertThat(userCaptor.getValue().getPasswordHash()).isEqualTo(HASH);
        assertThat(userCaptor.getValue().getPasswordHash()).doesNotContain(request.password());
        verify(emailVerificationService).issueFor(userCaptor.getValue());
    }

    @Test
    void rejectsKnownDuplicateBeforeHashingPassword() {
        RegisterRequest request = new RegisterRequest(
                "Ahmed",
                "AHMED@example.com",
                "a sufficiently long password");
        when(userRepository.existsByEmail("ahmed@example.com")).thenReturn(true);

        assertThatThrownBy(() -> registrationService.register(request))
                .isInstanceOfSatisfying(ConflictException.class, exception ->
                        assertThat(exception.getErrorCode())
                                .isEqualTo(ErrorCode.EMAIL_ALREADY_REGISTERED));

        verify(passwordEncoder, never()).encode(any());
        verify(userRepository, never()).saveAndFlush(any());
        verify(emailVerificationService, never()).issueFor(any());
    }

    @Test
    void translatesConcurrentUniqueEmailViolationToDomainConflict() {
        RegisterRequest request = new RegisterRequest(
                "Ahmed",
                "ahmed@example.com",
                "a sufficiently long password");
        when(userRepository.existsByEmail("ahmed@example.com")).thenReturn(false);
        when(passwordEncoder.encode(request.password())).thenReturn(HASH);
        when(userRepository.saveAndFlush(any(User.class)))
                .thenThrow(new DataIntegrityViolationException(
                        "duplicate key violates constraint uk_users_email"));

        assertThatThrownBy(() -> registrationService.register(request))
                .isInstanceOfSatisfying(ConflictException.class, exception ->
                        assertThat(exception.getErrorCode())
                                .isEqualTo(ErrorCode.EMAIL_ALREADY_REGISTERED));
    }
}
