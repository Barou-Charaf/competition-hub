-- Competition Hub now supports sports competitions exclusively.
-- Remove legacy hackathon competitions first so all dependent records are
-- cleared through their existing ON DELETE CASCADE relationships.
DELETE FROM competitions WHERE type = 'HACKATHON';

DROP TABLE IF EXISTS hackathon_evaluations;
DROP TABLE IF EXISTS evaluation_criteria;
DROP TABLE IF EXISTS hackathon_projects;
DROP TABLE IF EXISTS hackathon_configs;

-- Remove roles and activities that existed only for hackathon operations.
DELETE FROM schedule_disruptions
WHERE affected_staff_id IN (SELECT id FROM competition_staff WHERE role = 'MENTOR');
UPDATE schedule_assignments
SET staff_id = NULL
WHERE staff_id IN (SELECT id FROM competition_staff WHERE role = 'MENTOR');
DELETE FROM competition_staff WHERE role = 'MENTOR';

DELETE FROM schedule_disruptions
WHERE affected_activity_id IN (
    SELECT id FROM competition_activities WHERE type <> 'SPORT_MATCH'
);
DELETE FROM schedule_assignments
WHERE activity_id IN (
    SELECT id FROM competition_activities WHERE type <> 'SPORT_MATCH'
);
DELETE FROM competition_activities WHERE type <> 'SPORT_MATCH';

ALTER TABLE competitions DROP CONSTRAINT chk_competitions_type;
ALTER TABLE competitions
    ADD CONSTRAINT chk_competitions_type CHECK (type = 'SPORT');

ALTER TABLE competition_staff DROP CONSTRAINT chk_competition_staff_role;
ALTER TABLE competition_staff
    ADD CONSTRAINT chk_competition_staff_role
    CHECK (role IN ('REFEREE', 'JUDGE', 'MODERATOR'));

ALTER TABLE competition_activities
    ADD CONSTRAINT chk_competition_activity_type CHECK (type = 'SPORT_MATCH');
