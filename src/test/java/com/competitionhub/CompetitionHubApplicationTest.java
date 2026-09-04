package com.competitionhub;

import com.competitionhub.support.PostgreSqlContainerSupport;
import com.competitionhub.users.entities.PlatformRole;
import com.competitionhub.users.entities.User;
import com.competitionhub.users.repositories.UserRepository;
import java.time.Instant;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;
import org.testcontainers.junit.jupiter.Testcontainers;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@ActiveProfiles("test")
@Testcontainers(disabledWithoutDocker = true)
class CompetitionHubApplicationTest extends PostgreSqlContainerSupport {

    @Autowired
    private UserRepository userRepository;

    @Test
    void applicationContextStartsWithPostgreSqlAndFlyway() {
    }

    @Test
    @Transactional
    void userPersistsWithRolesAndCaseInsensitiveEmailLookup() {
        User user = User.createLocal(
                "Platform Admin",
                "admin@example.com",
                "$2a$12$abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ12",
                Instant.parse("2026-08-30T09:00:00Z"));
        user.grantPlatformRole(
                PlatformRole.PLATFORM_ADMIN,
                Instant.parse("2026-08-30T09:01:00Z"));
        userRepository.saveAndFlush(user);

        User loaded = userRepository.findByEmail("ADMIN@EXAMPLE.COM").orElseThrow();

        assertThat(loaded.getId()).isNotNull();
        assertThat(loaded.getPlatformRoles()).containsExactly(PlatformRole.PLATFORM_ADMIN);
        assertThat(loaded.isEmailVerified()).isFalse();
    }
}
