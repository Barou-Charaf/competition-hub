package com.competitionhub.competitions.dtos.requests;
import com.competitionhub.competitions.entities.*;import jakarta.validation.constraints.*;import java.time.*;
public record CompetitionRequest(
 @NotBlank @Size(max=180) String name,@NotBlank @Size(max=5000) String description,
 @NotNull CompetitionType type,@NotNull LocalDate startDate,@NotNull LocalDate endDate,
 @NotNull Instant registrationStart,@NotNull Instant registrationEnd,@Positive Integer maxParticipants,
 @NotNull CompetitionVisibility visibility){}
