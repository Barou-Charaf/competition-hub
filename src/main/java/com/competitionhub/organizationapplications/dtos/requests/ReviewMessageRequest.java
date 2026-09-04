package com.competitionhub.organizationapplications.dtos.requests;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ReviewMessageRequest(
        @NotBlank(message = "A review message is required.")
        @Size(max = 2000)
        String message) {
}
