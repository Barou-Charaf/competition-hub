package com.competitionhub.auth.events;

public record VerificationEmailRequested(String recipientEmail, String recipientName, String rawToken) {
}
