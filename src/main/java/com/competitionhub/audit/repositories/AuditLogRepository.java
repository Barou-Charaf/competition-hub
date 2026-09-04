package com.competitionhub.audit.repositories;

import com.competitionhub.audit.entities.AuditLog;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AuditLogRepository extends JpaRepository<AuditLog, UUID> {
    Page<AuditLog> findByOrganizationIdOrderByOccurredAtDesc(UUID organizationId, Pageable pageable);
}
