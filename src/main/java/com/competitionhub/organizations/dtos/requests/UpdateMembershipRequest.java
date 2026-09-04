package com.competitionhub.organizations.dtos.requests;

import com.competitionhub.organizations.entities.OrganizationRole;
import jakarta.validation.constraints.NotNull;

public record UpdateMembershipRequest(@NotNull OrganizationRole role) { }
