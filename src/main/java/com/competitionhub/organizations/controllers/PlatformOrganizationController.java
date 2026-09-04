package com.competitionhub.organizations.controllers;

import com.competitionhub.organizations.dtos.requests.OrganizationStatusReasonRequest;
import com.competitionhub.organizations.dtos.responses.OrganizationResponse;
import com.competitionhub.organizations.entities.OrganizationStatus;
import com.competitionhub.organizations.services.PlatformOrganizationService;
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
@RequestMapping("/api/platform/organizations")
@RequiredArgsConstructor
@PreAuthorize("hasRole('PLATFORM_ADMIN')")
@Tag(name = "Platform organizations")
@SecurityRequirement(name = "bearerAuth")
public class PlatformOrganizationController {
    private final PlatformOrganizationService service;
    @GetMapping
    public Page<OrganizationResponse> list(@RequestParam(required = false) OrganizationStatus status,
                                           @PageableDefault Pageable pageable) {
        return service.list(status, pageable);
    }
    @PostMapping("/{id}/suspend")
    public OrganizationResponse suspend(@PathVariable UUID id, @AuthenticationPrincipal Jwt jwt,
                                        @Valid @RequestBody OrganizationStatusReasonRequest request) {
        return service.suspend(id, UUID.fromString(jwt.getSubject()), request.reason());
    }
    @PostMapping("/{id}/reactivate")
    public OrganizationResponse reactivate(@PathVariable UUID id, @AuthenticationPrincipal Jwt jwt,
                                           @Valid @RequestBody OrganizationStatusReasonRequest request) {
        return service.reactivate(id, UUID.fromString(jwt.getSubject()), request.reason());
    }
}
