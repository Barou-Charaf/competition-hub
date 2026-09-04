CREATE TABLE sports (
 id UUID PRIMARY KEY, code VARCHAR(40) NOT NULL UNIQUE, name VARCHAR(100) NOT NULL
);
INSERT INTO sports (id,code,name) VALUES
 ('10000000-0000-0000-0000-000000000001','FOOTBALL','Football'),
 ('10000000-0000-0000-0000-000000000002','BASKETBALL','Basketball'),
 ('10000000-0000-0000-0000-000000000003','VOLLEYBALL','Volleyball'),
 ('10000000-0000-0000-0000-000000000004','HANDBALL','Handball'),
 ('10000000-0000-0000-0000-000000000005','TENNIS','Tennis');

CREATE TABLE sports_competition_configs (
 competition_id UUID PRIMARY KEY REFERENCES competitions(id) ON DELETE CASCADE,
 organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
 sport_id UUID NOT NULL REFERENCES sports(id), format VARCHAR(40) NOT NULL,
 match_duration_minutes INTEGER NOT NULL, minimum_rest_minutes INTEGER NOT NULL,
 win_points INTEGER NOT NULL, draw_points INTEGER NOT NULL, loss_points INTEGER NOT NULL,
 CONSTRAINT chk_sports_format CHECK(format IN ('ROUND_ROBIN','DOUBLE_ROUND_ROBIN','KNOCKOUT','GROUP_STAGE_AND_KNOCKOUT')),
 CONSTRAINT chk_sports_duration CHECK(match_duration_minutes>0 AND minimum_rest_minutes>=0)
);

CREATE TABLE sport_matches (
 id UUID PRIMARY KEY, organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
 competition_id UUID NOT NULL REFERENCES competitions(id) ON DELETE CASCADE,
 activity_id UUID NOT NULL UNIQUE REFERENCES competition_activities(id) ON DELETE CASCADE,
 home_participant_id UUID REFERENCES competition_participants(id), away_participant_id UUID REFERENCES competition_participants(id),
 home_source_match_id UUID REFERENCES sport_matches(id), away_source_match_id UUID REFERENCES sport_matches(id),
 home_score INTEGER, away_score INTEGER, winner_participant_id UUID REFERENCES competition_participants(id),
 match_status VARCHAR(30) NOT NULL, round_number INTEGER NOT NULL, match_number INTEGER NOT NULL, version BIGINT NOT NULL DEFAULT 0,
 CONSTRAINT uk_sport_match_number UNIQUE(competition_id,match_number),
 CONSTRAINT chk_sport_match_status CHECK(match_status IN ('CREATED','IN_PROGRESS','FINISHED','CANCELLED')),
 CONSTRAINT chk_sport_match_scores CHECK((home_score IS NULL AND away_score IS NULL) OR (home_score>=0 AND away_score>=0))
);
CREATE INDEX idx_sport_matches_competition_round ON sport_matches(competition_id,round_number,match_number);
