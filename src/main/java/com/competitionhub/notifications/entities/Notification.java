package com.competitionhub.notifications.entities;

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
@Table(name = "notifications")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Notification {
    @Id @GeneratedValue(strategy = GenerationType.UUID) private UUID id;
    @Column(name = "user_id", nullable = false) private UUID userId;
    @Column(nullable = false, length = 60) private String type;
    @Column(nullable = false, length = 180) private String title;
    @Column(nullable = false, length = 2000) private String message;
    @Column(name = "is_read", nullable = false) private boolean read;
    @Column(name = "related_entity_type", length = 80) private String relatedEntityType;
    @Column(name = "related_entity_id") private UUID relatedEntityId;
    @Column(name = "created_at", nullable = false, updatable = false) private Instant createdAt;
    @Column(name = "read_at") private Instant readAt;

    private Notification(UUID userId, String type, String title, String message,
                         String relatedEntityType, UUID relatedEntityId, Instant now) {
        this.userId = userId;
        this.type = type;
        this.title = title;
        this.message = message;
        this.relatedEntityType = relatedEntityType;
        this.relatedEntityId = relatedEntityId;
        createdAt = now;
    }
    public static Notification create(UUID userId, String type, String title, String message,
                                      String relatedType, UUID relatedId, Instant now) {
        return new Notification(userId, type, title, message, relatedType, relatedId, now);
    }
    public void markRead(Instant now) {
        if (!read) { read = true; readAt = now; }
    }
}
