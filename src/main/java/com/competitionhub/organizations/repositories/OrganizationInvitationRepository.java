package com.competitionhub.organizations.repositories;

import com.competitionhub.organizations.entities.InvitationStatus;
import com.competitionhub.organizations.entities.OrganizationInvitation;
import jakarta.persistence.LockModeType;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface OrganizationInvitationRepository extends JpaRepository<OrganizationInvitation, UUID> {
    Page<OrganizationInvitation> findByOrganizationId(UUID organizationId, Pageable pageable);
    Optional<OrganizationInvitation> findByIdAndOrganizationId(UUID id, UUID organizationId);
    boolean existsByOrganizationIdAndEmailAndStatus(
            UUID organizationId, String email, InvitationStatus status);
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select invitation from OrganizationInvitation invitation where invitation.tokenHash = :hash")
    Optional<OrganizationInvitation> findByTokenHashForUpdate(@Param("hash") String tokenHash);
    Optional<OrganizationInvitation> findByTokenHash(String tokenHash);
}
