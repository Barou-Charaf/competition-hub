package com.competitionhub.notifications.services;

import com.competitionhub.notifications.entities.Notification;
import com.competitionhub.notifications.repositories.NotificationRepository;
import java.time.Clock;
import java.util.UUID;
import com.competitionhub.exceptions.ErrorCode;
import com.competitionhub.exceptions.ResourceNotFoundException;
import com.competitionhub.notifications.dtos.responses.NotificationResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class NotificationService {
    private final NotificationRepository repository;
    private final Clock clock;

    public void create(UUID userId, String type, String title, String message,
                       String relatedType, UUID relatedId) {
        repository.save(Notification.create(
                userId, type, title, message, relatedType, relatedId, clock.instant()));
    }

    @Transactional(readOnly = true)
    public Page<NotificationResponse> list(UUID userId, boolean unreadOnly, Pageable pageable) {
        Page<Notification> notifications = unreadOnly
                ? repository.findByUserIdAndReadFalseOrderByCreatedAtDesc(userId, pageable)
                : repository.findByUserIdOrderByCreatedAtDesc(userId, pageable);
        return notifications.map(NotificationResponse::from);
    }

    @Transactional(readOnly = true)
    public long unreadCount(UUID userId) {
        return repository.countByUserIdAndReadFalse(userId);
    }

    @Transactional
    public NotificationResponse markRead(UUID userId, UUID notificationId) {
        Notification value = repository.findByIdAndUserId(notificationId, userId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        ErrorCode.RESOURCE_NOT_FOUND, "Notification not found."));
        value.markRead(clock.instant());
        return NotificationResponse.from(value);
    }

    @Transactional
    public void markAllRead(UUID userId) { repository.markAllRead(userId, clock.instant()); }
}
