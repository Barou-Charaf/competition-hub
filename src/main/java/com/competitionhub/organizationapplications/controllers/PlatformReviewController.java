package com.competitionhub.organizationapplications.controllers;

import com.competitionhub.organizationapplications.dtos.requests.ReviewMessageRequest;
import com.competitionhub.organizationapplications.dtos.responses.OrganizationApplicationResponse;
import com.competitionhub.organizationapplications.entities.ApplicationStatus;
import com.competitionhub.organizationapplications.services.PlatformReviewService;
import com.competitionhub.organizations.dtos.responses.OrganizationApprovalResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/platform/organization-applications")
@RequiredArgsConstructor
@PreAuthorize("hasRole('PLATFORM_ADMIN')")
@Tag(name = "Platform organization review")
@SecurityRequirement(name = "bearerAuth")
public class PlatformReviewController {
    private final PlatformReviewService service;

    @GetMapping
    public Page<OrganizationApplicationResponse> list(
            @RequestParam(required = false) ApplicationStatus status,
            @PageableDefault Pageable pageable) {
        return service.list(status, pageable);
    }
    @GetMapping("/{id}")
    public OrganizationApplicationResponse get(@PathVariable UUID id) { return service.get(id); }

    @PostMapping("/{id}/request-information")
    public OrganizationApplicationResponse requestInformation(
            @PathVariable UUID id, @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody ReviewMessageRequest request) {
        return service.requestInformation(id, userId(jwt), request.message());
    }
    @PostMapping("/{id}/reject")
    public OrganizationApplicationResponse reject(
            @PathVariable UUID id, @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody ReviewMessageRequest request) {
        return service.reject(id, userId(jwt), request.message());
    }
    @PostMapping("/{id}/approve")
    @Operation(summary = "Atomically approve an application and create its tenant and owner")
    public OrganizationApprovalResponse approve(
            @PathVariable UUID id, @AuthenticationPrincipal Jwt jwt) {
        return service.approve(id, userId(jwt));
    }
    private UUID userId(Jwt jwt) { return UUID.fromString(jwt.getSubject()); }
}
