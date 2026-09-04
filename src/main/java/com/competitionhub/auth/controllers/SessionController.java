package com.competitionhub.auth.controllers;

import com.competitionhub.auth.dtos.requests.LoginRequest;
import com.competitionhub.auth.dtos.responses.AuthenticationResponse;
import com.competitionhub.auth.services.AuthenticationService;
import com.competitionhub.auth.services.AuthenticationService.AuthenticationResult;
import com.competitionhub.auth.services.RefreshCookieService;
import com.competitionhub.auth.services.RefreshSessionService;
import com.competitionhub.exceptions.ErrorCode;
import com.competitionhub.exceptions.UnauthorizedException;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@Tag(name = "Authentication sessions")
public class SessionController {

    private final AuthenticationService authenticationService;
    private final RefreshSessionService refreshSessionService;
    private final RefreshCookieService refreshCookieService;

    @PostMapping("/login")
    @Operation(summary = "Authenticate and create an access/refresh token pair")
    public ResponseEntity<AuthenticationResponse> login(@Valid @RequestBody LoginRequest request) {
        return responseWithRefreshCookie(authenticationService.login(request));
    }

    @PostMapping("/refresh")
    @Operation(summary = "Rotate the refresh session and issue a new access token")
    public ResponseEntity<AuthenticationResponse> refresh(HttpServletRequest request) {
        String rawToken = refreshCookieService.extract(request).orElseThrow(this::invalidRefreshToken);
        return responseWithRefreshCookie(authenticationService.refresh(rawToken));
    }

    @PostMapping("/logout")
    @Operation(summary = "Revoke the current refresh session")
    public ResponseEntity<Void> logout(HttpServletRequest request) {
        refreshCookieService.extract(request).ifPresent(refreshSessionService::revokeIfPresent);
        return ResponseEntity.noContent()
                .header(HttpHeaders.SET_COOKIE, refreshCookieService.clear().toString())
                .build();
    }

    private ResponseEntity<AuthenticationResponse> responseWithRefreshCookie(
            AuthenticationResult result) {
        return ResponseEntity.ok()
                .header(
                        HttpHeaders.SET_COOKIE,
                        refreshCookieService.create(result.rawRefreshToken()).toString())
                .body(result.response());
    }

    private UnauthorizedException invalidRefreshToken() {
        return new UnauthorizedException(
                ErrorCode.INVALID_REFRESH_TOKEN,
                "The refresh session is invalid or expired.");
    }
}
