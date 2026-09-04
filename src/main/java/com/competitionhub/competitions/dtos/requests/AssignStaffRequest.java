package com.competitionhub.competitions.dtos.requests;import com.competitionhub.competitions.entities.CompetitionStaffRole;import jakarta.validation.constraints.NotNull;import java.util.UUID;
public record AssignStaffRequest(@NotNull UUID userId,@NotNull CompetitionStaffRole role){}
