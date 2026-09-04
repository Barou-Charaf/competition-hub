package com.competitionhub.hackathons.dtos.requests;import jakarta.validation.constraints.*;import java.util.UUID;
public record ProjectRequest(@NotNull UUID participantId,@NotBlank @Size(max=180)String title,@NotBlank @Size(max=5000)String description,@Size(max=500)@Pattern(regexp="^$|https?://.+")String repositoryUrl,@Size(max=500)@Pattern(regexp="^$|https?://.+")String demoUrl){}
