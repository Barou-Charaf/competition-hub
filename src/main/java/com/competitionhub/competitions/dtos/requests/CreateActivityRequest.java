package com.competitionhub.competitions.dtos.requests;import com.competitionhub.competitions.entities.ActivityType;import jakarta.validation.constraints.*;import java.util.UUID;
public record CreateActivityRequest(UUID stageId,@NotNull ActivityType type,@Size(max=60)String requiredResourceType,@Positive int durationMinutes,@Positive int sequence){}
