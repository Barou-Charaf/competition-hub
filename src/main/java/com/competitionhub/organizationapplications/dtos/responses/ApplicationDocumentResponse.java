package com.competitionhub.organizationapplications.dtos.responses;

import com.competitionhub.organizationapplications.entities.DocumentVerificationStatus;
import com.competitionhub.organizationapplications.entities.OrganizationApplicationDocument;
import java.time.Instant;
import java.util.UUID;

public record ApplicationDocumentResponse(
        UUID id, String documentType, String originalFilename, String contentType,
        long sizeBytes, DocumentVerificationStatus verificationStatus, Instant uploadedAt) {
    public static ApplicationDocumentResponse from(OrganizationApplicationDocument value) {
        return new ApplicationDocumentResponse(value.getId(), value.getDocumentType(),
                value.getOriginalFilename(), value.getContentType(), value.getSizeBytes(),
                value.getVerificationStatus(), value.getUploadedAt());
    }
}
