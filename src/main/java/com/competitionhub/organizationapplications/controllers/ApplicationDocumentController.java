package com.competitionhub.organizationapplications.controllers;

import com.competitionhub.organizationapplications.dtos.responses.ApplicationDocumentResponse;
import com.competitionhub.organizationapplications.services.ApplicationDocumentService;
import com.competitionhub.organizationapplications.services.ApplicationDocumentService.DocumentDownload;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.UUID;
import java.util.List;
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
@Tag(name = "Private organization documents")
@SecurityRequirement(name = "bearerAuth")
public class ApplicationDocumentController {
    private final ApplicationDocumentService service;

    @PostMapping(value = "/organization-applications/{applicationId}/documents",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Upload a private verification document")
    public ResponseEntity<ApplicationDocumentResponse> upload(
            @AuthenticationPrincipal Jwt jwt, @PathVariable UUID applicationId,
            @RequestParam String documentType, @RequestParam MultipartFile file) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(service.upload(userId(jwt), applicationId, documentType, file));
    }

    @GetMapping("/organization-applications/{applicationId}/documents")
    @Operation(summary = "List safe metadata for the applicant's verification documents")
    public List<ApplicationDocumentResponse> applicantDocuments(
            @AuthenticationPrincipal Jwt jwt, @PathVariable UUID applicationId) {
        return service.listForApplicant(userId(jwt), applicationId);
    }

    @GetMapping("/organization-applications/{applicationId}/documents/{documentId}/content")
    public ResponseEntity<?> applicantDownload(
            @AuthenticationPrincipal Jwt jwt, @PathVariable UUID applicationId,
            @PathVariable UUID documentId) {
        return download(service.downloadForApplicant(userId(jwt), applicationId, documentId));
    }

    @DeleteMapping("/organization-applications/{applicationId}/documents/{documentId}")
    public ResponseEntity<Void> delete(
            @AuthenticationPrincipal Jwt jwt, @PathVariable UUID applicationId,
            @PathVariable UUID documentId) {
        service.delete(userId(jwt), applicationId, documentId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/platform/organization-applications/{applicationId}/documents/{documentId}/content")
    @PreAuthorize("hasRole('PLATFORM_ADMIN')")
    public ResponseEntity<?> reviewerDownload(
            @PathVariable UUID applicationId, @PathVariable UUID documentId) {
        return download(service.downloadForReviewer(applicationId, documentId));
    }


    @GetMapping("/platform/organization-applications/{applicationId}/documents")
    @PreAuthorize("hasRole('PLATFORM_ADMIN')")
    @Operation(summary = "List safe verification-document metadata for platform review")
    public List<ApplicationDocumentResponse> reviewerDocuments(@PathVariable UUID applicationId) {
        return service.listForReviewer(applicationId);
    }

    private ResponseEntity<?> download(DocumentDownload value) {
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(value.contentType()))
                .contentLength(value.size())
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.attachment().filename(value.filename()).build().toString())
                .header("X-Content-Type-Options", "nosniff")
                .body(value.resource());
    }
    private UUID userId(Jwt jwt) { return UUID.fromString(jwt.getSubject()); }
}
