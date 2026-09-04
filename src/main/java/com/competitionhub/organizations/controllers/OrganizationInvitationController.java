package com.competitionhub.organizations.controllers;

import com.competitionhub.organizations.dtos.requests.CreateInvitationRequest;
import com.competitionhub.organizations.dtos.responses.InvitationAcceptanceResponse;
import com.competitionhub.organizations.dtos.responses.InvitationPreviewResponse;
import com.competitionhub.organizations.dtos.responses.InvitationResponse;
import com.competitionhub.organizations.services.OrganizationInvitationService;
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
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@Tag(name = "Organization invitations")
public class OrganizationInvitationController {
    private final OrganizationInvitationService service;

    @PostMapping("/organizations/{organizationId}/invitations")
    @SecurityRequirement(name = "bearerAuth")
    public ResponseEntity<InvitationResponse> create(
            @AuthenticationPrincipal Jwt jwt, @PathVariable UUID organizationId,
            @Valid @RequestBody CreateInvitationRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(userId(jwt), organizationId, request));
    }
    @GetMapping("/organizations/{organizationId}/invitations")
    @SecurityRequirement(name = "bearerAuth")
    public Page<InvitationResponse> list(
            @AuthenticationPrincipal Jwt jwt, @PathVariable UUID organizationId,
            @PageableDefault Pageable pageable) {
        return service.list(userId(jwt), organizationId, pageable);
    }
    @DeleteMapping("/organizations/{organizationId}/invitations/{invitationId}")
    @SecurityRequirement(name = "bearerAuth")
    public ResponseEntity<Void> revoke(
            @AuthenticationPrincipal Jwt jwt, @PathVariable UUID organizationId,
            @PathVariable UUID invitationId) {
        service.revoke(userId(jwt), organizationId, invitationId);
        return ResponseEntity.noContent().build();
    }
    @GetMapping("/invitations/{token}")
    public InvitationPreviewResponse preview(@PathVariable String token) { return service.preview(token); }

    @PostMapping("/invitations/{token}/accept")
    @SecurityRequirement(name = "bearerAuth")
    public ResponseEntity<InvitationAcceptanceResponse> accept(
            @AuthenticationPrincipal Jwt jwt, @PathVariable String token) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.accept(userId(jwt), token));
    }
    private UUID userId(Jwt jwt) { return UUID.fromString(jwt.getSubject()); }
}
