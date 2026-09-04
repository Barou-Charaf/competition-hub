CREATE TABLE users (
    id UUID PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    email CITEXT NOT NULL,
    password_hash VARCHAR(255),
    email_verified BOOLEAN NOT NULL DEFAULT FALSE,
    enabled BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL,
    version BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT uk_users_email UNIQUE (email),
    CONSTRAINT chk_users_name_not_blank CHECK (char_length(btrim(name)) > 0),
    CONSTRAINT chk_users_email_length CHECK (char_length(email) BETWEEN 3 AND 320),
    CONSTRAINT chk_users_password_hash_length CHECK (
        password_hash IS NULL OR char_length(password_hash) BETWEEN 20 AND 255
    ),
    CONSTRAINT chk_users_timestamps CHECK (updated_at >= created_at)
);

CREATE TABLE user_platform_roles (
    user_id UUID NOT NULL,
    role VARCHAR(50) NOT NULL,
    CONSTRAINT pk_user_platform_roles PRIMARY KEY (user_id, role),
    CONSTRAINT fk_user_platform_roles_user
        FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT chk_user_platform_roles_role CHECK (role IN ('PLATFORM_ADMIN'))
);

CREATE INDEX idx_user_platform_roles_role_user
    ON user_platform_roles (role, user_id);
