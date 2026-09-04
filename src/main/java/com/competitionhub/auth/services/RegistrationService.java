package com.competitionhub.auth.services;

import com.competitionhub.auth.dtos.requests.RegisterRequest;
import com.competitionhub.auth.dtos.responses.RegistrationResponse;
import com.competitionhub.exceptions.ConflictException;
import com.competitionhub.exceptions.ErrorCode;
import com.competitionhub.users.entities.User;
import com.competitionhub.users.repositories.UserRepository;
import com.competitionhub.users.services.EmailNormalizer;
import java.time.Clock;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class RegistrationService {

    private static final String EMAIL_UNIQUE_CONSTRAINT = "uk_users_email";

    private final UserRepository userRepository;
    private final EmailNormalizer emailNormalizer;
    private final PasswordEncoder passwordEncoder;
    private final Clock clock;
    private final EmailVerificationService emailVerificationService;

    @Transactional
    public RegistrationResponse register(RegisterRequest request) {
        String normalizedEmail = emailNormalizer.normalize(request.email());
        ensureEmailIsAvailable(normalizedEmail);

        User user = User.createLocal(
                request.name(),
                normalizedEmail,
                passwordEncoder.encode(request.password()),
                clock.instant());

        try {
            User persistedUser = userRepository.saveAndFlush(user);
            emailVerificationService.issueFor(persistedUser);
            return new RegistrationResponse(
                    persistedUser.getId(),
                    persistedUser.getName(),
                    maskEmail(persistedUser.getEmail()),
                    persistedUser.isEmailVerified());
        } catch (DataIntegrityViolationException exception) {
            if (isEmailConstraintViolation(exception)) {
                throw emailAlreadyRegistered();
            }
            throw exception;
        }
    }

    private void ensureEmailIsAvailable(String normalizedEmail) {
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw emailAlreadyRegistered();
        }
    }

    private ConflictException emailAlreadyRegistered() {
        return new ConflictException(
                ErrorCode.EMAIL_ALREADY_REGISTERED,
                "An account already exists for this email address.");
    }

    private boolean isEmailConstraintViolation(DataIntegrityViolationException exception) {
        Throwable cause = exception;
        while (cause != null) {
            String message = cause.getMessage();
            if (message != null && message.contains(EMAIL_UNIQUE_CONSTRAINT)) {
                return true;
            }
            cause = cause.getCause();
        }
        return false;
    }

    private String maskEmail(String email) {
        int separator = email.indexOf('@');
        if (separator <= 0) {
            return "***";
        }
        String localPart = email.substring(0, separator);
        String domain = email.substring(separator);
        String visiblePrefix = localPart.length() == 1 ? "*" : localPart.substring(0, 1) + "***";
        return visiblePrefix + domain;
    }
}
