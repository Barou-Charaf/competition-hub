CREATE TABLE scheduling_constraints (
 id UUID PRIMARY KEY,organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
 competition_id UUID NOT NULL REFERENCES competitions(id) ON DELETE CASCADE,type VARCHAR(60) NOT NULL,
 hard BOOLEAN NOT NULL,weight INTEGER NOT NULL,configuration_json TEXT,enabled BOOLEAN NOT NULL,version BIGINT NOT NULL DEFAULT 0,
 CONSTRAINT chk_scheduling_constraint_weight CHECK(weight>0)
);
CREATE INDEX idx_scheduling_constraints_competition ON scheduling_constraints(competition_id,enabled);
CREATE TABLE schedules (
 id UUID PRIMARY KEY,organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
 competition_id UUID NOT NULL REFERENCES competitions(id) ON DELETE CASCADE,version_number INTEGER NOT NULL,
 status VARCHAR(20) NOT NULL,hard_score INTEGER NOT NULL,soft_score INTEGER NOT NULL,
 generated_at TIMESTAMPTZ NOT NULL,generated_by_user_id UUID NOT NULL REFERENCES users(id),approved_at TIMESTAMPTZ,
 approved_by_user_id UUID REFERENCES users(id),published_at TIMESTAMPTZ,published_by_user_id UUID REFERENCES users(id),
 CONSTRAINT uk_schedule_version UNIQUE(competition_id,version_number),
 CONSTRAINT chk_schedule_status CHECK(status IN('PROPOSED','APPROVED','PUBLISHED','SUPERSEDED'))
);
CREATE INDEX idx_schedules_competition ON schedules(competition_id,version_number DESC);
CREATE TABLE schedule_assignments (
 id UUID PRIMARY KEY,schedule_id UUID NOT NULL REFERENCES schedules(id) ON DELETE CASCADE,
 activity_id UUID NOT NULL REFERENCES competition_activities(id),resource_id UUID NOT NULL REFERENCES resources(id),
 staff_id UUID REFERENCES competition_staff(id),start_at TIMESTAMPTZ NOT NULL,end_at TIMESTAMPTZ NOT NULL,
 CONSTRAINT uk_schedule_activity UNIQUE(schedule_id,activity_id),CONSTRAINT chk_schedule_assignment_range CHECK(end_at>start_at)
);
CREATE INDEX idx_schedule_assignments_resource_time ON schedule_assignments(schedule_id,resource_id,start_at,end_at);
CREATE TABLE schedule_disruptions (
 id UUID PRIMARY KEY,organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
 competition_id UUID NOT NULL REFERENCES competitions(id) ON DELETE CASCADE,type VARCHAR(50) NOT NULL,
 affected_resource_id UUID REFERENCES resources(id),affected_staff_id UUID REFERENCES competition_staff(id),
 affected_activity_id UUID REFERENCES competition_activities(id),start_at TIMESTAMPTZ NOT NULL,end_at TIMESTAMPTZ NOT NULL,
 reason VARCHAR(1000) NOT NULL,created_by_user_id UUID NOT NULL REFERENCES users(id),created_at TIMESTAMPTZ NOT NULL,
 CONSTRAINT chk_disruption_range CHECK(end_at>start_at)
);
