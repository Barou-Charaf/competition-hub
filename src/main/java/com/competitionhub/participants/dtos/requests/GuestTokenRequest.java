package com.competitionhub.participants.dtos.requests;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record GuestTokenRequest(@NotBlank @Size(max = 200) String token) {}
