package com.competitionhub.competitions.repositories;
import com.competitionhub.competitions.entities.*; import java.util.*; import org.springframework.data.domain.*; import org.springframework.data.jpa.repository.JpaRepository;
public interface CompetitionRepository extends JpaRepository<Competition,UUID>{
 Page<Competition> findByOrganizationId(UUID organizationId,Pageable pageable); boolean existsByOrganizationIdAndSlug(UUID organizationId,String slug);
 Optional<Competition> findByIdAndOrganizationId(UUID id,UUID organizationId); Optional<Competition> findBySlugAndVisibilityAndPublishedAtIsNotNull(String slug,CompetitionVisibility visibility);
 Page<Competition> findByVisibilityAndPublishedAtIsNotNullAndStatusNotAndEndDateAfter(
         CompetitionVisibility visibility,
         CompetitionStatus excludedStatus,
         java.time.LocalDate expiredOnOrBefore,
         Pageable pageable);
 @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
 @org.springframework.data.jpa.repository.Query("select c from Competition c where c.id=:id") Optional<Competition> findByIdForUpdate(@org.springframework.data.repository.query.Param("id") UUID id);
}
