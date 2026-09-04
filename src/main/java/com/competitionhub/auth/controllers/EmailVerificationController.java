package com.competitionhub.auth.controllers;

import com.competitionhub.auth.dtos.requests.ConfirmEmailRequest;
import com.competitionhub.auth.dtos.requests.ResendVerificationRequest;
import com.competitionhub.auth.dtos.responses.MessageResponse;
import com.competitionhub.auth.services.EmailVerificationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth/email-verification")
@RequiredArgsConstructor
@Tag(name = "Email verification")
public class EmailVerificationController {

    private final EmailVerificationService emailVerificationService;

    @PostMapping("/confirm")
    @Operation(summary = "Confirm an email using a single-use verification token")
    public ResponseEntity<Void> confirm(@Valid @RequestBody ConfirmEmailRequest request) {
        emailVerificationService.confirm(request.token());
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/resend")
    @Operation(summary = "Request another verification email without revealing account existence")
    public ResponseEntity<MessageResponse> resend(
            @Valid @RequestBody ResendVerificationRequest request) {
        return ResponseEntity.status(HttpStatus.ACCEPTED)
                .body(new MessageResponse(emailVerificationService.resend(request.email())));
    }
}
