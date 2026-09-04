package com.competitionhub.organizationapplications.repositories;

import com.competitionhub.organizationapplications.entities.OrganizationApplicationDocument;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrganizationApplicationDocumentRepository
        extends JpaRepository<OrganizationApplicationDocument, UUID> {
    List<OrganizationApplicationDocument> findByApplicationIdOrderByUploadedAt(UUID applicationId);
    Optional<OrganizationApplicationDocument> findByIdAndApplicationId(UUID id, UUID applicationId);
    long countByApplicationId(UUID applicationId);
}
