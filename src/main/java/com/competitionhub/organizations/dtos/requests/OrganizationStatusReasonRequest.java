package com.competitionhub.organizations.dtos.requests;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record OrganizationStatusReasonRequest(@NotBlank @Size(max = 1000) String reason) { }
