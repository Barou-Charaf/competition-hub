package com.competitionhub.organizationapplications.repositories;

import com.competitionhub.organizationapplications.entities.ApplicationStatus;
import com.competitionhub.organizationapplications.entities.OrganizationApplication;
import jakarta.persistence.LockModeType;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface OrganizationApplicationRepository extends JpaRepository<OrganizationApplication, UUID> {
    Optional<OrganizationApplication> findByIdAndApplicantUserId(UUID id, UUID applicantUserId);
    Page<OrganizationApplication> findByApplicantUserId(UUID applicantUserId, Pageable pageable);
    Page<OrganizationApplication> findByStatus(ApplicationStatus status, Pageable pageable);
    boolean existsByApplicantUserIdAndStatusIn(UUID applicantUserId, Iterable<ApplicationStatus> statuses);
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select application from OrganizationApplication application where application.id = :id")
    Optional<OrganizationApplication> findByIdForUpdate(@Param("id") UUID id);
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select application from OrganizationApplication application where application.id = :id and application.applicantUserId = :userId")
    Optional<OrganizationApplication> findMineByIdForUpdate(@Param("id") UUID id, @Param("userId") UUID userId);
}
