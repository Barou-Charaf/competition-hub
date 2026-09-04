package com.competitionhub.participants.dtos.requests;
import com.competitionhub.participants.entities.ParticipantType;import jakarta.validation.constraints.*;
public record RegisterParticipantRequest(@NotNull ParticipantType type,@NotBlank @Size(max=180) String displayName){}
