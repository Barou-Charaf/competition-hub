package com.competitionhub.organizations.dtos.requests;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record UpdateOrganizationRequest(
        @NotBlank @Size(max = 3000) String description,
        @NotBlank @Email @Size(max = 320) String email,
        @NotBlank @Size(max = 40) String phone,
        @NotBlank @Size(max = 300) String address,
        @NotBlank @Size(max = 120) String city,
        @Size(max = 500) @Pattern(regexp = "^$|https?://.+") String website,
        @Size(max = 500) @Pattern(regexp = "^$|https?://.+") String logoUrl) { }
