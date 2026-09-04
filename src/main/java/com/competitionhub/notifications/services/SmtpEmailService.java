package com.competitionhub.notifications.services;

import lombok.RequiredArgsConstructor;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class SmtpEmailService implements EmailService {

    private final JavaMailSender mailSender;

    @Override
    public void sendEmailVerification(String recipientEmail, String recipientName, String verificationUrl) {
        send(
                recipientEmail,
                "Verify your Competition Hub email",
                "Hello " + recipientName + ",\n\nVerify your email by opening:\n" + verificationUrl
                        + "\n\nIf you did not create this account, ignore this message.");
    }

    @Override
    public void sendOrganizationApproved(
            String recipientEmail, String recipientName, String organizationName) {
        send(
                recipientEmail,
                "Your organization was approved",
                "Hello " + recipientName + ",\n\n" + organizationName
                        + " has been approved and is ready to use.");
    }

    @Override
    public void sendOrganizationInvitation(
            String recipientEmail, String organizationName, String invitationUrl) {
        send(
                recipientEmail,
                "Organization invitation",
                "You were invited to join " + organizationName + ".\n\nAccept the invitation:\n"
                        + invitationUrl);
    }

    @Override
    public void sendGuestRegistrationVerification(
            String recipientEmail, String recipientName, String verificationUrl) {
        send(recipientEmail, "Verify your competition registration",
                "Hello " + recipientName + ",\n\nVerify and track your competition registration:\n"
                        + verificationUrl + "\n\nIf you did not submit this registration, ignore this message.");
    }

    private void send(String recipient, String subject, String text) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(recipient);
        message.setSubject(subject);
        message.setText(text);
        mailSender.send(message);
    }
}
