package com.competitionhub.organizationapplications.entities;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.competitionhub.organizationapplications.entities.OrganizationApplication.ApplicationDetails;
import java.time.Instant;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class OrganizationApplicationTest {
    private static final Instant NOW = Instant.parse("2026-08-30T10:00:00Z");

    @Test
    void followsExplicitReviewLifecycle() {
        OrganizationApplication application = OrganizationApplication.draft(UUID.randomUUID(), details(), NOW);
        application.submit(NOW.plusSeconds(1));
        assertThat(application.getStatus()).isEqualTo(ApplicationStatus.PENDING_REVIEW);
        application.requestInformation(UUID.randomUUID(), "Provide authorization.", NOW.plusSeconds(2));
        assertThat(application.getStatus()).isEqualTo(ApplicationStatus.NEEDS_MORE_INFORMATION);
        application.update(details(), NOW.plusSeconds(3));
        application.submit(NOW.plusSeconds(4));
        UUID organizationId = UUID.randomUUID();
        application.approve(UUID.randomUUID(), organizationId, NOW.plusSeconds(5));
        assertThat(application.getStatus()).isEqualTo(ApplicationStatus.APPROVED);
        assertThat(application.getApprovedOrganizationId()).isEqualTo(organizationId);
    }

    @Test
    void approvedApplicationCannotBeEditedOrSubmittedAgain() {
        OrganizationApplication application = OrganizationApplication.draft(UUID.randomUUID(), details(), NOW);
        application.submit(NOW.plusSeconds(1));
        application.approve(UUID.randomUUID(), UUID.randomUUID(), NOW.plusSeconds(2));
        assertThatThrownBy(() -> application.update(details(), NOW.plusSeconds(3)))
                .isInstanceOf(IllegalStateException.class);
        assertThatThrownBy(() -> application.submit(NOW.plusSeconds(3)))
                .isInstanceOf(IllegalStateException.class);
    }

    private ApplicationDetails details() {
        return new ApplicationDetails("Atlas Club", OrganizationType.SPORTS_CLUB,
                "A community sports club", null, "club@example.com", "+212600000000",
                "1 Main Street", "Casablanca", "https://example.com");
    }
}
