package com.competitionhub.scheduling.dtos.responses;

import com.competitionhub.scheduling.entities.ScheduleDisruption;
import java.time.Instant;
import java.util.UUID;

public record DisruptionResponse(UUID id, String type, UUID affectedResourceId, UUID affectedStaffId,
        UUID affectedActivityId, Instant startAt, Instant endAt, String reason, Instant createdAt) {
    public static DisruptionResponse from(ScheduleDisruption disruption) {
        return new DisruptionResponse(disruption.getId(), disruption.getType(), disruption.getAffectedResourceId(),
                disruption.getAffectedStaffId(), disruption.getAffectedActivityId(), disruption.getStartAt(),
                disruption.getEndAt(), disruption.getReason(), disruption.getCreatedAt());
    }
}
