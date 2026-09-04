package com.competitionhub.participants.controllers;

import com.competitionhub.participants.dtos.requests.*;
import com.competitionhub.participants.dtos.responses.*;
import com.competitionhub.participants.services.GuestRegistrationService;
import jakarta.validation.Valid;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/public")
@RequiredArgsConstructor
public class PublicGuestRegistrationController {
    private final GuestRegistrationService service;

    @GetMapping("/competitions/{competitionId}/registration-options")
    public GuestRegistrationOptionsResponse options(@PathVariable UUID competitionId) {
        return service.options(competitionId);
    }

    @PostMapping("/competitions/{competitionId}/registrations")
    public ResponseEntity<GuestRegistrationSubmittedResponse> register(
            @PathVariable UUID competitionId, @Valid @RequestBody GuestRegistrationRequest request) {
        return ResponseEntity.status(HttpStatus.ACCEPTED).body(service.register(competitionId, request));
    }

    @PostMapping("/guest-registrations/verify")
    public GuestRegistrationStatusResponse verify(@Valid @RequestBody GuestTokenRequest request) {
        return service.verify(request);
    }

    @PostMapping("/guest-registrations/status")
    public GuestRegistrationStatusResponse status(@Valid @RequestBody GuestTokenRequest request) {
        return service.status(request);
    }
}
