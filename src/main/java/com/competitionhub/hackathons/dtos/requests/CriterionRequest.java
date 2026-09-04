package com.competitionhub.hackathons.dtos.requests;import jakarta.validation.constraints.*;import java.math.BigDecimal;
public record CriterionRequest(@NotBlank @Size(max=120)String name,@Size(max=1000)String description,@NotNull @DecimalMin("0.01")@DecimalMax("100")BigDecimal weight,@NotNull @DecimalMin("0.01")BigDecimal maxScore){}
