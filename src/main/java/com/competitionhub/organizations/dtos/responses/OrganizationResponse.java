package com.competitionhub.organizations.dtos.responses;

import com.competitionhub.organizationapplications.entities.OrganizationType;
import com.competitionhub.organizations.entities.Organization;
import com.competitionhub.organizations.entities.OrganizationStatus;
import java.time.Instant;
import java.util.UUID;

public record OrganizationResponse(
        UUID id, String name, String slug, String description, OrganizationType type,
        String logoUrl, String email, String phone, String address, String city,
        String website, OrganizationStatus status, Instant createdAt, long version) {
    public static OrganizationResponse from(Organization value) {
        return new OrganizationResponse(
                value.getId(), value.getName(), value.getSlug(), value.getDescription(),
                value.getOrganizationType(), value.getLogoUrl(), value.getEmail(), value.getPhone(),
                value.getAddress(), value.getCity(), value.getWebsite(), value.getStatus(),
                value.getCreatedAt(), value.getVersion());
    }
}
