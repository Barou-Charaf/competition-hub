package com.competitionhub.scheduling.engine;

import java.time.*;
import java.util.*;
import org.springframework.stereotype.Component;

@Component
public class DeterministicSchedulingEngine implements SchedulingEngine {
    private static final Duration STEP = Duration.ofMinutes(15);

    @Override
    public SchedulingResult solve(SchedulingProblem problem) {
        if (problem.activities().isEmpty())
            return SchedulingResult.infeasible(List.of("No activities are available to schedule."));
        if (problem.resourceWindows().isEmpty())
            return SchedulingResult.infeasible(List.of("No active resource has an AVAILABLE time window."));
        List<SchedulingResult.Assignment> placed = new ArrayList<>();
        List<SchedulingProblem.Activity> activities = problem.activities().stream()
                .sorted(Comparator.comparingInt(SchedulingProblem.Activity::sequence)).toList();
        List<SchedulingProblem.ResourceWindow> windows = new ArrayList<>(problem.resourceWindows().stream()
                .sorted(Comparator.comparing(SchedulingProblem.ResourceWindow::start)
                        .thenComparing(window -> window.resourceId().toString())).toList());
        if (!windows.isEmpty()) Collections.rotate(windows, -(problem.variation() % windows.size()));

        for (SchedulingProblem.Activity activity : activities) {
            SchedulingResult.Assignment selected = tryPreferred(activity, problem, placed);
            if (selected == null) selected = findSlot(activity, problem, placed, windows);
            if (selected == null) {
                return SchedulingResult.infeasible(List.of(
                        "No feasible resource/staff slot for activity " + activity.id() + ".",
                        "Add compatible resource or staff availability, extend dates, or reduce rest requirements."));
            }
            placed.add(selected);
        }
        int late = (int) placed.stream().filter(x -> x.start().atZone(ZoneOffset.UTC).getHour() >= 20).count();
        int changed = (int) placed.stream().filter(x -> !matchesPreference(x, problem)).count();
        return new SchedulingResult(true, List.copyOf(placed), 0, -(late + changed), List.of());
    }

    private SchedulingResult.Assignment tryPreferred(SchedulingProblem.Activity activity,
            SchedulingProblem problem, List<SchedulingResult.Assignment> placed) {
        SchedulingProblem.PreferredAssignment preferred = problem.preferredAssignments().get(activity.id());
        if (preferred == null) return null;
        boolean resourceAvailable = problem.resourceWindows().stream().anyMatch(window ->
                window.resourceId().equals(preferred.resourceId())
                && (activity.requiredResourceType() == null
                    || activity.requiredResourceType().equalsIgnoreCase(window.resourceType()))
                && !preferred.start().isBefore(window.start()) && !preferred.end().isAfter(window.end()));
        if (!resourceAvailable || !preferred.end().equals(
                preferred.start().plus(Duration.ofMinutes(activity.durationMinutes())))) return null;
        UUID staff = preferred.staffId();
        if (activity.requiredStaffRole() != null) {
            boolean staffAvailable = staffAvailable(staff, activity.requiredStaffRole(), preferred.start(),
                    preferred.end(), problem.staffWindows());
            if (!staffAvailable || staffBusy(staff, preferred.start(), preferred.end(), placed)) return null;
        }
        UUID judge = preferred.judgeStaffId();
        if (activity.requiredSecondaryStaffRole() != null) {
            if (!staffAvailable(judge, activity.requiredSecondaryStaffRole(), preferred.start(), preferred.end(),
                    problem.staffWindows()) || staffBusy(judge, preferred.start(), preferred.end(), placed)) {
                judge = findStaff(activity.requiredSecondaryStaffRole(), activity.sequence(), preferred.start(),
                        preferred.end(), placed, problem.staffWindows(), problem.variation());
            }
            if (judge == null) return null;
        }
        if (!noConflicts(activity.id(), preferred.resourceId(), preferred.start(), preferred.end(),
                placed, problem.activityParticipants(), problem.activityPredecessors(),
                problem.minimumParticipantRestMinutes())) return null;
        return new SchedulingResult.Assignment(activity.id(), preferred.resourceId(), staff, judge,
                preferred.start(), preferred.end());
    }

    private SchedulingResult.Assignment findSlot(SchedulingProblem.Activity activity, SchedulingProblem problem,
            List<SchedulingResult.Assignment> placed, List<SchedulingProblem.ResourceWindow> windows) {
        Candidate best = null;
        for (int windowRank = 0; windowRank < windows.size(); windowRank++) {
            SchedulingProblem.ResourceWindow window = windows.get(windowRank);
            if (activity.requiredResourceType() != null
                    && !activity.requiredResourceType().equalsIgnoreCase(window.resourceType())) continue;
            Instant start = window.start();
            Instant latest = window.end().minus(Duration.ofMinutes(activity.durationMinutes()));
            while (!start.isAfter(latest)) {
                Instant end = start.plus(Duration.ofMinutes(activity.durationMinutes()));
                UUID staff = findStaff(activity.requiredStaffRole(), activity.sequence(), start, end, placed,
                        problem.staffWindows(), problem.variation());
                UUID judge = findStaff(activity.requiredSecondaryStaffRole(), activity.sequence(), start, end, placed,
                        problem.staffWindows(), problem.variation());
                if ((activity.requiredStaffRole() == null || staff != null)
                        && (activity.requiredSecondaryStaffRole() == null || judge != null)
                        && noConflicts(activity.id(), window.resourceId(), start, end, placed,
                                problem.activityParticipants(), problem.activityPredecessors(),
                                problem.minimumParticipantRestMinutes())) {
                    Candidate candidate = new Candidate(
                            new SchedulingResult.Assignment(activity.id(), window.resourceId(), staff, judge,
                                    start, end),
                            resourceAssignmentCount(window.resourceId(), placed),
                            staffAssignmentCount(staff, placed) + staffAssignmentCount(judge, placed), windowRank);
                    if (best == null || CANDIDATE_ORDER.compare(candidate, best) < 0) best = candidate;
                }
                start = start.plus(STEP);
            }
        }
        return best == null ? null : best.assignment();
    }

    private UUID findStaff(com.competitionhub.competitions.entities.CompetitionStaffRole role, int sequence,
            Instant start, Instant end, List<SchedulingResult.Assignment> placed,
            List<SchedulingProblem.StaffWindow> windows, int variation) {
        if (role == null) return null;
        List<UUID> candidates = windows.stream().filter(window -> window.role() == role
                        && !start.isBefore(window.start()) && !end.isAfter(window.end()))
                .map(SchedulingProblem.StaffWindow::staffId)
                .filter(id -> !staffBusy(id, start, end, placed))
                .distinct().sorted(Comparator.comparing(UUID::toString)).toList();
        if (candidates.isEmpty()) return null;
        List<UUID> rotated = new ArrayList<>(candidates);
        Collections.rotate(rotated, -Math.floorMod(variation + sequence - 1, rotated.size()));
        return rotated.stream().min(Comparator.comparingLong(id -> staffAssignmentCount(id, placed))).orElse(null);
    }
    private boolean staffBusy(UUID staff, Instant start, Instant end, List<SchedulingResult.Assignment> placed) {
        if (staff == null) return false;
        return placed.stream().anyMatch(x -> (staff.equals(x.staffId()) || staff.equals(x.judgeStaffId()))
                && overlap(start, end, x.start(), x.end()));
    }
    private boolean staffAvailable(UUID staff,
            com.competitionhub.competitions.entities.CompetitionStaffRole role, Instant start, Instant end,
            List<SchedulingProblem.StaffWindow> windows) {
        return staff != null && windows.stream().anyMatch(window -> window.staffId().equals(staff)
                && window.role() == role && !start.isBefore(window.start()) && !end.isAfter(window.end()));
    }
    private long resourceAssignmentCount(UUID id, List<SchedulingResult.Assignment> placed) {
        return placed.stream().filter(assignment -> id.equals(assignment.resourceId())).count();
    }
    private long staffAssignmentCount(UUID id, List<SchedulingResult.Assignment> placed) {
        if (id == null) return 0;
        return placed.stream().filter(assignment -> id.equals(assignment.staffId())
                || id.equals(assignment.judgeStaffId())).count();
    }
    private boolean noConflicts(UUID activity, UUID resource, Instant start, Instant end,
            List<SchedulingResult.Assignment> placed, Map<UUID, Set<UUID>> participants,
            Map<UUID, Set<UUID>> predecessors, int restMinutes) {
        Set<UUID> mine = participants.getOrDefault(activity, Set.of());
        Duration rest = Duration.ofMinutes(restMinutes);
        Set<UUID> requiredPredecessors = predecessors.getOrDefault(activity, Set.of());
        for (UUID predecessor : requiredPredecessors) {
            SchedulingResult.Assignment source = placed.stream()
                    .filter(existing -> predecessor.equals(existing.activityId()))
                    .findFirst().orElse(null);
            if (source == null || start.isBefore(source.end().plus(rest))) return false;
        }
        for (SchedulingResult.Assignment existing : placed) {
            if (resource.equals(existing.resourceId()) && overlap(start, end, existing.start(), existing.end())) return false;
            Set<UUID> other = participants.getOrDefault(existing.activityId(), Set.of());
            if (mine.stream().anyMatch(other::contains)
                    && overlap(start.minus(rest), end.plus(rest), existing.start(), existing.end())) return false;
        }
        return true;
    }
    private boolean matchesPreference(SchedulingResult.Assignment assignment, SchedulingProblem problem) {
        SchedulingProblem.PreferredAssignment preferred = problem.preferredAssignments().get(assignment.activityId());
        return preferred == null || (preferred.resourceId().equals(assignment.resourceId())
                && Objects.equals(preferred.staffId(), assignment.staffId())
                && Objects.equals(preferred.judgeStaffId(), assignment.judgeStaffId())
                && preferred.start().equals(assignment.start()) && preferred.end().equals(assignment.end()));
    }
    private static final Comparator<Candidate> CANDIDATE_ORDER = Comparator
            .comparing((Candidate candidate) -> candidate.assignment().start())
            .thenComparingLong(Candidate::resourceAssignments)
            .thenComparingLong(Candidate::staffAssignments)
            .thenComparingInt(Candidate::windowRank);
    private record Candidate(SchedulingResult.Assignment assignment, long resourceAssignments,
                             long staffAssignments, int windowRank) { }
    private boolean overlap(Instant a, Instant b, Instant c, Instant d) { return a.isBefore(d) && c.isBefore(b); }
}
