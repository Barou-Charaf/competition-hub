package com.competitionhub.competitions.dtos.responses;
import com.competitionhub.competitions.entities.*;import java.time.*;import java.util.UUID;
public record CompetitionResponse(UUID id,UUID organizationId,String name,String slug,String description,
 CompetitionType type,LocalDate startDate,LocalDate endDate,Instant registrationStart,Instant registrationEnd,
 Integer maxParticipants,CompetitionVisibility visibility,CompetitionStatus status,long version){
 public static CompetitionResponse from(Competition c){return new CompetitionResponse(c.getId(),c.getOrganizationId(),c.getName(),c.getSlug(),c.getDescription(),c.getType(),c.getStartDate(),c.getEndDate(),c.getRegistrationStart(),c.getRegistrationEnd(),c.getMaxParticipants(),c.getVisibility(),c.getStatus(),c.getVersion());}
}
