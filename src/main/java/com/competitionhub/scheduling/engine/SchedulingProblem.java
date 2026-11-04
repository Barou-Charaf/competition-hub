package com.competitionhub.scheduling.engine;

import com.competitionhub.competitions.entities.CompetitionStaffRole;
import java.time.Instant;
import java.util.*;

public record SchedulingProblem(
        List<Activity> activities,
        List<ResourceWindow> resourceWindows,
        List<StaffWindow> staffWindows,
        Map<UUID, Set<UUID>> activityParticipants,
        Map<UUID, Set<UUID>> activityPredecessors,
        int minimumParticipantRestMinutes,
        Map<UUID, PreferredAssignment> preferredAssignments,
        int variation) {
    public SchedulingProblem {
        activities = List.copyOf(activities);
        resourceWindows = List.copyOf(resourceWindows);
        staffWindows = List.copyOf(staffWindows);
        activityParticipants = Map.copyOf(activityParticipants);
        activityPredecessors = Map.copyOf(activityPredecessors);
        preferredAssignments = Map.copyOf(preferredAssignments);
        variation = Math.max(0, variation);
    }
    public SchedulingProblem(List<Activity> activities, List<ResourceWindow> resourceWindows,
            List<StaffWindow> staffWindows, Map<UUID, Set<UUID>> activityParticipants,
            Map<UUID, Set<UUID>> activityPredecessors,
            int minimumParticipantRestMinutes, Map<UUID, PreferredAssignment> preferredAssignments) {
        this(activities, resourceWindows, staffWindows, activityParticipants, activityPredecessors,
                minimumParticipantRestMinutes, preferredAssignments, 0);
    }
    public SchedulingProblem(List<Activity> activities, List<ResourceWindow> resourceWindows,
            List<StaffWindow> staffWindows, Map<UUID, Set<UUID>> activityParticipants,
            int minimumParticipantRestMinutes, Map<UUID, PreferredAssignment> preferredAssignments,
            int variation) {
        this(activities, resourceWindows, staffWindows, activityParticipants, Map.of(),
                minimumParticipantRestMinutes, preferredAssignments, variation);
    }
    public SchedulingProblem(List<Activity> activities, List<ResourceWindow> resourceWindows,
            List<StaffWindow> staffWindows, Map<UUID, Set<UUID>> activityParticipants,
            int minimumParticipantRestMinutes, Map<UUID, PreferredAssignment> preferredAssignments) {
        this(activities, resourceWindows, staffWindows, activityParticipants, Map.of(),
                minimumParticipantRestMinutes, preferredAssignments, 0);
    }
    public SchedulingProblem(List<Activity> activities, List<ResourceWindow> resourceWindows,
            List<StaffWindow> staffWindows, Map<UUID, Set<UUID>> activityParticipants,
            int minimumParticipantRestMinutes) {
        this(activities, resourceWindows, staffWindows, activityParticipants, Map.of(),
                minimumParticipantRestMinutes, Map.of(), 0);
    }
    public record Activity(UUID id, String requiredResourceType, CompetitionStaffRole requiredStaffRole,
                           CompetitionStaffRole requiredSecondaryStaffRole, int durationMinutes, int sequence) {
        public Activity(UUID id, String requiredResourceType, CompetitionStaffRole requiredStaffRole,
                int durationMinutes, int sequence) {
            this(id, requiredResourceType, requiredStaffRole, null, durationMinutes, sequence);
        }
    }
    public record ResourceWindow(UUID resourceId, String resourceType, Instant start, Instant end) { }
    public record StaffWindow(UUID staffId, CompetitionStaffRole role, Instant start, Instant end) { }
    public record PreferredAssignment(UUID resourceId, UUID staffId, UUID judgeStaffId,
                                      Instant start, Instant end) {
        public PreferredAssignment(UUID resourceId, UUID staffId, Instant start, Instant end) {
            this(resourceId, staffId, null, start, end);
        }
    }
}
