package com.competitionhub.sports.services;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.when;

import com.competitionhub.audit.services.AuditService;
import com.competitionhub.competitions.entities.ActivityStatus;
import com.competitionhub.competitions.entities.CompetitionActivity;
import com.competitionhub.competitions.entities.Competition;
import com.competitionhub.competitions.entities.CompetitionStatus;
import com.competitionhub.competitions.repositories.CompetitionActivityRepository;
import com.competitionhub.competitions.services.CompetitionService;
import com.competitionhub.exceptions.ConflictException;
import com.competitionhub.exceptions.BadRequestException;
import com.competitionhub.participants.entities.CompetitionParticipant;
import com.competitionhub.participants.repositories.CompetitionParticipantRepository;
import com.competitionhub.sports.entities.CompetitionFormat;
import com.competitionhub.sports.entities.CombatDrawResolution;
import com.competitionhub.sports.entities.CombatScoringSystem;
import com.competitionhub.sports.entities.MatchStatus;
import com.competitionhub.sports.entities.Sport;
import com.competitionhub.sports.entities.SportMatch;
import com.competitionhub.sports.entities.SportsCompetitionConfig;
import com.competitionhub.sports.entities.SportCategory;
import com.competitionhub.sports.dtos.requests.CombatRulesRequest;
import com.competitionhub.sports.dtos.requests.SportsConfigRequest;
import com.competitionhub.sports.repositories.SportMatchRepository;
import com.competitionhub.sports.repositories.SportRepository;
import com.competitionhub.sports.repositories.SportsCompetitionConfigRepository;
import java.time.Clock;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class SportsServiceTest {
    private static final UUID ACTOR = UUID.fromString("11111111-1111-1111-1111-111111111111");
    private static final UUID COMPETITION = UUID.fromString("22222222-2222-2222-2222-222222222222");
    private static final UUID MATCH = UUID.fromString("33333333-3333-3333-3333-333333333333");
    private static final UUID ACTIVITY = UUID.fromString("44444444-4444-4444-4444-444444444444");
    private static final UUID HOME = UUID.fromString("55555555-5555-5555-5555-555555555555");
    private static final UUID AWAY = UUID.fromString("66666666-6666-6666-6666-666666666666");

    @Mock private CompetitionService competitions;
    @Mock private SportRepository sports;
    @Mock private SportsCompetitionConfigRepository configs;
    @Mock private SportMatchRepository matches;
    @Mock private CompetitionParticipantRepository participants;
    @Mock private CompetitionActivityRepository activities;
    @Mock private MatchStartPolicy startPolicy;
    @Mock private AuditService audit;
    @Mock private SportsCompetitionConfig config;
    @Mock private Sport sport;
    @Mock private SportMatch match;
    @Mock private CompetitionActivity activity;
    @Mock private Competition competition;
    @Mock private CompetitionParticipant home;
    @Mock private CompetitionParticipant away;

    @Test
    void returnsReadableSportsConfigurationToMembers() {
        UUID sportId = UUID.randomUUID();
        when(configs.findById(COMPETITION)).thenReturn(Optional.of(config));
        when(config.getSportId()).thenReturn(sportId);
        when(config.getCompetitionId()).thenReturn(COMPETITION);
        when(config.getFormat()).thenReturn(CompetitionFormat.ROUND_ROBIN);
        when(config.getMatchDurationMinutes()).thenReturn(90);
        when(config.getMinimumRestMinutes()).thenReturn(60);
        when(config.getWinPoints()).thenReturn(3);
        when(config.getDrawPoints()).thenReturn(1);
        when(sports.findById(sportId)).thenReturn(Optional.of(sport));
        when(sport.getCode()).thenReturn("FOOTBALL");
        when(sport.getName()).thenReturn("Football");

        var response = service().config(ACTOR, COMPETITION);

        assertThat(response.sportName()).isEqualTo("Football");
        assertThat(response.format()).isEqualTo(CompetitionFormat.ROUND_ROBIN);
        verify(competitions).get(ACTOR, COMPETITION);
    }

    @Test
    void exposesPublicMatchPairingsAndBracketSources() {
        UUID sourceHome = UUID.randomUUID();
        UUID sourceAway = UUID.randomUUID();
        when(matches.findByCompetitionIdOrderByMatchNumber(COMPETITION)).thenReturn(List.of(match));
        when(match.getId()).thenReturn(MATCH);
        when(match.getActivityId()).thenReturn(ACTIVITY);
        when(match.getHomeParticipantId()).thenReturn(HOME);
        when(match.getAwayParticipantId()).thenReturn(AWAY);
        when(match.getHomeSourceMatchId()).thenReturn(sourceHome);
        when(match.getAwaySourceMatchId()).thenReturn(sourceAway);
        when(match.getMatchStatus()).thenReturn(MatchStatus.CREATED);
        when(match.getRoundNumber()).thenReturn(2);
        when(match.getMatchNumber()).thenReturn(5);
        when(participants.findAllById(any())).thenReturn(List.of(home, away));
        when(home.getId()).thenReturn(HOME);
        when(home.getDisplayName()).thenReturn("Ahmed");
        when(away.getId()).thenReturn(AWAY);
        when(away.getDisplayName()).thenReturn("Omar");
        when(startPolicy.evaluate(match)).thenReturn(new MatchStartPolicy.Eligibility(
                false, false, null, null, null, null));

        var response = service().publicMatches(COMPETITION).get(0);

        assertThat(response.homeParticipantName()).isEqualTo("Ahmed");
        assertThat(response.awayParticipantName()).isEqualTo("Omar");
        assertThat(response.homeSourceMatchId()).isEqualTo(sourceHome);
        assertThat(response.awaySourceMatchId()).isEqualTo(sourceAway);
        verify(competitions).requirePubliclyVisible(COMPETITION);
    }

    @Test
    void startsTheMatchAndItsScheduledActivityTogether() {
        when(matches.findById(MATCH)).thenReturn(Optional.of(match));
        when(competitions.requireManage(ACTOR, COMPETITION)).thenReturn(competition);
        when(match.getCompetitionId()).thenReturn(COMPETITION);
        when(match.getActivityId()).thenReturn(ACTIVITY);
        when(match.getHomeParticipantId()).thenReturn(HOME);
        when(match.getAwayParticipantId()).thenReturn(AWAY);
        when(match.getMatchStatus()).thenReturn(MatchStatus.IN_PROGRESS);
        when(activities.findById(ACTIVITY)).thenReturn(Optional.of(activity));
        when(participants.findAllById(any())).thenReturn(List.of(home, away));
        when(home.getId()).thenReturn(HOME);
        when(home.getDisplayName()).thenReturn("Atlas FC");
        when(away.getId()).thenReturn(AWAY);
        when(away.getDisplayName()).thenReturn("Rabat United");
        when(startPolicy.evaluate(match)).thenReturn(new MatchStartPolicy.Eligibility(
                true, false, null, null, java.time.Instant.parse("2026-11-03T10:00:00Z"),
                java.time.Instant.parse("2026-11-03T10:10:00Z")));

        var response = service().start(ACTOR, MATCH, false);

        assertThat(response.homeParticipantName()).isEqualTo("Atlas FC");
        assertThat(response.awayParticipantName()).isEqualTo("Rabat United");
        verify(match).start(any(java.time.Instant.class));
        verify(activity).start();
        verify(competition).beginCompetition(any(java.time.Instant.class));
    }

    @Test
    void requiresExplicitConfirmationBeforeAnEarlyStart() {
        when(matches.findById(MATCH)).thenReturn(Optional.of(match));
        when(match.getCompetitionId()).thenReturn(COMPETITION);
        when(match.getActivityId()).thenReturn(ACTIVITY);
        when(competitions.requireManage(ACTOR, COMPETITION)).thenReturn(competition);
        when(activities.findById(ACTIVITY)).thenReturn(Optional.of(activity));
        when(startPolicy.evaluate(match)).thenReturn(new MatchStartPolicy.Eligibility(
                true, true, null, null, java.time.Instant.parse("2026-11-03T11:00:00Z"),
                java.time.Instant.parse("2026-11-03T11:10:00Z")));

        assertThatThrownBy(() -> service().start(ACTOR, MATCH, false))
                .isInstanceOf(ConflictException.class)
                .hasMessageContaining("Confirm the early start");

        verify(match, never()).start(any(java.time.Instant.class));
    }

    @Test
    void startsEarlyAfterExplicitConfirmation() {
        when(matches.findById(MATCH)).thenReturn(Optional.of(match));
        when(match.getCompetitionId()).thenReturn(COMPETITION);
        when(match.getActivityId()).thenReturn(ACTIVITY);
        when(match.getHomeParticipantId()).thenReturn(HOME);
        when(match.getAwayParticipantId()).thenReturn(AWAY);
        when(match.getMatchStatus()).thenReturn(MatchStatus.IN_PROGRESS);
        when(competitions.requireManage(ACTOR, COMPETITION)).thenReturn(competition);
        when(activities.findById(ACTIVITY)).thenReturn(Optional.of(activity));
        when(startPolicy.evaluate(match)).thenReturn(new MatchStartPolicy.Eligibility(
                true, true, null, null, java.time.Instant.parse("2026-11-03T11:00:00Z"),
                java.time.Instant.parse("2026-11-03T11:10:00Z")));
        when(participants.findAllById(any())).thenReturn(List.of(home, away));
        when(home.getId()).thenReturn(HOME);
        when(home.getDisplayName()).thenReturn("Atlas FC");
        when(away.getId()).thenReturn(AWAY);
        when(away.getDisplayName()).thenReturn("Rabat United");

        service().start(ACTOR, MATCH, true);

        verify(match).start(any(java.time.Instant.class));
        verify(activity).start();
    }

    @Test
    void finishesCompetitionAutomaticallyWhenTheLastMatchFinishes() {
        when(matches.findById(MATCH)).thenReturn(Optional.of(match));
        when(match.getCompetitionId()).thenReturn(COMPETITION);
        when(match.getActivityId()).thenReturn(ACTIVITY);
        when(match.getId()).thenReturn(MATCH);
        when(match.getMatchStatus()).thenReturn(MatchStatus.FINISHED);
        when(match.getHomeParticipantId()).thenReturn(HOME);
        when(match.getAwayParticipantId()).thenReturn(AWAY);
        when(competitions.requireManage(ACTOR, COMPETITION)).thenReturn(competition);
        when(competition.getId()).thenReturn(COMPETITION);
        when(configs.findById(COMPETITION)).thenReturn(Optional.of(config));
        when(config.getFormat()).thenReturn(CompetitionFormat.ROUND_ROBIN);
        when(activities.findById(ACTIVITY)).thenReturn(Optional.of(activity));
        when(matches.findByCompetitionIdOrderByMatchNumber(COMPETITION)).thenReturn(List.of(match));
        when(participants.findAllById(any())).thenReturn(List.of(home, away));
        when(home.getId()).thenReturn(HOME);
        when(away.getId()).thenReturn(AWAY);
        when(startPolicy.evaluate(match)).thenReturn(new MatchStartPolicy.Eligibility(
                false, false, null, null, null, null));

        service().finish(ACTOR, MATCH, 2, 1, null, null);

        verify(match).finish(org.mockito.ArgumentMatchers.eq(2), org.mockito.ArgumentMatchers.eq(1),
                org.mockito.ArgumentMatchers.eq(true), org.mockito.ArgumentMatchers.isNull(),
                org.mockito.ArgumentMatchers.isNull(), any(java.time.Instant.class));
        verify(activity).finish();
        verify(competition).finishCompetition(any(java.time.Instant.class));
        verify(audit).record(any(), org.mockito.ArgumentMatchers.eq(ACTOR),
                org.mockito.ArgumentMatchers.eq("COMPETITION_FINISHED"),
                org.mockito.ArgumentMatchers.eq("COMPETITION"),
                org.mockito.ArgumentMatchers.eq(COMPETITION));
    }

    @Test
    void keepsCompetitionInProgressWhileAnotherMatchIsUnfinished() {
        SportMatch pendingMatch = org.mockito.Mockito.mock(SportMatch.class);
        when(matches.findById(MATCH)).thenReturn(Optional.of(match));
        when(match.getCompetitionId()).thenReturn(COMPETITION);
        when(match.getActivityId()).thenReturn(ACTIVITY);
        when(match.getId()).thenReturn(MATCH);
        when(match.getMatchStatus()).thenReturn(MatchStatus.FINISHED);
        when(match.getHomeParticipantId()).thenReturn(HOME);
        when(match.getAwayParticipantId()).thenReturn(AWAY);
        when(pendingMatch.getMatchStatus()).thenReturn(MatchStatus.CREATED);
        when(competitions.requireManage(ACTOR, COMPETITION)).thenReturn(competition);
        when(competition.getId()).thenReturn(COMPETITION);
        when(configs.findById(COMPETITION)).thenReturn(Optional.of(config));
        when(config.getFormat()).thenReturn(CompetitionFormat.ROUND_ROBIN);
        when(activities.findById(ACTIVITY)).thenReturn(Optional.of(activity));
        when(matches.findByCompetitionIdOrderByMatchNumber(COMPETITION))
                .thenReturn(List.of(match, pendingMatch));
        when(participants.findAllById(any())).thenReturn(List.of(home, away));
        when(home.getId()).thenReturn(HOME);
        when(away.getId()).thenReturn(AWAY);
        when(startPolicy.evaluate(match)).thenReturn(new MatchStartPolicy.Eligibility(
                false, false, null, null, null, null));

        service().finish(ACTOR, MATCH, 2, 1, null, null);

        verify(competition, never()).finishCompetition(any(java.time.Instant.class));
        verify(audit, never()).record(any(), org.mockito.ArgumentMatchers.eq(ACTOR),
                org.mockito.ArgumentMatchers.eq("COMPETITION_FINISHED"),
                org.mockito.ArgumentMatchers.eq("COMPETITION"), any());
    }

    @Test
    void requiresClosedRegistrationBeforeGeneratingFixtures() {
        when(competitions.requireManage(ACTOR, COMPETITION)).thenReturn(competition);
        when(competition.getStatus()).thenReturn(CompetitionStatus.REGISTRATION_OPEN);

        assertThatThrownBy(() -> service().generate(ACTOR, COMPETITION))
                .isInstanceOf(ConflictException.class)
                .hasMessageContaining("Close registration");
    }

    @Test
    void configuresACombatSportWithStructuredRules() {
        when(competitions.requireManage(ACTOR, COMPETITION)).thenReturn(competition);
        when(competition.getType()).thenReturn(com.competitionhub.competitions.entities.CompetitionType.SPORT);
        when(competition.getStatus()).thenReturn(CompetitionStatus.DRAFT);
        when(competition.getOrganizationId()).thenReturn(UUID.randomUUID());
        when(sports.findByCode("BOXING")).thenReturn(Optional.of(sport));
        when(sport.getId()).thenReturn(UUID.randomUUID());
        when(sport.getCategory()).thenReturn(SportCategory.COMBAT);
        CombatRulesRequest rules = new CombatRulesRequest("Club boxing", CombatScoringSystem.TEN_POINT_MUST,
                CombatDrawResolution.JUDGES_DECISION, 3, 120, 60, true, true,
                List.of("Lightweight", "Welterweight"));
        SportsConfigRequest request = new SportsConfigRequest("boxing", CompetitionFormat.KNOCKOUT,
                8, 60, 3, 1, 0, rules);

        service().configure(ACTOR, COMPETITION, request);

        verify(configs).save(org.mockito.ArgumentMatchers.argThat(saved ->
                saved.getCombatScoringSystem() == CombatScoringSystem.TEN_POINT_MUST
                        && saved.getWeightDivisions().equals(List.of("Lightweight", "Welterweight"))));
    }

    @Test
    void rejectsCombatSportWithoutCombatRules() {
        when(competitions.requireManage(ACTOR, COMPETITION)).thenReturn(competition);
        when(competition.getType()).thenReturn(com.competitionhub.competitions.entities.CompetitionType.SPORT);
        when(competition.getStatus()).thenReturn(CompetitionStatus.DRAFT);
        when(sports.findByCode("JUDO")).thenReturn(Optional.of(sport));
        when(sport.getCategory()).thenReturn(SportCategory.COMBAT);
        SportsConfigRequest request = new SportsConfigRequest("JUDO", CompetitionFormat.KNOCKOUT,
                5, 60, 3, 1, 0, null);

        assertThatThrownBy(() -> service().configure(ACTOR, COMPETITION, request))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("Combat rules");
    }

    private SportsService service() {
        return new SportsService(competitions, sports, configs, matches, participants, activities, startPolicy, audit,
                Clock.systemUTC());
    }
}
