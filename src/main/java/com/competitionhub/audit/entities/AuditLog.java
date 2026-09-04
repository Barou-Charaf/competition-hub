package com.competitionhub.audit.entities;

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
@Table(name = "audit_logs")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class AuditLog {
    @Id @GeneratedValue(strategy = GenerationType.UUID) private UUID id;
    @Column(name = "organization_id") private UUID organizationId;
    @Column(name = "actor_user_id", nullable = false) private UUID actorUserId;
    @Column(nullable = false, length = 100) private String action;
    @Column(name = "entity_type", nullable = false, length = 80) private String entityType;
    @Column(name = "entity_id", nullable = false) private UUID entityId;
    @Column(name = "occurred_at", nullable = false, updatable = false) private Instant occurredAt;
    @Column(name = "metadata_json", columnDefinition = "text") private String metadataJson;

    public static AuditLog create(UUID organizationId, UUID actorId, String action,
                                  String entityType, UUID entityId, String metadataJson, Instant now) {
        AuditLog log = new AuditLog();
        log.organizationId = organizationId;
        log.actorUserId = actorId;
        log.action = action;
        log.entityType = entityType;
        log.entityId = entityId;
        log.metadataJson = metadataJson;
        log.occurredAt = now;
        return log;
    }
}
