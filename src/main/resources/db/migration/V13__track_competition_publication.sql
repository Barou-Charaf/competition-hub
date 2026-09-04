ALTER TABLE competitions ADD COLUMN published_at TIMESTAMPTZ;

-- Preserve genuinely active legacy public competitions while keeping drafts private.
UPDATE competitions
SET published_at = updated_at
WHERE visibility = 'PUBLIC' AND status <> 'DRAFT';
