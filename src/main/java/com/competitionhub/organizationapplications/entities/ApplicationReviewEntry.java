package com.competitionhub.organizationapplications.entities;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "application_review_entries")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ApplicationReviewEntry {
    @Id @GeneratedValue(strategy = GenerationType.UUID) private UUID id;
    @Column(name = "application_id", nullable = false) private UUID applicationId;
    @Column(name = "reviewer_user_id", nullable = false) private UUID reviewerUserId;
    @Column(nullable = false, length = 40) private String action;
    @Column(length = 2000) private String message;
    @Column(name = "created_at", nullable = false, updatable = false) private Instant createdAt;

    public static ApplicationReviewEntry create(
            UUID applicationId, UUID reviewerId, String action, String message, Instant now) {
        ApplicationReviewEntry entry = new ApplicationReviewEntry();
        entry.applicationId = applicationId;
        entry.reviewerUserId = reviewerId;
        entry.action = action;
        entry.message = message;
        entry.createdAt = now;
        return entry;
    }
}
