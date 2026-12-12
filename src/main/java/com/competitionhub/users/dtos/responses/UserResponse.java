package com.competitionhub.users.dtos.responses;

import com.competitionhub.users.entities.PlatformRole;
import com.competitionhub.users.entities.User;
import java.time.Instant;
import java.util.Set;
import java.util.UUID;

public record UserResponse(
        UUID id,
        String name,
        String email,
        boolean emailVerified,
        boolean enabled,
        Set<PlatformRole> platformRoles,
        Instant createdAt,
        Instant updatedAt,
        boolean hasProfilePhoto) {

    public UserResponse {
        platformRoles = Set.copyOf(platformRoles);
    }

    public static UserResponse from(User user) {
        return new UserResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.isEmailVerified(),
                user.isEnabled(),
                user.getPlatformRoles(),
                user.getCreatedAt(),
                user.getUpdatedAt(),
                user.getProfilePhotoKey() != null);
    }
}
