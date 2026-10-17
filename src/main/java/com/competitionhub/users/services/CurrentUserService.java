package com.competitionhub.users.services;

import com.competitionhub.auth.services.RefreshSessionService;
import com.competitionhub.exceptions.ErrorCode;
import com.competitionhub.exceptions.ForbiddenException;
import com.competitionhub.exceptions.UnauthorizedException;
import com.competitionhub.users.dtos.requests.ChangePasswordRequest;
import com.competitionhub.users.dtos.requests.UpdateProfileRequest;
import com.competitionhub.users.dtos.responses.UserResponse;
import com.competitionhub.users.entities.User;
import com.competitionhub.users.repositories.UserRepository;
import java.time.Clock;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class CurrentUserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final RefreshSessionService refreshSessionService;
    private final Clock clock;

    @Transactional(readOnly = true)
    public UserResponse get(UUID userId) {
        return UserResponse.from(requireUser(userId));
    }

    @Transactional
    public UserResponse update(UUID userId, UpdateProfileRequest request) {
        User user = requireUser(userId);
        user.updateProfile(request.name(), clock.instant());
        return UserResponse.from(user);
    }

    @Transactional
    public void changePassword(UUID userId, ChangePasswordRequest request) {
        User user = requireUser(userId);
        if (user.getPasswordHash() == null
                || !passwordEncoder.matches(request.currentPassword(), user.getPasswordHash())) {
            throw new ForbiddenException(
                    ErrorCode.INVALID_CREDENTIALS,
                    "The current password is incorrect.");
        }
        user.changePassword(passwordEncoder.encode(request.newPassword()), clock.instant());
        refreshSessionService.revokeAllForUser(userId);
    }

    private User requireUser(UUID userId) {
        return userRepository.findByIdWithPlatformRoles(userId)
                .filter(User::isEnabled)
                .orElseThrow(() -> new UnauthorizedException(
                        ErrorCode.AUTHENTICATION_REQUIRED,
                        "Authentication is required."));
    }
}
