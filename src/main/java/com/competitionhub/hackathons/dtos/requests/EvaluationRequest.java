package com.competitionhub.hackathons.dtos.requests;import jakarta.validation.constraints.*;import java.math.BigDecimal;import java.util.UUID;
public record EvaluationRequest(@NotNull UUID criterionId,@NotNull @DecimalMin("0")BigDecimal score,@Size(max=2000)String comment){}
