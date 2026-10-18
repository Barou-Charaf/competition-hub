package com.competitionhub.config;

import com.competitionhub.users.entities.PlatformRole;
import com.competitionhub.users.entities.User;
import com.competitionhub.users.repositories.UserRepository;
import com.competitionhub.users.services.EmailNormalizer;
import java.time.Clock;
import java.time.Instant;
import java.util.Optional;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@Slf4j
public class PlatformAdminBootstrap implements ApplicationRunner {

    private static final int MINIMUM_PASSWORD_LENGTH = 12;
    private static final int MAXIMUM_PASSWORD_LENGTH = 72;

    private final UserRepository users;
    private final EmailNormalizer emailNormalizer;
    private final PasswordEncoder passwordEncoder;
    private final Clock clock;
    private final String configuredName;
    private final String configuredEmail;
    private final String configuredPassword;

    public PlatformAdminBootstrap(
            UserRepository users,
            EmailNormalizer emailNormalizer,
            PasswordEncoder passwordEncoder,
            Clock clock,
            @Value("${app.bootstrap.platform-admin-name:}") String configuredName,
            @Value("${app.bootstrap.platform-admin-email:}") String configuredEmail,
            @Value("${app.bootstrap.platform-admin-password:}") String configuredPassword) {
        this.users = users;
        this.emailNormalizer = emailNormalizer;
        this.passwordEncoder = passwordEncoder;
        this.clock = clock;
        this.configuredName = configuredName;
        this.configuredEmail = configuredEmail;
        this.configuredPassword = configuredPassword;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments arguments) {
        if (allConfigurationIsBlank()) {
            log.info("Platform administrator bootstrap is disabled.");
            return;
        }

        validateLookupConfiguration();

        String normalizedEmail = emailNormalizer.normalize(configuredEmail);
        Optional<User> existingUser = users.findByEmail(normalizedEmail);

        if (existingUser.isPresent()) {
            ensureExistingUserIsAdministrator(existingUser.orElseThrow(), clock.instant());
            return;
        }

        validateCreationConfiguration();
        Instant now = clock.instant();
        User administrator = User.createLocal(
                configuredName.trim(),
                normalizedEmail,
                passwordEncoder.encode(configuredPassword),
                now);
        administrator.markEmailVerified(now);
        administrator.grantPlatformRole(PlatformRole.PLATFORM_ADMIN, now);
        users.saveAndFlush(administrator);
        log.info("Initial platform administrator account was created for the configured email.");
    }

    private void ensureExistingUserIsAdministrator(User user, Instant now) {
        if (!user.isEnabled()) {
            throw new IllegalStateException(
                    "PLATFORM_ADMIN_EMAIL belongs to a disabled account. Enable it before starting the application.");
        }
        user.markEmailVerified(now);
        user.grantPlatformRole(PlatformRole.PLATFORM_ADMIN, now);
        log.info("The configured platform administrator account already exists; its password was not changed.");
    }

    private boolean allConfigurationIsBlank() {
        return isBlank(configuredName) && isBlank(configuredEmail) && isBlank(configuredPassword);
    }

    private void validateLookupConfiguration() {
        if (isBlank(configuredEmail)) {
            throw new IllegalStateException(
                    "Set PLATFORM_ADMIN_EMAIL when administrator bootstrap is configured, "
                            + "or leave all bootstrap variables empty to disable it.");
        }
        if (configuredEmail.trim().length() > 320 || !configuredEmail.contains("@")) {
            throw new IllegalStateException("PLATFORM_ADMIN_EMAIL must be a valid email address.");
        }
    }

    private void validateCreationConfiguration() {
        if (isBlank(configuredName) || isBlank(configuredPassword)) {
            throw new IllegalStateException(
                    "No account exists for PLATFORM_ADMIN_EMAIL. Set PLATFORM_ADMIN_NAME and "
                            + "PLATFORM_ADMIN_PASSWORD to create the initial administrator.");
        }
        if (configuredName.trim().length() > 150) {
            throw new IllegalStateException("PLATFORM_ADMIN_NAME must not exceed 150 characters.");
        }
        if (configuredPassword.length() < MINIMUM_PASSWORD_LENGTH
                || configuredPassword.length() > MAXIMUM_PASSWORD_LENGTH) {
            throw new IllegalStateException(
                    "PLATFORM_ADMIN_PASSWORD must contain between 12 and 72 characters.");
        }
    }

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }
}
