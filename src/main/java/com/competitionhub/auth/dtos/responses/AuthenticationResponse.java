package com.competitionhub.auth.dtos.responses;

import com.competitionhub.users.dtos.responses.UserResponse;

public record AuthenticationResponse(
        String accessToken,
        String tokenType,
        long expiresIn,
        UserResponse user) {
}
