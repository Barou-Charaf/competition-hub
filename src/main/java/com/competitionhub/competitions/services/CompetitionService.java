package com.competitionhub.competitions.services;
import com.competitionhub.audit.services.AuditService;import com.competitionhub.competitions.dtos.requests.CompetitionRequest;import com.competitionhub.competitions.dtos.responses.CompetitionResponse;import com.competitionhub.competitions.entities.*;import com.competitionhub.competitions.repositories.CompetitionRepository;import com.competitionhub.exceptions.*;import com.competitionhub.organizations.services.TenantAuthorizationService;import com.competitionhub.participants.entities.ParticipantStatus;import com.competitionhub.participants.repositories.CompetitionParticipantRepository;import java.text.Normalizer;import java.time.Clock;import java.util.*;import lombok.RequiredArgsConstructor;import org.springframework.data.domain.*;import org.springframework.stereotype.Service;import org.springframework.transaction.annotation.Transactional;
@Service @RequiredArgsConstructor
public class CompetitionService{
 private final CompetitionRepository repository;private final CompetitionParticipantRepository participants;private final TenantAuthorizationService authorization;private final AuditService audit;private final Clock clock;
 @Transactional public CompetitionResponse create(UUID actor,UUID orgId,CompetitionRequest r){authorization.requireCompetitionManager(actor,orgId);String slug=uniqueSlug(orgId,r.name());Competition c=Competition.create(orgId,actor,r.name(),slug,r.description(),CompetitionType.SPORT,r.startDate(),r.endDate(),r.registrationStart(),r.registrationEnd(),r.maxParticipants(),r.visibility(),clock.instant());c=repository.save(c);audit.record(orgId,actor,"COMPETITION_CREATED","COMPETITION",c.getId());return CompetitionResponse.from(c);}
 @Transactional(readOnly=true) public Page<CompetitionResponse> list(UUID actor,UUID orgId,Pageable p){authorization.requireMember(actor,orgId);return repository.findByOrganizationId(orgId,p).map(CompetitionResponse::from);}
 @Transactional(readOnly=true) public CompetitionResponse get(UUID actor,UUID id){Competition c=find(id);authorization.requireMember(actor,c.getOrganizationId());return CompetitionResponse.from(c);}
 @Transactional(readOnly=true) public Page<CompetitionResponse> publicList(Pageable p){
  java.time.LocalDate expiredOnOrBefore=java.time.LocalDate.now(clock).minusDays(3);
  return repository.findByVisibilityAndPublishedAtIsNotNullAndStatusNotAndEndDateAfter(
          CompetitionVisibility.PUBLIC,CompetitionStatus.CANCELLED,expiredOnOrBefore,p)
      .map(CompetitionResponse::from);
 }
 @Transactional(readOnly=true) public Page<CompetitionResponse> publicList(Pageable p,String sportCode){
  if(sportCode==null || sportCode.isBlank())return publicList(p);
  return repository.findPublicBySport(sportCode.trim().toUpperCase(Locale.ROOT),java.time.LocalDate.now(clock).minusDays(3),p).map(CompetitionResponse::from);
 }
 @Transactional(readOnly=true) public CompetitionResponse publicBySlug(String slug){Competition c=repository.findBySlugAndVisibilityAndPublishedAtIsNotNull(slug,CompetitionVisibility.PUBLIC).orElseThrow(this::publicNotFound);requirePubliclyVisible(c);return CompetitionResponse.from(c);}
 @Transactional public CompetitionResponse update(UUID actor,UUID id,CompetitionRequest r){Competition c=managed(actor,id);try{c.updateDraft(r.name(),r.description(),r.startDate(),r.endDate(),r.registrationStart(),r.registrationEnd(),r.maxParticipants(),r.visibility(),clock.instant());}catch(IllegalStateException e){throw conflict();}return CompetitionResponse.from(c);}
 @Transactional public CompetitionResponse open(UUID a,UUID id){Competition c=managed(a,id);try{c.openRegistration(clock.instant());}catch(IllegalStateException e){throw conflict();}return CompetitionResponse.from(c);}
 @Transactional public CompetitionResponse close(UUID a,UUID id){Competition c=managedForUpdate(a,id);long approved=participants.countByCompetitionIdAndStatus(id,ParticipantStatus.APPROVED);int required=requiredParticipantCount(c);if(approved<required)throw new ConflictException(ErrorCode.INVALID_COMPETITION_STATE,"Approve all required participants before closing registration. Required: "+required+", approved: "+approved+".");try{c.closeRegistration(clock.instant());}catch(IllegalStateException e){throw conflict();}return CompetitionResponse.from(c);}
 @Transactional public CompetitionResponse publish(UUID a,UUID id){Competition c=managed(a,id);try{c.publish(clock.instant());}catch(IllegalStateException e){throw conflict();}return CompetitionResponse.from(c);}
 @Transactional public CompetitionResponse cancel(UUID a,UUID id){Competition c=managed(a,id);try{c.cancel(clock.instant());}catch(IllegalStateException e){throw conflict();}return CompetitionResponse.from(c);}
 public Competition requireManage(UUID actor,UUID id){return managed(actor,id);}@Transactional public Competition requireManageForUpdate(UUID actor,UUID id){return managedForUpdate(actor,id);}public Competition find(UUID id){return repository.findById(id).orElseThrow(()->new ResourceNotFoundException(ErrorCode.RESOURCE_NOT_FOUND,"Competition not found."));}
 public Competition requirePubliclyVisible(UUID id){Competition c=find(id);requirePubliclyVisible(c);return c;}
 private Competition managed(UUID actor,UUID id){Competition c=find(id);authorization.requireCompetitionManager(actor,c.getOrganizationId());return c;}
 private Competition managedForUpdate(UUID actor,UUID id){Competition c=repository.findByIdForUpdate(id).orElseThrow(()->new ResourceNotFoundException(ErrorCode.RESOURCE_NOT_FOUND,"Competition not found."));authorization.requireCompetitionManager(actor,c.getOrganizationId());return c;}
 private int requiredParticipantCount(Competition competition){return competition.getMaxParticipants()==null?2:Math.max(2,competition.getMaxParticipants());}
 private void requirePubliclyVisible(Competition c){if(!c.isPubliclyVisibleOn(java.time.LocalDate.now(clock)))throw publicNotFound();}
 private ResourceNotFoundException publicNotFound(){return new ResourceNotFoundException(ErrorCode.RESOURCE_NOT_FOUND,"Competition not found.");}
 private ConflictException conflict(){return new ConflictException(ErrorCode.INVALID_COMPETITION_STATE,"Competition operation is not allowed in its current state.");}
 private String uniqueSlug(UUID org,String name){String b=Normalizer.normalize(name,Normalizer.Form.NFD).replaceAll("\\p{M}","").toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9]+","-").replaceAll("(^-|-$)","");if(b.isBlank())b="competition";String c=b;int n=2;while(repository.existsByOrganizationIdAndSlug(org,c))c=b+"-"+n++;return c;}
}
