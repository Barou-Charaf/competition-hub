package com.competitionhub.organizationapplications.controllers;

import com.competitionhub.organizationapplications.dtos.requests.OrganizationApplicationRequest;
import com.competitionhub.organizationapplications.dtos.responses.OrganizationApplicationResponse;
import com.competitionhub.organizationapplications.services.OrganizationApplicationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@Tag(name = "Organization applications")
@SecurityRequirement(name = "bearerAuth")
public class OrganizationApplicationController {
    private final OrganizationApplicationService service;

    @PostMapping("/api/organization-applications")
    @Operation(summary = "Create an organization application draft")
    public ResponseEntity<OrganizationApplicationResponse> create(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody OrganizationApplicationRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(userId(jwt), request));
    }

    @GetMapping("/api/me/organization-applications")
    @Operation(summary = "List the current user's organization applications")
    public Page<OrganizationApplicationResponse> mine(
            @AuthenticationPrincipal Jwt jwt, @PageableDefault Pageable pageable) {
        return service.listMine(userId(jwt), pageable);
    }

    @GetMapping("/api/organization-applications/{id}")
    public OrganizationApplicationResponse get(@AuthenticationPrincipal Jwt jwt, @PathVariable UUID id) {
        return service.getMine(userId(jwt), id);
    }

    @PatchMapping("/api/organization-applications/{id}")
    public OrganizationApplicationResponse update(
            @AuthenticationPrincipal Jwt jwt, @PathVariable UUID id,
            @Valid @RequestBody OrganizationApplicationRequest request) {
        return service.update(userId(jwt), id, request);
    }

    @PostMapping("/api/organization-applications/{id}/submit")
    @Operation(summary = "Submit an editable application for platform review")
    public OrganizationApplicationResponse submit(
            @AuthenticationPrincipal Jwt jwt, @PathVariable UUID id) {
        return service.submit(userId(jwt), id);
    }

    private UUID userId(Jwt jwt) { return UUID.fromString(jwt.getSubject()); }
}
