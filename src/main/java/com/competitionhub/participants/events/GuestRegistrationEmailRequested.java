package com.competitionhub.participants.events;

public record GuestRegistrationEmailRequested(
        String recipientEmail, String recipientName, String competitionSlug, String rawToken) {}
