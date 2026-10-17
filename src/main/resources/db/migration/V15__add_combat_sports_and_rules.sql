ALTER TABLE sports
    ADD COLUMN category VARCHAR(20),
    ADD COLUMN default_resource_type VARCHAR(60);

UPDATE sports SET category = 'TEAM', default_resource_type = 'FIELD' WHERE code = 'FOOTBALL';
UPDATE sports SET category = 'RACKET', default_resource_type = 'COURT' WHERE code = 'TENNIS';
UPDATE sports SET category = 'TEAM', default_resource_type = 'COURT' WHERE category IS NULL;

ALTER TABLE sports
    ALTER COLUMN category SET NOT NULL,
    ALTER COLUMN default_resource_type SET NOT NULL,
    ADD CONSTRAINT chk_sport_category CHECK (category IN ('TEAM', 'RACKET', 'COMBAT'));

INSERT INTO sports (id, code, name, category, default_resource_type) VALUES
    ('10000000-0000-0000-0000-000000000006', 'TAEKWONDO', 'Taekwondo', 'COMBAT', 'MAT'),
    ('10000000-0000-0000-0000-000000000007', 'BOXING', 'Boxing', 'COMBAT', 'RING'),
    ('10000000-0000-0000-0000-000000000008', 'KICKBOXING', 'Kickboxing', 'COMBAT', 'RING'),
    ('10000000-0000-0000-0000-000000000009', 'JUJUTSU', 'Jujutsu', 'COMBAT', 'MAT'),
    ('10000000-0000-0000-0000-000000000010', 'BRAZILIAN_JIU_JITSU', 'Brazilian Jiu-Jitsu', 'COMBAT', 'MAT'),
    ('10000000-0000-0000-0000-000000000011', 'KARATE', 'Karate', 'COMBAT', 'MAT'),
    ('10000000-0000-0000-0000-000000000012', 'JUDO', 'Judo', 'COMBAT', 'MAT'),
    ('10000000-0000-0000-0000-000000000013', 'MUAY_THAI', 'Muay Thai', 'COMBAT', 'RING'),
    ('10000000-0000-0000-0000-000000000014', 'WRESTLING', 'Wrestling', 'COMBAT', 'MAT'),
    ('10000000-0000-0000-0000-000000000015', 'MMA', 'Mixed Martial Arts', 'COMBAT', 'CAGE'),
    ('10000000-0000-0000-0000-000000000016', 'SAMBO', 'Sambo', 'COMBAT', 'MAT'),
    ('10000000-0000-0000-0000-000000000017', 'WUSHU_SANSHOU', 'Wushu Sanda', 'COMBAT', 'LEITAI');

ALTER TABLE sports_competition_configs
    ADD COLUMN ruleset_name VARCHAR(120),
    ADD COLUMN combat_scoring_system VARCHAR(40),
    ADD COLUMN combat_draw_resolution VARCHAR(40),
    ADD COLUMN bout_rounds INTEGER,
    ADD COLUMN round_duration_seconds INTEGER,
    ADD COLUMN break_duration_seconds INTEGER,
    ADD COLUMN weigh_in_required BOOLEAN,
    ADD COLUMN protective_equipment_required BOOLEAN,
    ADD CONSTRAINT chk_combat_scoring_system CHECK (combat_scoring_system IS NULL OR combat_scoring_system IN
        ('POINTS', 'TEN_POINT_MUST', 'ROUND_POINTS', 'IPPON_WAZA_ARI', 'SUBMISSION_POINTS',
         'KNOCKDOWN_POINTS', 'HYBRID')),
    ADD CONSTRAINT chk_combat_draw_resolution CHECK (combat_draw_resolution IS NULL OR combat_draw_resolution IN
        ('ALLOW_DRAW', 'JUDGES_DECISION', 'EXTRA_ROUND', 'GOLDEN_SCORE', 'OVERTIME')),
    ADD CONSTRAINT chk_combat_rounds CHECK (bout_rounds IS NULL OR bout_rounds BETWEEN 1 AND 20),
    ADD CONSTRAINT chk_combat_round_duration CHECK
        (round_duration_seconds IS NULL OR round_duration_seconds BETWEEN 10 AND 3600),
    ADD CONSTRAINT chk_combat_break_duration CHECK
        (break_duration_seconds IS NULL OR break_duration_seconds BETWEEN 0 AND 1800);

CREATE TABLE sports_weight_divisions (
    competition_id UUID NOT NULL REFERENCES sports_competition_configs(competition_id) ON DELETE CASCADE,
    display_order INTEGER NOT NULL,
    division_name VARCHAR(60) NOT NULL,
    PRIMARY KEY (competition_id, display_order),
    CONSTRAINT uk_sports_weight_division_name UNIQUE (competition_id, division_name)
);
