ALTER TABLE sport_matches
    ADD COLUMN actual_started_at TIMESTAMPTZ,
    ADD COLUMN actual_ended_at TIMESTAMPTZ;

ALTER TABLE sport_matches
    ADD CONSTRAINT chk_sport_match_actual_times
        CHECK (actual_ended_at IS NULL OR actual_started_at IS NULL OR actual_ended_at >= actual_started_at);
