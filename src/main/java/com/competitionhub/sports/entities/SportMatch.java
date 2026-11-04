package com.competitionhub.sports.entities;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.Set;
import java.util.UUID;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "sport_matches")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class SportMatch {
    private static final Set<MatchDecision> TIE_BREAK_DECISIONS = Set.of(
            MatchDecision.GOLDEN_POINT,
            MatchDecision.SUPERIORITY,
            MatchDecision.JUDGES_DECISION,
            MatchDecision.EXTRA_ROUND,
            MatchDecision.OVERTIME);

    @Id @GeneratedValue(strategy = GenerationType.UUID) private UUID id;
    @Column(name = "organization_id", nullable = false) private UUID organizationId;
    @Column(name = "competition_id", nullable = false) private UUID competitionId;
    @Column(name = "activity_id", nullable = false, unique = true) private UUID activityId;
    @Column(name = "home_participant_id") private UUID homeParticipantId;
    @Column(name = "away_participant_id") private UUID awayParticipantId;
    @Column(name = "home_source_match_id") private UUID homeSourceMatchId;
    @Column(name = "away_source_match_id") private UUID awaySourceMatchId;
    @Column(name = "home_score") private Integer homeScore;
    @Column(name = "away_score") private Integer awayScore;
    @Column(name = "winner_participant_id") private UUID winnerParticipantId;
    @Column(name = "actual_started_at") private Instant actualStartedAt;
    @Column(name = "actual_ended_at") private Instant actualEndedAt;
    @Enumerated(EnumType.STRING)
    @Column(name = "result_decision", length = 40)
    private MatchDecision resultDecision;
    @Enumerated(EnumType.STRING)
    @Column(name = "match_status", nullable = false, length = 30)
    private MatchStatus matchStatus;
    @Column(name = "round_number", nullable = false) private int roundNumber;
    @Column(name = "match_number", nullable = false) private int matchNumber;
    @Version private long version;

    public static SportMatch direct(UUID organizationId, UUID competitionId, UUID activityId,
            UUID home, UUID away, int round, int number) {
        SportMatch match = base(organizationId, competitionId, activityId, round, number);
        match.homeParticipantId = home;
        match.awayParticipantId = away;
        return match;
    }

    public static SportMatch dependent(UUID organizationId, UUID competitionId, UUID activityId,
            UUID homeSource, UUID awaySource, int round, int number) {
        SportMatch match = base(organizationId, competitionId, activityId, round, number);
        match.homeSourceMatchId = homeSource;
        match.awaySourceMatchId = awaySource;
        return match;
    }

    private static SportMatch base(UUID organizationId, UUID competitionId, UUID activityId,
            int round, int number) {
        SportMatch match = new SportMatch();
        match.organizationId = organizationId;
        match.competitionId = competitionId;
        match.activityId = activityId;
        match.roundNumber = round;
        match.matchNumber = number;
        match.matchStatus = MatchStatus.CREATED;
        return match;
    }

    public boolean ready() {
        return homeParticipantId != null && awayParticipantId != null;
    }

    public void start(Instant now) {
        if (matchStatus != MatchStatus.CREATED || !ready()) {
            throw new IllegalStateException("Match cannot start.");
        }
        actualStartedAt = now;
        matchStatus = MatchStatus.IN_PROGRESS;
    }

    public void finish(int home, int away, boolean drawAllowed, UUID selectedWinner,
            MatchDecision decision, Instant now) {
        if (matchStatus != MatchStatus.IN_PROGRESS || home < 0 || away < 0 || !ready()) {
            throw new IllegalStateException("Invalid match result.");
        }

        UUID resolvedWinner;
        MatchDecision resolvedDecision;
        if (home == away) {
            if (selectedWinner == null) {
                if (!drawAllowed || (decision != null && decision != MatchDecision.DRAW)) {
                    throw new IllegalStateException("A tied match requires an official winner and decision.");
                }
                resolvedWinner = null;
                resolvedDecision = MatchDecision.DRAW;
            } else {
                if ((!selectedWinner.equals(homeParticipantId) && !selectedWinner.equals(awayParticipantId))
                        || decision == null || !TIE_BREAK_DECISIONS.contains(decision)) {
                    throw new IllegalStateException("Invalid tie-break winner or decision.");
                }
                resolvedWinner = selectedWinner;
                resolvedDecision = decision;
            }
        } else {
            UUID scoreWinner = home > away ? homeParticipantId : awayParticipantId;
            if ((selectedWinner != null && !selectedWinner.equals(scoreWinner))
                    || (decision != null && decision != MatchDecision.REGULAR_SCORE)) {
                throw new IllegalStateException("The winner must match the recorded score.");
            }
            resolvedWinner = scoreWinner;
            resolvedDecision = MatchDecision.REGULAR_SCORE;
        }

        homeScore = home;
        awayScore = away;
        winnerParticipantId = resolvedWinner;
        resultDecision = resolvedDecision;
        actualEndedAt = now;
        matchStatus = MatchStatus.FINISHED;
    }

    public void resolveSource(UUID source, UUID winner) {
        if (source.equals(homeSourceMatchId)) homeParticipantId = winner;
        if (source.equals(awaySourceMatchId)) awayParticipantId = winner;
    }
}
