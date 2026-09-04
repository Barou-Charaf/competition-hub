CREATE TABLE organization_application_logos (
    id UUID PRIMARY KEY,
    application_id UUID NOT NULL UNIQUE REFERENCES organization_applications (id) ON DELETE CASCADE,
    storage_key VARCHAR(500) NOT NULL UNIQUE,
    original_filename VARCHAR(255) NOT NULL,
    content_type VARCHAR(100) NOT NULL,
    size_bytes BIGINT NOT NULL,
    checksum_sha256 VARCHAR(64) NOT NULL,
    uploaded_at TIMESTAMPTZ NOT NULL,
    CONSTRAINT chk_organization_application_logo_size CHECK (size_bytes BETWEEN 1 AND 5242880),
    CONSTRAINT chk_organization_application_logo_type CHECK (
        content_type IN ('image/png', 'image/jpeg', 'image/webp'))
);

ALTER TABLE organizations
    ADD COLUMN logo_storage_key VARCHAR(500),
    ADD COLUMN logo_filename VARCHAR(255),
    ADD COLUMN logo_content_type VARCHAR(100),
    ADD COLUMN logo_size_bytes BIGINT;

ALTER TABLE organizations
    ADD CONSTRAINT chk_organization_logo_metadata CHECK (
        (logo_storage_key IS NULL AND logo_filename IS NULL AND logo_content_type IS NULL AND logo_size_bytes IS NULL)
        OR
        (logo_storage_key IS NOT NULL AND logo_filename IS NOT NULL AND logo_content_type IS NOT NULL
            AND logo_size_bytes BETWEEN 1 AND 5242880)
    );
