package com.competitionhub.auth.dtos.requests;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ConfirmEmailRequest(
        @NotBlank(message = "Verification token is required.")
        @Size(max = 200, message = "Verification token is invalid.")
        String token) {
}
