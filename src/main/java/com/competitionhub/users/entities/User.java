package com.competitionhub.users.entities;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import java.time.Instant;
import java.util.EnumSet;
import java.util.Locale;
import java.util.Objects;
import java.util.Set;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "users")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private java.util.UUID id;

    @Column(nullable = false, length = 150)
    private String name;

    @Column(nullable = false, unique = true, columnDefinition = "citext", length = 320)
    private String email;

    @Column(name = "password_hash", length = 255)
    private String passwordHash;

    @Column(name = "email_verified", nullable = false)
    private boolean emailVerified;

    @Column(nullable = false)
    private boolean enabled;

    @ElementCollection(fetch = FetchType.LAZY)
    @CollectionTable(
            name = "user_platform_roles",
            joinColumns = @JoinColumn(name = "user_id"))
    @Column(name = "role", nullable = false, length = 50)
    @Enumerated(EnumType.STRING)
    private Set<PlatformRole> platformRoles = EnumSet.noneOf(PlatformRole.class);

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @Column(name = "profile_photo_key", length = 500)
    private String profilePhotoKey;

    @Version
    @Column(nullable = false)
    private long version;

    private User(String name, String normalizedEmail, String passwordHash, Instant now) {
        this.name = requireText(name, "name").trim();
        this.email = requireNormalizedEmail(normalizedEmail);
        this.passwordHash = requireText(passwordHash, "passwordHash");
        this.emailVerified = false;
        this.enabled = true;
        this.createdAt = Objects.requireNonNull(now, "now must not be null");
        this.updatedAt = now;
    }

    public static User createLocal(
            String name,
            String normalizedEmail,
            String passwordHash,
            Instant now) {
        return new User(name, normalizedEmail, passwordHash, now);
    }

    public void markEmailVerified(Instant now) {
        if (!emailVerified) {
            emailVerified = true;
            updatedAt = requireNonPastUpdate(now);
        }
    }

    public void disable(Instant now) {
        if (enabled) {
            enabled = false;
            updatedAt = requireNonPastUpdate(now);
        }
    }

    public void updateProfile(String name, Instant now) {
        String updatedName = requireText(name, "name").trim();
        if (updatedName.length() > 150) {
            throw new IllegalArgumentException("Name must not exceed 150 characters.");
        }
        if (!this.name.equals(updatedName)) {
            this.name = updatedName;
            this.updatedAt = requireNonPastUpdate(now);
        }
    }

    public void updateProfilePhoto(String storageKey, Instant now) {
        this.profilePhotoKey = storageKey;
        this.updatedAt = requireNonPastUpdate(now);
    }

    public void changePassword(String passwordHash, Instant now) {
        String updatedHash = requireText(passwordHash, "passwordHash");
        if (!Objects.equals(this.passwordHash, updatedHash)) {
            this.passwordHash = updatedHash;
            this.updatedAt = requireNonPastUpdate(now);
        }
    }

    public void grantPlatformRole(PlatformRole role, Instant now) {
        if (platformRoles.add(Objects.requireNonNull(role, "role must not be null"))) {
            updatedAt = requireNonPastUpdate(now);
        }
    }

    public Set<PlatformRole> getPlatformRoles() {
        return Set.copyOf(platformRoles);
    }

    private Instant requireNonPastUpdate(Instant now) {
        Instant updateTime = Objects.requireNonNull(now, "now must not be null");
        if (updateTime.isBefore(updatedAt)) {
            throw new IllegalArgumentException("Update time cannot be before the previous update time.");
        }
        return updateTime;
    }

    private static String requireNormalizedEmail(String value) {
        String emailValue = requireText(value, "normalizedEmail");
        String normalized = emailValue.trim().toLowerCase(Locale.ROOT);
        if (!emailValue.equals(normalized)) {
            throw new IllegalArgumentException("Email must be normalized before creating a user.");
        }
        if (normalized.length() > 320) {
            throw new IllegalArgumentException("Email must not exceed 320 characters.");
        }
        return normalized;
    }

    private static String requireText(String value, String fieldName) {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException(fieldName + " must not be blank");
        }
        return value;
    }
}
