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
@Table(name = "organization_invitations")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class OrganizationInvitation {
    @Id @GeneratedValue(strategy = GenerationType.UUID) private UUID id;
    @Column(name = "organization_id", nullable = false) private UUID organizationId;
    @Column(nullable = false, columnDefinition = "citext", length = 320) private String email;
    @Enumerated(EnumType.STRING) @Column(name = "target_role", nullable = false, length = 40)
    private OrganizationRole targetRole;
    @Column(name = "token_hash", nullable = false, unique = true, length = 64) private String tokenHash;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 30) private InvitationStatus status;
    @Column(name = "invited_by_user_id", nullable = false) private UUID invitedByUserId;
    @Column(name = "accepted_by_user_id") private UUID acceptedByUserId;
    @Column(name = "created_at", nullable = false, updatable = false) private Instant createdAt;
    @Column(name = "expires_at", nullable = false) private Instant expiresAt;
    @Column(name = "accepted_at") private Instant acceptedAt;
    @Column(name = "revoked_at") private Instant revokedAt;
    @Version @Column(nullable = false) private long version;

    private OrganizationInvitation(
            UUID organizationId, String email, OrganizationRole role, String tokenHash,
            UUID inviterId, Instant now, Instant expiresAt) {
        if (role == OrganizationRole.ORGANIZATION_OWNER) throw new IllegalArgumentException("Cannot invite owner.");
        this.organizationId = organizationId;
        this.email = email;
        targetRole = role;
        this.tokenHash = tokenHash;
        invitedByUserId = inviterId;
        status = InvitationStatus.PENDING;
        createdAt = now;
        this.expiresAt = expiresAt;
    }
    public static OrganizationInvitation issue(
            UUID organizationId, String email, OrganizationRole role, String hash,
            UUID inviterId, Instant now, Instant expiresAt) {
        return new OrganizationInvitation(organizationId, email, role, hash, inviterId, now, expiresAt);
    }
    public boolean isUsableAt(Instant now) {
        return status == InvitationStatus.PENDING && now.isBefore(expiresAt);
    }
    public void accept(UUID userId, Instant now) {
        if (!isUsableAt(now)) throw new IllegalStateException("Invitation is not usable.");
        status = InvitationStatus.ACCEPTED;
        acceptedByUserId = userId;
        acceptedAt = now;
    }
    public void revoke(Instant now) {
        if (status == InvitationStatus.PENDING) {
            status = InvitationStatus.REVOKED;
            revokedAt = now;
        }
    }
}
