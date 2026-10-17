package com.competitionhub.auth.services;

import com.competitionhub.auth.entities.RefreshSession;
import com.competitionhub.auth.repositories.RefreshSessionRepository;
import com.competitionhub.exceptions.ErrorCode;
import com.competitionhub.exceptions.UnauthorizedException;
import com.competitionhub.security.SecureTokenGenerator;
import com.competitionhub.security.TokenHasher;
import com.competitionhub.users.entities.User;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class RefreshSessionService {

    private final RefreshSessionRepository repository;
    private final SecureTokenGenerator tokenGenerator;
    private final TokenHasher tokenHasher;
    private final Clock clock;

    @Value("${app.security.refresh.ttl}")
    private Duration refreshTtl;

    @Transactional
    public IssuedRefreshSession create(User user) {
        return create(user, UUID.randomUUID(), clock.instant());
    }

    @Transactional(noRollbackFor = UnauthorizedException.class)
    public IssuedRefreshSession rotate(String rawToken) {
        Instant now = clock.instant();
        RefreshSession current = repository.findByTokenHashForUpdate(tokenHasher.hash(rawToken))
                .orElseThrow(this::invalidRefreshToken);

        if (!current.isActiveAt(now)) {
            repository.revokeFamily(current.getFamilyId(), now);
            throw invalidRefreshToken();
        }
        User user = current.getUser();
        if (!user.isEnabled() || !user.isEmailVerified()) {
            repository.revokeFamily(current.getFamilyId(), now);
            throw invalidRefreshToken();
        }

        IssuedRefreshSession replacement = create(user, current.getFamilyId(), now);
        current.rotateTo(replacement.session().getId(), now);
        return replacement;
    }

    @Transactional
    public void revokeIfPresent(String rawToken) {
        if (rawToken == null || rawToken.isBlank()) {
            return;
        }
        repository.findByTokenHashForUpdate(tokenHasher.hash(rawToken))
                .ifPresent(session -> session.revoke(clock.instant()));
    }

    @Transactional
    public void revokeAllForUser(UUID userId) {
        repository.revokeAllForUser(userId, clock.instant());
    }

    private IssuedRefreshSession create(User user, UUID familyId, Instant now) {
        String rawToken = tokenGenerator.generate();
        RefreshSession session = repository.saveAndFlush(RefreshSession.create(
                user, familyId, tokenHasher.hash(rawToken), now, now.plus(refreshTtl)));
        return new IssuedRefreshSession(rawToken, session);
    }

    private UnauthorizedException invalidRefreshToken() {
        return new UnauthorizedException(
                ErrorCode.INVALID_REFRESH_TOKEN,
                "The refresh session is invalid or expired.");
    }

    public record IssuedRefreshSession(String rawToken, RefreshSession session) {
    }
}
