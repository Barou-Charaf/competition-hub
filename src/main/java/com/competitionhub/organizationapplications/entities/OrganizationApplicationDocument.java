package com.competitionhub.organizationapplications.entities;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "organization_application_documents")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class OrganizationApplicationDocument {
    @Id @GeneratedValue(strategy = GenerationType.UUID) private UUID id;
    @Column(name = "application_id", nullable = false) private UUID applicationId;
    @Column(name = "document_type", nullable = false, length = 80) private String documentType;
    @Column(name = "storage_key", nullable = false, unique = true, length = 500) private String storageKey;
    @Column(name = "original_filename", nullable = false, length = 255) private String originalFilename;
    @Column(name = "content_type", nullable = false, length = 100) private String contentType;
    @Column(name = "size_bytes", nullable = false) private long sizeBytes;
    @Column(name = "checksum_sha256", nullable = false, length = 64) private String checksumSha256;
    @Enumerated(EnumType.STRING) @Column(name = "verification_status", nullable = false, length = 30)
    private DocumentVerificationStatus verificationStatus;
    @Column(name = "uploaded_at", nullable = false, updatable = false) private Instant uploadedAt;

    public static OrganizationApplicationDocument create(
            UUID applicationId, String documentType, String storageKey, String filename,
            String contentType, long sizeBytes, String checksum, Instant now) {
        OrganizationApplicationDocument document = new OrganizationApplicationDocument();
        document.applicationId = applicationId;
        document.documentType = documentType;
        document.storageKey = storageKey;
        document.originalFilename = filename;
        document.contentType = contentType;
        document.sizeBytes = sizeBytes;
        document.checksumSha256 = checksum;
        document.verificationStatus = DocumentVerificationStatus.PENDING;
        document.uploadedAt = now;
        return document;
    }
}
