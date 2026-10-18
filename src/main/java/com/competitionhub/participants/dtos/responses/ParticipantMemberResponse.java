package com.competitionhub.participants.dtos.responses;

import com.competitionhub.participants.entities.ParticipantMember;
import com.competitionhub.participants.entities.ParticipantMemberStatus;
import com.competitionhub.users.entities.User;
import java.time.Instant;
import java.util.UUID;

public record ParticipantMemberResponse(
        UUID id,
        UUID participantId,
        UUID userId,
        String userName,
        String userEmail,
        String role,
        ParticipantMemberStatus status,
        Instant joinedAt) {
    public static ParticipantMemberResponse from(ParticipantMember member, User user) {
        return new ParticipantMemberResponse(member.getId(), member.getParticipantId(), member.getUserId(),
                user == null ? null : user.getName(), user == null ? null : user.getEmail(),
                member.getRole(), member.getStatus(), member.getJoinedAt());
    }
}
