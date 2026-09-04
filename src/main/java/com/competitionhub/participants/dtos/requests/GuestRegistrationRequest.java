package com.competitionhub.participants.dtos.requests;

import com.competitionhub.participants.entities.ParticipantType;
import jakarta.validation.constraints.*;

public record GuestRegistrationRequest(
        @NotBlank @Size(max = 150) String contactName,
        @NotBlank @Email @Size(max = 320) String email,
        @NotNull ParticipantType type,
        @NotBlank @Size(max = 180) String displayName,
        @Min(1) @Max(100) int teamSize,
        @Size(max = 0, message = "Leave this field empty.") String website) {}
