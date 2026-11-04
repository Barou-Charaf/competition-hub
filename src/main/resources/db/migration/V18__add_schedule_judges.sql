ALTER TABLE schedule_assignments
    ADD COLUMN judge_staff_id UUID REFERENCES competition_staff(id);

CREATE INDEX idx_schedule_assignments_judge_time
    ON schedule_assignments(schedule_id, judge_staff_id, start_at, end_at);

ALTER TABLE schedules DROP CONSTRAINT chk_schedule_status;
ALTER TABLE schedules ADD CONSTRAINT chk_schedule_status
    CHECK(status IN('PROPOSED','APPROVED','PUBLISHED','SUPERSEDED','DISCARDED'));
