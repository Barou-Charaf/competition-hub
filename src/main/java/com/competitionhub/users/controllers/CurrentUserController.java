package com.competitionhub.users.controllers;

import com.competitionhub.users.dtos.responses.UserResponse;
import com.competitionhub.users.services.CurrentUserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/me")
@RequiredArgsConstructor
@Tag(name = "Current user")
public class CurrentUserController {

    private final CurrentUserService currentUserService;

    @GetMapping
    @Operation(summary = "Get the authenticated user's profile")
    @SecurityRequirement(name = "bearerAuth")
    public UserResponse currentUser(@AuthenticationPrincipal Jwt jwt) {
        return currentUserService.get(UUID.fromString(jwt.getSubject()));
    }
}
