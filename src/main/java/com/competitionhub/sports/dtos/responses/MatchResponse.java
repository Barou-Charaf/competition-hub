package com.competitionhub.sports.dtos.responses;

import com.competitionhub.sports.entities.MatchDecision;
import com.competitionhub.sports.entities.MatchStatus;
import com.competitionhub.sports.entities.SportMatch;
import java.util.Map;
import java.util.UUID;

public record MatchResponse(
        UUID id,
        UUID activityId,
        UUID homeParticipantId,
        String homeParticipantName,
        UUID awayParticipantId,
        String awayParticipantName,
        UUID homeSourceMatchId,
        UUID awaySourceMatchId,
        Integer homeScore,
        Integer awayScore,
        UUID winnerParticipantId,
        String winnerParticipantName,
        MatchDecision resultDecision,
        MatchStatus status,
        int roundNumber,
        int matchNumber) {
    public static MatchResponse from(SportMatch match, Map<UUID, String> names) {
        return new MatchResponse(
                match.getId(), match.getActivityId(),
                match.getHomeParticipantId(), names.get(match.getHomeParticipantId()),
                match.getAwayParticipantId(), names.get(match.getAwayParticipantId()),
                match.getHomeSourceMatchId(), match.getAwaySourceMatchId(),
                match.getHomeScore(), match.getAwayScore(),
                match.getWinnerParticipantId(), names.get(match.getWinnerParticipantId()),
                match.getResultDecision(), match.getMatchStatus(),
                match.getRoundNumber(), match.getMatchNumber());
    }
}
