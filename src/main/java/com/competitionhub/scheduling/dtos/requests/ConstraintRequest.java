package com.competitionhub.scheduling.dtos.requests;import jakarta.validation.constraints.*;
public record ConstraintRequest(@NotBlank @Size(max=60) String type,boolean hard,@Positive int weight,@Size(max=5000) String configurationJson,boolean enabled){}
