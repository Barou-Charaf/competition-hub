package com.competitionhub.competitions.repositories;
import com.competitionhub.competitions.entities.CompetitionActivity;import java.util.*;import org.springframework.data.jpa.repository.JpaRepository;
public interface CompetitionActivityRepository extends JpaRepository<CompetitionActivity,UUID>{List<CompetitionActivity> findByCompetitionIdOrderBySequence(UUID id);Optional<CompetitionActivity> findByIdAndCompetitionId(UUID id,UUID competitionId);}
