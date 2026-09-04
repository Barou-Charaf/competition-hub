CREATE TABLE competitions (
    id UUID PRIMARY KEY,
    organization_id UUID NOT NULL REFERENCES organizations (id),
    name VARCHAR(180) NOT NULL,
    slug VARCHAR(200) NOT NULL,
    description VARCHAR(5000) NOT NULL,
    type VARCHAR(30) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    registration_start TIMESTAMPTZ NOT NULL,
    registration_end TIMESTAMPTZ NOT NULL,
    max_participants INTEGER,
    visibility VARCHAR(20) NOT NULL,
    status VARCHAR(40) NOT NULL,
    created_by_user_id UUID NOT NULL REFERENCES users (id),
    created_at TIMESTAMPTZ NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL,
    version BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT uk_competitions_organization_slug UNIQUE (organization_id, slug),
    CONSTRAINT chk_competitions_type CHECK (type IN ('SPORT', 'HACKATHON')),
    CONSTRAINT chk_competitions_visibility CHECK (visibility IN ('PRIVATE', 'PUBLIC')),
    CONSTRAINT chk_competitions_status CHECK (status IN (
        'DRAFT', 'REGISTRATION_OPEN', 'REGISTRATION_CLOSED', 'SCHEDULING',
        'SCHEDULE_PUBLISHED', 'IN_PROGRESS', 'FINISHED', 'CANCELLED')),
    CONSTRAINT chk_competitions_dates CHECK (end_date >= start_date),
    CONSTRAINT chk_competitions_registration CHECK (registration_end > registration_start),
    CONSTRAINT chk_competitions_max_participants CHECK (max_participants IS NULL OR max_participants > 0)
);
CREATE INDEX idx_competitions_organization_status ON competitions (organization_id, status, start_date);
CREATE INDEX idx_competitions_public ON competitions (visibility, status, start_date);

CREATE TABLE competition_participants (
    id UUID PRIMARY KEY,
    competition_id UUID NOT NULL REFERENCES competitions (id) ON DELETE CASCADE,
    type VARCHAR(20) NOT NULL,
    display_name VARCHAR(180) NOT NULL,
    status VARCHAR(20) NOT NULL,
    rejection_reason VARCHAR(1000),
    registered_by_user_id UUID NOT NULL REFERENCES users (id),
    registered_at TIMESTAMPTZ NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL,
    version BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT uk_competition_participant_name UNIQUE (competition_id, display_name),
    CONSTRAINT chk_competition_participant_type CHECK (type IN ('TEAM', 'INDIVIDUAL')),
    CONSTRAINT chk_competition_participant_status CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED', 'WITHDRAWN'))
);
CREATE INDEX idx_competition_participants_status ON competition_participants (competition_id, status);

CREATE TABLE participant_members (
    id UUID PRIMARY KEY,
    participant_id UUID NOT NULL REFERENCES competition_participants (id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users (id),
    role VARCHAR(30) NOT NULL,
    status VARCHAR(20) NOT NULL,
    joined_at TIMESTAMPTZ NOT NULL,
    CONSTRAINT uk_participant_members_user UNIQUE (participant_id, user_id),
    CONSTRAINT chk_participant_member_status CHECK (status IN ('ACTIVE', 'REMOVED'))
);

CREATE TABLE venues (
    id UUID PRIMARY KEY,
    organization_id UUID NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
    name VARCHAR(180) NOT NULL,
    address VARCHAR(300) NOT NULL,
    city VARCHAR(120) NOT NULL,
    latitude NUMERIC(9,6),
    longitude NUMERIC(9,6),
    description VARCHAR(2000),
    created_at TIMESTAMPTZ NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL,
    version BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT uk_venues_organization_name UNIQUE (organization_id, name),
    CONSTRAINT chk_venue_latitude CHECK (latitude IS NULL OR latitude BETWEEN -90 AND 90),
    CONSTRAINT chk_venue_longitude CHECK (longitude IS NULL OR longitude BETWEEN -180 AND 180)
);

CREATE TABLE resources (
    id UUID PRIMARY KEY,
    organization_id UUID NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
    venue_id UUID NOT NULL REFERENCES venues (id) ON DELETE CASCADE,
    name VARCHAR(180) NOT NULL,
    type VARCHAR(60) NOT NULL,
    capacity INTEGER,
    status VARCHAR(20) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL,
    version BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT uk_resources_venue_name UNIQUE (venue_id, name),
    CONSTRAINT chk_resource_capacity CHECK (capacity IS NULL OR capacity > 0),
    CONSTRAINT chk_resource_status CHECK (status IN ('ACTIVE', 'UNAVAILABLE', 'RETIRED'))
);
CREATE INDEX idx_resources_organization_type ON resources (organization_id, type, status);

CREATE TABLE resource_availabilities (
    id UUID PRIMARY KEY,
    organization_id UUID NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
    resource_id UUID NOT NULL REFERENCES resources (id) ON DELETE CASCADE,
    start_at TIMESTAMPTZ NOT NULL,
    end_at TIMESTAMPTZ NOT NULL,
    availability_type VARCHAR(20) NOT NULL,
    reason VARCHAR(500),
    CONSTRAINT chk_resource_availability_range CHECK (end_at > start_at),
    CONSTRAINT chk_resource_availability_type CHECK (availability_type IN ('AVAILABLE', 'UNAVAILABLE'))
);
CREATE INDEX idx_resource_availabilities_time ON resource_availabilities (resource_id, start_at, end_at);

CREATE TABLE competition_staff (
    id UUID PRIMARY KEY,
    organization_id UUID NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
    competition_id UUID NOT NULL REFERENCES competitions (id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users (id),
    role VARCHAR(30) NOT NULL,
    status VARCHAR(20) NOT NULL,
    assigned_at TIMESTAMPTZ NOT NULL,
    CONSTRAINT uk_competition_staff_assignment UNIQUE (competition_id, user_id, role),
    CONSTRAINT chk_competition_staff_role CHECK (role IN ('REFEREE', 'JUDGE', 'MENTOR', 'MODERATOR')),
    CONSTRAINT chk_competition_staff_status CHECK (status IN ('ACTIVE', 'REMOVED'))
);
CREATE INDEX idx_competition_staff_competition ON competition_staff (competition_id, role, status);

CREATE TABLE competition_staff_availabilities (
    id UUID PRIMARY KEY,
    organization_id UUID NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
    competition_staff_id UUID NOT NULL REFERENCES competition_staff (id) ON DELETE CASCADE,
    start_at TIMESTAMPTZ NOT NULL,
    end_at TIMESTAMPTZ NOT NULL,
    availability_type VARCHAR(20) NOT NULL,
    CONSTRAINT chk_staff_availability_range CHECK (end_at > start_at),
    CONSTRAINT chk_staff_availability_type CHECK (availability_type IN ('AVAILABLE', 'UNAVAILABLE'))
);

CREATE TABLE competition_stages (
    id UUID PRIMARY KEY,
    organization_id UUID NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
    competition_id UUID NOT NULL REFERENCES competitions (id) ON DELETE CASCADE,
    name VARCHAR(180) NOT NULL,
    stage_type VARCHAR(50) NOT NULL,
    sequence_number INTEGER NOT NULL,
    start_at TIMESTAMPTZ,
    end_at TIMESTAMPTZ,
    status VARCHAR(20) NOT NULL,
    CONSTRAINT uk_competition_stage_sequence UNIQUE (competition_id, sequence_number),
    CONSTRAINT chk_stage_sequence CHECK (sequence_number > 0),
    CONSTRAINT chk_stage_range CHECK (start_at IS NULL OR end_at IS NULL OR end_at > start_at),
    CONSTRAINT chk_stage_status CHECK (status IN ('PLANNED', 'ACTIVE', 'FINISHED', 'CANCELLED'))
);

CREATE TABLE competition_activities (
    id UUID PRIMARY KEY,
    organization_id UUID NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
    competition_id UUID NOT NULL REFERENCES competitions (id) ON DELETE CASCADE,
    stage_id UUID REFERENCES competition_stages (id),
    type VARCHAR(40) NOT NULL,
    required_resource_type VARCHAR(60),
    duration_minutes INTEGER NOT NULL,
    status VARCHAR(30) NOT NULL,
    scheduled_start TIMESTAMPTZ,
    scheduled_end TIMESTAMPTZ,
    assigned_resource_id UUID REFERENCES resources (id),
    sequence_number INTEGER NOT NULL,
    version BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT uk_competition_activity_sequence UNIQUE (competition_id, sequence_number),
    CONSTRAINT chk_activity_duration CHECK (duration_minutes > 0),
    CONSTRAINT chk_activity_schedule_range CHECK (
        scheduled_start IS NULL OR scheduled_end IS NULL OR scheduled_end > scheduled_start),
    CONSTRAINT chk_activity_status CHECK (status IN ('UNSCHEDULED', 'SCHEDULED', 'IN_PROGRESS', 'FINISHED', 'CANCELLED'))
);
CREATE INDEX idx_activities_competition_schedule ON competition_activities (competition_id, scheduled_start);
