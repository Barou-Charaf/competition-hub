package com.competitionhub.participants.dtos.requests;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.UUID;

public record AddParticipantMemberRequest(
        @NotNull UUID userId,
        @NotBlank @Size(max = 30)
        @Pattern(regexp = "[A-Za-z][A-Za-z0-9_-]*", message = "role must be a simple role name")
        String role) { }
