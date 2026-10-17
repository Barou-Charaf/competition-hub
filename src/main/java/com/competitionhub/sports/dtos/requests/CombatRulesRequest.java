package com.competitionhub.sports.dtos.requests;

import com.competitionhub.sports.entities.CombatDrawResolution;
import com.competitionhub.sports.entities.CombatScoringSystem;
import jakarta.validation.constraints.*;
import java.util.List;

public record CombatRulesRequest(
        @NotBlank @Size(max = 120) String rulesetName,
        @NotNull CombatScoringSystem scoringSystem,
        @NotNull CombatDrawResolution drawResolution,
        @Min(1) @Max(20) int rounds,
        @Min(10) @Max(3600) int roundDurationSeconds,
        @Min(0) @Max(1800) int breakDurationSeconds,
        boolean weighInRequired,
        boolean protectiveEquipmentRequired,
        @NotEmpty @Size(max = 30) List<@NotBlank @Size(max = 60) String> weightDivisions) {}
