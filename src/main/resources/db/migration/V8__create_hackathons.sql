CREATE TABLE hackathon_configs(
 competition_id UUID PRIMARY KEY REFERENCES competitions(id) ON DELETE CASCADE,organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
 min_team_size INTEGER NOT NULL,max_team_size INTEGER NOT NULL,project_submission_deadline TIMESTAMPTZ NOT NULL,
 pitch_duration_minutes INTEGER NOT NULL,judging_mode VARCHAR(30) NOT NULL,mentors_enabled BOOLEAN NOT NULL,
 CONSTRAINT chk_hackathon_team_size CHECK(min_team_size>0 AND max_team_size>=min_team_size),CONSTRAINT chk_hackathon_pitch CHECK(pitch_duration_minutes>0)
);
CREATE TABLE hackathon_projects(
 id UUID PRIMARY KEY,organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,competition_id UUID NOT NULL REFERENCES competitions(id) ON DELETE CASCADE,
 participant_id UUID NOT NULL UNIQUE REFERENCES competition_participants(id),title VARCHAR(180) NOT NULL,description VARCHAR(5000) NOT NULL,
 repository_url VARCHAR(500),demo_url VARCHAR(500),pitch_activity_id UUID UNIQUE REFERENCES competition_activities(id),status VARCHAR(20) NOT NULL,submitted_at TIMESTAMPTZ,created_at TIMESTAMPTZ NOT NULL,updated_at TIMESTAMPTZ NOT NULL,version BIGINT NOT NULL DEFAULT 0,
 CONSTRAINT chk_hackathon_project_status CHECK(status IN('DRAFT','SUBMITTED','LOCKED'))
);
CREATE TABLE evaluation_criteria(
 id UUID PRIMARY KEY,organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,competition_id UUID NOT NULL REFERENCES competitions(id) ON DELETE CASCADE,
 name VARCHAR(120) NOT NULL,description VARCHAR(1000),weight NUMERIC(5,2) NOT NULL,max_score NUMERIC(8,2) NOT NULL,
 CONSTRAINT uk_evaluation_criterion_name UNIQUE(competition_id,name),CONSTRAINT chk_evaluation_weight CHECK(weight>0 AND weight<=100),CONSTRAINT chk_evaluation_max_score CHECK(max_score>0)
);
CREATE TABLE hackathon_evaluations(
 id UUID PRIMARY KEY,organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,competition_id UUID NOT NULL REFERENCES competitions(id) ON DELETE CASCADE,
 project_id UUID NOT NULL REFERENCES hackathon_projects(id) ON DELETE CASCADE,judge_user_id UUID NOT NULL REFERENCES users(id),criterion_id UUID NOT NULL REFERENCES evaluation_criteria(id) ON DELETE CASCADE,
 score NUMERIC(8,2) NOT NULL,comment VARCHAR(2000),created_at TIMESTAMPTZ NOT NULL,updated_at TIMESTAMPTZ NOT NULL,version BIGINT NOT NULL DEFAULT 0,
 CONSTRAINT uk_hackathon_evaluation UNIQUE(project_id,judge_user_id,criterion_id),CONSTRAINT chk_hackathon_evaluation_score CHECK(score>=0)
);
CREATE INDEX idx_hackathon_evaluations_ranking ON hackathon_evaluations(competition_id,project_id);
