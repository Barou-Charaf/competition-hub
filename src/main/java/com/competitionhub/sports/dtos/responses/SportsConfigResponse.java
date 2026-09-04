package com.competitionhub.sports.dtos.responses;

import com.competitionhub.sports.entities.CompetitionFormat;
import com.competitionhub.sports.entities.Sport;
import com.competitionhub.sports.entities.SportsCompetitionConfig;
import java.util.UUID;

public record SportsConfigResponse(
        UUID competitionId,
        String sportCode,
        String sportName,
        CompetitionFormat format,
        int matchDurationMinutes,
        int minimumRestMinutes,
        int winPoints,
        int drawPoints,
        int lossPoints) {
    public static SportsConfigResponse from(SportsCompetitionConfig config, Sport sport) {
        return new SportsConfigResponse(config.getCompetitionId(), sport.getCode(), sport.getName(),
                config.getFormat(), config.getMatchDurationMinutes(), config.getMinimumRestMinutes(),
                config.getWinPoints(), config.getDrawPoints(), config.getLossPoints());
    }
}
