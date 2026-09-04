package com.competitionhub.participants.controllers;

import com.competitionhub.participants.dtos.responses.ParticipantRegistrationResponse;
import com.competitionhub.participants.services.ParticipantService;
import io.swagger.v3.oas.annotations.Operation;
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
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/me/participants")
@RequiredArgsConstructor
@Tag(name = "Participants")
@SecurityRequirement(name = "bearerAuth")
public class CurrentParticipantController {
    private final ParticipantService service;

    @GetMapping
    @Operation(summary = "List participant registrations created by the authenticated user")
    public Page<ParticipantRegistrationResponse> listMine(
            @AuthenticationPrincipal Jwt jwt, @PageableDefault Pageable pageable) {
        return service.listMine(UUID.fromString(jwt.getSubject()), pageable);
    }
}
