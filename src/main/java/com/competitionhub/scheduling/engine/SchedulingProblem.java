package com.competitionhub.scheduling.engine;

import com.competitionhub.competitions.entities.CompetitionStaffRole;
import java.time.Instant;
import java.util.*;

public record SchedulingProblem(
        List<Activity> activities,
        List<ResourceWindow> resourceWindows,
        List<StaffWindow> staffWindows,
        Map<UUID, Set<UUID>> activityParticipants,
        int minimumParticipantRestMinutes,
        Map<UUID, PreferredAssignment> preferredAssignments) {
    public SchedulingProblem {
        activities = List.copyOf(activities);
        resourceWindows = List.copyOf(resourceWindows);
        staffWindows = List.copyOf(staffWindows);
        activityParticipants = Map.copyOf(activityParticipants);
        preferredAssignments = Map.copyOf(preferredAssignments);
    }
    public SchedulingProblem(List<Activity> activities, List<ResourceWindow> resourceWindows,
            List<StaffWindow> staffWindows, Map<UUID, Set<UUID>> activityParticipants,
            int minimumParticipantRestMinutes) {
        this(activities, resourceWindows, staffWindows, activityParticipants,
                minimumParticipantRestMinutes, Map.of());
    }
    public record Activity(UUID id, String requiredResourceType, CompetitionStaffRole requiredStaffRole,
                           int durationMinutes, int sequence) { }
    public record ResourceWindow(UUID resourceId, String resourceType, Instant start, Instant end) { }
    public record StaffWindow(UUID staffId, CompetitionStaffRole role, Instant start, Instant end) { }
    public record PreferredAssignment(UUID resourceId, UUID staffId, Instant start, Instant end) { }
}
