package com.competitionhub.sports.dtos.requests;

import com.competitionhub.sports.entities.CompetitionFormat;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

public record SportsConfigRequest(
        @NotBlank @Size(max=40) String sportCode,
        @NotNull CompetitionFormat format,
        @Positive int matchDurationMinutes,
        @PositiveOrZero int minimumRestMinutes,
        @PositiveOrZero int winPoints,
        @PositiveOrZero int drawPoints,
        @PositiveOrZero int lossPoints,
        @Valid CombatRulesRequest combatRules) {}
