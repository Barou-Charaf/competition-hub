package com.competitionhub.organizations.services;

import com.competitionhub.audit.services.AuditService;
import com.competitionhub.exceptions.ErrorCode;
import com.competitionhub.exceptions.ResourceNotFoundException;
import com.competitionhub.organizations.dtos.responses.OrganizationResponse;
import com.competitionhub.organizations.entities.Organization;
import com.competitionhub.organizations.entities.OrganizationStatus;
import com.competitionhub.organizations.repositories.OrganizationRepository;
import java.time.Clock;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@PreAuthorize("hasRole('PLATFORM_ADMIN')")
public class PlatformOrganizationService {
    private final OrganizationRepository repository;
    private final AuditService auditService;
    private final Clock clock;
    @Transactional(readOnly = true)
    public Page<OrganizationResponse> list(OrganizationStatus status, Pageable pageable) {
        return (status == null ? repository.findAll(pageable) : repository.findByStatus(status, pageable))
                .map(OrganizationResponse::from);
    }
    @Transactional
    public OrganizationResponse suspend(UUID id, UUID actorId, String reason) {
        Organization value = find(id);
        value.suspend(clock.instant());
        auditService.record(id, actorId, "ORGANIZATION_SUSPENDED", "ORGANIZATION", id);
        return OrganizationResponse.from(value);
    }
    @Transactional
    public OrganizationResponse reactivate(UUID id, UUID actorId, String reason) {
        Organization value = find(id);
        value.reactivate(clock.instant());
        auditService.record(id, actorId, "ORGANIZATION_REACTIVATED", "ORGANIZATION", id);
        return OrganizationResponse.from(value);
    }
    private Organization find(UUID id) {
        return repository.findById(id).orElseThrow(() -> new ResourceNotFoundException(
                ErrorCode.RESOURCE_NOT_FOUND, "Organization not found."));
    }
}
