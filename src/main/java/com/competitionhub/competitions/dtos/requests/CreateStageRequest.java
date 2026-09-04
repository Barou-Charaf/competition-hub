package com.competitionhub.competitions.dtos.requests;import jakarta.validation.constraints.*;import java.time.Instant;
public record CreateStageRequest(@NotBlank @Size(max=180) String name,@NotBlank @Size(max=50) String stageType,@Positive int sequence,Instant startAt,Instant endAt){}
