package com.competitionhub.organizationapplications.dtos.requests;

import com.competitionhub.organizationapplications.entities.OrganizationApplication.ApplicationDetails;
import com.competitionhub.organizationapplications.entities.OrganizationType;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record OrganizationApplicationRequest(
        @NotBlank @Size(max = 180) String proposedName,
        @NotNull OrganizationType organizationType,
        @NotBlank @Size(max = 3000) String description,
        @Size(max = 100) String registrationNumber,
        @NotBlank @Email @Size(max = 320) String officialEmail,
        @NotBlank @Size(max = 40) String phone,
        @NotBlank @Size(max = 300) String address,
        @NotBlank @Size(max = 120) String city,
        @Size(max = 500)
        @Pattern(regexp = "^$|https?://.+", message = "Website must use http or https.")
        String website) {

    public ApplicationDetails toDetails() {
        return new ApplicationDetails(
                proposedName, organizationType, description, registrationNumber,
                officialEmail, phone, address, city, website);
    }
}
