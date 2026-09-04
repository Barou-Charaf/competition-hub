package com.competitionhub.notifications.dtos.responses;

import com.competitionhub.notifications.entities.Notification;
import java.time.Instant;
import java.util.UUID;

public record NotificationResponse(
        UUID id, String type, String title, String message, boolean read,
        String relatedEntityType, UUID relatedEntityId, Instant createdAt, Instant readAt) {
    public static NotificationResponse from(Notification value) {
        return new NotificationResponse(value.getId(), value.getType(), value.getTitle(), value.getMessage(),
                value.isRead(), value.getRelatedEntityType(), value.getRelatedEntityId(),
                value.getCreatedAt(), value.getReadAt());
    }
}
