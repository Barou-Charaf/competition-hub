package com.competitionhub.organizationapplications.repositories;

import com.competitionhub.organizationapplications.entities.OrganizationApplicationLogo;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrganizationApplicationLogoRepository
        extends JpaRepository<OrganizationApplicationLogo, UUID> {
    Optional<OrganizationApplicationLogo> findByApplicationId(UUID applicationId);
}
