package com.competitionhub.organizations.entities;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import java.time.Instant;
import java.util.UUID;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "organization_memberships")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class OrganizationMembership {
    @Id @GeneratedValue(strategy = GenerationType.UUID) private UUID id;
    @Column(name = "organization_id", nullable = false) private UUID organizationId;
    @Column(name = "user_id", nullable = false) private UUID userId;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 40) private OrganizationRole role;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 30) private MembershipStatus status;
    @Column(name = "joined_at", nullable = false, updatable = false) private Instant joinedAt;
    @Column(name = "invited_by_user_id") private UUID invitedByUserId;
    @Column(name = "updated_at", nullable = false) private Instant updatedAt;
    @Version @Column(nullable = false) private long version;

    private OrganizationMembership(
            UUID organizationId, UUID userId, OrganizationRole role, UUID invitedByUserId, Instant now) {
        this.organizationId = organizationId;
        this.userId = userId;
        this.role = role;
        this.invitedByUserId = invitedByUserId;
        status = MembershipStatus.ACTIVE;
        joinedAt = now;
        updatedAt = now;
    }

    public static OrganizationMembership owner(UUID organizationId, UUID userId, Instant now) {
        return new OrganizationMembership(
                organizationId, userId, OrganizationRole.ORGANIZATION_OWNER, null, now);
    }
    public static OrganizationMembership invited(
            UUID organizationId, UUID userId, OrganizationRole role, UUID inviterId, Instant now) {
        if (role == OrganizationRole.ORGANIZATION_OWNER) {
            throw new IllegalArgumentException("Owner cannot be assigned through an invitation.");
        }
        return new OrganizationMembership(organizationId, userId, role, inviterId, now);
    }
    public void changeRole(OrganizationRole role, Instant now) {
        if (status != MembershipStatus.ACTIVE || role == OrganizationRole.ORGANIZATION_OWNER) {
            throw new IllegalStateException("Membership role cannot be changed as requested.");
        }
        this.role = role;
        updatedAt = now;
    }
    public void remove(Instant now) {
        if (role == OrganizationRole.ORGANIZATION_OWNER) {
            throw new IllegalStateException("Owner membership cannot be removed through this operation.");
        }
        status = MembershipStatus.REMOVED;
        updatedAt = now;
    }
}
