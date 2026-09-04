package com.competitionhub.audit.controllers;

import com.competitionhub.audit.dtos.responses.AuditLogResponse;
import com.competitionhub.audit.services.AuditService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/organizations/{organizationId}/audit-logs")
@RequiredArgsConstructor
@Tag(name = "Audit logs")
@SecurityRequirement(name = "bearerAuth")
public class AuditController {
    private final AuditService service;
    @GetMapping
    public Page<AuditLogResponse> list(@AuthenticationPrincipal Jwt jwt,
                                       @PathVariable UUID organizationId,
                                       @PageableDefault Pageable pageable) {
        return service.list(UUID.fromString(jwt.getSubject()), organizationId, pageable);
    }
}
