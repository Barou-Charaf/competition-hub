package com.competitionhub.organizations.dtos.responses;

public record InvitationAcceptanceResponse(
        OrganizationResponse organization, MembershipResponse membership) { }
