package com.competitionhub.sports.services;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;

import com.competitionhub.competitions.entities.*;
import com.competitionhub.competitions.repositories.*;
import com.competitionhub.resources.entities.*;
import com.competitionhub.resources.repositories.ResourceAvailabilityRepository;
import com.competitionhub.scheduling.entities.*;
import com.competitionhub.scheduling.repositories.*;
import com.competitionhub.sports.entities.*;
import com.competitionhub.sports.repositories.*;
import java.time.*;
import java.util.*;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class MatchStartPolicyTest {
    private static final UUID COMPETITION = UUID.randomUUID();
    private static final UUID MATCH = UUID.randomUUID();
    private static final UUID ACTIVITY = UUID.randomUUID();
    private static final UUID SCHEDULE = UUID.randomUUID();
    private static final UUID RESOURCE = UUID.randomUUID();
    private static final UUID REFEREE = UUID.randomUUID();
    private static final UUID JUDGE = UUID.randomUUID();
    private static final UUID HOME = UUID.randomUUID();
    private static final UUID AWAY = UUID.randomUUID();
    private static final Instant NOW = Instant.parse("2026-11-03T10:00:00Z");

    @Mock private CompetitionRepository competitions;
    @Mock private CompetitionActivityRepository activities;
    @Mock private CompetitionStaffRepository staff;
    @Mock private CompetitionStaffAvailabilityRepository staffAvailability;
    @Mock private ResourceAvailabilityRepository resourceAvailability;
    @Mock private ScheduleRepository schedules;
    @Mock private ScheduleAssignmentRepository assignments;
    @Mock private SportsCompetitionConfigRepository configs;
    @Mock private SchedulingConstraintRepository constraints;
    @Mock private SportMatchRepository matches;
    @Mock private SportMatch match;
    @Mock private CompetitionActivity activity;
    @Mock private Competition competition;
    @Mock private Schedule schedule;
    @Mock private ScheduleAssignment assignment;
    @Mock private SportsCompetitionConfig config;
    @Mock private CompetitionStaff referee;
    @Mock private CompetitionStaff judge;

    @Test
    void allowsConfirmedOperationalChecksToOfferAnEarlyStart() {
        basePublishedMatch();
        operationalAvailability();
        when(matches.findByCompetitionIdOrderByMatchNumber(COMPETITION)).thenReturn(List.of(match));
        when(matches.findByCompetitionIdAndMatchStatus(COMPETITION, MatchStatus.IN_PROGRESS))
                .thenReturn(List.of());
        when(assignments.findByScheduleIdOrderByStartAt(SCHEDULE)).thenReturn(List.of(assignment));

        MatchStartPolicy.Eligibility result = policy().evaluate(match);

        assertThat(result.allowed()).isTrue();
        assertThat(result.early()).isTrue();
        assertThat(result.reason()).isNull();
    }

    @Test
    void blocksAKnockoutWinnerUntilActualRestHasFinished() {
        basePublishedMatch();
        SportMatch previous = org.mockito.Mockito.mock(SportMatch.class);
        when(previous.getId()).thenReturn(UUID.randomUUID());
        when(previous.getMatchStatus()).thenReturn(MatchStatus.FINISHED);
        when(previous.getHomeParticipantId()).thenReturn(HOME);
        when(previous.getAwayParticipantId()).thenReturn(UUID.randomUUID());
        when(previous.getActualEndedAt()).thenReturn(NOW.minus(Duration.ofMinutes(30)));
        when(matches.findByCompetitionIdOrderByMatchNumber(COMPETITION))
                .thenReturn(List.of(previous, match));

        MatchStartPolicy.Eligibility result = policy().evaluate(match);

        assertThat(result.allowed()).isFalse();
        assertThat(result.reason()).contains("rest");
        assertThat(result.earliestStartAt()).isEqualTo(NOW.plus(Duration.ofMinutes(30)));
    }

    @Test
    void blocksAnEarlyStartWhenTheAssignedResourceIsNotAvailable() {
        basePublishedMatch();
        when(matches.findByCompetitionIdOrderByMatchNumber(COMPETITION)).thenReturn(List.of(match));
        when(resourceAvailability.findByResourceIdOrderByStartAt(RESOURCE)).thenReturn(List.of());

        MatchStartPolicy.Eligibility result = policy().evaluate(match);

        assertThat(result.allowed()).isFalse();
        assertThat(result.reason()).contains("resource");
    }

    private void basePublishedMatch() {
        when(match.getId()).thenReturn(MATCH);
        when(match.getCompetitionId()).thenReturn(COMPETITION);
        when(match.getActivityId()).thenReturn(ACTIVITY);
        when(match.getMatchStatus()).thenReturn(MatchStatus.CREATED);
        when(match.getHomeParticipantId()).thenReturn(HOME);
        when(match.getAwayParticipantId()).thenReturn(AWAY);
        when(match.ready()).thenReturn(true);
        when(activities.findById(ACTIVITY)).thenReturn(Optional.of(activity));
        when(activity.getId()).thenReturn(ACTIVITY);
        when(activity.getStatus()).thenReturn(ActivityStatus.SCHEDULED);
        when(activity.getScheduledStart()).thenReturn(NOW.plus(Duration.ofHours(1)));
        when(activity.getScheduledEnd()).thenReturn(NOW.plus(Duration.ofMinutes(70)));
        when(activity.getDurationMinutes()).thenReturn(10);
        when(competitions.findById(COMPETITION)).thenReturn(Optional.of(competition));
        when(competition.getStatus()).thenReturn(CompetitionStatus.SCHEDULE_PUBLISHED);
        when(schedules.findFirstByCompetitionIdAndStatusOrderByVersionNumberDesc(
                COMPETITION, ScheduleStatus.PUBLISHED)).thenReturn(Optional.of(schedule));
        when(schedule.getId()).thenReturn(SCHEDULE);
        when(assignments.findByScheduleIdAndActivityId(SCHEDULE, ACTIVITY))
                .thenReturn(Optional.of(assignment));
        when(assignment.getActivityId()).thenReturn(ACTIVITY);
        when(assignment.getResourceId()).thenReturn(RESOURCE);
        when(assignment.getStaffId()).thenReturn(REFEREE);
        when(assignment.getJudgeStaffId()).thenReturn(JUDGE);
        when(configs.findById(COMPETITION)).thenReturn(Optional.of(config));
        when(config.getMinimumRestMinutes()).thenReturn(60);
        when(constraints.findByCompetitionId(COMPETITION)).thenReturn(List.of());
    }

    private void operationalAvailability() {
        ResourceAvailability resourceWindow = org.mockito.Mockito.mock(ResourceAvailability.class);
        when(resourceWindow.getAvailabilityType()).thenReturn(AvailabilityType.AVAILABLE);
        when(resourceWindow.getStartAt()).thenReturn(NOW.minus(Duration.ofHours(1)));
        when(resourceWindow.getEndAt()).thenReturn(NOW.plus(Duration.ofHours(2)));
        when(resourceAvailability.findByResourceIdOrderByStartAt(RESOURCE))
                .thenReturn(List.of(resourceWindow));
        when(staff.findByIdAndCompetitionId(REFEREE, COMPETITION)).thenReturn(Optional.of(referee));
        when(staff.findByIdAndCompetitionId(JUDGE, COMPETITION)).thenReturn(Optional.of(judge));
        when(referee.getStatus()).thenReturn("ACTIVE");
        when(judge.getStatus()).thenReturn("ACTIVE");
        CompetitionStaffAvailability refereeWindow = staffWindow();
        CompetitionStaffAvailability judgeWindow = staffWindow();
        when(staffAvailability.findByCompetitionStaffIdOrderByStartAt(REFEREE))
                .thenReturn(List.of(refereeWindow));
        when(staffAvailability.findByCompetitionStaffIdOrderByStartAt(JUDGE))
                .thenReturn(List.of(judgeWindow));
    }

    private CompetitionStaffAvailability staffWindow() {
        CompetitionStaffAvailability window = org.mockito.Mockito.mock(CompetitionStaffAvailability.class);
        when(window.getAvailabilityType()).thenReturn(AvailabilityType.AVAILABLE);
        when(window.getStartAt()).thenReturn(NOW.minus(Duration.ofHours(1)));
        when(window.getEndAt()).thenReturn(NOW.plus(Duration.ofHours(2)));
        return window;
    }

    private MatchStartPolicy policy() {
        return new MatchStartPolicy(competitions, activities, staff, staffAvailability,
                resourceAvailability, schedules, assignments, configs, constraints, matches,
                Clock.fixed(NOW, ZoneOffset.UTC));
    }
}
