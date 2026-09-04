CREATE TABLE organization_applications (
    id UUID PRIMARY KEY,
    applicant_user_id UUID NOT NULL REFERENCES users (id),
    proposed_name VARCHAR(180) NOT NULL,
    organization_type VARCHAR(40) NOT NULL,
    description VARCHAR(3000) NOT NULL,
    registration_number VARCHAR(100),
    official_email CITEXT NOT NULL,
    phone VARCHAR(40) NOT NULL,
    address VARCHAR(300) NOT NULL,
    city VARCHAR(120) NOT NULL,
    website VARCHAR(500),
    status VARCHAR(40) NOT NULL,
    submitted_at TIMESTAMPTZ,
    reviewed_at TIMESTAMPTZ,
    reviewed_by_user_id UUID REFERENCES users (id),
    rejection_reason VARCHAR(2000),
    review_message VARCHAR(2000),
    approved_organization_id UUID,
    created_at TIMESTAMPTZ NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL,
    version BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT chk_organization_application_status CHECK (status IN (
        'DRAFT', 'PENDING_REVIEW', 'NEEDS_MORE_INFORMATION', 'APPROVED', 'REJECTED')),
    CONSTRAINT chk_organization_application_type CHECK (organization_type IN (
        'SPORTS_ASSOCIATION', 'SPORTS_CLUB', 'SCHOOL_CLUB', 'UNIVERSITY',
        'COMPANY', 'NONPROFIT', 'FEDERATION', 'OTHER')),
    CONSTRAINT chk_organization_application_name CHECK (char_length(btrim(proposed_name)) > 0),
    CONSTRAINT chk_organization_application_timestamps CHECK (updated_at >= created_at)
);

CREATE INDEX idx_organization_applications_applicant
    ON organization_applications (applicant_user_id, created_at DESC);
CREATE INDEX idx_organization_applications_review_queue
    ON organization_applications (status, submitted_at);

CREATE TABLE organization_application_documents (
    id UUID PRIMARY KEY,
    application_id UUID NOT NULL REFERENCES organization_applications (id) ON DELETE CASCADE,
    document_type VARCHAR(80) NOT NULL,
    storage_key VARCHAR(500) NOT NULL,
    original_filename VARCHAR(255) NOT NULL,
    content_type VARCHAR(100) NOT NULL,
    size_bytes BIGINT NOT NULL,
    checksum_sha256 VARCHAR(64) NOT NULL,
    verification_status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    uploaded_at TIMESTAMPTZ NOT NULL,
    CONSTRAINT uk_organization_documents_storage_key UNIQUE (storage_key),
    CONSTRAINT chk_organization_document_size CHECK (size_bytes BETWEEN 1 AND 10485760),
    CONSTRAINT chk_organization_document_status CHECK (
        verification_status IN ('PENDING', 'ACCEPTED', 'REJECTED'))
);

CREATE INDEX idx_organization_documents_application
    ON organization_application_documents (application_id, uploaded_at);

CREATE TABLE application_review_entries (
    id UUID PRIMARY KEY,
    application_id UUID NOT NULL REFERENCES organization_applications (id) ON DELETE CASCADE,
    reviewer_user_id UUID NOT NULL REFERENCES users (id),
    action VARCHAR(40) NOT NULL,
    message VARCHAR(2000),
    created_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX idx_application_review_entries_application
    ON application_review_entries (application_id, created_at);

CREATE TABLE organizations (
    id UUID PRIMARY KEY,
    source_application_id UUID NOT NULL UNIQUE REFERENCES organization_applications (id),
    name VARCHAR(180) NOT NULL,
    slug VARCHAR(200) NOT NULL,
    description VARCHAR(3000) NOT NULL,
    organization_type VARCHAR(40) NOT NULL,
    logo_url VARCHAR(500),
    email CITEXT NOT NULL,
    phone VARCHAR(40) NOT NULL,
    address VARCHAR(300) NOT NULL,
    city VARCHAR(120) NOT NULL,
    website VARCHAR(500),
    status VARCHAR(30) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL,
    version BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT uk_organizations_slug UNIQUE (slug),
    CONSTRAINT chk_organizations_status CHECK (status IN ('ACTIVE', 'SUSPENDED', 'BLOCKED', 'CLOSED')),
    CONSTRAINT chk_organizations_type CHECK (organization_type IN (
        'SPORTS_ASSOCIATION', 'SPORTS_CLUB', 'SCHOOL_CLUB', 'UNIVERSITY',
        'COMPANY', 'NONPROFIT', 'FEDERATION', 'OTHER'))
);

ALTER TABLE organization_applications
    ADD CONSTRAINT fk_organization_applications_approved_organization
    FOREIGN KEY (approved_organization_id) REFERENCES organizations (id);

CREATE TABLE organization_memberships (
    id UUID PRIMARY KEY,
    organization_id UUID NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users (id),
    role VARCHAR(40) NOT NULL,
    status VARCHAR(30) NOT NULL,
    joined_at TIMESTAMPTZ NOT NULL,
    invited_by_user_id UUID REFERENCES users (id),
    updated_at TIMESTAMPTZ NOT NULL,
    version BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT uk_organization_membership_user UNIQUE (organization_id, user_id),
    CONSTRAINT chk_organization_membership_role CHECK (role IN (
        'ORGANIZATION_OWNER', 'ORGANIZATION_ADMIN', 'COMPETITION_MANAGER', 'STAFF')),
    CONSTRAINT chk_organization_membership_status CHECK (status IN ('ACTIVE', 'SUSPENDED', 'REMOVED'))
);

CREATE INDEX idx_organization_memberships_user
    ON organization_memberships (user_id, status);
CREATE INDEX idx_organization_memberships_organization
    ON organization_memberships (organization_id, status, role);

CREATE TABLE organization_invitations (
    id UUID PRIMARY KEY,
    organization_id UUID NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
    email CITEXT NOT NULL,
    target_role VARCHAR(40) NOT NULL,
    token_hash VARCHAR(64) NOT NULL,
    status VARCHAR(30) NOT NULL,
    invited_by_user_id UUID NOT NULL REFERENCES users (id),
    accepted_by_user_id UUID REFERENCES users (id),
    created_at TIMESTAMPTZ NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    accepted_at TIMESTAMPTZ,
    revoked_at TIMESTAMPTZ,
    version BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT uk_organization_invitations_token UNIQUE (token_hash),
    CONSTRAINT chk_organization_invitation_status CHECK (status IN ('PENDING', 'ACCEPTED', 'EXPIRED', 'REVOKED')),
    CONSTRAINT chk_organization_invitation_role CHECK (target_role IN (
        'ORGANIZATION_ADMIN', 'COMPETITION_MANAGER', 'STAFF')),
    CONSTRAINT chk_organization_invitation_expiry CHECK (expires_at > created_at)
);

CREATE UNIQUE INDEX uk_organization_invitations_pending_email
    ON organization_invitations (organization_id, email)
    WHERE status = 'PENDING';
CREATE INDEX idx_organization_invitations_organization
    ON organization_invitations (organization_id, status, created_at DESC);

CREATE TABLE notifications (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    type VARCHAR(60) NOT NULL,
    title VARCHAR(180) NOT NULL,
    message VARCHAR(2000) NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    related_entity_type VARCHAR(80),
    related_entity_id UUID,
    created_at TIMESTAMPTZ NOT NULL,
    read_at TIMESTAMPTZ
);

CREATE INDEX idx_notifications_user_unread
    ON notifications (user_id, is_read, created_at DESC);

CREATE TABLE audit_logs (
    id UUID PRIMARY KEY,
    organization_id UUID REFERENCES organizations (id),
    actor_user_id UUID NOT NULL REFERENCES users (id),
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(80) NOT NULL,
    entity_id UUID NOT NULL,
    occurred_at TIMESTAMPTZ NOT NULL,
    metadata_json TEXT
);

CREATE INDEX idx_audit_logs_organization
    ON audit_logs (organization_id, occurred_at DESC);
CREATE INDEX idx_audit_logs_entity
    ON audit_logs (entity_type, entity_id, occurred_at DESC);
