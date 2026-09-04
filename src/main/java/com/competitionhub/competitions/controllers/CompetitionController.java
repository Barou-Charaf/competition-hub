package com.competitionhub.competitions.controllers;
import com.competitionhub.competitions.dtos.requests.CompetitionRequest;import com.competitionhub.competitions.dtos.responses.CompetitionResponse;import com.competitionhub.competitions.services.CompetitionService;import io.swagger.v3.oas.annotations.security.SecurityRequirement;import io.swagger.v3.oas.annotations.tags.Tag;import jakarta.validation.Valid;import java.util.UUID;import lombok.RequiredArgsConstructor;import org.springframework.data.domain.*;import org.springframework.data.web.PageableDefault;import org.springframework.http.*;import org.springframework.security.core.annotation.AuthenticationPrincipal;import org.springframework.security.oauth2.jwt.Jwt;import org.springframework.web.bind.annotation.*;
@RestController @RequiredArgsConstructor @Tag(name="Competitions") @SecurityRequirement(name="bearerAuth")
public class CompetitionController{
 private final CompetitionService service;
 @PostMapping("/api/organizations/{orgId}/competitions") public ResponseEntity<CompetitionResponse> create(@AuthenticationPrincipal Jwt j,@PathVariable UUID orgId,@Valid @RequestBody CompetitionRequest r){return ResponseEntity.status(HttpStatus.CREATED).body(service.create(uid(j),orgId,r));}
 @GetMapping("/api/organizations/{orgId}/competitions") public Page<CompetitionResponse> list(@AuthenticationPrincipal Jwt j,@PathVariable UUID orgId,@PageableDefault Pageable p){return service.list(uid(j),orgId,p);}
 @GetMapping("/api/competitions/{id}") public CompetitionResponse get(@AuthenticationPrincipal Jwt j,@PathVariable UUID id){return service.get(uid(j),id);}
 @PatchMapping("/api/competitions/{id}") public CompetitionResponse update(@AuthenticationPrincipal Jwt j,@PathVariable UUID id,@Valid @RequestBody CompetitionRequest r){return service.update(uid(j),id,r);}
 @PostMapping("/api/competitions/{id}/open-registration") public CompetitionResponse open(@AuthenticationPrincipal Jwt j,@PathVariable UUID id){return service.open(uid(j),id);}
 @PostMapping("/api/competitions/{id}/close-registration") public CompetitionResponse close(@AuthenticationPrincipal Jwt j,@PathVariable UUID id){return service.close(uid(j),id);}
 @PostMapping("/api/competitions/{id}/publish") public CompetitionResponse publish(@AuthenticationPrincipal Jwt j,@PathVariable UUID id){return service.publish(uid(j),id);}
 @PostMapping("/api/competitions/{id}/cancel") public CompetitionResponse cancel(@AuthenticationPrincipal Jwt j,@PathVariable UUID id){return service.cancel(uid(j),id);}
 private UUID uid(Jwt j){return UUID.fromString(j.getSubject());}
}
