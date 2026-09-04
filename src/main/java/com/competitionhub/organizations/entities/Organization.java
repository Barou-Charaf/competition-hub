package com.competitionhub.organizations.entities;

import com.competitionhub.organizationapplications.entities.OrganizationApplication;
import com.competitionhub.organizationapplications.entities.OrganizationApplicationLogo;
import com.competitionhub.organizationapplications.entities.OrganizationType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import java.time.Instant;
import java.util.UUID;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "organizations")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Organization {
    @Id @GeneratedValue(strategy = GenerationType.UUID) private UUID id;
    @Column(name = "source_application_id", nullable = false, unique = true) private UUID sourceApplicationId;
    @Column(nullable = false, length = 180) private String name;
    @Column(nullable = false, unique = true, length = 200) private String slug;
    @Column(nullable = false, length = 3000) private String description;
    @Enumerated(EnumType.STRING) @Column(name = "organization_type", nullable = false, length = 40)
    private OrganizationType organizationType;
    @Column(name = "logo_url", length = 500) private String logoUrl;
    @Column(name = "logo_storage_key", length = 500) private String logoStorageKey;
    @Column(name = "logo_filename", length = 255) private String logoFilename;
    @Column(name = "logo_content_type", length = 100) private String logoContentType;
    @Column(name = "logo_size_bytes") private Long logoSizeBytes;
    @Column(nullable = false, columnDefinition = "citext", length = 320) private String email;
    @Column(nullable = false, length = 40) private String phone;
    @Column(nullable = false, length = 300) private String address;
    @Column(nullable = false, length = 120) private String city;
    @Column(length = 500) private String website;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 30) private OrganizationStatus status;
    @Column(name = "created_at", nullable = false, updatable = false) private Instant createdAt;
    @Column(name = "updated_at", nullable = false) private Instant updatedAt;
    @Version @Column(nullable = false) private long version;

    private Organization(OrganizationApplication application, String slug, Instant now) {
        sourceApplicationId = application.getId();
        name = application.getProposedName();
        this.slug = slug;
        description = application.getDescription();
        organizationType = application.getOrganizationType();
        email = application.getOfficialEmail();
        phone = application.getPhone();
        address = application.getAddress();
        city = application.getCity();
        website = application.getWebsite();
        status = OrganizationStatus.ACTIVE;
        createdAt = now;
        updatedAt = now;
    }

    public static Organization fromApprovedApplication(
            OrganizationApplication application, String slug, Instant now) {
        return new Organization(application, slug, now);
    }

    public void associateApprovedLogo(OrganizationApplicationLogo logo) {
        if (logo == null) return;
        logoStorageKey = logo.getStorageKey();
        logoFilename = logo.getOriginalFilename();
        logoContentType = logo.getContentType();
        logoSizeBytes = logo.getSizeBytes();
    }

    public void replaceStoredLogo(String storageKey, String filename, String contentType, long sizeBytes, Instant now) {
        requireActive();
        logoStorageKey = storageKey;
        logoFilename = filename;
        logoContentType = contentType;
        logoSizeBytes = sizeBytes;
        updatedAt = now;
    }

    public void updateProfile(
            String description, String email, String phone, String address,
            String city, String website, String logoUrl, Instant now) {
        requireActive();
        this.description = description.trim();
        this.email = email.trim().toLowerCase();
        this.phone = phone.trim();
        this.address = address.trim();
        this.city = city.trim();
        this.website = blankToNull(website);
        this.logoUrl = blankToNull(logoUrl);
        updatedAt = now;
    }

    public void suspend(Instant now) {
        if (status != OrganizationStatus.ACTIVE) throw new IllegalStateException("Organization is not active.");
        status = OrganizationStatus.SUSPENDED;
        updatedAt = now;
    }
    public void reactivate(Instant now) {
        if (status != OrganizationStatus.SUSPENDED) throw new IllegalStateException("Organization is not suspended.");
        status = OrganizationStatus.ACTIVE;
        updatedAt = now;
    }
    public void requireActive() {
        if (status != OrganizationStatus.ACTIVE) throw new IllegalStateException("Organization is not active.");
    }
    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
