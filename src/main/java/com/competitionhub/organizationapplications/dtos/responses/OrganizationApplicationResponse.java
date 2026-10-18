package com.competitionhub.organizationapplications.dtos.responses;

import com.competitionhub.organizationapplications.entities.ApplicationStatus;
import com.competitionhub.organizationapplications.entities.OrganizationApplication;
import com.competitionhub.organizationapplications.entities.OrganizationType;
import com.competitionhub.users.entities.User;
import java.time.Instant;
import java.util.UUID;

public record OrganizationApplicationResponse(
        UUID id,
        UUID applicantUserId,
        String applicantName,
        String applicantEmail,
        String proposedName,
        OrganizationType organizationType,
        String description,
        String registrationNumber,
        String officialEmail,
        String phone,
        String address,
        String city,
        String website,
        ApplicationStatus status,
        Instant submittedAt,
        Instant reviewedAt,
        String reviewMessage,
        String rejectionReason,
        UUID approvedOrganizationId,
        long version) {
    public static OrganizationApplicationResponse from(OrganizationApplication value, User applicant) {
        return new OrganizationApplicationResponse(
                value.getId(), value.getApplicantUserId(), applicant == null ? null : applicant.getName(),
                applicant == null ? null : applicant.getEmail(), value.getProposedName(),
                value.getOrganizationType(), value.getDescription(), value.getRegistrationNumber(),
                value.getOfficialEmail(), value.getPhone(), value.getAddress(), value.getCity(),
                value.getWebsite(), value.getStatus(), value.getSubmittedAt(), value.getReviewedAt(),
                value.getReviewMessage(), value.getRejectionReason(), value.getApprovedOrganizationId(),
                value.getVersion());
    }
}
