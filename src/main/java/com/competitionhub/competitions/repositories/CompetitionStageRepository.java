package com.competitionhub.competitions.repositories;
import com.competitionhub.competitions.entities.CompetitionStage;import java.util.*;import org.springframework.data.jpa.repository.JpaRepository;
public interface CompetitionStageRepository extends JpaRepository<CompetitionStage,UUID>{List<CompetitionStage> findByCompetitionIdOrderBySequence(UUID id);Optional<CompetitionStage> findByIdAndCompetitionId(UUID id,UUID competitionId);}
