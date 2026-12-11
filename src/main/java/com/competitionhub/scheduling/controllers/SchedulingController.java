package com.competitionhub.scheduling.controllers;import com.competitionhub.scheduling.dtos.requests.*;import com.competitionhub.scheduling.dtos.responses.*;import com.competitionhub.scheduling.services.*;import jakarta.validation.Valid;import java.util.*;import lombok.RequiredArgsConstructor;import org.springframework.data.domain.*;import org.springframework.data.web.PageableDefault;import org.springframework.http.*;import org.springframework.security.core.annotation.AuthenticationPrincipal;import org.springframework.security.oauth2.jwt.Jwt;import org.springframework.web.bind.annotation.*;
@RestController @RequestMapping("/api") @RequiredArgsConstructor public class SchedulingController{private final SchedulingApplicationService schedules;private final SchedulingConstraintService constraints;
 @PostMapping("/competitions/{c}/constraints")
 public ResponseEntity<ConstraintResponse>constraint(@AuthenticationPrincipal Jwt j,@PathVariable UUID c,@Valid@RequestBody ConstraintRequest r){return ResponseEntity.status(HttpStatus.CREATED).body(constraints.create(uid(j),c,r));}

 @GetMapping("/competitions/{c}/constraints")
 public List<ConstraintResponse>constraints(@AuthenticationPrincipal Jwt j,@PathVariable UUID c){return constraints.list(uid(j),c);}
 @PatchMapping("/competitions/{c}/constraints/{id}")
 public ConstraintResponse constraint(@AuthenticationPrincipal Jwt j,@PathVariable UUID c,@PathVariable UUID id,@Valid@RequestBody ConstraintRequest r){return constraints.update(uid(j),c,id,r);}
 @DeleteMapping("/competitions/{c}/constraints/{id}")
 public ResponseEntity<Void>deleteConstraint(@AuthenticationPrincipal Jwt j,@PathVariable UUID c,@PathVariable UUID id){constraints.delete(uid(j),c,id);return ResponseEntity.noContent().build();}
 @PostMapping("/competitions/{c}/schedules/generate")
 public ScheduleResponse generate(@AuthenticationPrincipal Jwt j,@PathVariable UUID c){return schedules.generate(uid(j),c);}
 @GetMapping("/competitions/{c}/schedules/current")
 public ScheduleResponse current(@AuthenticationPrincipal Jwt j,@PathVariable UUID c){return schedules.current(uid(j),c);}
 @GetMapping("/competitions/{c}/schedules")
 public Page<ScheduleResponse>list(@AuthenticationPrincipal Jwt j,@PathVariable UUID c,@PageableDefault Pageable p){return schedules.list(uid(j),c,p);}
 @GetMapping("/schedules/{id}")
 public ScheduleResponse get(@AuthenticationPrincipal Jwt j,@PathVariable UUID id){return schedules.get(uid(j),id);}
 @PostMapping("/schedules/{id}/approve")
 public ScheduleResponse approve(@AuthenticationPrincipal Jwt j,@PathVariable UUID id){return schedules.approve(uid(j),id);}
 @PostMapping("/schedules/{id}/publish")
 public ScheduleResponse publish(@AuthenticationPrincipal Jwt j,@PathVariable UUID id){return schedules.publish(uid(j),id);}
 @DeleteMapping("/schedules/{id}")
 public ResponseEntity<Void>delete(@AuthenticationPrincipal Jwt j,@PathVariable UUID id){schedules.delete(uid(j),id);return ResponseEntity.noContent().build();}
 @PostMapping("/competitions/{c}/disruptions")
 public ResponseEntity<Map<String,UUID>>disrupt(@AuthenticationPrincipal Jwt j,@PathVariable UUID c,@Valid@RequestBody DisruptionRequest r){return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("id",schedules.disrupt(uid(j),c,r)));}
 @GetMapping("/competitions/{c}/disruptions")
 public List<DisruptionResponse>disruptions(@AuthenticationPrincipal Jwt j,@PathVariable UUID c){return schedules.disruptions(uid(j),c);}
 @PostMapping("/competitions/{c}/schedules/reschedule")
 public ScheduleResponse reschedule(@AuthenticationPrincipal Jwt j,@PathVariable UUID c){
  return schedules.reschedule(uid(j),c);
 }
 @GetMapping("/schedules/{oldId}/compare/{newId}")
 public ScheduleComparisonResponse compare(@AuthenticationPrincipal Jwt j,@PathVariable UUID oldId,@PathVariable UUID newId){
  return schedules.compare(uid(j),oldId,newId);
 }
 private UUID uid(Jwt j){
  return UUID.fromString(j.getSubject());
 }
}
