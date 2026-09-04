package com.competitionhub.organizationapplications.repositories;

import com.competitionhub.organizationapplications.entities.ApplicationReviewEntry;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ApplicationReviewEntryRepository extends JpaRepository<ApplicationReviewEntry, UUID> {
    List<ApplicationReviewEntry> findByApplicationIdOrderByCreatedAt(UUID applicationId);
}
