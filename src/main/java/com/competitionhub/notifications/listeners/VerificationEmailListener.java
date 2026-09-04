package com.competitionhub.notifications.listeners;

import com.competitionhub.auth.events.VerificationEmailRequested;
import com.competitionhub.notifications.services.EmailService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
@RequiredArgsConstructor
@Slf4j
public class VerificationEmailListener {

    private final EmailService emailService;

    @Value("${app.security.email-verification.frontend-url}")
    private String frontendUrl;

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void send(VerificationEmailRequested event) {
        try {
            String verificationUrl = frontendUrl + "/verify-email?token=" + event.rawToken();
            emailService.sendEmailVerification(
                    event.recipientEmail(), event.recipientName(), verificationUrl);
        } catch (RuntimeException exception) {
            // Never log the event because it contains the raw single-use token.
            log.error("Verification email delivery failed; the user can request a resend.", exception);
        }
    }
}
