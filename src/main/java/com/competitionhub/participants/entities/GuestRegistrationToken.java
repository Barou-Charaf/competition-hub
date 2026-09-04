package com.competitionhub.participants.entities;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "guest_registration_tokens")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class GuestRegistrationToken {
    @Id @GeneratedValue(strategy = GenerationType.UUID) private UUID id;
    @Column(name = "participant_id", nullable = false, unique = true) private UUID participantId;
    @Column(name = "token_hash", nullable = false, unique = true, length = 64) private String tokenHash;
    @Column(name = "expires_at", nullable = false) private Instant expiresAt;
    @Column(name = "verified_at") private Instant verifiedAt;
    @Column(name = "created_at", nullable = false, updatable = false) private Instant createdAt;
    @Version @Column(nullable = false) private long version;

    public static GuestRegistrationToken issue(UUID participantId, String tokenHash, Instant now, Instant expiresAt) {
        if (!expiresAt.isAfter(now)) throw new IllegalArgumentException("Expiry must follow creation.");
        GuestRegistrationToken value = new GuestRegistrationToken();
        value.participantId = participantId;
        value.tokenHash = tokenHash;
        value.createdAt = now;
        value.expiresAt = expiresAt;
        return value;
    }

    public boolean isUsableAt(Instant now) {
        return now.isBefore(expiresAt);
    }

    public void verify(Instant now) {
        if (!isUsableAt(now)) throw new IllegalStateException("Guest token expired.");
        if (verifiedAt == null) verifiedAt = now;
    }
}
