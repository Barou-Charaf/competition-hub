package com.competitionhub.organizationapplications.entities;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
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
@Table(name = "organization_application_logos")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class OrganizationApplicationLogo {
    @Id @GeneratedValue(strategy = GenerationType.UUID) private UUID id;
    @Column(name = "application_id", nullable = false, unique = true) private UUID applicationId;
    @Column(name = "storage_key", nullable = false, unique = true, length = 500) private String storageKey;
    @Column(name = "original_filename", nullable = false, length = 255) private String originalFilename;
    @Column(name = "content_type", nullable = false, length = 100) private String contentType;
    @Column(name = "size_bytes", nullable = false) private long sizeBytes;
    @Column(name = "checksum_sha256", nullable = false, length = 64) private String checksumSha256;
    @Column(name = "uploaded_at", nullable = false) private Instant uploadedAt;

    public static OrganizationApplicationLogo create(
            UUID applicationId, String storageKey, String filename, String contentType,
            long sizeBytes, String checksum, Instant now) {
        OrganizationApplicationLogo logo = new OrganizationApplicationLogo();
        logo.applicationId = applicationId;
        logo.storageKey = storageKey;
        logo.originalFilename = filename;
        logo.contentType = contentType;
        logo.sizeBytes = sizeBytes;
        logo.checksumSha256 = checksum;
        logo.uploadedAt = now;
        return logo;
    }
}
