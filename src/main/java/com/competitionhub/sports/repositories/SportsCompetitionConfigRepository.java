package com.competitionhub.sports.repositories;

import com.competitionhub.sports.entities.SportsCompetitionConfig;
import java.util.Collection;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface SportsCompetitionConfigRepository extends JpaRepository<SportsCompetitionConfig, UUID> {
    interface SportSummary {
        UUID getCompetitionId();
        String getSportCode();
        String getSportName();
    }

    @Query("""
            select c.competitionId as competitionId, s.code as sportCode, s.name as sportName
            from SportsCompetitionConfig c, Sport s
            where c.sportId = s.id and c.competitionId in :ids
            """)
    List<SportSummary> findSportSummaries(@Param("ids") Collection<UUID> ids);
}
