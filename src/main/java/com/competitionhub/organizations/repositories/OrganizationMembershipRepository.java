package com.competitionhub.organizations.repositories;

import com.competitionhub.organizations.entities.MembershipStatus;
import com.competitionhub.organizations.entities.OrganizationMembership;
import com.competitionhub.organizations.entities.OrganizationRole;
import com.competitionhub.organizations.entities.OrganizationStatus;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface OrganizationMembershipRepository extends JpaRepository<OrganizationMembership, UUID> {
    Optional<OrganizationMembership> findByOrganizationIdAndUserIdAndStatus(
            UUID organizationId, UUID userId, MembershipStatus status);
    Optional<OrganizationMembership> findByIdAndOrganizationId(UUID id, UUID organizationId);
    Page<OrganizationMembership> findByOrganizationId(UUID organizationId, Pageable pageable);
    @Query("""
            select membership from OrganizationMembership membership
            join Organization organization on organization.id = membership.organizationId
            where membership.userId = :userId
              and membership.status = :membershipStatus
              and organization.status = :organizationStatus
            """)
    Page<OrganizationMembership> findAccessibleByUserId(
            @Param("userId") UUID userId,
            @Param("membershipStatus") MembershipStatus membershipStatus,
            @Param("organizationStatus") OrganizationStatus organizationStatus,
            Pageable pageable);
    boolean existsByOrganizationIdAndUserId(UUID organizationId, UUID userId);
    long countByOrganizationIdAndRoleAndStatus(
            UUID organizationId, OrganizationRole role, MembershipStatus status);
}
