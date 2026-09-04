package com.competitionhub.participants.dtos.responses;

import java.time.Instant;

public record GuestRegistrationOptionsResponse(
        boolean registrationOpen,
        Integer minimumTeamSize,
        Integer maximumTeamSize,
        Instant projectSubmissionDeadline) {}
