package com.competitionhub.organizationapplications.services;

import com.competitionhub.exceptions.ConflictException;
import com.competitionhub.exceptions.ErrorCode;
import com.competitionhub.exceptions.ForbiddenException;
import com.competitionhub.exceptions.ResourceNotFoundException;
import com.competitionhub.organizationapplications.dtos.requests.OrganizationApplicationRequest;
import com.competitionhub.organizationapplications.dtos.responses.OrganizationApplicationResponse;
import com.competitionhub.organizationapplications.entities.ApplicationStatus;
import com.competitionhub.organizationapplications.entities.OrganizationApplication;
import com.competitionhub.organizationapplications.repositories.OrganizationApplicationDocumentRepository;
import com.competitionhub.organizationapplications.repositories.OrganizationApplicationRepository;
import com.competitionhub.users.entities.User;
import com.competitionhub.users.repositories.UserRepository;
import java.time.Clock;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class OrganizationApplicationService {
    private final OrganizationApplicationRepository repository;
    private final OrganizationApplicationDocumentRepository documentRepository;
    private final UserRepository userRepository;
    private final Clock clock;

    @Transactional
    public OrganizationApplicationResponse create(UUID userId, OrganizationApplicationRequest request) {
        User user = userRepository.findById(userId).filter(User::isEnabled).orElseThrow(this::notFound);
        if (!user.isEmailVerified()) {
            throw new ForbiddenException(ErrorCode.EMAIL_NOT_VERIFIED, "Verify your email first.");
        }
        if (repository.existsByApplicantUserIdAndStatusIn(userId, List.of(
                ApplicationStatus.DRAFT, ApplicationStatus.PENDING_REVIEW,
                ApplicationStatus.NEEDS_MORE_INFORMATION))) {
            throw new ConflictException(
                    ErrorCode.CONFLICT, "An editable or pending organization application already exists.");
        }
        return OrganizationApplicationResponse.from(repository.save(
                OrganizationApplication.draft(userId, request.toDetails(), clock.instant())), user);
    }

    @Transactional(readOnly = true)
    public Page<OrganizationApplicationResponse> listMine(UUID userId, Pageable pageable) {
        User applicant = userRepository.findById(userId).orElse(null);
        return repository.findByApplicantUserId(userId, pageable)
                .map(application -> OrganizationApplicationResponse.from(application, applicant));
    }

    @Transactional(readOnly = true)
    public OrganizationApplicationResponse getMine(UUID userId, UUID applicationId) {
        return response(findMine(userId, applicationId));
    }

    @Transactional
    public OrganizationApplicationResponse update(
            UUID userId, UUID applicationId, OrganizationApplicationRequest request) {
        OrganizationApplication application = findMine(userId, applicationId);
        requireEditable(application);
        application.update(request.toDetails(), clock.instant());
        return response(application);
    }

    @Transactional
    public OrganizationApplicationResponse submit(UUID userId, UUID applicationId) {
        OrganizationApplication application = findMine(userId, applicationId);
        requireEditable(application);
        if (documentRepository.countByApplicationId(applicationId) == 0) {
            throw new ConflictException(
                    ErrorCode.APPLICATION_DOCUMENT_REQUIRED,
                    "Upload at least one verification document before submission.");
        }
        application.submit(clock.instant());
        return response(application);
    }

    private OrganizationApplication findMine(UUID userId, UUID applicationId) {
        return repository.findByIdAndApplicantUserId(applicationId, userId).orElseThrow(this::notFound);
    }
    private OrganizationApplicationResponse response(OrganizationApplication application) {
        return OrganizationApplicationResponse.from(
                application, userRepository.findById(application.getApplicantUserId()).orElse(null));
    }
    private void requireEditable(OrganizationApplication application) {
        if (!application.isEditable()) {
            throw new ConflictException(
                    ErrorCode.INVALID_APPLICATION_STATE, "This application is not editable.");
        }
    }
    private ResourceNotFoundException notFound() {
        return new ResourceNotFoundException(ErrorCode.RESOURCE_NOT_FOUND, "Application not found.");
    }
}
