package com.competitionhub.users.controllers;

import com.competitionhub.users.dtos.requests.ChangePasswordRequest;
import com.competitionhub.users.dtos.requests.UpdateProfileRequest;
import com.competitionhub.users.dtos.responses.UserResponse;
import com.competitionhub.users.services.CurrentUserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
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

    @PatchMapping
    @Operation(summary = "Update the authenticated user's profile")
    @SecurityRequirement(name = "bearerAuth")
    public UserResponse updateProfile(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody UpdateProfileRequest request) {
        return currentUserService.update(UUID.fromString(jwt.getSubject()), request);
    }

    @PatchMapping("/password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Change the authenticated user's password and revoke all sessions")
    @SecurityRequirement(name = "bearerAuth")
    public void changePassword(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody ChangePasswordRequest request) {
        currentUserService.changePassword(UUID.fromString(jwt.getSubject()), request);
    }
}
