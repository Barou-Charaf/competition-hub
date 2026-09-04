package com.competitionhub.notifications.listeners;

import com.competitionhub.notifications.services.EmailService;
import com.competitionhub.organizations.services.InvitationEmailRequested;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
@RequiredArgsConstructor
@Slf4j
public class InvitationEmailListener {
    private final EmailService emailService;
    @Value("${app.security.email-verification.frontend-url}") private String frontendUrl;

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void send(InvitationEmailRequested event) {
        try {
            emailService.sendOrganizationInvitation(event.email(), event.organizationName(),
                    frontendUrl + "/invitations/accept?token=" + event.rawToken());
        } catch (RuntimeException exception) {
            log.error("Organization invitation email delivery failed.", exception);
        }
    }
}
