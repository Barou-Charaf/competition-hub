package com.competitionhub.organizations.dtos.responses;

import com.competitionhub.organizations.entities.OrganizationRole;
import java.time.Instant;

public record InvitationPreviewResponse(
        String organizationName, OrganizationRole targetRole, String maskedEmail, Instant expiresAt) { }
