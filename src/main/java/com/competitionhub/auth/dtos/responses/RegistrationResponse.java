package com.competitionhub.auth.dtos.responses;

import java.util.UUID;

public record RegistrationResponse(
        UUID userId,
        String name,
        String maskedEmail,
        boolean emailVerified) {
}
