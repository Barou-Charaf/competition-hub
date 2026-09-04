package com.competitionhub.participants.dtos.responses;

import com.competitionhub.participants.entities.*;
import java.time.Instant;
import java.util.UUID;

public record GuestRegistrationStatusResponse(
        UUID participantId,
        UUID competitionId,
        String competitionName,
        String competitionSlug,
        String displayName,
        ParticipantType type,
        ParticipantStatus status,
        boolean emailVerified,
        String rejectionReason,
        int teamSize,
        Instant registeredAt) {}
