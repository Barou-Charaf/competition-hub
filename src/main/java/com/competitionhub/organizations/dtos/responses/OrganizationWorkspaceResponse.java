package com.competitionhub.organizations.dtos.responses;

import com.competitionhub.organizations.entities.Organization;
import com.competitionhub.organizations.entities.OrganizationMembership;
import com.competitionhub.organizations.entities.OrganizationRole;
import java.util.EnumSet;
import java.util.Set;

public record OrganizationWorkspaceResponse(
        OrganizationResponse organization, MembershipResponse membership,
        Set<OrganizationCapability> capabilities, boolean hasLogo) {

    public static OrganizationWorkspaceResponse from(
            Organization organization, OrganizationMembership membership) {
        EnumSet<OrganizationCapability> capabilities = EnumSet.of(OrganizationCapability.VIEW_WORKSPACE);
        OrganizationRole role = membership.getRole();
        if (role.canManageOrganization()) {
            capabilities.add(OrganizationCapability.MANAGE_ORGANIZATION);
            capabilities.add(OrganizationCapability.MANAGE_MEMBERS);
            capabilities.add(OrganizationCapability.MANAGE_INVITATIONS);
            capabilities.add(OrganizationCapability.VIEW_AUDIT);
        }
        if (role.canManageCompetitions()) capabilities.add(OrganizationCapability.MANAGE_COMPETITIONS);
        return new OrganizationWorkspaceResponse(OrganizationResponse.from(organization),
                MembershipResponse.from(membership), capabilities,
                organization.getLogoStorageKey() != null || organization.getLogoUrl() != null);
    }
}
