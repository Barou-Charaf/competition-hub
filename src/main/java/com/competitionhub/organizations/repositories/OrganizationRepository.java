package com.competitionhub.organizations.repositories;

import com.competitionhub.organizations.entities.Organization;
import com.competitionhub.organizations.entities.OrganizationStatus;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface OrganizationRepository extends JpaRepository<Organization, UUID> {
    boolean existsBySlug(String slug);
    Optional<Organization> findByIdAndStatus(UUID id, OrganizationStatus status);
    Page<Organization> findByStatus(OrganizationStatus status, Pageable pageable);
    @Query("""
            select organization from Organization organization
            where organization.id in (
                select membership.organizationId from OrganizationMembership membership
                where membership.userId = :userId
                  and membership.status = com.competitionhub.organizations.entities.MembershipStatus.ACTIVE
            )
            """)
    Page<Organization> findAccessibleByUserId(@Param("userId") UUID userId, Pageable pageable);
}
