package com.competitionhub.audit.services;

import com.competitionhub.audit.entities.AuditLog;
import com.competitionhub.audit.repositories.AuditLogRepository;
import com.competitionhub.audit.dtos.responses.AuditLogResponse;
import com.competitionhub.organizations.services.TenantAuthorizationService;
import com.competitionhub.users.entities.User;
import com.competitionhub.users.repositories.UserRepository;
import java.time.Clock;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuditService {
    private final AuditLogRepository repository;
    private final UserRepository userRepository;
    private final Clock clock;
    private final TenantAuthorizationService tenantAuthorizationService;

    public void record(UUID organizationId, UUID actorId, String action, String entityType, UUID entityId) {
        repository.save(AuditLog.create(
                organizationId, actorId, action, entityType, entityId, null, clock.instant()));
    }

    @Transactional(readOnly = true)
    public Page<AuditLogResponse> list(UUID actorId, UUID organizationId, Pageable pageable) {
        tenantAuthorizationService.requireManager(actorId, organizationId);
        Page<AuditLog> logs = repository.findByOrganizationIdOrderByOccurredAtDesc(organizationId, pageable);
        Map<UUID, User> actors = userRepository.findAllById(
                        logs.getContent().stream().map(AuditLog::getActorUserId).collect(Collectors.toSet()))
                .stream().collect(Collectors.toMap(User::getId, Function.identity()));
        return logs.map(log -> {
            User actor = actors.get(log.getActorUserId());
            return AuditLogResponse.from(log, actor == null ? null : actor.getName());
        });
    }
}
