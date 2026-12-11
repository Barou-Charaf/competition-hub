package com.competitionhub.discovery;

import static org.assertj.core.api.Assertions.assertThat;

import com.competitionhub.support.PostgreSqlContainerSupport;
import java.time.Instant;
import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.Executors;
import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.testcontainers.junit.jupiter.Testcontainers;

@Testcontainers(disabledWithoutDocker = true)
class DiscoveryCacheIntegrationTest extends PostgreSqlContainerSupport {
    private static JdbcTemplate jdbc;

    @BeforeAll
    static void migrate() {
        var source = new DriverManagerDataSource(POSTGRESQL.getJdbcUrl(), POSTGRESQL.getUsername(), POSTGRESQL.getPassword());
        Flyway.configure().dataSource(source).load().migrate();
        jdbc = new JdbcTemplate(source);
    }

    @Test
    void onlyOneReplicaClaimsRefreshAndRestartDoesNotResetBudget() throws Exception {
        var first = new DiscoveryCache(jdbc);
        var second = new DiscoveryCache(jdbc);
        Instant now = Instant.parse("2026-12-11T12:00:00Z");
        var executor = Executors.newFixedThreadPool(2);
        try {
            List<Callable<Boolean>> tasks = List.of(() -> first.claim("sports", now), () -> second.claim("sports", now));
            var futures = executor.invokeAll(tasks);
            int wins = 0;
            for (var future : futures) if (future.get()) wins++;
            assertThat(wins).isEqualTo(1);
        } finally { executor.shutdownNow(); }
        first.save("sports", "[]", now, now.plusSeconds(21600));
        assertThat(second.read("sports").orElseThrow().payload()).isEqualTo("[]");
        assertThat(new DiscoveryCache(jdbc).claim("sports", now.plusSeconds(3600))).isFalse();
        assertThat(second.claim("sports", now.plusSeconds(21600))).isTrue();
        second.failed("sports", now.plusSeconds(21600), now.plusSeconds(108000));
        assertThat(first.read("sports").orElseThrow().failed()).isTrue();
        assertThat(first.read("sports").orElseThrow().payload()).isEqualTo("[]");
        assertThat(first.claim("sports", now.plusSeconds(43200))).isFalse();
    }

    @Test
    void armWrestlingMigrationProvidesItsDedicatedResource() {
        assertThat(jdbc.queryForObject("SELECT default_resource_type FROM sports WHERE code = 'ARM_WRESTLING'", String.class))
                .isEqualTo("ARM_WRESTLING_TABLE");
    }
}
