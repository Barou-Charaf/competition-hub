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
        List<SchedulingProblem.ResourceWindow> windows = problem.resourceWindows().stream()
                .sorted(Comparator.comparing(SchedulingProblem.ResourceWindow::start)
                        .thenComparing(window -> window.resourceId().toString())).toList();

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
            boolean staffAvailable = staff != null && problem.staffWindows().stream().anyMatch(window ->
                    window.staffId().equals(staff) && window.role() == activity.requiredStaffRole()
                    && !preferred.start().isBefore(window.start()) && !preferred.end().isAfter(window.end()));
            if (!staffAvailable || staffBusy(staff, preferred.start(), preferred.end(), placed)) return null;
        }
        if (!noConflicts(activity.id(), preferred.resourceId(), preferred.start(), preferred.end(),
                placed, problem.activityParticipants(), problem.minimumParticipantRestMinutes())) return null;
        return new SchedulingResult.Assignment(activity.id(), preferred.resourceId(), staff,
                preferred.start(), preferred.end());
    }

    private SchedulingResult.Assignment findSlot(SchedulingProblem.Activity activity, SchedulingProblem problem,
            List<SchedulingResult.Assignment> placed, List<SchedulingProblem.ResourceWindow> windows) {
        for (SchedulingProblem.ResourceWindow window : windows) {
            if (activity.requiredResourceType() != null
                    && !activity.requiredResourceType().equalsIgnoreCase(window.resourceType())) continue;
            Instant start = window.start();
            Instant latest = window.end().minus(Duration.ofMinutes(activity.durationMinutes()));
            while (!start.isAfter(latest)) {
                Instant end = start.plus(Duration.ofMinutes(activity.durationMinutes()));
                UUID staff = findStaff(activity, start, end, placed, problem.staffWindows());
                if ((activity.requiredStaffRole() == null || staff != null)
                        && noConflicts(activity.id(), window.resourceId(), start, end, placed,
                                problem.activityParticipants(), problem.minimumParticipantRestMinutes()))
                    return new SchedulingResult.Assignment(activity.id(), window.resourceId(), staff, start, end);
                start = start.plus(STEP);
            }
        }
        return null;
    }

    private UUID findStaff(SchedulingProblem.Activity activity, Instant start, Instant end,
            List<SchedulingResult.Assignment> placed, List<SchedulingProblem.StaffWindow> windows) {
        if (activity.requiredStaffRole() == null) return null;
        return windows.stream().filter(window -> window.role() == activity.requiredStaffRole()
                        && !start.isBefore(window.start()) && !end.isAfter(window.end()))
                .map(SchedulingProblem.StaffWindow::staffId)
                .filter(id -> !staffBusy(id, start, end, placed))
                .sorted(Comparator.comparing(UUID::toString)).findFirst().orElse(null);
    }
    private boolean staffBusy(UUID staff, Instant start, Instant end, List<SchedulingResult.Assignment> placed) {
        return placed.stream().anyMatch(x -> staff.equals(x.staffId()) && overlap(start, end, x.start(), x.end()));
    }
    private boolean noConflicts(UUID activity, UUID resource, Instant start, Instant end,
            List<SchedulingResult.Assignment> placed, Map<UUID, Set<UUID>> participants, int restMinutes) {
        Set<UUID> mine = participants.getOrDefault(activity, Set.of());
        Duration rest = Duration.ofMinutes(restMinutes);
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
                && preferred.start().equals(assignment.start()) && preferred.end().equals(assignment.end()));
    }
    private boolean overlap(Instant a, Instant b, Instant c, Instant d) { return a.isBefore(d) && c.isBefore(b); }
}
