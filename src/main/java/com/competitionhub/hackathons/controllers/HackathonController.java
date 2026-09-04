package com.competitionhub.hackathons.controllers;

import com.competitionhub.hackathons.dtos.requests.*;
import com.competitionhub.hackathons.dtos.responses.*;
import com.competitionhub.hackathons.services.HackathonService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class HackathonController {
    private final HackathonService service;

    @PostMapping("/competitions/{competitionId}/hackathon-config")
    public ResponseEntity<HackathonConfigResponse> configure(@AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID competitionId, @Valid @RequestBody HackathonConfigRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(service.configure(userId(jwt), competitionId, request));
    }

    @GetMapping("/competitions/{competitionId}/hackathon-config")
    public HackathonConfigResponse config(@AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID competitionId) {
        return service.config(userId(jwt), competitionId);
    }

    @GetMapping("/competitions/{competitionId}/hackathon-access")
    public HackathonAccessResponse access(@AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID competitionId) {
        return service.access(userId(jwt), competitionId);
    }

    @PostMapping("/competitions/{competitionId}/projects")
    public ResponseEntity<ProjectResponse> createProject(@AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID competitionId, @Valid @RequestBody ProjectRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(service.createProject(userId(jwt), competitionId, request));
    }

    @GetMapping("/competitions/{competitionId}/projects")
    public List<ProjectResponse> projects(@AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID competitionId) {
        return service.projectList(userId(jwt), competitionId);
    }

    @PatchMapping("/projects/{projectId}")
    public ProjectResponse updateProject(@AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID projectId, @Valid @RequestBody ProjectRequest request) {
        return service.updateProject(userId(jwt), projectId, request);
    }

    @PostMapping("/projects/{projectId}/submit")
    public ProjectResponse submitProject(@AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID projectId) {
        return service.submit(userId(jwt), projectId);
    }

    @PatchMapping("/projects/{projectId}/mentor")
    public ProjectResponse assignMentor(@AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID projectId, @Valid @RequestBody MentorAssignmentRequest request) {
        return service.assignMentor(userId(jwt), projectId, request);
    }

    @PostMapping("/competitions/{competitionId}/evaluation-criteria")
    public ResponseEntity<CriterionResponse> createCriterion(@AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID competitionId, @Valid @RequestBody CriterionRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(service.criterion(userId(jwt), competitionId, request));
    }

    @GetMapping("/competitions/{competitionId}/evaluation-criteria")
    public List<CriterionResponse> criteria(@AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID competitionId) {
        return service.criteria(userId(jwt), competitionId);
    }

    @PostMapping("/projects/{projectId}/evaluations")
    public ResponseEntity<EvaluationResponse> evaluate(@AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID projectId, @Valid @RequestBody EvaluationRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(service.evaluate(userId(jwt), projectId, request));
    }

    @GetMapping("/projects/{projectId}/evaluations")
    public List<EvaluationResponse> evaluations(@AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID projectId) {
        return service.evaluationList(userId(jwt), projectId);
    }

    @PostMapping("/competitions/{competitionId}/hackathon-pitches/generate")
    public List<UUID> generatePitches(@AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID competitionId) {
        return service.generatePitches(userId(jwt), competitionId);
    }

    @GetMapping("/competitions/{competitionId}/hackathon-ranking")
    public List<HackathonRankingResponse> ranking(@AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID competitionId) {
        return service.ranking(userId(jwt), competitionId);
    }

    @PostMapping("/competitions/{competitionId}/hackathon-results/publish")
    public HackathonConfigResponse publishResults(@AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID competitionId) {
        return service.publishResults(userId(jwt), competitionId);
    }

    private UUID userId(Jwt jwt) {
        return UUID.fromString(jwt.getSubject());
    }
}
