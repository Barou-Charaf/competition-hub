ALTER TABLE competition_participants
    ALTER COLUMN registered_by_user_id DROP NOT NULL,
    ADD COLUMN guest_contact_name VARCHAR(150),
    ADD COLUMN guest_contact_email CITEXT,
    ADD COLUMN guest_email_verified BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN declared_team_size INTEGER NOT NULL DEFAULT 1;

ALTER TABLE competition_participants
    ADD CONSTRAINT chk_participant_owner_or_guest CHECK (
        (registered_by_user_id IS NOT NULL AND guest_contact_email IS NULL)
        OR (registered_by_user_id IS NULL AND guest_contact_email IS NOT NULL AND guest_contact_name IS NOT NULL)
    ),
    ADD CONSTRAINT chk_participant_declared_team_size CHECK (declared_team_size BETWEEN 1 AND 100);

CREATE TABLE guest_registration_tokens (
    id UUID PRIMARY KEY,
    participant_id UUID NOT NULL UNIQUE REFERENCES competition_participants (id) ON DELETE CASCADE,
    token_hash CHAR(64) NOT NULL UNIQUE,
    expires_at TIMESTAMPTZ NOT NULL,
    verified_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL,
    version BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT chk_guest_token_expiry CHECK (expires_at > created_at)
);

CREATE UNIQUE INDEX uk_guest_registration_email
    ON competition_participants (competition_id, guest_contact_email)
    WHERE guest_contact_email IS NOT NULL;
