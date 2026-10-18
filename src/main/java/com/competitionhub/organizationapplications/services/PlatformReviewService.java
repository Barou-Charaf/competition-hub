package com.competitionhub.organizationapplications.services;

import com.competitionhub.audit.services.AuditService;
import com.competitionhub.exceptions.ConflictException;
import com.competitionhub.exceptions.ErrorCode;
import com.competitionhub.exceptions.ResourceNotFoundException;
import com.competitionhub.notifications.services.NotificationService;
import com.competitionhub.organizationapplications.dtos.responses.OrganizationApplicationResponse;
import com.competitionhub.organizationapplications.entities.ApplicationReviewEntry;
import com.competitionhub.organizationapplications.entities.ApplicationStatus;
import com.competitionhub.organizationapplications.entities.OrganizationApplication;
import com.competitionhub.organizationapplications.repositories.ApplicationReviewEntryRepository;
import com.competitionhub.organizationapplications.repositories.OrganizationApplicationDocumentRepository;
import com.competitionhub.organizationapplications.repositories.OrganizationApplicationLogoRepository;
import com.competitionhub.organizationapplications.repositories.OrganizationApplicationRepository;
import com.competitionhub.organizations.dtos.responses.MembershipResponse;
import com.competitionhub.organizations.dtos.responses.OrganizationApprovalResponse;
import com.competitionhub.organizations.dtos.responses.OrganizationResponse;
import com.competitionhub.organizations.entities.Organization;
import com.competitionhub.organizations.entities.OrganizationMembership;
import com.competitionhub.organizations.repositories.OrganizationMembershipRepository;
import com.competitionhub.organizations.repositories.OrganizationRepository;
import com.competitionhub.users.entities.User;
import com.competitionhub.users.repositories.UserRepository;
import java.text.Normalizer;
import java.time.Clock;
import java.time.Instant;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@PreAuthorize("hasRole('PLATFORM_ADMIN')")
public class PlatformReviewService {
    private final OrganizationApplicationRepository applicationRepository;
    private final OrganizationApplicationDocumentRepository documentRepository;
    private final OrganizationApplicationLogoRepository logoRepository;
    private final ApplicationReviewEntryRepository reviewEntryRepository;
    private final OrganizationRepository organizationRepository;
    private final OrganizationMembershipRepository membershipRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final AuditService auditService;
    private final Clock clock;

    @Transactional(readOnly = true)
    public Page<OrganizationApplicationResponse> list(ApplicationStatus status, Pageable pageable) {
        Page<OrganizationApplication> page = status == null
                ? applicationRepository.findAll(pageable)
                : applicationRepository.findByStatus(status, pageable);
        Map<UUID, User> applicants = userRepository.findAllById(
                        page.getContent().stream().map(OrganizationApplication::getApplicantUserId)
                                .collect(Collectors.toSet()))
                .stream().collect(Collectors.toMap(User::getId, Function.identity()));
        return page.map(application -> OrganizationApplicationResponse.from(
                application, applicants.get(application.getApplicantUserId())));
    }

    @Transactional(readOnly = true)
    public OrganizationApplicationResponse get(UUID id) {
        return response(find(id));
    }

    @Transactional
    public OrganizationApplicationResponse requestInformation(UUID id, UUID reviewerId, String message) {
        OrganizationApplication application = lockPending(id);
        Instant now = clock.instant();
        application.requestInformation(reviewerId, message, now);
        recordReview(application, reviewerId, "REQUEST_INFORMATION", message, now);
        notificationService.create(application.getApplicantUserId(), "ORGANIZATION_INFORMATION_REQUESTED",
                "More information requested", message, "ORGANIZATION_APPLICATION", id);
        return response(application);
    }

    @Transactional
    public OrganizationApplicationResponse reject(UUID id, UUID reviewerId, String reason) {
        OrganizationApplication application = lockPending(id);
        Instant now = clock.instant();
        application.reject(reviewerId, reason, now);
        recordReview(application, reviewerId, "REJECT", reason, now);
        notificationService.create(application.getApplicantUserId(), "ORGANIZATION_APPLICATION_REJECTED",
                "Organization application rejected", reason, "ORGANIZATION_APPLICATION", id);
        auditService.record(null, reviewerId, "ORGANIZATION_APPLICATION_REJECTED",
                "ORGANIZATION_APPLICATION", id);
        return response(application);
    }

    @Transactional
    public OrganizationApprovalResponse approve(UUID id, UUID reviewerId) {
        OrganizationApplication application = lockPending(id);
        if (documentRepository.countByApplicationId(id) == 0) {
            throw new ConflictException(ErrorCode.APPLICATION_DOCUMENT_REQUIRED,
                    "The application has no verification document.");
        }
        User applicant = userRepository.findById(application.getApplicantUserId())
                .filter(User::isEnabled).filter(User::isEmailVerified)
                .orElseThrow(() -> new ConflictException(
                        ErrorCode.CONFLICT, "The applicant account is not eligible for approval."));
        Instant now = clock.instant();
        Organization organization = Organization.fromApprovedApplication(
                application, uniqueSlug(application.getProposedName()), now);
        logoRepository.findByApplicationId(id).ifPresent(organization::associateApprovedLogo);
        organization = organizationRepository.saveAndFlush(organization);
        OrganizationMembership owner = membershipRepository.save(
                OrganizationMembership.owner(organization.getId(), applicant.getId(), now));
        application.approve(reviewerId, organization.getId(), now);
        recordReview(application, reviewerId, "APPROVE", null, now);
        auditService.record(organization.getId(), reviewerId, "ORGANIZATION_APPROVED",
                "ORGANIZATION", organization.getId());
        notificationService.create(applicant.getId(), "ORGANIZATION_APPLICATION_APPROVED",
                "Organization approved", organization.getName() + " is ready to use.",
                "ORGANIZATION", organization.getId());
        return new OrganizationApprovalResponse(
                OrganizationApplicationResponse.from(application, applicant),
                OrganizationResponse.from(organization), MembershipResponse.from(owner));
    }

    private OrganizationApplication lockPending(UUID id) {
        OrganizationApplication value = applicationRepository.findByIdForUpdate(id)
                .orElseThrow(this::notFound);
        if (value.getStatus() != ApplicationStatus.PENDING_REVIEW) {
            throw new ConflictException(
                    ErrorCode.APPLICATION_ALREADY_REVIEWED, "The application is no longer pending review.");
        }
        return value;
    }
    private OrganizationApplication find(UUID id) {
        return applicationRepository.findById(id).orElseThrow(this::notFound);
    }
    private OrganizationApplicationResponse response(OrganizationApplication application) {
        return OrganizationApplicationResponse.from(
                application, userRepository.findById(application.getApplicantUserId()).orElse(null));
    }
    private void recordReview(OrganizationApplication application, UUID reviewerId,
                              String action, String message, Instant now) {
        reviewEntryRepository.save(ApplicationReviewEntry.create(
                application.getId(), reviewerId, action, message, now));
    }
    private String uniqueSlug(String name) {
        String base = Normalizer.normalize(name, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "").toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-").replaceAll("(^-|-$)", "");
        if (base.isBlank()) base = "organization";
        String candidate = base;
        int suffix = 2;
        while (organizationRepository.existsBySlug(candidate)) candidate = base + "-" + suffix++;
        return candidate;
    }
    private ResourceNotFoundException notFound() {
        return new ResourceNotFoundException(ErrorCode.RESOURCE_NOT_FOUND, "Application not found.");
    }
}
