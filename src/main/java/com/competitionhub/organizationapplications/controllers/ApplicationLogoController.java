package com.competitionhub.organizationapplications.controllers;

import com.competitionhub.organizationapplications.dtos.responses.ApplicationLogoResponse;
import com.competitionhub.organizationapplications.services.ApplicationLogoService;
import com.competitionhub.organizationapplications.services.ApplicationLogoService.LogoDownload;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@Tag(name = "Private organization logos")
@SecurityRequirement(name = "bearerAuth")
public class ApplicationLogoController {
    private final ApplicationLogoService service;

    @PostMapping(value = "/organization-applications/{applicationId}/logo",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Upload or replace the optional private application logo")
    public ResponseEntity<ApplicationLogoResponse> upload(
            @AuthenticationPrincipal Jwt jwt, @PathVariable UUID applicationId,
            @RequestParam MultipartFile file) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(service.upload(userId(jwt), applicationId, file));
    }

    @GetMapping("/organization-applications/{applicationId}/logo")
    public ApplicationLogoResponse applicantLogo(
            @AuthenticationPrincipal Jwt jwt, @PathVariable UUID applicationId) {
        return service.getForApplicant(userId(jwt), applicationId);
    }

    @GetMapping("/organization-applications/{applicationId}/logo/content")
    public ResponseEntity<?> applicantLogoContent(
            @AuthenticationPrincipal Jwt jwt, @PathVariable UUID applicationId) {
        return content(service.downloadForApplicant(userId(jwt), applicationId));
    }

    @DeleteMapping("/organization-applications/{applicationId}/logo")
    public ResponseEntity<Void> delete(
            @AuthenticationPrincipal Jwt jwt, @PathVariable UUID applicationId) {
        service.delete(userId(jwt), applicationId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/platform/organization-applications/{applicationId}/logo")
    @PreAuthorize("hasRole('PLATFORM_ADMIN')")
    public ApplicationLogoResponse reviewerLogo(@PathVariable UUID applicationId) {
        return service.getForReviewer(applicationId);
    }

    @GetMapping("/platform/organization-applications/{applicationId}/logo/content")
    @PreAuthorize("hasRole('PLATFORM_ADMIN')")
    public ResponseEntity<?> reviewerLogoContent(@PathVariable UUID applicationId) {
        return content(service.downloadForReviewer(applicationId));
    }

    private ResponseEntity<?> content(LogoDownload value) {
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(value.contentType()))
                .contentLength(value.size())
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.inline().filename(value.filename()).build().toString())
                .header("X-Content-Type-Options", "nosniff")
                .header(HttpHeaders.CACHE_CONTROL, "private, no-store")
                .body(value.resource());
    }
    private UUID userId(Jwt jwt) { return UUID.fromString(jwt.getSubject()); }
}
