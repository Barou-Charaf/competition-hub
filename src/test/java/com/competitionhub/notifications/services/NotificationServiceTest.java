package com.competitionhub.notifications.services;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.competitionhub.exceptions.ResourceNotFoundException;
import com.competitionhub.notifications.repositories.NotificationRepository;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;

@ExtendWith(MockitoExtension.class)
class NotificationServiceTest {
    private static final UUID USER_ID = UUID.fromString("11111111-1111-1111-1111-111111111111");
    private static final UUID OTHER_USER_ID = UUID.fromString("22222222-2222-2222-2222-222222222222");
    private static final Clock CLOCK = Clock.fixed(Instant.parse("2026-08-31T20:00:00Z"), ZoneOffset.UTC);

    @Mock private NotificationRepository repository;

    @Test
    void listsOnlyUnreadNotificationsWhenRequested() {
        PageRequest pageable = PageRequest.of(0, 20);
        when(repository.findByUserIdAndReadFalseOrderByCreatedAtDesc(USER_ID, pageable)).thenReturn(Page.empty());

        new NotificationService(repository, CLOCK).list(USER_ID, true, pageable);

        verify(repository).findByUserIdAndReadFalseOrderByCreatedAtDesc(USER_ID, pageable);
    }

    @Test
    void returnsUnreadCountForOnlyTheAuthenticatedUser() {
        when(repository.countByUserIdAndReadFalse(USER_ID)).thenReturn(4L);

        assertThat(new NotificationService(repository, CLOCK).unreadCount(USER_ID)).isEqualTo(4L);
        verify(repository).countByUserIdAndReadFalse(USER_ID);
    }

    @Test
    void cannotMarkAnotherUsersNotificationAsRead() {
        UUID notificationId = UUID.randomUUID();
        when(repository.findByIdAndUserId(notificationId, OTHER_USER_ID)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> new NotificationService(repository, CLOCK).markRead(OTHER_USER_ID, notificationId))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessage("Notification not found.");
    }
}
