package com.competitionhub.discovery;

import java.sql.Timestamp;
import java.time.Instant;
import java.util.Optional;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class DiscoveryCache {
    public record Snapshot(String payload, Instant fetchedAt, boolean failed) {}
    private final JdbcTemplate jdbc;
    public DiscoveryCache(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    public Optional<Snapshot> read(String key) {
        return jdbc.query("SELECT payload, fetched_at, failed FROM discovery_cache WHERE feed_key = ?",
                (rs, row) -> new Snapshot(rs.getString("payload"), rs.getTimestamp("fetched_at") == null ? null
                        : rs.getTimestamp("fetched_at").toInstant(), rs.getBoolean("failed")), key).stream().findFirst();
    }

    public boolean claim(String key, Instant now) {
        jdbc.update("""
                INSERT INTO discovery_cache (feed_key, refresh_after, lease_until, failed)
                VALUES (?, ?, ?, false) ON CONFLICT (feed_key) DO NOTHING
                """, key, Timestamp.from(now), Timestamp.from(now));
        // The database coordinates quotas across concurrent refreshes, replicas, and restarts.
        return jdbc.update("""
                UPDATE discovery_cache SET lease_until = ?, refresh_after = ?
                WHERE feed_key = ? AND refresh_after <= ? AND lease_until <= ?
                """, Timestamp.from(now.plusSeconds(300)), Timestamp.from(now.plusSeconds(21600)), key, Timestamp.from(now), Timestamp.from(now)) == 1;
    }

    public void save(String key, String payload, Instant fetchedAt, Instant nextRefresh) {
        jdbc.update("""
                UPDATE discovery_cache SET payload = ?, fetched_at = ?, refresh_after = ?, lease_until = ?, failed = false
                WHERE feed_key = ?
                """, payload, Timestamp.from(fetchedAt), Timestamp.from(nextRefresh), Timestamp.from(fetchedAt), key);
    }

    public void failed(String key, Instant now, Instant nextRefresh) {
        jdbc.update("UPDATE discovery_cache SET failed = true, refresh_after = ?, lease_until = ? WHERE feed_key = ?",
                Timestamp.from(nextRefresh), Timestamp.from(now), key);
    }
}
