package com.competitionhub.auth.services;

import com.competitionhub.auth.entities.EmailVerificationToken;
import com.competitionhub.auth.events.VerificationEmailRequested;
import com.competitionhub.auth.repositories.EmailVerificationTokenRepository;
import com.competitionhub.exceptions.ErrorCode;
import com.competitionhub.exceptions.UnauthorizedException;
import com.competitionhub.security.SecureTokenGenerator;
import com.competitionhub.security.TokenHasher;
import com.competitionhub.users.entities.User;
import com.competitionhub.users.repositories.UserRepository;
import com.competitionhub.users.services.EmailNormalizer;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class EmailVerificationService {

    private static final String GENERIC_RESEND_MESSAGE =
            "If an unverified account exists, a verification email will be sent.";

    private final EmailVerificationTokenRepository tokenRepository;
    private final UserRepository userRepository;
    private final EmailNormalizer emailNormalizer;
    private final SecureTokenGenerator tokenGenerator;
    private final TokenHasher tokenHasher;
    private final ApplicationEventPublisher eventPublisher;
    private final Clock clock;

    @Value("${app.security.email-verification.ttl}")
    private Duration tokenTtl;

    @Transactional
    public void issueFor(User user) {
        Instant now = clock.instant();
        tokenRepository.invalidateActiveForUser(user.getId(), now);
        String rawToken = tokenGenerator.generate();
        tokenRepository.save(EmailVerificationToken.issue(
                user, tokenHasher.hash(rawToken), now, now.plus(tokenTtl)));
        eventPublisher.publishEvent(
                new VerificationEmailRequested(user.getEmail(), user.getName(), rawToken));
    }

    @Transactional
    public void confirm(String rawToken) {
        Instant now = clock.instant();
        EmailVerificationToken token = tokenRepository.findByTokenHash(tokenHasher.hash(rawToken))
                .orElseThrow(this::invalidToken);
        if (!token.isUsableAt(now)) {
            throw invalidToken();
        }
        if (!token.getUser().isEnabled()) {
            throw invalidToken();
        }
        token.consume(now);
        token.getUser().markEmailVerified(now);
    }

    @Transactional
    public String resend(String email) {
        String normalizedEmail = emailNormalizer.normalize(email);
        userRepository.findByEmail(normalizedEmail)
                .filter(User::isEnabled)
                .filter(user -> !user.isEmailVerified())
                .ifPresent(this::issueFor);
        return GENERIC_RESEND_MESSAGE;
    }

    private UnauthorizedException invalidToken() {
        return new UnauthorizedException(
                ErrorCode.INVALID_OR_EXPIRED_VERIFICATION_TOKEN,
                "The verification token is invalid, expired, or already used.");
    }
}
