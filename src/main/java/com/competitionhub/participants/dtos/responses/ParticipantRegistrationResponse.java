package com.competitionhub.participants.dtos.responses;

public record ParticipantRegistrationResponse(
        ParticipantResponse participant,
        String competitionName,
        String competitionSlug) { }
