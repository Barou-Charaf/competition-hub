package com.competitionhub.organizations.dtos.responses;

import com.competitionhub.organizationapplications.dtos.responses.OrganizationApplicationResponse;

public record OrganizationApprovalResponse(
        OrganizationApplicationResponse application,
        OrganizationResponse organization,
        MembershipResponse ownerMembership) {
}
