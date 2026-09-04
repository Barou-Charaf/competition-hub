package com.competitionhub.participants.controllers;

import com.competitionhub.participants.dtos.requests.*;
import com.competitionhub.participants.dtos.responses.*;
import com.competitionhub.participants.services.ParticipantService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/competitions/{competitionId}/participants")
@RequiredArgsConstructor
@Tag(name = "Participants")
@SecurityRequirement(name = "bearerAuth")
public class ParticipantController {
    private final ParticipantService service;
    @PostMapping public ResponseEntity<ParticipantResponse> register(@AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID competitionId, @Valid @RequestBody RegisterParticipantRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.register(userId(jwt), competitionId, request));
    }
    @GetMapping public Page<ParticipantResponse> list(@AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID competitionId, @PageableDefault Pageable pageable) {
        return service.list(userId(jwt), competitionId, pageable);
    }
    @GetMapping("/{id}") public ParticipantResponse get(@AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID competitionId, @PathVariable UUID id) { return service.get(userId(jwt), competitionId, id); }
    @PostMapping("/{id}/approve") public ParticipantResponse approve(@AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID competitionId, @PathVariable UUID id) { return service.approve(userId(jwt), competitionId, id); }
    @PostMapping("/{id}/reject") public ParticipantResponse reject(@AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID competitionId, @PathVariable UUID id, @Valid @RequestBody RejectParticipantRequest request) {
        return service.reject(userId(jwt), competitionId, id, request.reason());
    }
    @PostMapping("/{id}/withdraw") public ParticipantResponse withdraw(@AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID competitionId, @PathVariable UUID id) { return service.withdraw(userId(jwt), competitionId, id); }
    @GetMapping("/{id}/members") public List<ParticipantMemberResponse> members(@AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID competitionId, @PathVariable UUID id) { return service.members(userId(jwt), competitionId, id); }
    @PostMapping("/{id}/members") public ResponseEntity<ParticipantMemberResponse> addMember(
            @AuthenticationPrincipal Jwt jwt, @PathVariable UUID competitionId, @PathVariable UUID id,
            @Valid @RequestBody AddParticipantMemberRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.addMember(userId(jwt), competitionId, id, request));
    }
    @DeleteMapping("/{id}/members/{memberId}") public ParticipantMemberResponse removeMember(
            @AuthenticationPrincipal Jwt jwt, @PathVariable UUID competitionId, @PathVariable UUID id,
            @PathVariable UUID memberId) { return service.removeMember(userId(jwt), competitionId, id, memberId); }
    private UUID userId(Jwt jwt) { return UUID.fromString(jwt.getSubject()); }
}
