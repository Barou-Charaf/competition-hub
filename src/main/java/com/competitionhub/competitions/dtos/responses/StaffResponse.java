package com.competitionhub.competitions.dtos.responses;

import com.competitionhub.competitions.entities.CompetitionStaff;
import com.competitionhub.competitions.entities.CompetitionStaffRole;
import com.competitionhub.users.entities.User;
import java.util.UUID;

public record StaffResponse(
        UUID id,
        UUID competitionId,
        UUID userId,
        String userName,
        String userEmail,
        CompetitionStaffRole role,
        String status) {

    public static StaffResponse from(CompetitionStaff staff, User user) {
        return new StaffResponse(
                staff.getId(), staff.getCompetitionId(), staff.getUserId(),
                user == null ? null : user.getName(), user == null ? null : user.getEmail(),
                staff.getRole(), staff.getStatus());
    }
}
