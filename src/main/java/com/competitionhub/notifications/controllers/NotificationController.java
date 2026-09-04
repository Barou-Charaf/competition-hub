package com.competitionhub.notifications.controllers;

import com.competitionhub.notifications.dtos.responses.NotificationResponse;
import com.competitionhub.notifications.dtos.responses.UnreadNotificationCountResponse;
import com.competitionhub.notifications.services.NotificationService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/me/notifications")
@RequiredArgsConstructor
@Tag(name = "Notifications")
@SecurityRequirement(name = "bearerAuth")
public class NotificationController {
    private final NotificationService service;
    @GetMapping
    public Page<NotificationResponse> list(@AuthenticationPrincipal Jwt jwt,
                                           @RequestParam(defaultValue = "false") boolean unreadOnly,
                                           @PageableDefault Pageable pageable) {
        return service.list(userId(jwt), unreadOnly, pageable);
    }
    @GetMapping("/unread-count")
    public UnreadNotificationCountResponse unreadCount(@AuthenticationPrincipal Jwt jwt) {
        return new UnreadNotificationCountResponse(service.unreadCount(userId(jwt)));
    }
    @PatchMapping("/{id}/read")
    public NotificationResponse read(@AuthenticationPrincipal Jwt jwt, @PathVariable UUID id) {
        return service.markRead(userId(jwt), id);
    }
    @PostMapping("/read-all")
    public ResponseEntity<Void> readAll(@AuthenticationPrincipal Jwt jwt) {
        service.markAllRead(userId(jwt));
        return ResponseEntity.noContent().build();
    }
    private UUID userId(Jwt jwt) { return UUID.fromString(jwt.getSubject()); }
}
