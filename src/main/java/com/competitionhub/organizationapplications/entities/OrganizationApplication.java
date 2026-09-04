package com.competitionhub.organizationapplications.entities;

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
import java.util.Objects;
import java.util.UUID;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "organization_applications")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class OrganizationApplication {

    @Id @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    @Column(name = "applicant_user_id", nullable = false)
    private UUID applicantUserId;
    @Column(name = "proposed_name", nullable = false, length = 180)
    private String proposedName;
    @Enumerated(EnumType.STRING) @Column(name = "organization_type", nullable = false, length = 40)
    private OrganizationType organizationType;
    @Column(nullable = false, length = 3000)
    private String description;
    @Column(name = "registration_number", length = 100)
    private String registrationNumber;
    @Column(name = "official_email", nullable = false, columnDefinition = "citext", length = 320)
    private String officialEmail;
    @Column(nullable = false, length = 40)
    private String phone;
    @Column(nullable = false, length = 300)
    private String address;
    @Column(nullable = false, length = 120)
    private String city;
    @Column(length = 500)
    private String website;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 40)
    private ApplicationStatus status;
    @Column(name = "submitted_at") private Instant submittedAt;
    @Column(name = "reviewed_at") private Instant reviewedAt;
    @Column(name = "reviewed_by_user_id") private UUID reviewedByUserId;
    @Column(name = "rejection_reason", length = 2000) private String rejectionReason;
    @Column(name = "review_message", length = 2000) private String reviewMessage;
    @Column(name = "approved_organization_id") private UUID approvedOrganizationId;
    @Column(name = "created_at", nullable = false, updatable = false) private Instant createdAt;
    @Column(name = "updated_at", nullable = false) private Instant updatedAt;
    @Version @Column(nullable = false) private long version;

    private OrganizationApplication(UUID applicantUserId, ApplicationDetails details, Instant now) {
        this.applicantUserId = Objects.requireNonNull(applicantUserId);
        apply(details);
        this.status = ApplicationStatus.DRAFT;
        this.createdAt = Objects.requireNonNull(now);
        this.updatedAt = now;
    }

    public static OrganizationApplication draft(UUID applicantUserId, ApplicationDetails details, Instant now) {
        return new OrganizationApplication(applicantUserId, details, now);
    }

    public void update(ApplicationDetails details, Instant now) {
        requireEditable();
        apply(details);
        updatedAt = now;
    }

    public void submit(Instant now) {
        requireEditable();
        status = ApplicationStatus.PENDING_REVIEW;
        submittedAt = now;
        updatedAt = now;
        reviewMessage = null;
    }

    public void requestInformation(UUID reviewerId, String message, Instant now) {
        requirePending();
        status = ApplicationStatus.NEEDS_MORE_INFORMATION;
        reviewedByUserId = reviewerId;
        reviewedAt = now;
        reviewMessage = requireText(message, "message");
        updatedAt = now;
    }

    public void reject(UUID reviewerId, String reason, Instant now) {
        requirePending();
        status = ApplicationStatus.REJECTED;
        reviewedByUserId = reviewerId;
        reviewedAt = now;
        rejectionReason = requireText(reason, "reason");
        updatedAt = now;
    }

    public void approve(UUID reviewerId, UUID organizationId, Instant now) {
        requirePending();
        status = ApplicationStatus.APPROVED;
        reviewedByUserId = reviewerId;
        reviewedAt = now;
        approvedOrganizationId = Objects.requireNonNull(organizationId);
        updatedAt = now;
    }

    public boolean isEditable() {
        return status == ApplicationStatus.DRAFT || status == ApplicationStatus.NEEDS_MORE_INFORMATION;
    }

    private void apply(ApplicationDetails details) {
        Objects.requireNonNull(details);
        proposedName = requireText(details.proposedName(), "proposedName");
        organizationType = Objects.requireNonNull(details.organizationType());
        description = requireText(details.description(), "description");
        registrationNumber = trimNullable(details.registrationNumber());
        officialEmail = requireText(details.officialEmail(), "officialEmail").toLowerCase();
        phone = requireText(details.phone(), "phone");
        address = requireText(details.address(), "address");
        city = requireText(details.city(), "city");
        website = trimNullable(details.website());
    }

    private void requireEditable() {
        if (!isEditable()) throw new IllegalStateException("Application is not editable.");
    }
    private void requirePending() {
        if (status != ApplicationStatus.PENDING_REVIEW) {
            throw new IllegalStateException("Application is not pending review.");
        }
    }
    private static String requireText(String value, String name) {
        if (value == null || value.isBlank()) throw new IllegalArgumentException(name + " is required.");
        return value.trim();
    }
    private static String trimNullable(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    public record ApplicationDetails(
            String proposedName,
            OrganizationType organizationType,
            String description,
            String registrationNumber,
            String officialEmail,
            String phone,
            String address,
            String city,
            String website) {
    }
}
