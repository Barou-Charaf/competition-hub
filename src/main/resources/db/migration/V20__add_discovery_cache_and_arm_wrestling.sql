CREATE TABLE discovery_cache (
    feed_key VARCHAR(80) PRIMARY KEY,
    payload TEXT,
    fetched_at TIMESTAMPTZ,
    refresh_after TIMESTAMPTZ NOT NULL,
    lease_until TIMESTAMPTZ NOT NULL,
    failed BOOLEAN NOT NULL DEFAULT FALSE
);

INSERT INTO sports (id, code, name, category, default_resource_type)
VALUES ('10000000-0000-0000-0000-000000000018', 'ARM_WRESTLING', 'Arm wrestling', 'COMBAT', 'ARM_WRESTLING_TABLE');
