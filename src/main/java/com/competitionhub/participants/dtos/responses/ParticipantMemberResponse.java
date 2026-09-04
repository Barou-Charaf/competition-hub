package com.competitionhub.participants.dtos.responses;

import com.competitionhub.participants.entities.ParticipantMember;
import com.competitionhub.participants.entities.ParticipantMemberStatus;
import java.time.Instant;
import java.util.UUID;

public record ParticipantMemberResponse(
        UUID id,
        UUID participantId,
        UUID userId,
        String role,
        ParticipantMemberStatus status,
        Instant joinedAt) {
    public static ParticipantMemberResponse from(ParticipantMember member) {
        return new ParticipantMemberResponse(member.getId(), member.getParticipantId(), member.getUserId(),
                member.getRole(), member.getStatus(), member.getJoinedAt());
    }
}
