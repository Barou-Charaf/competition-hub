package com.competitionhub.scheduling.engine;

import static org.assertj.core.api.Assertions.assertThat;

import com.competitionhub.competitions.entities.CompetitionStaffRole;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class DeterministicSchedulingEngineTest {
    private final DeterministicSchedulingEngine engine = new DeterministicSchedulingEngine();

    @Test
    void schedulesWithoutResourceOrParticipantOverlap() {
        UUID a = UUID.randomUUID(), b = UUID.randomUUID(), r1 = UUID.randomUUID(),
                r2 = UUID.randomUUID(), participant = UUID.randomUUID();
        Instant start = Instant.parse("2026-09-01T09:00:00Z");
        SchedulingProblem problem = new SchedulingProblem(List.of(
                new SchedulingProblem.Activity(a, "FIELD", null, 60, 1),
                new SchedulingProblem.Activity(b, "FIELD", null, 60, 2)),
                List.of(new SchedulingProblem.ResourceWindow(r1, "FIELD", start, start.plusSeconds(10800)),
                        new SchedulingProblem.ResourceWindow(r2, "FIELD", start, start.plusSeconds(10800))),
                List.of(), Map.of(a, Set.of(participant), b, Set.of(participant)), 30);

        SchedulingResult result = engine.solve(problem);

        assertThat(result.feasible()).isTrue();
        assertThat(result.assignments()).hasSize(2);
        assertThat(result.assignments().get(1).start())
                .isAfterOrEqualTo(result.assignments().get(0).end().plusSeconds(1800));
    }

    @Test
    void rotatesResourcesAndStaffForLaterProposalVersions() {
        UUID activity = UUID.fromString("00000000-0000-0000-0000-000000000001");
        UUID resource1 = UUID.fromString("00000000-0000-0000-0000-000000000011");
        UUID resource2 = UUID.fromString("00000000-0000-0000-0000-000000000012");
        UUID referee1 = UUID.fromString("00000000-0000-0000-0000-000000000021");
        UUID referee2 = UUID.fromString("00000000-0000-0000-0000-000000000022");
        UUID judge = UUID.fromString("00000000-0000-0000-0000-000000000031");
        Instant start = Instant.parse("2026-09-01T09:00:00Z");
        List<SchedulingProblem.Activity> activities = List.of(new SchedulingProblem.Activity(activity,
                "MAT", CompetitionStaffRole.REFEREE, CompetitionStaffRole.JUDGE, 15, 1));
        List<SchedulingProblem.ResourceWindow> resources = List.of(
                new SchedulingProblem.ResourceWindow(resource1, "MAT", start, start.plusSeconds(3600)),
                new SchedulingProblem.ResourceWindow(resource2, "MAT", start, start.plusSeconds(3600)));
        List<SchedulingProblem.StaffWindow> staff = List.of(
                new SchedulingProblem.StaffWindow(referee1, CompetitionStaffRole.REFEREE,
                        start, start.plusSeconds(3600)),
                new SchedulingProblem.StaffWindow(referee2, CompetitionStaffRole.REFEREE,
                        start, start.plusSeconds(3600)),
                new SchedulingProblem.StaffWindow(judge, CompetitionStaffRole.JUDGE,
                        start, start.plusSeconds(3600)));

        SchedulingResult first = engine.solve(new SchedulingProblem(activities, resources, staff,
                Map.of(), 0, Map.of(), 0));
        SchedulingResult second = engine.solve(new SchedulingProblem(activities, resources, staff,
                Map.of(), 0, Map.of(), 1));

        assertThat(first.assignments().get(0).resourceId())
                .isNotEqualTo(second.assignments().get(0).resourceId());
        assertThat(first.assignments().get(0).staffId())
                .isNotEqualTo(second.assignments().get(0).staffId());
        assertThat(first.assignments().get(0).judgeStaffId()).isEqualTo(judge);
        assertThat(second.assignments().get(0).judgeStaffId()).isEqualTo(judge);
    }

    @Test
    void usesMultipleResourcesInParallelWhenCompleteStaffTeamsAreAvailable() {
        UUID activity1 = UUID.randomUUID(), activity2 = UUID.randomUUID();
        UUID resource1 = UUID.randomUUID(), resource2 = UUID.randomUUID();
        UUID referee1 = UUID.randomUUID(), referee2 = UUID.randomUUID();
        UUID judge1 = UUID.randomUUID(), judge2 = UUID.randomUUID();
        Instant start = Instant.parse("2026-09-01T09:00:00Z");
        SchedulingProblem problem = new SchedulingProblem(List.of(
                new SchedulingProblem.Activity(activity1, "MAT", CompetitionStaffRole.REFEREE,
                        CompetitionStaffRole.JUDGE, 15, 1),
                new SchedulingProblem.Activity(activity2, "MAT", CompetitionStaffRole.REFEREE,
                        CompetitionStaffRole.JUDGE, 15, 2)),
                List.of(new SchedulingProblem.ResourceWindow(resource1, "MAT", start,
                                start.plusSeconds(3600)),
                        new SchedulingProblem.ResourceWindow(resource2, "MAT", start,
                                start.plusSeconds(3600))),
                List.of(new SchedulingProblem.StaffWindow(referee1, CompetitionStaffRole.REFEREE,
                                start, start.plusSeconds(3600)),
                        new SchedulingProblem.StaffWindow(referee2, CompetitionStaffRole.REFEREE,
                                start, start.plusSeconds(3600)),
                        new SchedulingProblem.StaffWindow(judge1, CompetitionStaffRole.JUDGE,
                                start, start.plusSeconds(3600)),
                        new SchedulingProblem.StaffWindow(judge2, CompetitionStaffRole.JUDGE,
                                start, start.plusSeconds(3600))),
                Map.of(activity1, Set.of(UUID.randomUUID()), activity2, Set.of(UUID.randomUUID())), 0);

        SchedulingResult result = engine.solve(problem);

        assertThat(result.feasible()).isTrue();
        assertThat(result.assignments()).extracting(SchedulingResult.Assignment::start)
                .containsOnly(start);
        assertThat(result.assignments()).extracting(SchedulingResult.Assignment::resourceId)
                .doesNotHaveDuplicates();
        assertThat(result.assignments()).extracting(SchedulingResult.Assignment::staffId)
                .doesNotHaveDuplicates();
        assertThat(result.assignments()).extracting(SchedulingResult.Assignment::judgeStaffId)
                .doesNotHaveDuplicates();
    }

    @Test
    void oneJudgeLimitsParallelismButResourcesRemainBalanced() {
        UUID activity1 = UUID.randomUUID(), activity2 = UUID.randomUUID();
        UUID resource1 = UUID.randomUUID(), resource2 = UUID.randomUUID();
        UUID referee1 = UUID.randomUUID(), referee2 = UUID.randomUUID(), judge = UUID.randomUUID();
        Instant start = Instant.parse("2026-09-01T09:00:00Z");
        SchedulingProblem problem = new SchedulingProblem(List.of(
                new SchedulingProblem.Activity(activity1, "MAT", CompetitionStaffRole.REFEREE,
                        CompetitionStaffRole.JUDGE, 15, 1),
                new SchedulingProblem.Activity(activity2, "MAT", CompetitionStaffRole.REFEREE,
                        CompetitionStaffRole.JUDGE, 15, 2)),
                List.of(new SchedulingProblem.ResourceWindow(resource1, "MAT", start,
                                start.plusSeconds(3600)),
                        new SchedulingProblem.ResourceWindow(resource2, "MAT", start,
                                start.plusSeconds(3600))),
                List.of(new SchedulingProblem.StaffWindow(referee1, CompetitionStaffRole.REFEREE,
                                start, start.plusSeconds(3600)),
                        new SchedulingProblem.StaffWindow(referee2, CompetitionStaffRole.REFEREE,
                                start, start.plusSeconds(3600)),
                        new SchedulingProblem.StaffWindow(judge, CompetitionStaffRole.JUDGE,
                                start, start.plusSeconds(3600))),
                Map.of(activity1, Set.of(UUID.randomUUID()), activity2, Set.of(UUID.randomUUID())), 0);

        SchedulingResult result = engine.solve(problem);

        assertThat(result.feasible()).isTrue();
        assertThat(result.assignments().get(1).start())
                .isAfterOrEqualTo(result.assignments().get(0).end());
        assertThat(result.assignments()).extracting(SchedulingResult.Assignment::resourceId)
                .doesNotHaveDuplicates();
        assertThat(result.assignments()).extracting(SchedulingResult.Assignment::judgeStaffId)
                .containsOnly(judge);
    }

    @Test
    void enforcesRestBetweenKnockoutSourceMatchesAndTheirDependentMatch() {
        UUID source1 = UUID.randomUUID(), source2 = UUID.randomUUID(), dependent = UUID.randomUUID();
        UUID resource1 = UUID.randomUUID(), resource2 = UUID.randomUUID();
        Instant start = Instant.parse("2026-09-01T09:00:00Z");
        SchedulingProblem problem = new SchedulingProblem(
                List.of(
                        new SchedulingProblem.Activity(source1, "MAT", null, 10, 1),
                        new SchedulingProblem.Activity(source2, "MAT", null, 10, 2),
                        new SchedulingProblem.Activity(dependent, "MAT", null, 10, 3)),
                List.of(
                        new SchedulingProblem.ResourceWindow(resource1, "MAT", start,
                                start.plusSeconds(4 * 3600)),
                        new SchedulingProblem.ResourceWindow(resource2, "MAT", start,
                                start.plusSeconds(4 * 3600))),
                List.of(), Map.of(), Map.of(dependent, Set.of(source1, source2)),
                60, Map.of());

        SchedulingResult result = engine.solve(problem);

        assertThat(result.feasible()).isTrue();
        Map<UUID, SchedulingResult.Assignment> assignments = result.assignments().stream()
                .collect(java.util.stream.Collectors.toMap(
                        SchedulingResult.Assignment::activityId, assignment -> assignment));
        Instant latestSourceEnd = assignments.get(source1).end().isAfter(assignments.get(source2).end())
                ? assignments.get(source1).end() : assignments.get(source2).end();
        assertThat(assignments.get(dependent).start())
                .isAfterOrEqualTo(latestSourceEnd.plusSeconds(60 * 60));
    }

    @Test
    void returnsDiagnosticsInsteadOfInvalidPartialSchedule() {
        UUID activity = UUID.randomUUID(), resource = UUID.randomUUID();
        Instant start = Instant.parse("2026-09-01T09:00:00Z");
        SchedulingResult result = engine.solve(new SchedulingProblem(
                List.of(new SchedulingProblem.Activity(activity, "FIELD", null, 120, 1)),
                List.of(new SchedulingProblem.ResourceWindow(resource, "FIELD", start,
                        start.plusSeconds(3600))), List.of(), Map.of(), 0));

        assertThat(result.feasible()).isFalse();
        assertThat(result.assignments()).isEmpty();
        assertThat(result.diagnostics()).isNotEmpty();
    }
}
