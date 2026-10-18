package com.competitionhub.audit.dtos.responses;

import com.competitionhub.audit.entities.AuditLog;
import java.time.Instant;
import java.util.UUID;

public record AuditLogResponse(
        UUID id,
        UUID actorUserId,
        String actorName,
        String action,
        String entityType,
        UUID entityId,
        Instant occurredAt) {
    public static AuditLogResponse from(AuditLog value, String actorName) {
        return new AuditLogResponse(value.getId(), value.getActorUserId(), actorName, value.getAction(),
                value.getEntityType(), value.getEntityId(), value.getOccurredAt());
    }
}
