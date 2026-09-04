package com.competitionhub.organizationapplications.dtos.responses;

import com.competitionhub.organizationapplications.entities.OrganizationApplicationLogo;
import java.time.Instant;
import java.util.UUID;

public record ApplicationLogoResponse(
        UUID id, String originalFilename, String contentType, long sizeBytes, Instant uploadedAt) {
    public static ApplicationLogoResponse from(OrganizationApplicationLogo value) {
        return new ApplicationLogoResponse(value.getId(), value.getOriginalFilename(),
                value.getContentType(), value.getSizeBytes(), value.getUploadedAt());
    }
}
