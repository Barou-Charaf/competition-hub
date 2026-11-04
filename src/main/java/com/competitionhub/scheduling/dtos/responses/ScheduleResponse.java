package com.competitionhub.scheduling.dtos.responses;

import com.competitionhub.competitions.entities.CompetitionActivity;
import com.competitionhub.competitions.entities.CompetitionStaff;
import com.competitionhub.resources.entities.Resource;
import com.competitionhub.scheduling.entities.Schedule;
import com.competitionhub.scheduling.entities.ScheduleAssignment;
import com.competitionhub.scheduling.entities.ScheduleStatus;
import com.competitionhub.users.entities.User;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

public record ScheduleResponse(UUID id, UUID competitionId, int version, ScheduleStatus status,
        int hardScore, int softScore, Instant generatedAt, List<Assignment> assignments) {

    public record Assignment(UUID activityId, String activityType, Integer activitySequence,
            UUID resourceId, String resourceName, String resourceType,
            UUID staffId, String staffRole, UUID staffUserId, String staffName,
            UUID judgeStaffId, UUID judgeUserId, String judgeName,
            Instant startAt, Instant endAt) { }

    public static ScheduleResponse from(Schedule schedule, List<ScheduleAssignment> assignments,
            Map<UUID, CompetitionActivity> activities, Map<UUID, Resource> resources,
            Map<UUID, CompetitionStaff> staff, Map<UUID, User> users) {
        return new ScheduleResponse(schedule.getId(), schedule.getCompetitionId(),
                schedule.getVersionNumber(), schedule.getStatus(), schedule.getHardScore(),
                schedule.getSoftScore(), schedule.getGeneratedAt(), assignments.stream().map(assignment -> {
                    CompetitionActivity activity = activities.get(assignment.getActivityId());
                    Resource resource = resources.get(assignment.getResourceId());
                    CompetitionStaff referee = assignment.getStaffId() == null
                            ? null : staff.get(assignment.getStaffId());
                    CompetitionStaff judge = assignment.getJudgeStaffId() == null
                            ? null : staff.get(assignment.getJudgeStaffId());
                    User refereeUser = referee == null ? null : users.get(referee.getUserId());
                    User judgeUser = judge == null ? null : users.get(judge.getUserId());
                    return new Assignment(assignment.getActivityId(),
                            activity == null ? null : activity.getType().name(),
                            activity == null ? null : activity.getSequence(), assignment.getResourceId(),
                            resource == null ? null : resource.getName(),
                            resource == null ? null : resource.getType(), assignment.getStaffId(),
                            referee == null ? null : referee.getRole().name(),
                            referee == null ? null : referee.getUserId(),
                            refereeUser == null ? null : refereeUser.getName(),
                            assignment.getJudgeStaffId(), judge == null ? null : judge.getUserId(),
                            judgeUser == null ? null : judgeUser.getName(), assignment.getStartAt(),
                            assignment.getEndAt());
                }).toList());
    }
}
