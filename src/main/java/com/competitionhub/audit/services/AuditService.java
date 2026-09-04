package com.competitionhub.audit.services;

import com.competitionhub.audit.entities.AuditLog;
import com.competitionhub.audit.repositories.AuditLogRepository;
import java.time.Clock;
import java.util.UUID;
import com.competitionhub.audit.dtos.responses.AuditLogResponse;
import com.competitionhub.organizations.services.TenantAuthorizationService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuditService {
    private final AuditLogRepository repository;
    private final Clock clock;
    private final TenantAuthorizationService tenantAuthorizationService;

    public void record(UUID organizationId, UUID actorId, String action, String entityType, UUID entityId) {
        repository.save(AuditLog.create(
                organizationId, actorId, action, entityType, entityId, null, clock.instant()));
    }

    @Transactional(readOnly = true)
    public Page<AuditLogResponse> list(UUID actorId, UUID organizationId, Pageable pageable) {
        tenantAuthorizationService.requireManager(actorId, organizationId);
        return repository.findByOrganizationIdOrderByOccurredAtDesc(organizationId, pageable)
                .map(AuditLogResponse::from);
    }
}
