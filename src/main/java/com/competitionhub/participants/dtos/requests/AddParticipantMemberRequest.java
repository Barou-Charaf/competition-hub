package com.competitionhub.participants.dtos.requests;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record AddParticipantMemberRequest(
        @NotBlank @Email @Size(max = 320) String email,
        @NotBlank @Size(max = 30)
        @Pattern(regexp = "[A-Za-z][A-Za-z0-9_-]*", message = "role must be a simple role name")
        String role) { }
