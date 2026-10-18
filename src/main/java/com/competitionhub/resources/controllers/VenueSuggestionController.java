package com.competitionhub.resources.controllers;

import com.competitionhub.resources.dtos.responses.VenueSuggestionResponse;
import com.competitionhub.resources.services.VenueSuggestionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/organizations/{organizationId}/venue-suggestions")
@RequiredArgsConstructor
@Validated
@Tag(name = "Venues and resources")
@SecurityRequirement(name = "bearerAuth")
public class VenueSuggestionController {

    private final VenueSuggestionService service;

    @GetMapping
    @Operation(summary = "Suggest venues and addresses using the configured Geoapify search")
    public List<VenueSuggestionResponse> autocomplete(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID organizationId,
            @RequestParam
            @Size(min = 3, max = 200, message = "Search text must contain between 3 and 200 characters.")
            String query,
            @RequestParam(defaultValue = "en")
            @Pattern(regexp = "en|fr|ar", message = "Language must be en, fr, or ar.")
            String language) {
        return service.autocomplete(UUID.fromString(jwt.getSubject()), organizationId, query, language);
    }
}
