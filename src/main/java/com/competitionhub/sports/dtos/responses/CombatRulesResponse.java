package com.competitionhub.sports.dtos.responses;

import com.competitionhub.sports.entities.*;
import java.util.List;

public record CombatRulesResponse(
        String rulesetName,
        CombatScoringSystem scoringSystem,
        CombatDrawResolution drawResolution,
        int rounds,
        int roundDurationSeconds,
        int breakDurationSeconds,
        boolean weighInRequired,
        boolean protectiveEquipmentRequired,
        List<String> weightDivisions) {
    public static CombatRulesResponse from(SportsCompetitionConfig config) {
        if (config.getCombatScoringSystem() == null) return null;
        return new CombatRulesResponse(config.getRulesetName(), config.getCombatScoringSystem(),
                config.getCombatDrawResolution(), config.getBoutRounds(), config.getRoundDurationSeconds(),
                config.getBreakDurationSeconds(), Boolean.TRUE.equals(config.getWeighInRequired()),
                Boolean.TRUE.equals(config.getProtectiveEquipmentRequired()),
                List.copyOf(config.getWeightDivisions()));
    }
}
