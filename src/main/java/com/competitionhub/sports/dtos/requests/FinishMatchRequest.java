package com.competitionhub.sports.dtos.requests;

import com.competitionhub.sports.entities.MatchDecision;
import jakarta.validation.constraints.PositiveOrZero;
import java.util.UUID;

public record FinishMatchRequest(
        @PositiveOrZero int homeScore,
        @PositiveOrZero int awayScore,
        UUID winnerParticipantId,
        MatchDecision decision) {}
