package com.competitionhub.resources.dtos.requests;import jakarta.validation.constraints.*;
public record CreateResourceRequest(@NotBlank @Size(max=180) String name,@NotBlank @Size(max=60) String type,@Positive Integer capacity){}
