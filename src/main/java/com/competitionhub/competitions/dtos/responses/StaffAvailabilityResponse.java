package com.competitionhub.competitions.dtos.responses;

import com.competitionhub.competitions.entities.CompetitionStaffAvailability;
import com.competitionhub.resources.entities.AvailabilityType;
import java.time.Instant;
import java.util.UUID;

public record StaffAvailabilityResponse(
        UUID id,
        UUID competitionStaffId,
        Instant startAt,
        Instant endAt,
        AvailabilityType type) {
    public static StaffAvailabilityResponse from(CompetitionStaffAvailability value) {
        return new StaffAvailabilityResponse(value.getId(), value.getCompetitionStaffId(),
                value.getStartAt(), value.getEndAt(), value.getAvailabilityType());
    }
}
