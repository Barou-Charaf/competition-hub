package com.competitionhub.participants.dtos.requests;import jakarta.validation.constraints.*;
public record RejectParticipantRequest(@NotBlank @Size(max=1000) String reason){}
