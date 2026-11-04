package com.competitionhub.sports.services;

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
import java.util.regex.*;
import org.springframework.stereotype.Service;

@Service
public class MatchStartPolicy {
    private static final Pattern MINUTES = Pattern.compile("\\\"minutes\\\"\\s*:\\s*(\\d+)");

    private final CompetitionRepository competitions;
    private final CompetitionActivityRepository activities;
    private final CompetitionStaffRepository staff;
    private final CompetitionStaffAvailabilityRepository staffAvailability;
    private final ResourceAvailabilityRepository resourceAvailability;
    private final ScheduleRepository schedules;
    private final ScheduleAssignmentRepository assignments;
    private final SportsCompetitionConfigRepository configs;
    private final SchedulingConstraintRepository constraints;
    private final SportMatchRepository matches;
    private final Clock clock;

    public MatchStartPolicy(CompetitionRepository competitions, CompetitionActivityRepository activities,
            CompetitionStaffRepository staff, CompetitionStaffAvailabilityRepository staffAvailability,
            ResourceAvailabilityRepository resourceAvailability, ScheduleRepository schedules,
            ScheduleAssignmentRepository assignments, SportsCompetitionConfigRepository configs,
            SchedulingConstraintRepository constraints, SportMatchRepository matches, Clock clock) {
        this.competitions = competitions;
        this.activities = activities;
        this.staff = staff;
        this.staffAvailability = staffAvailability;
        this.resourceAvailability = resourceAvailability;
        this.schedules = schedules;
        this.assignments = assignments;
        this.configs = configs;
        this.constraints = constraints;
        this.matches = matches;
        this.clock = clock;
    }

    public Eligibility evaluate(SportMatch match) {
        CompetitionActivity activity = activities.findById(match.getActivityId()).orElse(null);
        Instant scheduledStart = activity == null ? null : activity.getScheduledStart();
        Instant scheduledEnd = activity == null ? null : activity.getScheduledEnd();
        if (match.getMatchStatus() != MatchStatus.CREATED) {
            return new Eligibility(false, false, null, null, scheduledStart, scheduledEnd);
        }
        Competition competition = competitions.findById(match.getCompetitionId()).orElse(null);
        if (competition == null || (competition.getStatus() != CompetitionStatus.SCHEDULE_PUBLISHED
                && competition.getStatus() != CompetitionStatus.IN_PROGRESS)) {
            return blocked("Competition schedule must be published before matches can start.", null,
                    scheduledStart, scheduledEnd);
        }
        if (!match.ready()) {
            return blocked("Both participants must be determined before the match can start.", null,
                    scheduledStart, scheduledEnd);
        }
        if (activity == null || activity.getStatus() != ActivityStatus.SCHEDULED
                || scheduledStart == null || scheduledEnd == null) {
            return blocked("Match must be scheduled in the published schedule.", null,
                    scheduledStart, scheduledEnd);
        }
        Schedule published = schedules.findFirstByCompetitionIdAndStatusOrderByVersionNumberDesc(
                match.getCompetitionId(), ScheduleStatus.PUBLISHED).orElse(null);
        if (published == null) {
            return blocked("Match must be scheduled in the published schedule.", null,
                    scheduledStart, scheduledEnd);
        }
        ScheduleAssignment assignment = assignments.findByScheduleIdAndActivityId(
                published.getId(), activity.getId()).orElse(null);
        if (assignment == null) {
            return blocked("Match must be scheduled in the published schedule.", null,
                    scheduledStart, scheduledEnd);
        }

        Instant now = clock.instant();
        Instant proposedEnd = now.plus(Duration.ofMinutes(activity.getDurationMinutes()));
        Instant earliest = earliestRestCompletion(match, activity, effectiveRestMinutes(match.getCompetitionId()));
        if (earliest != null && now.isBefore(earliest)) {
            return blocked("Minimum participant rest has not finished.", earliest,
                    scheduledStart, scheduledEnd);
        }
        if (!resourceAvailable(assignment.getResourceId(), now, proposedEnd)) {
            return blocked("The assigned resource is not available for the full match duration.", null,
                    scheduledStart, scheduledEnd);
        }
        if (!staffAvailable(assignment.getStaffId(), match.getCompetitionId(), now, proposedEnd)) {
            return blocked("The assigned referee is not available for the full match duration.", null,
                    scheduledStart, scheduledEnd);
        }
        if (!staffAvailable(assignment.getJudgeStaffId(), match.getCompetitionId(), now, proposedEnd)) {
            return blocked("The assigned judge is not available for the full match duration.", null,
                    scheduledStart, scheduledEnd);
        }
        if (assignmentBusy(match, published.getId(), assignment)) {
            return blocked("Another match is currently using the assigned resource or staff.", null,
                    scheduledStart, scheduledEnd);
        }
        return new Eligibility(true, now.isBefore(scheduledStart), null, earliest,
                scheduledStart, scheduledEnd);
    }

    private Instant earliestRestCompletion(SportMatch current, CompetitionActivity currentActivity,
            int restMinutes) {
        if (restMinutes <= 0) return null;
        Instant latest = null;
        for (SportMatch previous : matches.findByCompetitionIdOrderByMatchNumber(current.getCompetitionId())) {
            if (previous.getId().equals(current.getId()) || previous.getMatchStatus() != MatchStatus.FINISHED
                    || !sharesParticipant(current, previous)) continue;
            Instant ended = previous.getActualEndedAt();
            if (ended == null) {
                ended = activities.findById(previous.getActivityId())
                        .map(CompetitionActivity::getScheduledEnd).orElse(null);
            }
            if (ended != null) {
                Instant completion = ended.plus(Duration.ofMinutes(restMinutes));
                if (latest == null || completion.isAfter(latest)) latest = completion;
            }
        }
        return latest;
    }

    private boolean sharesParticipant(SportMatch left, SportMatch right) {
        return Objects.equals(left.getHomeParticipantId(), right.getHomeParticipantId())
                || Objects.equals(left.getHomeParticipantId(), right.getAwayParticipantId())
                || Objects.equals(left.getAwayParticipantId(), right.getHomeParticipantId())
                || Objects.equals(left.getAwayParticipantId(), right.getAwayParticipantId());
    }

    private int effectiveRestMinutes(UUID competitionId) {
        int value = configs.findById(competitionId)
                .map(SportsCompetitionConfig::getMinimumRestMinutes).orElse(0);
        for (SchedulingConstraint constraint : constraints.findByCompetitionId(competitionId)) {
            if (!constraint.isEnabled() || !constraint.isHard()
                    || !"MINIMUM_PARTICIPANT_REST".equals(constraint.getType())
                    || constraint.getConfigurationJson() == null) continue;
            Matcher matcher = MINUTES.matcher(constraint.getConfigurationJson());
            if (matcher.find()) value = Math.max(value, Integer.parseInt(matcher.group(1)));
        }
        return value;
    }

    private boolean resourceAvailable(UUID resourceId, Instant start, Instant end) {
        List<ResourceAvailability> windows = resourceAvailability.findByResourceIdOrderByStartAt(resourceId);
        boolean covered = windows.stream().anyMatch(window -> window.getAvailabilityType() == AvailabilityType.AVAILABLE
                && !start.isBefore(window.getStartAt()) && !end.isAfter(window.getEndAt()));
        boolean blocked = windows.stream().anyMatch(window -> window.getAvailabilityType() == AvailabilityType.UNAVAILABLE
                && overlap(start, end, window.getStartAt(), window.getEndAt()));
        return covered && !blocked;
    }

    private boolean staffAvailable(UUID staffId, UUID competitionId, Instant start, Instant end) {
        if (staffId == null) return false;
        CompetitionStaff member = staff.findByIdAndCompetitionId(staffId, competitionId).orElse(null);
        if (member == null || !"ACTIVE".equals(member.getStatus())) return false;
        List<CompetitionStaffAvailability> windows = staffAvailability
                .findByCompetitionStaffIdOrderByStartAt(staffId);
        boolean covered = windows.stream().anyMatch(window -> window.getAvailabilityType() == AvailabilityType.AVAILABLE
                && !start.isBefore(window.getStartAt()) && !end.isAfter(window.getEndAt()));
        boolean blocked = windows.stream().anyMatch(window -> window.getAvailabilityType() == AvailabilityType.UNAVAILABLE
                && overlap(start, end, window.getStartAt(), window.getEndAt()));
        return covered && !blocked;
    }

    private boolean assignmentBusy(SportMatch current, UUID scheduleId, ScheduleAssignment mine) {
        Map<UUID, ScheduleAssignment> byActivity = new HashMap<>();
        assignments.findByScheduleIdOrderByStartAt(scheduleId)
                .forEach(assignment -> byActivity.put(assignment.getActivityId(), assignment));
        for (SportMatch running : matches.findByCompetitionIdAndMatchStatus(
                current.getCompetitionId(), MatchStatus.IN_PROGRESS)) {
            if (running.getId().equals(current.getId())) continue;
            ScheduleAssignment other = byActivity.get(running.getActivityId());
            if (other == null) continue;
            if (mine.getResourceId().equals(other.getResourceId())
                    || sameStaff(mine.getStaffId(), other)
                    || sameStaff(mine.getJudgeStaffId(), other)) return true;
        }
        return false;
    }

    private boolean sameStaff(UUID id, ScheduleAssignment assignment) {
        return id != null && (id.equals(assignment.getStaffId()) || id.equals(assignment.getJudgeStaffId()));
    }

    private boolean overlap(Instant a, Instant b, Instant c, Instant d) {
        return a.isBefore(d) && c.isBefore(b);
    }

    private Eligibility blocked(String reason, Instant earliest, Instant scheduledStart, Instant scheduledEnd) {
        return new Eligibility(false, false, reason, earliest, scheduledStart, scheduledEnd);
    }

    public record Eligibility(boolean allowed, boolean early, String reason, Instant earliestStartAt,
                              Instant scheduledStartAt, Instant scheduledEndAt) { }
}
