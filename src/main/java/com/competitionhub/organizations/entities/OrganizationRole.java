package com.competitionhub.organizations.entities;

public enum OrganizationRole {
    ORGANIZATION_OWNER,
    ORGANIZATION_ADMIN,
    COMPETITION_MANAGER,
    STAFF;

    public boolean canManageOrganization() {
        return this == ORGANIZATION_OWNER || this == ORGANIZATION_ADMIN;
    }

    public boolean canManageCompetitions() {
        return this != STAFF;
    }
}
