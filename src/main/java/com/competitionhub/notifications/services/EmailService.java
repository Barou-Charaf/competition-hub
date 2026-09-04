package com.competitionhub.notifications.services;

public interface EmailService {

    void sendEmailVerification(String recipientEmail, String recipientName, String verificationUrl);

    void sendOrganizationApproved(String recipientEmail, String recipientName, String organizationName);

    void sendOrganizationInvitation(
            String recipientEmail, String organizationName, String invitationUrl);

    void sendGuestRegistrationVerification(
            String recipientEmail, String recipientName, String verificationUrl);
}
