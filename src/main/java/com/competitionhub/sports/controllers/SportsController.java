package com.competitionhub.sports.controllers;
import com.competitionhub.sports.dtos.requests.*;import com.competitionhub.sports.dtos.responses.*;import com.competitionhub.sports.services.SportsService;import jakarta.validation.Valid;import java.util.*;import lombok.RequiredArgsConstructor;import org.springframework.http.*;import org.springframework.security.core.annotation.AuthenticationPrincipal;import org.springframework.security.oauth2.jwt.Jwt;import org.springframework.web.bind.annotation.*;
@RestController @RequestMapping("/api") @RequiredArgsConstructor public class SportsController{private final SportsService service;
 @PostMapping("/competitions/{id}/sports-config") public ResponseEntity<Void> config(@AuthenticationPrincipal Jwt j,@PathVariable UUID id,@Valid @RequestBody SportsConfigRequest r){service.configure(uid(j),id,r);return ResponseEntity.status(HttpStatus.CREATED).build();}
 @GetMapping("/competitions/{id}/sports-config") public SportsConfigResponse config(@AuthenticationPrincipal Jwt j,@PathVariable UUID id){return service.config(uid(j),id);}
 @PostMapping("/competitions/{id}/matches/generate") public List<MatchResponse> generate(@AuthenticationPrincipal Jwt j,@PathVariable UUID id){return service.generate(uid(j),id);}
 @GetMapping("/competitions/{id}/matches") public List<MatchResponse> matches(@AuthenticationPrincipal Jwt j,@PathVariable UUID id){return service.list(uid(j),id);}
 @PostMapping("/matches/{id}/start") public MatchResponse start(@AuthenticationPrincipal Jwt j,@PathVariable UUID id,@RequestBody(required=false) StartMatchRequest r){return service.start(uid(j),id,r!=null&&r.confirmEarlyStart());}
 @PostMapping("/matches/{id}/finish") public MatchResponse finish(@AuthenticationPrincipal Jwt j,@PathVariable UUID id,@Valid @RequestBody FinishMatchRequest r){return service.finish(uid(j),id,r.homeScore(),r.awayScore(),r.winnerParticipantId(),r.decision());}
 @GetMapping("/competitions/{id}/standings") public List<StandingResponse> standings(@AuthenticationPrincipal Jwt j,@PathVariable UUID id){return service.standings(uid(j),id);}
 private UUID uid(Jwt j){return UUID.fromString(j.getSubject());}}
