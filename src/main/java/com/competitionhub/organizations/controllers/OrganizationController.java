package com.competitionhub.organizations.controllers;

import com.competitionhub.organizations.dtos.requests.UpdateMembershipRequest;
import com.competitionhub.organizations.dtos.requests.UpdateOrganizationRequest;
import com.competitionhub.organizations.dtos.responses.MembershipResponse;
import com.competitionhub.organizations.dtos.responses.OrganizationResponse;
import com.competitionhub.organizations.dtos.responses.OrganizationWorkspaceResponse;
import com.competitionhub.organizations.dtos.responses.OrganizationLogoResponse;
import com.competitionhub.organizations.dtos.responses.OrganizationMemberResponse;
import com.competitionhub.organizations.services.OrganizationService;
import com.competitionhub.organizations.services.OrganizationService.LogoDownload;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.http.MediaType;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ContentDisposition;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/organizations")
@RequiredArgsConstructor
@Tag(name = "Organizations")
@SecurityRequirement(name = "bearerAuth")
public class OrganizationController {
    private final OrganizationService service;

    @GetMapping
    public Page<OrganizationWorkspaceResponse> mine(
            @AuthenticationPrincipal Jwt jwt, @PageableDefault Pageable pageable) {
        return service.listMine(userId(jwt), pageable);
    }
    @GetMapping("/{organizationId}")
    public OrganizationWorkspaceResponse get(@AuthenticationPrincipal Jwt jwt, @PathVariable UUID organizationId) {
        return service.get(userId(jwt), organizationId);
    }
    @GetMapping("/{organizationId}/logo")
    public OrganizationLogoResponse logoMetadata(
            @AuthenticationPrincipal Jwt jwt, @PathVariable UUID organizationId) {
        return service.logoMetadata(userId(jwt), organizationId);
    }
    @GetMapping("/{organizationId}/logo/content")
    public ResponseEntity<?> logoContent(
            @AuthenticationPrincipal Jwt jwt, @PathVariable UUID organizationId) {
        LogoDownload value = service.logoContent(userId(jwt), organizationId);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(value.contentType()))
                .contentLength(value.size())
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.inline().filename(value.filename()).build().toString())
                .header("X-Content-Type-Options", "nosniff")
                .header(HttpHeaders.CACHE_CONTROL, "private, no-store")
                .body(value.resource());
    }
    @PostMapping(value = "/{organizationId}/logo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public OrganizationLogoResponse replaceLogo(
            @AuthenticationPrincipal Jwt jwt, @PathVariable UUID organizationId,
            @RequestParam MultipartFile file) {
        return service.replaceLogo(userId(jwt), organizationId, file);
    }
    @PatchMapping("/{organizationId}")
    public OrganizationResponse update(
            @AuthenticationPrincipal Jwt jwt, @PathVariable UUID organizationId,
            @Valid @RequestBody UpdateOrganizationRequest request) {
        return service.update(userId(jwt), organizationId, request);
    }
    @GetMapping("/{organizationId}/members")
    public Page<OrganizationMemberResponse> members(
            @AuthenticationPrincipal Jwt jwt, @PathVariable UUID organizationId,
            @PageableDefault Pageable pageable) {
        return service.members(userId(jwt), organizationId, pageable);
    }
    @PatchMapping("/{organizationId}/members/{membershipId}")
    public MembershipResponse changeRole(
            @AuthenticationPrincipal Jwt jwt, @PathVariable UUID organizationId,
            @PathVariable UUID membershipId, @Valid @RequestBody UpdateMembershipRequest request) {
        return service.changeRole(userId(jwt), organizationId, membershipId, request);
    }
    @DeleteMapping("/{organizationId}/members/{membershipId}")
    public ResponseEntity<Void> remove(
            @AuthenticationPrincipal Jwt jwt, @PathVariable UUID organizationId,
            @PathVariable UUID membershipId) {
        service.remove(userId(jwt), organizationId, membershipId);
        return ResponseEntity.noContent().build();
    }
    private UUID userId(Jwt jwt) { return UUID.fromString(jwt.getSubject()); }
}
