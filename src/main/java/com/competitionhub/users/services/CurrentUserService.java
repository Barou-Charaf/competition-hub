package com.competitionhub.users.services;

import com.competitionhub.exceptions.ErrorCode;
import com.competitionhub.exceptions.UnauthorizedException;
import com.competitionhub.users.dtos.responses.UserResponse;
import com.competitionhub.users.entities.User;
import com.competitionhub.users.repositories.UserRepository;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class CurrentUserService {

    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public UserResponse get(UUID userId) {
        User user = userRepository.findByIdWithPlatformRoles(userId)
                .filter(User::isEnabled)
                .orElseThrow(() -> new UnauthorizedException(
                        ErrorCode.AUTHENTICATION_REQUIRED,
                        "Authentication is required."));
        return UserResponse.from(user);
    }
}
