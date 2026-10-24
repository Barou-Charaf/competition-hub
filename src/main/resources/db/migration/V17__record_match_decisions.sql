ALTER TABLE sport_matches
    ADD COLUMN result_decision VARCHAR(40);

UPDATE sport_matches
SET result_decision = CASE
    WHEN home_score = away_score THEN 'DRAW'
    ELSE 'REGULAR_SCORE'
END
WHERE match_status = 'FINISHED';

ALTER TABLE sport_matches
    ADD CONSTRAINT chk_sport_match_result_decision CHECK (
        result_decision IS NULL OR result_decision IN (
            'REGULAR_SCORE', 'DRAW', 'GOLDEN_POINT', 'SUPERIORITY',
            'JUDGES_DECISION', 'EXTRA_ROUND', 'OVERTIME'
        )
    );
