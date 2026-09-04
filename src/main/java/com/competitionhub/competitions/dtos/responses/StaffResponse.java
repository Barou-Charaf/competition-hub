package com.competitionhub.competitions.dtos.responses;import com.competitionhub.competitions.entities.*;import java.util.UUID;
public record StaffResponse(UUID id,UUID competitionId,UUID userId,CompetitionStaffRole role,String status){public static StaffResponse from(CompetitionStaff s){return new StaffResponse(s.getId(),s.getCompetitionId(),s.getUserId(),s.getRole(),s.getStatus());}}
