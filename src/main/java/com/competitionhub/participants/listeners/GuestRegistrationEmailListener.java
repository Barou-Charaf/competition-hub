package com.competitionhub.participants.listeners;

import com.competitionhub.notifications.services.EmailService;
import com.competitionhub.participants.events.GuestRegistrationEmailRequested;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.*;

@Component
@RequiredArgsConstructor
@Slf4j
public class GuestRegistrationEmailListener {
    private final EmailService emailService;

    @Value("${app.security.email-verification.frontend-url}")
    private String frontendUrl;

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void send(GuestRegistrationEmailRequested event) {
        try {
            String url = frontendUrl + "/competitions/" + event.competitionSlug()
                    + "/guest-registration?token=" + event.rawToken();
            emailService.sendGuestRegistrationVerification(
                    event.recipientEmail(), event.recipientName(), url);
        } catch (RuntimeException exception) {
            log.error("Guest registration verification email delivery failed.", exception);
        }
    }
}
