package com.competitionhub.auth.services;

import com.competitionhub.auth.dtos.requests.LoginRequest;
import com.competitionhub.auth.dtos.responses.AuthenticationResponse;
import com.competitionhub.auth.services.RefreshSessionService.IssuedRefreshSession;
import com.competitionhub.exceptions.ErrorCode;
import com.competitionhub.exceptions.ForbiddenException;
import com.competitionhub.exceptions.UnauthorizedException;
import com.competitionhub.security.AccessTokenService;
import com.competitionhub.security.AccessTokenService.IssuedAccessToken;
import com.competitionhub.users.dtos.responses.UserResponse;
import com.competitionhub.users.entities.User;
import com.competitionhub.users.repositories.UserRepository;
import com.competitionhub.users.services.EmailNormalizer;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthenticationService {

    // A valid hash is checked for unknown users to reduce email-enumeration timing differences.
    private static final String DUMMY_BCRYPT_HASH =
            "$2a$12$2b2Q1Mc5bBfGqRPUJgB0quZ9aIkW0DTVPV1g2zK9Q2sqL4lWBz9tK";

    private final UserRepository userRepository;
    private final EmailNormalizer emailNormalizer;
    private final PasswordEncoder passwordEncoder;
    private final AccessTokenService accessTokenService;
    private final RefreshSessionService refreshSessionService;

    @Transactional
    public AuthenticationResult login(LoginRequest request) {
        String normalizedEmail = emailNormalizer.normalize(request.email());
        User user = userRepository.findByEmail(normalizedEmail).orElse(null);
        String passwordHash = user == null || user.getPasswordHash() == null
                ? DUMMY_BCRYPT_HASH
                : user.getPasswordHash();
        if (!passwordEncoder.matches(request.password(), passwordHash) || user == null) {
            throw invalidCredentials();
        }
        ensureMayAuthenticate(user);
        return issueTokens(user, refreshSessionService.create(user));
    }

    @Transactional
    public AuthenticationResult refresh(String rawRefreshToken) {
        IssuedRefreshSession refreshSession = refreshSessionService.rotate(rawRefreshToken);
        return issueTokens(refreshSession.session().getUser(), refreshSession);
    }

    private AuthenticationResult issueTokens(User user, IssuedRefreshSession refreshSession) {
        IssuedAccessToken accessToken = accessTokenService.issue(user);
        AuthenticationResponse response = new AuthenticationResponse(
                accessToken.value(),
                "Bearer",
                accessToken.expiresInSeconds(),
                UserResponse.from(user));
        return new AuthenticationResult(response, refreshSession.rawToken());
    }

    private void ensureMayAuthenticate(User user) {
        if (!user.isEnabled()) {
            throw new ForbiddenException(ErrorCode.ACCOUNT_DISABLED, "This account is disabled.");
        }
        if (!user.isEmailVerified()) {
            throw new ForbiddenException(
                    ErrorCode.EMAIL_NOT_VERIFIED,
                    "Verify your email before signing in.");
        }
    }

    private UnauthorizedException invalidCredentials() {
        return new UnauthorizedException(
                ErrorCode.INVALID_CREDENTIALS,
                "The email address or password is incorrect.");
    }

    public record AuthenticationResult(
            AuthenticationResponse response, String rawRefreshToken) {
    }
}
