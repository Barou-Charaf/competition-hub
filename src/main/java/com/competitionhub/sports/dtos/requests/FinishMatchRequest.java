package com.competitionhub.sports.dtos.requests;import jakarta.validation.constraints.PositiveOrZero;public record FinishMatchRequest(@PositiveOrZero int homeScore,@PositiveOrZero int awayScore){}
