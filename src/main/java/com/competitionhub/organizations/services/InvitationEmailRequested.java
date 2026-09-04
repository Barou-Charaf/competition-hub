package com.competitionhub.organizations.services;

public record InvitationEmailRequested(String email, String organizationName, String rawToken) { }
