package com.competitionhub.users.dtos.requests;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ChangePasswordRequest(
        @NotBlank(message = "Current password is required.")
        @Size(max = 72, message = "Current password must not exceed 72 characters.")
        String currentPassword,

        @NotBlank(message = "New password is required.")
        @Size(
                min = 12,
                max = 72,
                message = "New password must contain between 12 and 72 characters.")
        String newPassword) {
}
